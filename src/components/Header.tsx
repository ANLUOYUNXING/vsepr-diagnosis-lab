import { ArrowUpRight } from 'lucide-react';
import type { MoleculeId } from '../data/molecules';
import { MoleculeSearch } from './MoleculeSearch';
import { LogoMark } from './ui';

const NAV_ITEMS = [
  { href: '#lab', label: '3D 诊断台' },
  { href: '#method', label: '三步诊断法' },
  { href: '#quiz', label: '即时诊断' },
];

interface HeaderProps {
  onOpenMolecule: (id: MoleculeId) => void;
  routeKey: string;
}

export function Header({ onOpenMolecule, routeKey }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="构见 · 分子结构 VSEPR 诊断器，回到顶部">
          <LogoMark className="brand-mark" />
          <span className="brand-copy">
            <span className="brand-title">构见</span>
            <span className="brand-subtitle">分子结构 VSEPR 诊断器</span>
          </span>
        </a>

        <MoleculeSearch onOpenMolecule={onOpenMolecule} resetKey={routeKey} />

        <nav className="main-nav" aria-label="主要导航">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="#lab">
          打开诊断台
          <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
