import {
  LIBRARY_CATEGORY_LABEL,
  MOLECULES,
  type MoleculeData,
} from '../data/molecules';
import {
  ORGANIC_SPECIES,
  SPECIES_KIND_LABEL,
  type OrganicSpeciesData,
  type SpeciesKind,
} from '../data/organicSpecies';

/**
 * Pure catalogue helpers for the whole-textbook molecule picker.
 *
 * This module only reshapes existing / reviewed records. It never invents
 * textbook assignments and never exposes unreviewed organic species to the
 * public catalogue by default. Legacy VSEPR records stay in a neutral
 * "已有基础模型" group until the textbook inventory has been verified and a
 * deliberate migration gives them chapter metadata.
 */

export type CatalogKind = SpeciesKind | 'legacy';

export interface CatalogItem {
  id: string;
  name: string;
  formula: string;
  aliases: string[];
  /** 1–5 = textbook chapter; null = neutral legacy VSEPR group. */
  chapter: number | null;
  section?: string;
  family: string;
  functionalGroups: string[];
  kind: CatalogKind;
  kindLabel: string;
  summary?: string;
  /** Normalised, searchable text (name, aliases, family, groups, section…). */
  textKey: string;
  /** Normalised formula. Formula queries match from the beginning only. */
  formulaKey: string;
}

export interface TextbookChapterDef {
  number: number;
  label: string;
  short: string;
}

export const TEXTBOOK_CHAPTERS: readonly TextbookChapterDef[] = [
  { number: 1, label: '第一章 有机化合物的结构特点与研究方法', short: '一 结构' },
  { number: 2, label: '第二章 烃', short: '二 烃' },
  { number: 3, label: '第三章 烃的衍生物', short: '三 烃的衍生物' },
  { number: 4, label: '第四章 生物大分子', short: '四 生物大分子' },
  { number: 5, label: '第五章 合成高分子', short: '五 合成高分子' },
] as const;

export const LEGACY_GROUP_KEY = 'legacy';
export const LEGACY_GROUP_LABEL = '已有基础模型';
export const LEGACY_GROUP_SHORT = '已有基础';
export const LEGACY_KIND_LABEL = '基础模型';

/** Preferred display order for functional-group filters. Unknown groups follow. */
export const FUNCTIONAL_GROUP_ORDER: readonly string[] = [
  '烷烃', '烯烃', '炔烃', '二烯烃', '环烷烃', '芳香烃', '顺反异构',
  '卤代烃', '醇', '酚', '醚', '醛', '酮', '羧酸', '酯', '胺', '酰胺',
  '硝基化合物', '磺酸', '腈', '糖', '氨基酸', '多肽', '核酸', '高分子',
] as const;

export const normalizeCatalogText = (value: string): string =>
  value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

export const catalogChapterKey = (item: Pick<CatalogItem, 'chapter'>): string =>
  item.chapter === null ? LEGACY_GROUP_KEY : `ch${item.chapter}`;

export const catalogSectionKey = (item: Pick<CatalogItem, 'chapter' | 'section'>): string =>
  `${catalogChapterKey(item)}::${item.section ?? ''}`;

const chapterDef = (number: number): TextbookChapterDef | undefined =>
  TEXTBOOK_CHAPTERS.find((chapter) => chapter.number === number);

export const getCatalogLocationLabel = (item: CatalogItem): string => {
  if (item.chapter === null) return LEGACY_GROUP_LABEL;
  const chapter = chapterDef(item.chapter);
  const chapterName = chapter ? chapter.label.split(' ')[0] : `第 ${item.chapter} 章`;
  return item.section ? `${chapterName} · ${item.section}` : chapterName;
};

const firstPrintedPage = (species: OrganicSpeciesData): number => {
  const pages = species.textbookRefs
    .map((ref) => ref.printedPage)
    .filter((page): page is number => Number.isFinite(page));
  return pages.length > 0 ? Math.min(...pages) : Number.MAX_SAFE_INTEGER;
};

export interface BuildCatalogOptions {
  legacy?: readonly MoleculeData[];
  species?: readonly OrganicSpeciesData[];
  /** Development previews only. The public catalogue is reviewed-only. */
  includeUnreviewed?: boolean;
}

/**
 * Build the picker entries.
 *
 * - Only `reviewStatus === 'reviewed'` organic species are included by default.
 * - Legacy VSEPR records are kept in the neutral legacy group. A future
 *   reviewed species that shares a legacy id supersedes that legacy entry, so
 *   migration will not produce duplicate rows.
 * - Reviewed species are ordered by chapter and first printed page.
 */
