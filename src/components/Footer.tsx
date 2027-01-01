import { ArrowUpRight } from 'lucide-react';
import { PAGE_HASH } from '../lib/appRoutes';
import { LogoMark } from './ui';

const FOOTER_LINKS = [
  { href: PAGE_HASH.home, label: '学习总览' },
  { href: PAGE_HASH.lab, label: '3D 诊断台' },
  { href: PAGE_HASH.equations, label: '化学方程式' },
  { href: PAGE_HASH.quiz, label: '即时诊断' },
];

const REFERENCES = [
  { href: 'https://molview.com/', label: 'MolView' },
  { href: 'https://3dmol.csb.pitt.edu/', label: '3Dmol.js' },
  { href: 'https://threejs.org/', label: 'Three.js' },
  { href: 'https://github.com/Ibrahim-debug08/chemforge-3d', label: 'ChemForge 3D' },
];

export function Footer() {
  return (
    <footer className="site-footer" id="about">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand-block">
            <a className="brand brand--footer" href={PAGE_HASH.home} aria-label="构见，返回学习总览">
              <LogoMark className="brand-mark brand-mark--footer" />
              <span className="brand-copy">
                <span className="brand-title">构见</span>
                <span className="brand-subtitle">分子结构 VSEPR 诊断器</span>
              </span>
            </a>
            <p className="footer-statement">
              把抽象的结构，
              <br />
              变成看得见的理解。
            </p>
            <p className="footer-disclaimer">
              首版原型 · 面向高中化学「有机化学基础」与「物质结构与性质」
            </p>
          </div>

          <div className="footer-column">
            <span className="footer-heading">探索</span>
            {FOOTER_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="footer-link">
                {link.label}
              </a>
            ))}
          </div>

          <div className="footer-column">
            <span className="footer-heading">参考与启发</span>
            {REFERENCES.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="footer-link footer-link--external"
              >
                {link.label}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-note">
          <p>
            模型说明：键长、键角采用高中教学近似值；电子云、孤对电子与分子间作用力画面均为概念示意，不代替真实量化计算。
            SF₆ 的 sp³d² 杂化为拓展内容。实际分子存在振动与电子离域，模型不表现这些动态细节。
          </p>
        </div>

        <div className="footer-bottom">
          <span>© 2026 构见 · 分子结构 VSEPR 诊断器 · v1.13.0</span>
          <span>把分子转起来，让理解发生。</span>
        </div>
      </div>
    </footer>
  );
}
