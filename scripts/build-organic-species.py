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
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "scripts" / "organic-sources"
DEFAULT_OUT = ROOT / "src" / "data" / "organicSpeciesData.ts"
SUBSCRIPT = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
FIELDS_PASSTHROUGH = (
    "aliases",
    "stereo",
    "stereoStatus",
    "stereoNote",
    "repeatUnit",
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

def formula_counts(value: str) -> dict[str, int]:
    """Element counts: accept any conventional ordering (COCl2 vs CCl2O)."""
    counts: dict[str, int] = {}
    for symbol, number in re.findall(r"([A-Z][a-z]?)(\d*)", normalise_formula(value)):
        counts[symbol] = counts.get(symbol, 0) + (int(number) if number else 1)
    return counts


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
    kind = record["kind"]
    views = record["availableViews"]
    skeletal_only = views == ["skeletal"]
    unspecified = record.get("stereoStatus") == "unspecified"
    if (unspecified or kind in ("repeat-unit", "fragment")) and not skeletal_only:
        raise ValueError(f"{record['id']}: unspecified stereo / repeat-unit / fragment records must be skeletal-only")
    if skeletal_only and kind == "molecule" and not unspecified:
        raise ValueError(f"{record['id']}: skeletal-only molecule must declare stereoStatus='unspecified'")
    if unspecified and any(char in smiles for char in "@/\\"):
        raise ValueError(f"{record['id']}: stereo-unspecified SMILES must not contain stereodescriptors @ / \\")
    if kind == "repeat-unit":
        repeat_unit = record.get("repeatUnit")
        if not isinstance(repeat_unit, dict) or repeat_unit.get("openBondSmiles") != smiles:
            raise ValueError(f"{record['id']}: repeat-unit must have repeatUnit.openBondSmiles equal to canonical smiles")
        if "*" not in smiles or not record.get("formula"):
            raise ValueError(f"{record['id']}: repeat-unit must use open-valence '*' SMILES and carry an explicit formula")
    if kind in ("molecule", "ion"):
        if "formula" in record and formula_counts(record["formula"]) != formula_counts(computed_formula):
            raise ValueError(
                f"{record['id']}: source formula {record['formula']!r} != RDKit formula {computed_formula!r}"
            )
        formula = display_formula(computed_formula)
    else:
        # Repeat units / fragments carry a representative formula such as
        # (C2H3Cl)ₙ; the wildcard-capped RDKit molecule is a drawing device.
        formula = display_formula(record.get("formula", computed_formula))

    if skeletal_only:
        # A stereo-unspecified or repeat-unit record intentionally has no
        # three-dimensional model: never compute/retain coordinates for it.
        out = {
            "id": record["id"],
            "name": record["name"],
            "formula": formula,
            "kind": kind,
            "chapter": record["chapter"],
            "section": record.get("section", ""),
            "family": record["family"],
            "functionalGroups": record["functionalGroups"],
            "textbookRefs": record["textbookRefs"],
            "summary": record.get("summary", ""),
            "smiles": smiles,
            "structureSource": record["structureSource"],
            "reviewStatus": record["reviewStatus"],
            "availableViews": views,
            "atoms": [],
            "bonds": [],
        }
        for field in FIELDS_PASSTHROUGH:
            if field in record and record[field] not in ("", None, []):
                out[field] = record[field]
        return out

    if kind not in ("molecule", "ion"):
        raise ValueError(f"{record['id']}: {kind} records must be skeletal-only (availableViews=['skeletal'])")
    inchi_key = rdInchi.MolToInchiKey(base)
    if not inchi_key:
        raise RuntimeError(f"{record['id']}: failed to compute InChIKey")

    mol = Chem.AddHs(base)
    params = AllChem.ETKDGv3()
    params.randomSeed = seed
    code = AllChem.EmbedMolecule(mol, params)
    method = "ETKDGv3"
    if code != 0:
        # Very large flexible molecules (e.g. triglycerides) can exhaust the
        # standard distance-geometry starts. Retry deterministically with a
        # random coordinate initialisation before declaring failure.
        params.useRandomCoords = True
        params.maxIterations = 200
        code = AllChem.EmbedMolecule(mol, params)
        if code != 0:
            raise RuntimeError(f"{record['id']}: EmbedMolecule failed ({code})")
        method = "ETKDGv3 randomCoords + MMFF94 maxIters=600"
    if AllChem.MMFFHasAllMoleculeParams(mol):
        code = AllChem.MMFFOptimizeMolecule(mol, maxIters=600)
        if "MMFF94" not in method:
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
        "formula": formula,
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
