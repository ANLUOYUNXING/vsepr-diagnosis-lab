import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { type MoleculeId } from '../data/molecules';
import { buildCatalogItems, getCatalogLocationLabel } from '../lib/catalog';
import { searchMolecules } from '../lib/moleculeRoutes';

interface MoleculeSearchProps {
  onOpenMolecule: (id: MoleculeId) => void;
  /** Clear the input whenever the route changes, so a search never lingers as implicit history. */
  resetKey: string;
}

export function MoleculeSearch({ onOpenMolecule, resetKey }: MoleculeSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    // Route changed outside the search box: drop the transient query state.
    setQuery('');
    setOpen(false);
    setActiveIndex(0);
  }, [resetKey]);

  const trimmed = query.trim();
  const suggestions = useMemo(
    () => (trimmed ? searchMolecules(trimmed) : buildCatalogItems()),
    [trimmed],
  );
  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const activeOption = open && suggestions[activeIndex] ? optionId(activeIndex) : undefined;

  const close = () => {
    setOpen(false);
    setActiveIndex(0);
  };

  const choose = (id: MoleculeId) => {
    onOpenMolecule(id);
    setQuery('');
    setOpen(false);
    setActiveIndex(0);
    inputRef.current?.blur();
  };

  const moveActive = (delta: number) => {
    if (suggestions.length === 0) return;
    setActiveIndex((index) => (index + delta + suggestions.length) % suggestions.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      moveActive(1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
        return;
      }
      moveActive(-1);
      return;
    }
    if (event.key === 'Enter') {
      if (!open) return;
      event.preventDefault();
      const pick = suggestions[activeIndex] ?? suggestions[0];
      if (pick) choose(pick.id);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      inputRef.current?.focus();
      return;
    }
    if (event.key === 'Tab') close();
  };

  return (
    <div
      className="site-search"
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <div className="search-field">
        <Search size={16} strokeWidth={2} aria-hidden="true" className="search-field-icon" />
        <input
          ref={inputRef}
          className="search-input"
          type="search"
          name="molecule-library-search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="搜索名称 / 分子式 / 官能团…"
          aria-label="搜索模型库：名称、别名、分子式或官能团"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={activeOption}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            aria-label="清空搜索"
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              setOpen(true);
              inputRef.current?.focus();
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div className="search-panel">
          {suggestions.length > 0 ? (
            <>
              <div className="search-panel-head" aria-live="polite">
                <span>
                  {trimmed ? '找到 ' : '全部 '}
                  <strong>{suggestions.length}</strong>
                  {trimmed ? ' 个相关分子' : ' 个分子'}
                </span>
                <span className="search-panel-scope">名称 / 分子式 / 官能团</span>
              </div>
              <div
                id={listboxId}
                className="search-results"
                role="listbox"
                aria-label="匹配的已有分子"
              >
                {suggestions.map((item, index) => (
                  <button
                    key={item.id}
                    id={optionId(index)}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    className={`search-result${index === activeIndex ? ' is-active' : ''}`}
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerEnter={() => setActiveIndex(index)}
                    onClick={() => choose(item.id)}
                  >
                    <span className="search-result-order">{String(index + 1).padStart(2, '0')}</span>
                    <span className="search-result-main">
                      <strong className="search-result-name">{item.name}</strong>
                      <span className="search-result-formula">{item.formula}</span>
                    </span>
                    <span className="search-result-meta">
                      {item.kind === 'legacy'
                        ? item.family
                        : `${item.kindLabel} · ${getCatalogLocationLabel(item)}`}
                    </span>
                    <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" className="search-result-arrow" />
                  </button>
                ))}
              </div>
              <div className="search-panel-foot">
                <span>选择后进入该分子的专属展示页</span>
                <span className="search-panel-keys">↑↓ 选择 · Enter 打开 · Esc 关闭</span>
              </div>
            </>
          ) : (
            <>
              <div className="search-empty" role="status">
                <strong>没有找到「{trimmed}」</strong>
                <span>试试名称或分子式：水 / H₂O、甲醛 / CH₂O、苯 / C₆H₆</span>
              </div>
              <div className="search-panel-foot">
                <span>只搜索模型库中已有的分子</span>
                <span className="search-panel-keys">Esc 关闭</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
