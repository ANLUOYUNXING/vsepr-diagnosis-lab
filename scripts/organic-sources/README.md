# Organic species sources (first textbook batch)

`batch-1.json` is the reviewed input for the first set of textbook hydrocarbons
(19 records). It was seeded by the independently reviewed 19-item manifest
under the project review workspace; only rows whose review checklist is
`checked` may be entered here. Draft candidates and any unresolved structures
stay out of this file.

## Regenerate the static data

The runtime site never loads RDKit. Coordinates are frozen into
`src/data/organicSpeciesData.ts` by the offline script:

```bash
VSEPR_RDKIT_PATH=/path/to/rdkit python scripts/build-organic-species.py
# validation / CI helper: compare generated output without writing
VSEPR_RDKIT_PATH=/path/to/rdkit python scripts/build-organic-species.py --check
```

- `--source` (default `scripts/organic-sources/batch-1.json`) selects the source JSON.
- `--out` (default `src/data/organicSpeciesData.ts`) selects the generated TypeScript.
- Input `smiles` may be any valid isomeric SMILES. The generator canonicalises it
  first, then generates coordinates from the canonical molecule so that
  `atomMapping`, `smiles` and the frozen atom order refer to the same structure.
- RDKit: `ETKDGv3` with `randomSeed = 42`, followed by `MMFF94` optimization
  (`maxIters = 600`). Tool/version/method/seed are stored per record in
  `coordinateGenerator`; the RDKit version is also written in the file header.
- `atomMapping` covers every frozen atom. Explicit hydrogens map to their heavy
  parent's SMILES atom index.
- `aromaticRings` is per ring (`atomIndices`, `center`, `normal`, `radius`);
  aromatic ring bonds are stored as single bonds plus the ring declaration.
- Regenerating with the same source, seed and RDKit version produces byte-identical
  output. Run `--check` after edits; do not hand-edit the generated file.

## Data/editorial boundaries

- `reviewStatus: "reviewed"` is used only for rows independently cleared by the
  reviewer. The catalogue shows legacy 11 + reviewed organic records only.
- `availableViews` is explicit: the first hydrocarbon batch offers `ball-stick`,
  `space-filling` and `cloud`; it does **not** claim an IMF scene or a faked
  single-centre VSEPR diagnosis. No `vseprCenters` are invented for these 19.
- `textbookRefs` preserve chapter/section/printed page, PDF page, evidence note and
  normalised occurrence categories; the original occurrence wording remains in
  the review workspace inventory.
- 3D coordinates are one reasonable low-energy conformer, not a claim that the
  molecule has a unique shape. Cyclohexane's ETKDG/MMFF chair snapshot in
  particular is not the only valid conformation. Cis/trans-2-butene use their
  explicit E/Z isomeric SMILES and are separate species.
- `inventoryId` is kept only in the source file where the product id had to be
  made hash-safe (`nbutane`, `1butene`, etc.); it is not emitted into the runtime
  contract.
