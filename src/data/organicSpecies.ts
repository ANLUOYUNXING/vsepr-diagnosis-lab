import type { AngleMark, LonePair, MoleculeData, StructureViewData, ViewMode } from './molecules';
import { ORGANIC_SPECIES_DATA } from './organicSpeciesData.ts';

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

export type SpeciesNameStatus =
  | 'textbook_name'
  | 'textbook_alias_merged'
  | 'inferred_from_structure'
  | 'inferred_from_formula'
  | 'inferred_common_name'
  | 'inferred_from_reaction'
  | 'inferred_from_route';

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
  /** PDF page for page-level audit; optional for older records. */
  pdfPage?: number;
  contexts: TextbookContext[];
  /** Short evidence note from the reviewed inventory. */
  evidence?: string;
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
  /** Provenance of the displayed Chinese name (textbook wording vs reviewed structural inference). */
  nameStatus?: SpeciesNameStatus;
  /** Optional reviewed explanation for a name correction; overrides the generic inferred-name note. */
  nameNote?: string;
  /** Optional standard InChIKey for stereochemical/identity audit (e.g. cis/trans-2-butene). */
  inchiKey?: string;
  /** Optional search aliases (e.g. common name or old name). */
  aliases?: string[];
  /** Canonical isomeric SMILES recorded for audit and coordinate regeneration. Not the only source of truth. */
  smiles: string;
  /** Human-verifiable structural provenance (textbook page/figure; reviewer). */
  structureSource: string;
  /** Maps the frozen atom array to the canonical SMILES atoms. */
  atomMapping?: AtomMappingEntry[];
  coordinateGenerator?: CoordinateGenerator;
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
  /**
   * The textbook does not specify every stereogenic element (chirality and/or
   * E/Z). Such a record is shown only as an unspecified bond-line formula:
   * `availableViews` is exactly `['skeletal']`, `atoms`/`bonds` stay empty,
   * and the page must display `stereoNote` before the formula.
   */
  stereoStatus?: 'unspecified';
  stereoNote?: string;
  /**
   * A polymer repeat unit (kind === 'repeat-unit'), not a complete molecule.
   * The open valences are represented by wildcard atoms in `smiles`; the
   * bracketed label is shown alongside the bond-line depiction.
   */
  repeatUnit?: { openBondSmiles: string; bracketLabel: string; note?: string; chainAtoms?: string };
  charge?: number;
  vseprCenters?: VseprCenter[];
  /** Optional annotation marks for declared centres. */
  angles?: AngleMark[];
  lonePairs?: LonePair[];
}

export type CatalogEntry = MoleculeData | OrganicSpeciesData;

/**
 * Generated from reviewed textbook batch sources under scripts/organic-sources.
 * Edit the source JSON and re-run scripts/build-organic-species.py; do not
 * hand-edit the generated coordinates.
 */
export const ORGANIC_SPECIES: OrganicSpeciesData[] = ORGANIC_SPECIES_DATA;

export const ORGANIC_SPECIES_BY_ID: Record<string, OrganicSpeciesData> = Object.fromEntries(
  ORGANIC_SPECIES.map((species) => [species.id, species]),
);

export function isOrganicSpeciesEntry(entry: CatalogEntry): entry is OrganicSpeciesData {
  return 'kind' in entry;
}
