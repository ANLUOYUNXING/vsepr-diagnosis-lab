import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { ELEMENTS, type ElementSymbol } from '../data/molecules';
import { PAGE_HASH } from '../lib/appRoutes';
import {
  LEGACY_GROUP_KEY,
  buildCatalogItems,
  catalogChapterKey,
  getCatalogChapters,
  getCatalogLocationLabel,
  type CatalogItem,
} from '../lib/catalog';
import { moleculePageHash, searchMolecules } from '../lib/moleculeRoutes';
import { BackLink } from './BackLink';
import './LabHubPage.css';

const CATALOG = buildCatalogItems();
const CHAPTER_VIEWS = getCatalogChapters(CATALOG);
const RESULT_LIMIT = 12;

const QUICK_SEARCHES = ['H₂O', 'NH₃', 'CH₄', 'C₂H₄', 'C₆H₆', '乙醇', '乙酸'];
const SWATCH_ELEMENTS: ElementSymbol[] = ['O', 'N', 'C', 'H', 'F', 'Cl', 'S', 'Br'];
const THEME_SWATCHES = [
  { name: '墨绿', color: '#12241d' },
  { name: '纸白', color: '#f3f0e6' },
  { name: '青柠', color: '#d9f45c' },
  { name: '珊瑚', color: '#ef6a4c' },
  { name: '靛蓝', color: '#4c72e8' },
];

function readableInkOn(hex: string): string {
  const channels = [1, 3, 5]
    .map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  const darkInk = 0.018;
  const lightInk = 0.96;
  const darkContrast = (luminance + 0.05) / (darkInk + 0.05);
  const lightContrast = (lightInk + 0.05) / (luminance + 0.05);
  return lightContrast > darkContrast ? '#fffaf0' : '#12241d';
}

function resultMeta(item: CatalogItem): string {
  if (item.kind === 'legacy') return item.family;
  const group = item.functionalGroups[0];
  return `${item.family}${group && group !== item.family ? ` · ${group}` : ''}`;
}

interface LabHubPageProps {
  onOpenMolecule: (id: string) => void;
}

