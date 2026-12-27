import {
  LIBRARY_CATEGORY_LABEL,
  MOLECULES,
  MOLECULE_BY_ID,
  type MoleculeData,
  type MoleculeId,
} from '../data/molecules';
import { ORGANIC_SPECIES_BY_ID } from '../data/organicSpecies';

/**
 * Hash-based molecule pages work on GitHub Pages without a server rewrite.
 * Example: #/molecule/ch2o
 */
export function moleculePageHash(id: MoleculeId): string {
  return `#/molecule/${id}`;
}

export function moleculeIdFromHash(hash: string): MoleculeId | null {
  const match = /^#\/molecule\/([a-z0-9]+)\/?$/.exec(hash);
  if (!match) return null;
  const id = match[1] as MoleculeId;
  return Object.prototype.hasOwnProperty.call(MOLECULE_BY_ID, id) ||
    Object.prototype.hasOwnProperty.call(ORGANIC_SPECIES_BY_ID, id)
    ? id
    : null;
}

const normalizeSearch = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

/**
 * Search the existing model library only. This is intentionally a pure,
 * in-memory operation: no search history is written anywhere.
 */
export function searchMolecules(query: string): MoleculeData[] {
  const needle = normalizeSearch(query);
  if (!needle) return [];

  const scored: Array<{ molecule: MoleculeData; index: number; score: number }> = [];
  MOLECULES.forEach((molecule, index) => {
    const textFields = [
      molecule.name,
      molecule.shape,
      molecule.shapeAlias ?? '',
      molecule.hybridization,
      molecule.electronGeometry,
      LIBRARY_CATEGORY_LABEL[molecule.category],
    ].map(normalizeSearch);
    const identifierFields = [molecule.formula, molecule.id].map(normalizeSearch);

    // Formulas / ids match from their beginning, so H₂O does not accidentally
    // pull in CH₂O (whose formula merely ends with "h2o").
    if (!textFields.some((field) => field.includes(needle)) && !identifierFields.some((field) => field.startsWith(needle))) return;
    const fields = [...textFields, ...identifierFields];
    const score = fields.some((field) => field === needle) ? 0 : fields.some((field) => field.startsWith(needle)) ? 1 : 2;
    scored.push({ molecule, index, score });
  });

  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map((item) => item.molecule);
}
