import { MOLECULE_BY_ID, type MoleculeId } from '../data/molecules';
import { ORGANIC_SPECIES_BY_ID } from '../data/organicSpecies';
import { buildCatalogItems, normalizeCatalogText, type CatalogItem } from './catalog';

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

/**
 * Search the public catalogue (legacy 11 + reviewed organic species).
 * Pure, in-memory operation: no search history is written anywhere.
 */
export function searchMolecules(query: string): CatalogItem[] {
  const needle = normalizeCatalogText(query.trim());
  if (!needle) return [];

  const scored: Array<{ item: CatalogItem; index: number; score: number }> = [];
  buildCatalogItems().forEach((item, index) => {
    if (!item.textKey.includes(needle) && !item.formulaKey.startsWith(needle)) return;
    const names = [item.name, ...item.aliases].map(normalizeCatalogText);
    const exact =
      names.includes(needle) || item.formulaKey === needle || normalizeCatalogText(item.id) === needle;
    const startsWithName = names.some((name) => name.startsWith(needle));
    const startsWithIdentifier = item.formulaKey.startsWith(needle) || normalizeCatalogText(item.id).startsWith(needle);
    const score = exact ? 0 : startsWithName || startsWithIdentifier ? 1 : 2;
    scored.push({ item, index, score });
  });

  scored.sort((a, b) => a.score - b.score || a.index - b.index);
  return scored.map((entry) => entry.item);
}