export function LabHubPage({ onOpenMolecule }: LabHubPageProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [chapterKey, setChapterKey] = useState(
    CHAPTER_VIEWS.find((chapter) => chapter.key === LEGACY_GROUP_KEY)?.key ??
      CHAPTER_VIEWS[0]?.key ??
      '',
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  const trimmed = query.trim();
  const allMatches = useMemo(() => (trimmed ? searchMolecules(trimmed) : []), [trimmed]);
  const visibleMatches = allMatches.slice(0, RESULT_LIMIT);
  const activeChapter = CHAPTER_VIEWS.find((chapter) => chapter.key === chapterKey) ?? CHAPTER_VIEWS[0];
  const chapterItems = useMemo(
    () => (activeChapter ? CATALOG.filter((item) => catalogChapterKey(item) === activeChapter.key) : []),
    [activeChapter],
  );

  useEffect(() => {
    const container = resultsRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>(`[data-result-index="${activeIndex}"]`);
    if (!active) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    if (activeRect.top < containerRect.top) container.scrollTop -= containerRect.top - activeRect.top;
    if (activeRect.bottom > containerRect.bottom) {
      container.scrollTop += activeRect.bottom - containerRect.bottom;
    }
  }, [activeIndex, trimmed]);

  const clearSearch = () => {
    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const useQuickSearch = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && visibleMatches.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % visibleMatches.length);
      return;
    }
    if (event.key === 'ArrowUp' && visibleMatches.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + visibleMatches.length) % visibleMatches.length);
      return;
    }
    if (event.key === 'Enter' && visibleMatches.length > 0) {
      event.preventDefault();
      const pick = visibleMatches[activeIndex] ?? visibleMatches[0];
      if (pick) onOpenMolecule(pick.id);
      return;
    }
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      clearSearch();
    }
  };

  return (
    <div className="lab-hub-page">
      <section className="lab-hub-hero" aria-labelledby="lab-hub-heading">
        <div className="container">
          <div className="lab-hub-topbar">
            <BackLink href={PAGE_HASH.home}>返回学习总览</BackLink>
            <span className="lab-hub-crumb">01 / 3D 诊断台 · 模型检索</span>
          </div>

          <div className="lab-hub-intro">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-number">01</span>
                3D 诊断台
                <span className="eyebrow-en">MODEL FINDER</span>
              </span>
              <h1 className="section-title lab-hub-title" id="lab-hub-heading">
                先找到分子，
                <br />
                <span className="lab-hub-title-accent">再把它转过来。</span>
              </h1>
            </div>
            <p className="section-lede lab-hub-lede">
              先在这里找到分子，再进入 3D 模型。输入名称、分子式或官能团，或者从下面的教材目录里挑选，去看电子域、键角与极性。
            </p>
          </div>
        </div>
      </section>

      <section className="lab-hub-search-section" aria-label="分子搜索与目录">
        <div className="container">
          <div className="lab-hub-search-window">
            <div className="lab-hub-search-label">
              <span className="lab-hub-search-label-main">
                <Search size={15} strokeWidth={2.2} aria-hidden="true" />
                分子检索窗口
              </span>
              <span className="lab-hub-search-label-en">MODEL FINDER / {CATALOG.length} MODELS</span>
            </div>

            <div className="lab-hub-search-field">
              <Search className="lab-hub-search-icon" size={25} strokeWidth={2} aria-hidden="true" />
              <input
                ref={inputRef}
                id="lab-hub-search-input"
                className="lab-hub-search-input"
                type="search"
                name="lab-hub-molecule-search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="搜索名称、分子式或官能团…"
                aria-label={`搜索 ${CATALOG.length} 个分子模型：名称、分子式或官能团`}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={Boolean(trimmed && visibleMatches.length > 0)}
                aria-controls={trimmed && visibleMatches.length > 0 ? listboxId : undefined}
                aria-activedescendant={
                  trimmed && visibleMatches[activeIndex] ? optionId(activeIndex) : undefined
                }
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
              />
              {query && (
                <button type="button" className="lab-hub-search-clear" aria-label="清空搜索" onClick={clearSearch}>
                  <X size={15} strokeWidth={2.3} aria-hidden="true" />
                  <span>清空</span>
                </button>
              )}
            </div>

            <div className="lab-hub-search-meta">
              <div className="lab-hub-quick" role="group" aria-label="快捷搜索">
                <span className="lab-hub-quick-label">试试</span>
                {QUICK_SEARCHES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="lab-hub-quick-button"
                    onClick={() => useQuickSearch(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <span className="lab-hub-ready">
                {CATALOG.length} 个模型已就绪
              </span>
            </div>

            {trimmed && (
              <div className="lab-hub-results-wrap">
                <div className="lab-hub-results-head" role="status" aria-live="polite">
                  <span>
                    {allMatches.length > 0 ? (
                      <>
                        找到 <strong>{allMatches.length}</strong> 个匹配模型
                      </>
                    ) : (
                      '没有找到匹配的模型'
                    )}
                  </span>
                  {allMatches.length > RESULT_LIMIT ? (
                    <span>先显示前 {RESULT_LIMIT} 个 · 继续输入可缩小范围</span>
                  ) : allMatches.length > 0 ? (
                    <span>↑↓ 切换 · Enter 打开模型</span>
                  ) : null}
                </div>

                {visibleMatches.length > 0 ? (
                  <div
                    ref={resultsRef}
                    id={listboxId}
                    className="lab-hub-results"
                    role="listbox"
                    aria-label="匹配的分子模型"
                  >
                    {visibleMatches.map((item, index) => {
                      const active = index === activeIndex;
                      return (
                        <a
                          key={item.id}
                          id={optionId(index)}
                          data-result-index={index}
                          className={`lab-hub-result${active ? ' is-active' : ''}`}
                          href={moleculePageHash(item.id)}
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setActiveIndex(index)}
                        >
                          <span className="lab-hub-result-formula">{item.formula}</span>
                          <span className="lab-hub-result-text">
                            <strong>{item.name}</strong>
                            <small>
                              {getCatalogLocationLabel(item)} · {resultMeta(item)}
                            </small>
                          </span>
                          <span className="lab-hub-result-open">
                            打开模型
                            <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                          </span>
                        </a>
                      );
                    })}
                  </div>
                ) : (
                  <div className="lab-hub-empty" role="status">
                    <strong>没有找到「{trimmed}」</strong>
                    <p>换个名称、分子式或官能团试试；也可以从下面的教材目录按章寻找。</p>
                    <button type="button" onClick={clearSearch}>
                      清空搜索
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lab-hub-lower">
            <section className="lab-hub-directory" aria-labelledby="lab-hub-directory-title">
              <div className="lab-hub-panel-head">
                <div>
                  <span className="lab-hub-panel-kicker">教材分子目录 / DIRECTORY</span>
                  <h2 id="lab-hub-directory-title">按章找分子</h2>
                </div>
                <span className="lab-hub-panel-count">共 {CATALOG.length} 个模型</span>
              </div>

              <div className="lab-hub-chapter-tabs" role="group" aria-label="按章节浏览模型">
                {CHAPTER_VIEWS.map((chapter) => {
                  const active = chapter.key === activeChapter?.key;
                  return (
                    <button
                      key={chapter.key}
                      type="button"
                      className={`lab-hub-chapter-tab${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => setChapterKey(chapter.key)}
                    >
                      <span>{chapter.short}</span>
                      <b>{chapter.count}</b>
                    </button>
                  );
                })}
              </div>

              {activeChapter && (
                <>
                  <div className="lab-hub-directory-meta">
                    <strong>{activeChapter.label}</strong>
                    <span>
                      {activeChapter.count} 个模型
                      {activeChapter.sections.length > 0
                        ? ` · ${activeChapter.sections.length} 个小节`
                        : ''}
                    </span>
                  </div>
                  <div
                    className="lab-hub-directory-grid"
                    id="lab-hub-directory-items"
                    aria-label={`${activeChapter.label}模型目录`}
                    aria-live="polite"
                  >
                    {chapterItems.map((item) => (
                      <a className="lab-hub-dir-item" href={moleculePageHash(item.id)} key={item.id}>
                        <span className="lab-hub-dir-formula">{item.formula}</span>
                        <span className="lab-hub-dir-main">
                          <strong>{item.name}</strong>
                          <small>
                            {item.kind === 'legacy'
                              ? item.family
                              : item.functionalGroups.join(' · ') || item.family}
                          </small>
                        </span>
                        <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </>
              )}
            </section>

            <aside className="lab-hub-palette" aria-labelledby="lab-hub-palette-title">
              <span className="lab-hub-panel-kicker">色彩索引 / COLOR KEY</span>
              <h2 id="lab-hub-palette-title">元素配色</h2>
              <p className="lab-hub-palette-note">与 3D 模型里的原子颜色同步。</p>

              <ul className="lab-hub-swatches" aria-label="模型元素配色">
                {SWATCH_ELEMENTS.map((symbol) => {
                  const element = ELEMENTS[symbol];
                  return (
                    <li className="lab-hub-swatch" key={symbol}>
                      <span
                        className="lab-hub-swatch-chip"
                        aria-hidden="true"
                        style={{
                          backgroundColor: element.color,
                          color: readableInkOn(element.color),
                        }}
                      >
                        {symbol}
                      </span>
                      <span className="lab-hub-swatch-copy">
                        <strong>{element.name}</strong>
                        <small>{element.color}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="lab-hub-theme-strip">
                <span>界面主题</span>
                <div
                  className="lab-hub-theme-dots"
                  role="img"
                  aria-label="界面主题配色：墨绿、纸白、青柠、珊瑚、靛蓝"
                >
                  {THEME_SWATCHES.map((swatch) => (
                    <i
                      key={swatch.name}
                      style={{ backgroundColor: swatch.color }}
                      title={`${swatch.name} ${swatch.color}`}
                    />
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
