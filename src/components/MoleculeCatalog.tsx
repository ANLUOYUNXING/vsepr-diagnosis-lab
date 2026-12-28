import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import {
  EMPTY_CATALOG_FILTERS,
  LEGACY_GROUP_KEY,
  buildCatalogItems,
  catalogChapterKey,
  catalogSectionKey,
  compactSectionLabel,
  filterCatalogItems,
  getCatalogChapters,
  getCatalogGroups,
  getCatalogLocationLabel,
  type CatalogFilterState,
  type CatalogItem,
} from '../lib/catalog';
import './MoleculeCatalog.css';

export interface MoleculeCatalogProps {
  /**
   * Picker entries. When omitted, built from reviewed organic species plus the
   * legacy VSEPR models. Only reviewed organic records enter the public list.
   */
  entries?: readonly CatalogItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const MOBILE_QUERY = '(max-width: 760px)';

interface ResultGroup {
  key: string;
  chapterKey: string;
  chapterLabel: string;
  chapterShort: string;
  sectionLabel?: string;
  items: CatalogItem[];
}

const tagKindLabel = (item: CatalogItem): string | null => {
  if (item.kind === 'legacy' || item.kind === 'molecule') return null;
  return item.kindLabel;
};

function selectionBadge(item: CatalogItem): string | null {
  // Legacy entries already show "已有基础模型" in the location slot.
  if (item.kind === 'legacy') return null;
  if (item.kind === 'molecule') return item.functionalGroups[0] ?? item.family ?? item.kindLabel;
  return item.kindLabel;
}

export function MoleculeCatalog({ entries, selectedId, onSelect }: MoleculeCatalogProps) {
  const items = useMemo(() => entries ?? buildCatalogItems(), [entries]);
  const chapters = useMemo(() => getCatalogChapters(items), [items]);
  const groups = useMemo(() => getCatalogGroups(items), [items]);
  const chapterByKey = useMemo(
    () => new Map(chapters.map((chapter) => [chapter.key, chapter])),
    [chapters],
  );

  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<CatalogFilterState>(EMPTY_CATALOG_FILTERS);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const baseId = useId();
  const titleId = `${baseId}-catalog-title`;
  const dialogId = `${baseId}-catalog-dialog`;

  const currentItem =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;
  const filtered = useMemo(() => filterCatalogItems(items, filters), [items, filters]);
  const dirty =
    filters.query.trim() !== '' ||
    filters.chapter !== 'all' ||
    filters.section !== null ||
    filters.group !== 'all';

  const activeChapter = filters.chapter === 'all' ? undefined : chapterByKey.get(filters.chapter);

  const resultGroups = useMemo<ResultGroup[]>(() => {
    const groupsByKey = new Map<string, ResultGroup>();
    for (const item of filtered) {
      const key = catalogSectionKey(item);
      let group = groupsByKey.get(key);
      if (!group) {
        const chapterKey = catalogChapterKey(item);
        const chapter = chapterByKey.get(chapterKey);
        group = {
          key,
          chapterKey,
          chapterLabel: chapter?.label ?? '',
          chapterShort: chapter?.short ?? '',
          sectionLabel: chapterKey === LEGACY_GROUP_KEY ? undefined : (item.section ?? '未分节'),
          items: [],
        };
        groupsByKey.set(key, group);
      }
      group.items.push(item);
    }
    const chapterOrder = new Map(chapters.map((chapter, index) => [chapter.key, index]));
    const sectionOrder = new Map<string, number>();
    for (const chapter of chapters) {
      chapter.sections.forEach((section, index) => sectionOrder.set(section.key, index));
    }
    return [...groupsByKey.values()].sort((a, b) => {
      const left = chapterOrder.get(a.chapterKey) ?? Number.MAX_SAFE_INTEGER;
      const right = chapterOrder.get(b.chapterKey) ?? Number.MAX_SAFE_INTEGER;
      if (left !== right) return left - right;
      return (
        (sectionOrder.get(a.key) ?? Number.MAX_SAFE_INTEGER) -
        (sectionOrder.get(b.key) ?? Number.MAX_SAFE_INTEGER)
      );
    });
  }, [filtered, chapterByKey, chapters]);

  function openCatalog() {
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : triggerRef.current;
    setFilters(EMPTY_CATALOG_FILTERS);
    setOpen(true);
  }

  function closeCatalog({ restoreFocus = true }: { restoreFocus?: boolean } = {}) {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        (returnFocusRef.current ?? triggerRef.current)?.focus({ preventScroll: true });
      });
    }
  }

  function choose(id: string) {
    onSelect(id);
    closeCatalog();
  }

  function clearFilters() {
    setFilters(EMPTY_CATALOG_FILTERS);
    if (!window.matchMedia(MOBILE_QUERY).matches) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }

  function selectChapter(chapter: string) {
    setFilters((current) => ({ ...current, chapter, section: null }));
  }

  function selectSection(sectionKey: string | null) {
    setFilters((current) => ({ ...current, section: sectionKey }));
  }

  /* Scroll lock + initial focus + bring the current row into view while open. */
  useEffect(() => {
    if (!open) return;

    const body = document.body;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      paddingRight: body.style.paddingRight,
    };
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    let frame = window.requestAnimationFrame(() => {
      const mobile = window.matchMedia(MOBILE_QUERY).matches;
      if (mobile) dialogRef.current?.focus({ preventScroll: true });
      else searchRef.current?.focus({ preventScroll: true });

      frame = window.requestAnimationFrame(() => {
        const container = resultsRef.current;
        const active = container?.querySelector<HTMLElement>('[aria-current="true"]');
        if (!container || !active) return;
        const containerRect = container.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();
        // Only scroll when the current molecule is actually out of view. When
        // it is already visible, leave the list at the top (no half-cut rows).
        if (activeRect.top < containerRect.top || activeRect.bottom > containerRect.bottom) {
          const groupHead = active
            .closest('.mc-result-group')
            ?.querySelector<HTMLElement>('.mc-group-head');
          groupHead?.scrollIntoView({ block: 'start' });
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.paddingRight = previous.paddingRight;
      window.scrollTo({ top: scrollY, left: 0, behavior: 'instant' });
    };
  }, [open]);

  /* Keyboard: Escape, focus trap, roving arrow navigation between result rows. */
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCatalog();
        return;
      }

      if (event.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.getClientRects().length > 0);
        if (focusable.length === 0) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const current = document.activeElement;
        if (event.shiftKey && (current === first || !dialog.contains(current))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (current === last || !dialog.contains(current))) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      const rows = resultsRef.current
        ? Array.from(resultsRef.current.querySelectorAll<HTMLButtonElement>('.mc-row'))
        : [];
      if (rows.length === 0) return;

      const active = document.activeElement;
      if (active === searchRef.current) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          rows[0].focus();
          rows[0].scrollIntoView({ block: 'nearest' });
        }
        return;
      }
      if (!(active instanceof HTMLElement) || !active.classList.contains('mc-row')) return;

      event.preventDefault();
      const index = rows.indexOf(active as HTMLButtonElement);
      const nextIndex =
        event.key === 'ArrowDown'
          ? Math.min(rows.length - 1, index + 1)
          : Math.max(0, index - 1);
      const next = rows[nextIndex];
      next.focus();
      next.scrollIntoView({ block: 'nearest' });
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="mc-switcher"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={
          currentItem
            ? `当前分子 ${currentItem.name} ${currentItem.formula}，打开教材分子目录`
            : '打开教材分子目录'
        }
        onClick={openCatalog}
      >
        <span className="mc-switcher-label">正在看</span>
        {currentItem && (
          <>
            <span className="mc-switcher-formula">{currentItem.formula}</span>
            <span className="mc-switcher-name">{currentItem.name}</span>
            {selectionBadge(currentItem) && (
              <span className="mc-switcher-kind">{selectionBadge(currentItem)}</span>
            )}
            <span className="mc-switcher-spacer" />
            <span className="mc-switcher-meta">{getCatalogLocationLabel(currentItem)}</span>
          </>
        )}
        {!currentItem && <span className="mc-switcher-spacer" />}
        <span className="mc-switcher-action">
          <i aria-hidden="true" />
          教材分子目录
        </span>
      </button>

      {open &&
        createPortal(
          <div
            className="mc-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeCatalog();
            }}
          >
            <div
              ref={dialogRef}
              id={dialogId}
              className="mc-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
            >
              <header className="mc-head">
                <div>
                  <p className="mc-kicker">人教版 · 选择性必修3《有机化学基础》</p>
                  <h2 id={titleId} className="mc-title">
                    选择教材分子
                  </h2>
                </div>
                <button
                  type="button"
                  className="mc-close"
                  aria-label="关闭教材分子目录"
                  onClick={() => closeCatalog()}
                >
                  <X size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              </header>

              <div className="mc-tools">
                <label className="mc-searchbox">
                  <Search size={17} strokeWidth={2} aria-hidden="true" />
                  <span className="sr-only">搜索教材分子</span>
                  <input
                    ref={searchRef}
                    type="search"
                    placeholder="搜索名称、别名或化学式，如 乙醇 / C₂H₆O"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={filters.query}
                    onChange={(event) =>
                      setFilters((current) => ({ ...current, query: event.target.value }))
                    }
                  />
                </label>
                <div className="mc-summary" role="status" aria-live="polite">
                  <strong>{filtered.length}</strong>
                  <span>个模型</span>
                </div>
                {dirty && (
                  <button type="button" className="mc-clear" onClick={clearFilters}>
                    清除筛选
                  </button>
                )}
              </div>

              <div className="mc-body">
                <aside className="mc-rail" aria-label="按教材章节浏览">
                  <div className="mc-rail-group">
                    <button
                      type="button"
                      className="mc-rail-btn"
                      aria-current={filters.chapter === 'all' ? 'true' : undefined}
                      onClick={() => selectChapter('all')}
                    >
                      <span>全部模型</span>
                      <b>{items.length}</b>
                    </button>
                  </div>
                  {chapters.map((chapter) => {
                    const active = filters.chapter === chapter.key;
                    return (
                      <div className="mc-rail-group" key={chapter.key}>
                        <button
                          type="button"
                          className="mc-rail-btn"
                          aria-current={active ? 'true' : undefined}
                          aria-expanded={chapter.sections.length > 0 ? active : undefined}
                          onClick={() => selectChapter(chapter.key)}
                        >
                          <span>{chapter.label}</span>
                          <b>{chapter.count}</b>
                        </button>
                        {active && chapter.sections.length > 0 && (
                          <div className="mc-rail-subs">
                            {chapter.sections.map((section) => (
                              <button
                                key={section.key}
                                type="button"
                                className="mc-rail-sub"
                                aria-current={filters.section === section.key ? 'true' : undefined}
                                onClick={() => selectSection(section.key)}
                              >
                                <span>{section.label}</span>
                                <b>{section.count}</b>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </aside>

                <div className="mc-main">
                  <div className="mc-mobile-filters">
                    <label>
                      <span className="sr-only">按章节筛选</span>
                      <select
                        aria-label="按章节筛选"
                        value={filters.chapter}
                        onChange={(event) => selectChapter(event.target.value)}
                      >
                        <option value="all">全部章节</option>
                        {chapters.map((chapter) => (
                          <option key={chapter.key} value={chapter.key}>
                            {chapter.short}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="sr-only">按小节筛选</span>
                      <select
                        aria-label="按小节筛选"
                        value={filters.section ?? 'all'}
                        disabled={!activeChapter || activeChapter.sections.length === 0}
                        onChange={(event) =>
                          selectSection(event.target.value === 'all' ? null : event.target.value)
                        }
                      >
                        <option value="all">全部小节</option>
                        {activeChapter?.sections.map((section) => (
                          <option key={section.key} value={section.key}>
                            {compactSectionLabel(section.label)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div
                    className="mc-chip-row"
                    role="group"
                    aria-label="按官能团或类别筛选"
                  >
                    <button
                      type="button"
                      className="mc-chip"
                      aria-pressed={filters.group === 'all'}
                      onClick={() => setFilters((current) => ({ ...current, group: 'all' }))}
                    >
                      全部
                    </button>
                    {groups.map((group) => (
                      <button
                        key={group.name}
                        type="button"
                        className="mc-chip"
                        aria-pressed={filters.group === group.name}
                        onClick={() => setFilters((current) => ({ ...current, group: group.name }))}
                      >
                        {group.name}
                        <span> {group.count}</span>
                      </button>
                    ))}
                  </div>

                  {filtered.length > 0 ? (
                    <div
                      ref={resultsRef}
                      className="mc-results"
                      tabIndex={-1}
                      aria-label="教材分子列表"
                    >
                      {resultGroups.map((group) => (
                        <section key={group.key} className="mc-result-group">
                          <h3 className="mc-group-head">
                            <span className="mc-gh-full">{group.chapterLabel}</span>
                            <span className="mc-gh-short">{group.chapterShort}</span>
                            {group.sectionLabel && (
                              <>
                                {' '}
                                <span className="mc-gh-sep">／</span>{' '}
                                <span className="mc-gh-sec">{group.sectionLabel}</span>
                              </>
                            )}
                            <b>{group.items.length}</b>
                          </h3>
                          {group.items.map((item) => {
                            const isCurrent = currentItem?.id === item.id;
                            const kindTag = tagKindLabel(item);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                className="mc-row"
                                aria-current={isCurrent ? 'true' : undefined}
                                onClick={() => choose(item.id)}
                              >
                                <span className="mc-formula">{item.formula}</span>
                                <span className="mc-name">{item.name}</span>
                                <span className="mc-tags">
                                  {kindTag && (
                                    <span className="mc-tag mc-tag-kind">{kindTag}</span>
                                  )}
                                  {item.functionalGroups.map((group) => (
                                    <span className="mc-tag" key={group}>
                                      {group}
                                    </span>
                                  ))}
                                  {isCurrent && (
                                    <span className="mc-tag mc-tag-current">当前</span>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="mc-empty">
                      <strong>没有找到匹配的模型</strong>
                      <span>换一个名称、化学式或官能团试试</span>
                      <br />
                      <button type="button" onClick={clearFilters}>
                        清除筛选
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <footer className="mc-foot">
                <span>点一下分子，打开它的 3D 模型</span>
                <span className="mc-keys">
                  <kbd>Esc</kbd> 关闭 · 方向键在结果间移动
                </span>
              </footer>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
