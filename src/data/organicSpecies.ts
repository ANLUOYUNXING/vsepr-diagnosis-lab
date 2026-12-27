import type { AngleMark, LonePair, MoleculeData, StructureViewData, ViewMode } from './molecules';

/**
 * Kinds of organic entries in the textbook library.
 *
 * - `molecule`  : a normal finite molecule (ethane, ethanol, benzene, ...)
 * - `ion`       : a charged species (acetate ion, ...)
 * - `repeat-unit`: the drawn unit of a polymer (PTFE repeat unit, ...)
 * - `fragment`  : an explicitly illustrative fragment of a big biomolecule
 *                 (disaccharide unit, dipeptide, nucleotide, ...)
 *
 * `repeat-unit` and `fragment` are never presented as a complete molecule.
 */
export type SpeciesKind = 'molecule' | 'ion' | 'repeat-unit' | 'fragment';

export const SPECIES_KIND_LABEL: Record<SpeciesKind, string> = {
  molecule: '分子',
  ion: '离子',
  'repeat-unit': '重复单元',
  fragment: '示意片段',
};

export type TextbookContext = '正文' | '实验' | '插图' | '资料卡片' | '习题' | '整理提升';

export interface TextbookRef {
  chapter: number;
  section?: string;
  /** Printed textbook page (PDF page = printed page + 5 in the 2019 edition). */
  printedPage: number;
  contexts: TextbookContext[];
}

export interface SpeciesStereoLabel {
  kind: 'cis-trans' | 'chiral';
  label: string;
  detail?: string;
}

export interface AtomMappingEntry {
  /** Index in the frozen `atoms` array of this record. */
  atomIndex: number;
  /** Index of the same atom in the record's canonical isomeric SMILES (RDKit order). */
  smilesAtomIndex: number;
}

export interface CoordinateGenerator {
  /** Offline tool used for the frozen coordinates, e.g. "RDKit". */
  tool: string;
  version: string;
  method?: string;
  seed?: number;
  /** Free-form parameter note when the tool needs one. */
  params?: string;
}

export type ReviewStatus = 'draft' | 'machine-checked' | 'reviewed';

export interface VseprCenter {
  atomIndex: number;
  label: string;
  bondingDomains: number;
  lonePairCount: number;
  electronGeometry: string;
  shape: string;
  shapeAlias?: string;
  hybridization?: string;
  angle?: string;
  domainNote?: string;
  shapeNote?: string;
  takeaway?: string;
}

/**
 * A non-legacy organic record from the textbook library.
 *
 * `vseprCenters` is optional: multi-centre or non-VSEPR records simply omit it
 * (or list only the centres that have a defensible teaching analysis). The
 * generic structure card is the fallback when no centre exists.
 */
export interface OrganicSpeciesData extends StructureViewData {
  kind: SpeciesKind;
  /** Optional search aliases (e.g. common name or old name). */
  aliases?: string[];
  /** Canonical isomeric SMILES recorded for audit and coordinate regeneration. Not the only source of truth. */
  smiles: string;
  /** Human-verifiable structural provenance (textbook page/figure; reviewer). */
  structureSource: string;
  /** Maps the frozen atom array to the canonical SMILES atoms. */
  atomMapping: AtomMappingEntry[];
  coordinateGenerator: CoordinateGenerator;
  reviewStatus: ReviewStatus;
  /** Views this record is allowed to offer. Legacy MoleculeData implies all four. */
  availableViews: ViewMode[];
  chapter: number;
  section?: string;
  /** Broad organic family: 烷烃 / 烯烃 / 醇 / 羧酸 / 糖 / 高分子… */
  family: string;
  /** Fine-grained functional groups used by the catalogue filters. */
  functionalGroups: string[];
  textbookRefs: TextbookRef[];
  /** true = the entry is an illustrative fragment rather than a complete molecule. */
  summary?: string;
  stereo?: SpeciesStereoLabel[];
  charge?: number;
  vseprCenters?: VseprCenter[];
  /** Optional annotation marks for declared centres. */
  angles?: AngleMark[];
  lonePairs?: LonePair[];
}

export type CatalogEntry = MoleculeData | OrganicSpeciesData;

/**
 * Populated by the textbook batches (S2–S5). Kept empty in S0 so that no
 * unverified textbook species can leak into the live library.
 */
export const ORGANIC_SPECIES: OrganicSpeciesData[] = [];

export const ORGANIC_SPECIES_BY_ID: Record<string, OrganicSpeciesData> = Object.fromEntries(
  ORGANIC_SPECIES.map((species) => [species.id, species]),
);

export function isOrganicSpeciesEntry(entry: CatalogEntry): entry is OrganicSpeciesData {
  return 'kind' in entry;
}
