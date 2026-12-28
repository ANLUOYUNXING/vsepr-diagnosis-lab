#!/usr/bin/env python3
"""Deterministically build src/data/organicSpeciesData.ts from reviewed sources.

The runtime site never loads RDKit. This offline script is only run when a
reviewed textbook batch is added:

    VSEPR_RDKIT_PATH=/path/to/rdkit python scripts/build-organic-species.py

All reviewed batch sources (scripts/organic-sources/batch-*.json) are combined.
Use `--source` (repeatable) to build a subset explicitly.

Requirements: Python 3.11+ and RDKit. Use the same source JSON + same RDKit
version to regenerate the frozen coordinates. Standard library only otherwise.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "scripts" / "organic-sources"
DEFAULT_OUT = ROOT / "src" / "data" / "organicSpeciesData.ts"
SUBSCRIPT = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
FIELDS_PASSTHROUGH = (
    "aliases",
    "stereo",
    "summary",
    "charge",
    "section",
    "nameStatus",
    "nameNote",
)


def import_rdkit():
    extra = os.environ.get("VSEPR_RDKIT_PATH")
    if extra:
        sys.path.insert(0, extra)
    try:
        from rdkit import Chem, rdBase
        from rdkit.Chem import AllChem, rdMolDescriptors, inchi as rdInchi
    except ImportError as exc:  # pragma: no cover - environment guard
        raise SystemExit(
            "RDKit is required only for this offline generator. Install rdkit, or set "
            "VSEPR_RDKIT_PATH to an existing RDKit site-packages directory. " + str(exc)
        )
    return Chem, rdBase, AllChem, rdMolDescriptors, rdInchi


def display_formula(formula: str) -> str:
    return formula.translate(SUBSCRIPT).replace("-", "⁻").replace("+", "⁺")


def bump_formula(formula: str) -> str:
    """ASCII comparison form: convert display subscripts back to digits."""
    return formula.translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")).replace("⁻", "-").replace("⁺", "+")


def normalise_formula(value: str) -> str:
    return bump_formula(value).replace(" ", "")


def canonical_smiles(Chem, smiles: str) -> tuple[str, object]:
    parsed = Chem.MolFromSmiles(smiles)
    if parsed is None:
        raise ValueError("bad SMILES: " + smiles)
    canonical = Chem.MolToSmiles(parsed, isomericSmiles=True, canonical=True)
    canonical_mol = Chem.MolFromSmiles(canonical)
    if canonical_mol is None:
        raise ValueError("canonical SMILES cannot be parsed: " + canonical)
    roundtrip = Chem.MolToSmiles(canonical_mol, isomericSmiles=True, canonical=True)
    if roundtrip != canonical:
        canonical = roundtrip
        canonical_mol = Chem.MolFromSmiles(canonical)
    return canonical, canonical_mol


def generate(record: dict, seed: int, Chem, rdBase, AllChem, rdMolDescriptors, rdInchi) -> dict:
    smiles, base = canonical_smiles(Chem, record["smiles"])
    computed_formula = rdMolDescriptors.CalcMolFormula(base)
    if "formula" in record and normalise_formula(record["formula"]) != computed_formula:
        raise ValueError(
            f"{record['id']}: source formula {record['formula']!r} != RDKit formula {computed_formula!r}"
        )
    inchi_key = rdInchi.MolToInchiKey(base)
    if not inchi_key:
        raise RuntimeError(f"{record['id']}: failed to compute InChIKey")

    mol = Chem.AddHs(base)
    params = AllChem.ETKDGv3()
    params.randomSeed = seed
    code = AllChem.EmbedMolecule(mol, params)
    if code != 0:
        raise RuntimeError(f"{record['id']}: EmbedMolecule failed ({code})")
    method = "ETKDGv3"
    if AllChem.MMFFHasAllMoleculeParams(mol):
        code = AllChem.MMFFOptimizeMolecule(mol, maxIters=600)
        method += " + MMFF94 maxIters=600"
        if code not in (0, 1):
            raise RuntimeError(f"{record['id']}: MMFFOptimizeMolecule failed ({code})")
    else:
        raise RuntimeError(f"{record['id']}: MMFF parameters unavailable for this molecule")

    conf = mol.GetConformer()
    atoms = []
    for atom in mol.GetAtoms():
        p = conf.GetAtomPosition(atom.GetIdx())
        atom_record = {"element": atom.GetSymbol(), "position": [round(p.x, 4), round(p.y, 4), round(p.z, 4)]}
        formal_charge = atom.GetFormalCharge()
        if formal_charge:
            atom_record["formalCharge"] = formal_charge
        atoms.append(atom_record)

    bonds = []
    for bond in mol.GetBonds():
        if bond.GetIsAromatic():
            order = 1
        else:
            value = bond.GetBondTypeAsDouble()
            order = int(round(value))
            if order not in (1, 2, 3) or abs(value - order) > 1e-6:
                raise ValueError(f"{record['id']}: unsupported bond order {value}")
        bonds.append({"a": bond.GetBeginAtomIdx(), "b": bond.GetEndAtomIdx(), "order": order})

    ring_info = mol.GetRingInfo()
    aromatic_rings = []
    for ring in ring_info.AtomRings():
        if not all(mol.GetAtomWithIdx(i).GetIsAromatic() for i in ring):
            continue
        pts = [atoms[i]["position"] for i in ring]
        center = [sum(p[k] for p in pts) / len(pts) for k in range(3)]
        a = [pts[1][k] - pts[0][k] for k in range(3)]
        b = [pts[2][k] - pts[0][k] for k in range(3)]
        n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
        ln = math.sqrt(sum(v * v for v in n)) or 1.0
        n = [v / ln for v in n]
        mean_r = sum(math.dist(p, center) for p in pts) / len(pts)
        aromatic_rings.append({
            "atomIndices": list(ring),
            "center": [round(v, 4) for v in center],
            "normal": [round(v, 5) for v in n],
            "radius": round(mean_r * 0.7446, 4),
        })

    heavy_count = base.GetNumAtoms()
    atom_mapping = []
    for atom in mol.GetAtoms():
        idx = atom.GetIdx()
        if idx < heavy_count:
            smiles_index = idx
        else:
            parents = atom.GetNeighbors()
            if len(parents) != 1 or parents[0].GetIdx() >= heavy_count:
                raise ValueError(f"{record['id']}: cannot map hydrogen atom {idx}")
            smiles_index = parents[0].GetIdx()
        atom_mapping.append({"atomIndex": idx, "smilesAtomIndex": smiles_index})

    out = {
        "id": record["id"],
        "name": record["name"],
        "formula": display_formula(computed_formula),
        "kind": record["kind"],
        "chapter": record["chapter"],
        "section": record.get("section", ""),
        "family": record["family"],
        "functionalGroups": record["functionalGroups"],
        "textbookRefs": record["textbookRefs"],
        "summary": record.get("summary", ""),
        "smiles": smiles,
        "inchiKey": inchi_key,
        "structureSource": record["structureSource"],
        "atomMapping": atom_mapping,
        "coordinateGenerator": {
            "tool": "RDKit",
            "version": rdBase.rdkitVersion,
            "method": method,
            "seed": seed,
        },
        "reviewStatus": record["reviewStatus"],
        "availableViews": record["availableViews"],
        "atoms": atoms,
        "bonds": bonds,
        "aromaticRings": aromatic_rings,
    }
    for field in FIELDS_PASSTHROUGH:
        if field in record and record[field] not in ("", None, []):
            out[field] = record[field]
    return out


def render_ts(records: list[dict], source_notes: list[str], combined_sha: str) -> str:
    pretty = json.dumps(records, ensure_ascii=False, indent=2)
    return (
        "// Generated by scripts/build-organic-species.py — do not edit by hand.\n"
        f"// Sources: {'; '.join(source_notes)}; combined sha256 {combined_sha}. Regenerate with the same sources/seed/RDKit.\n"
        "import type { OrganicSpeciesData } from './organicSpecies';\n\n"
        "export const ORGANIC_SPECIES_DATA: OrganicSpeciesData[] = "
        + pretty
        + ";\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, action="append", default=None,
                        help="reviewed source JSON (repeatable); default = all scripts/organic-sources/batch-*.json")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--check", action="store_true", help="verify the checked-in output is up to date; do not write")
    args = parser.parse_args()

    if args.source is None:
        source_paths = sorted(SOURCE_DIR.glob("batch-*.json"), key=lambda p: (int(p.stem.split("-")[1]) if p.stem.split("-")[1].isdigit() else 999, p.name))
    else:
        source_paths = [path if path.is_absolute() else ROOT / path for path in args.source]
    if not source_paths:
        raise SystemExit("no organic source JSON files found")
    out_path = args.out if args.out.is_absolute() else ROOT / args.out
    sources = []
    for source_path in source_paths:
        raw = source_path.read_text(encoding="utf-8")
        sources.append((source_path, raw, json.loads(raw)))
    # Publication guard: never silently turn an unreviewed/draft record into
    # runtime data. Both the batch and every individual record must be reviewed.
    for source_path, _raw, source in sources:
        if source.get("reviewStatus") != "reviewed":
            raise SystemExit(
                f"{source_path.name}: source reviewStatus must be 'reviewed' "
                f"(got {source.get('reviewStatus')!r}); refusing to generate"
            )
        records = source.get("records")
        if not isinstance(records, list) or not records:
            raise SystemExit(f"{source_path.name}: source has no records; refusing to generate")
        for record in records:
            if record.get("reviewStatus") != "reviewed":
                raise SystemExit(
                    f"{source_path.name}: record {record.get('id', '?')} reviewStatus must be "
                    f"'reviewed' (got {record.get('reviewStatus')!r}); refusing to generate"
                )
    Chem, rdBase, AllChem, rdMolDescriptors, rdInchi = import_rdkit()

    generated = []
    seen_ids = set()
    for source_path, raw, source in sources:
        seed = int(source.get("seed", 42))
        for record in source["records"]:
            if record["id"] in seen_ids:
                raise ValueError(f"duplicate organic species id across sources: {record['id']}")
            seen_ids.add(record["id"])
            generated.append(generate(record, seed, Chem, rdBase, AllChem, rdMolDescriptors, rdInchi))
    generated.sort(key=lambda item: (item["chapter"], min(ref["printedPage"] for ref in item["textbookRefs"]), item["id"]))

    source_notes = []
    combined = hashlib.sha256()
    for source_path, raw, _source in sources:
        digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()
        source_notes.append(f"{source_path.name} (sha256 {digest[:12]})")
        combined.update((source_path.name + ":" + digest + "\n").encode("utf-8"))
    combined_sha = combined.hexdigest()
    text = render_ts(generated, source_notes, combined_sha)
    if args.check:
        existing = out_path.read_text(encoding="utf-8")
        if existing != text:
            print(f"{out_path} is out of date; re-run build-organic-species.py", file=sys.stderr)
            return 1
        print(f"Organic species data up to date ({len(generated)} records from {len(sources)} sources, RDKit {rdBase.rdkitVersion}).")
        return 0
    out_path.write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {out_path} — {len(generated)} records from {len(sources)} sources, RDKit {rdBase.rdkitVersion}, combined sha256 {combined_sha[:12]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