export function buildCatalogItems({
  legacy = MOLECULES,
  species = ORGANIC_SPECIES,
  includeUnreviewed = false,
}: BuildCatalogOptions = {}): CatalogItem[] {
  const speciesIds = new Set(species.map((item) => item.id));

  const legacyItems: CatalogItem[] = legacy
    .filter((item) => !speciesIds.has(item.id))
    .map((item) => {
      const terms = [
        item.name,
        item.id,
        item.shape,
        item.shapeAlias ?? '',
        item.hybridization,
        item.electronGeometry,
        LIBRARY_CATEGORY_LABEL[item.category],
        LEGACY_GROUP_LABEL,
      ];
      return {
        id: item.id,
        name: item.name,
        formula: item.formula,
        aliases: [],
        chapter: null,
        family: '基础 VSEPR 模型',
        functionalGroups: [],
        kind: 'legacy',
        kindLabel: LEGACY_KIND_LABEL,
        summary: item.takeaway,
        textKey: normalizeCatalogText(terms.join(' ')),
        formulaKey: normalizeCatalogText(item.formula),
      };
    });

  const visibleSpecies = species
    .filter((item) => includeUnreviewed || item.reviewStatus === 'reviewed')
    .slice()
    .sort(
      (a, b) =>
        a.chapter - b.chapter ||
        firstPrintedPage(a) - firstPrintedPage(b) ||
        a.id.localeCompare(b.id),
    );

  const organicItems: CatalogItem[] = visibleSpecies.map((item) => {
    const chapter = chapterDef(item.chapter);
    const kindLabel = SPECIES_KIND_LABEL[item.kind];
    const aliases = item.aliases ? [...item.aliases] : [];
    const terms = [
      item.name,
      item.id,
      ...aliases,
      item.family,
      kindLabel,
      item.section ?? '',
      chapter?.label ?? '',
      ...item.functionalGroups,
    ];
    return {
      id: item.id,
      name: item.name,
      formula: item.formula,
      aliases,
      chapter: item.chapter,
      section: item.section,
      family: item.family,
      functionalGroups: [...item.functionalGroups],
      kind: item.kind,
      kindLabel,
      summary: item.summary,
      textKey: normalizeCatalogText(terms.join(' ')),
      formulaKey: normalizeCatalogText(item.formula),
    };
  });

  return [...legacyItems, ...organicItems];
}

export interface CatalogFilterState {
  query: string;
  /** 'all' | chapter key (`ch1`…`ch5` / `legacy`). */
  chapter: string;
  /** null = every section in the current chapter. Otherwise a section key. */
  section: string | null;
  /** 'all' or one functional-group name. */
  group: string;
}

export const EMPTY_CATALOG_FILTERS: CatalogFilterState = {
  query: '',
  chapter: 'all',
  section: null,
  group: 'all',
};

export function filterCatalogItems(
  items: readonly CatalogItem[],
  filters: CatalogFilterState,
): CatalogItem[] {
  const needle = normalizeCatalogText(filters.query.trim());
  return items.filter((item) => {
    if (filters.chapter !== 'all' && catalogChapterKey(item) !== filters.chapter) return false;
    if (filters.section !== null && catalogSectionKey(item) !== filters.section) return false;
    if (filters.group !== 'all' && !item.functionalGroups.includes(filters.group)) return false;
    if (needle) {
      // Formulas match from the beginning, so H₂O does not also pull out CH₂O.
      if (!item.textKey.includes(needle) && !item.formulaKey.startsWith(needle)) return false;
    }
    return true;
  });
}

export interface CatalogSectionView {
  key: string;
  label: string;
  count: number;
}

export interface CatalogChapterView {
  key: string;
  label: string;
  short: string;
  count: number;
  sections: CatalogSectionView[];
}

const chineseNumeral = (value: string): number => {
  const digits: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  if (!value.includes('十')) return digits[value] ?? Number.MAX_SAFE_INTEGER;
  const [tens, ones] = value.split('十');
  return (tens ? digits[tens] ?? 0 : 1) * 10 + (ones ? digits[ones] ?? 0 : 0);
};

/** Textbook sections are ordered 第一节 → 第二节 → …, not by earliest printed page. */
const sectionOrder = (label: string): number => {
  const match = /^第([一二三四五六七八九十]+)节/.exec(label);
  return match ? chineseNumeral(match[1]) : Number.MAX_SAFE_INTEGER;
};

/** Data-driven chapter → section tree. Empty chapters/groups are omitted. */
export function getCatalogChapters(items: readonly CatalogItem[]): CatalogChapterView[] {
  const chapters: CatalogChapterView[] = [];

  const legacyItems = items.filter((item) => item.chapter === null);
  if (legacyItems.length > 0) {
    chapters.push({
      key: LEGACY_GROUP_KEY,
      label: LEGACY_GROUP_LABEL,
      short: LEGACY_GROUP_SHORT,
      count: legacyItems.length,
      sections: [],
    });
  }

  for (const chapter of TEXTBOOK_CHAPTERS) {
    const inChapter = items.filter((item) => item.chapter === chapter.number);
    if (inChapter.length === 0) continue;
    const sections: CatalogSectionView[] = [];
    for (const item of inChapter) {
      const key = catalogSectionKey(item);
      let section = sections.find((candidate) => candidate.key === key);
      if (!section) {
        section = { key, label: item.section ?? '未分节', count: 0 };
        sections.push(section);
      }
      section.count += 1;
    }
    sections.sort((a, b) => sectionOrder(a.label) - sectionOrder(b.label) || a.label.localeCompare(b.label, 'zh-CN'));
    chapters.push({
      key: `ch${chapter.number}`,
      label: chapter.label,
      short: chapter.short,
      count: inChapter.length,
      sections,
    });
  }

  return chapters;
}

export interface CatalogGroupView {
  name: string;
  count: number;
}

/** Functional-group chips with live counts, in a stable teaching order. */
export function getCatalogGroups(items: readonly CatalogItem[]): CatalogGroupView[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const group of item.functionalGroups) {
      counts.set(group, (counts.get(group) ?? 0) + 1);
    }
  }
  const known = FUNCTIONAL_GROUP_ORDER.filter((name) => counts.has(name));
  const extras = [...counts.keys()]
    .filter((name) => !FUNCTIONAL_GROUP_ORDER.includes(name))
    .sort((a, b) => a.localeCompare(b, 'zh-CN'));
  return [...known, ...extras].map((name) => ({ name, count: counts.get(name) ?? 0 }));
}

/** Split a section label for compact mobile selects ("第一节 烷烃" → "烷烃"). */
export const compactSectionLabel = (label: string): string =>
  label.replace(/^第[一二三四五六七八九十]+节\s*/, '');
