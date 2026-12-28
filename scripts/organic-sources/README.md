# Organic species sources (reviewed textbook batches)

`batch-1.json` is the reviewed input for the first set of textbook hydrocarbons
(19 records); `batch-2.json` holds the reviewed chapter-3 derivatives batch (30
records). Each was seeded by an independently reviewed manifest under the
project review workspace; only rows whose review checklist is `checked` may be
entered here. Draft candidates and any unresolved structures stay out of these
files. The generator reads all `batch-*.json` files by default and emits one
deterministically ordered array.

## Regenerate the static data

The runtime site never loads RDKit. Coordinates are frozen into
`src/data/organicSpeciesData.ts` by the offline script:

```bash
VSEPR_RDKIT_PATH=/path/to/rdkit python scripts/build-organic-species.py
# validation / CI helper: compare generated output without writing
VSEPR_RDKIT_PATH=/path/to/rdkit python scripts/build-organic-species.py --check
```

- `--source` (repeatable) selects specific source JSON files; default = all
  `scripts/organic-sources/batch-*.json`.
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
  reviewer. Both the source batch and every record must carry
  `reviewStatus: "reviewed"`; the generator exits with a clear error for drafts,
  machine-checked rows or any other status. The catalogue shows legacy 11 +
  reviewed organic records only.
- `availableViews` is explicit: the reviewed batches offer `ball-stick`,
  `space-filling` and `cloud`; they do **not** claim an IMF scene or a faked
  single-centre VSEPR diagnosis. No `vseprCenters` are invented for these
  records. `nameStatus` and the page-note UI preserve reviewed inference labels
  (for example 结构推断名), and cyclohexane keeps its chair-snapshot caveat.
- `textbookRefs` preserve chapter/section/printed page, PDF page, evidence note and
  normalised occurrence categories; the original occurrence wording remains in
  the review workspace inventory.
- 3D coordinates are one reasonable low-energy conformer, not a claim that the
  molecule has a unique shape. Cyclohexane's ETKDG/MMFF chair snapshot in
  particular is not the only valid conformation. Cis/trans-2-butene use their
  explicit E/Z isomeric SMILES and are separate species.
- `inventoryId` is kept only in the source file where the product id had to be
  made hash-safe; it is not emitted into the runtime contract.
