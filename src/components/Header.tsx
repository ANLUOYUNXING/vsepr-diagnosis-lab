import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Download, LayoutGrid, Menu, X } from 'lucide-react';
import type { MoleculeId } from '../data/molecules';
import { PAGE_HASH, type AppPage } from '../lib/appRoutes';
import { isDesktopApp } from '../lib/desktopRuntime';
import { DOWNLOAD_LINKS } from '../lib/downloads';
import { MoleculeSearch } from './MoleculeSearch';
import { LogoMark } from './ui';

const NAV_ITEMS: Array<{ page: 'lab' | 'equations' | 'quiz'; href: string; label: string }> = [
  { page: 'lab', href: PAGE_HASH.lab, label: '3D 建模' },
  { page: 'equations', href: PAGE_HASH.equations, label: '化学方程式' },
  { page: 'quiz', href: PAGE_HASH.quiz, label: '知识题库' },
];

const MOBILE_NAV_ITEMS: Array<{ page: AppPage; href: string; label: string; index: string }> = [
  { page: 'home', href: PAGE_HASH.home, label: '学习总览', index: '00' },
  { page: 'lab', href: PAGE_HASH.lab, label: '3D 建模', index: '01' },
  { page: 'equations', href: PAGE_HASH.equations, label: '化学方程式', index: '02' },
  { page: 'quiz', href: PAGE_HASH.quiz, label: '知识题库', index: '03' },
];

interface HeaderProps {
  onOpenMolecule: (id: MoleculeId) => void;
  routeKey: string;
  page: AppPage;
}

export function Header({ onOpenMolecule, routeKey, page }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isHome = page === 'home';
  const desktopApp = isDesktopApp();
  const activeSection = page === 'molecule' ? 'lab' : page;

  useEffect(() => {
    setMenuOpen(false);
  }, [routeKey]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className={`site-header${menuOpen ? ' is-menu-open' : ''}`} ref={headerRef}>
      <div className="container header-inner">
        <a
          className="brand"
          href={PAGE_HASH.home}
          aria-label="构见 · 分子结构 VSEPR 诊断器 · 学习总览"
        >
          <LogoMark className="brand-mark" />
          <span className="brand-copy">
            <span className="brand-title">构见</span>
            <span className="brand-subtitle">分子结构 VSEPR 诊断器</span>
          </span>
        </a>

        <MoleculeSearch onOpenMolecule={onOpenMolecule} resetKey={routeKey} />

        <nav className="main-nav" aria-label="主要导航">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.page;
            return (
              <a
                key={item.href}
                href={item.href}
                className={active ? 'is-active' : undefined}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {isHome && !desktopApp ? (
          <a
            className="header-cta"
            href={DOWNLOAD_LINKS.windowsInstaller}
            target="_blank"
            rel="noreferrer"
            title="下载 Windows 桌面软件"
          >
            下载软件
            <Download size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        ) : isHome ? (
          <a className="header-cta" href={PAGE_HASH.lab}>
            开始探索
            <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
        ) : (
          <a className="header-cta" href={PAGE_HASH.home}>
            学习总览
            <LayoutGrid size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        )}

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? 'mobile-navigation' : undefined}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X size={19} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Menu size={19} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-nav-wrap" id="mobile-navigation">
          <nav className="mobile-nav container" aria-label="移动端主要导航">
            {MOBILE_NAV_ITEMS.map((item) => {
              const active = activeSection === item.page;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`mobile-nav-link${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="mobile-nav-index">{item.index}</span>
                  <span className="mobile-nav-label">{item.label}</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </a>
              );
            })}
            {!desktopApp && (
              <a
                className="mobile-nav-download"
                href={DOWNLOAD_LINKS.windowsInstaller}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <Download size={16} strokeWidth={2.2} aria-hidden="true" />
                <span>下载 Windows 桌面版</span>
                <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
