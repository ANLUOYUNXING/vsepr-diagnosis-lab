import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { PAGE_HASH } from '../lib/appRoutes';
import { BackLink } from './BackLink';
import './EquationSection.css';

/** Entry page for the upcoming chemical-equations experience. */
export function EquationSection() {
  return (
    <section className="equations-section" id="equations" aria-labelledby="equations-heading">
      <div className="container">
        <BackLink href={PAGE_HASH.home} tone="light">
          返回学习总览
        </BackLink>

        <div className="equations-layout">
          <div className="equations-copy">
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow-number">02</span>
              化学方程式
              <span className="eyebrow-en">CHEMICAL EQUATIONS</span>
            </span>
            <h1 className="section-title section-title--light equations-title" id="equations-heading">
              化学方程式
            </h1>
            <span className="equations-status">
              <FlaskConical size={14} strokeWidth={2} aria-hidden="true" />
              即将上线
            </span>
            <p className="equations-coming">敬请期待</p>
            <p className="equations-lede">
              新的化学方程式学习板块正在准备中。准备好之后，这里会成为一个独立的化学方程式空间。
            </p>
            <a className="equations-next-link" href={PAGE_HASH.lab}>
              先去 3D 诊断台看看
              <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </div>

          <div className="equations-visual" aria-hidden="true">
            <span className="equations-big-02">02</span>
            <div className="equations-board">
              <span className="equations-board-kicker">REACTION PREVIEW / 02</span>
              <div className="equations-board-formula">
                <span>2H₂</span>
                <i>+</i>
                <span>O₂</span>
                <span className="equations-board-arrow">
                  <small>点燃</small>
                  <b>→</b>
                </span>
                <span>2H₂O</span>
              </div>
              <div className="equations-board-foot">
                <span>
                  <i />
                  反应物
                </span>
                <span>条件</span>
                <span>生成物</span>
              </div>
            </div>
            <span className="equations-float equations-float--one">配平</span>
            <span className="equations-float equations-float--two">2 : 1 : 2</span>
          </div>
        </div>
      </div>
    </section>
  );
}
