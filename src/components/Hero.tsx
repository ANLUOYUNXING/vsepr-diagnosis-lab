import { useState } from 'react';
import { ArrowDown, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import {
  HERO_MOLECULE_IDS,
  MOLECULE_BY_ID,
  MOLECULES,
  type MoleculeId,
  type ViewMode,
} from '../data/molecules';
import { MoleculeStage } from './MoleculeStage';
import { ModeSwitch, ViewerMeta } from './ui';

function heroModeNote(moleculeId: MoleculeId, mode: ViewMode): string {
  let baseNote: string;
  if (mode === 'ball-stick') baseNote = '键与键角，一眼看清';
  else if (mode === 'space-filling') baseNote = '感受原子的空间占比';
  else if (mode === 'cloud') baseNote = '电子云为教学示意';
  else {
    baseNote = MOLECULE_BY_ID[moleculeId].imf.type === 'hydrogen'
      ? '虚线：分子间氢键'
      : '虚线：分子间作用力';
  }
  if (MOLECULE_BY_ID[moleculeId].viewLimits && mode !== 'intermolecular') {
    return `${baseNote} · 俯仰已锁定`;
  }
  return baseNote;
}

export function Hero() {
  const [moleculeId, setMoleculeId] = useState<MoleculeId>('h2o');
  const [viewMode, setViewMode] = useState<ViewMode>('ball-stick');
  const [resetSignal, setResetSignal] = useState(0);
  const molecule = MOLECULE_BY_ID[moleculeId];

  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="eyebrow-chip">
            <span className="eyebrow-chip-dot" aria-hidden="true" />
            高中化学 · 交互式 3D 学习工具
          </div>

          <h1 className="hero-title">
            <span className="hero-title-line">把分子，</span>
            <span className="hero-title-line hero-title-second">
              转过来看<span className="hero-period">。</span>
              <svg
                className="hero-underline"
                viewBox="0 0 430 34"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M7 23 C 112 6, 284 31, 423 10" />
              </svg>
            </span>
          </h1>

          <p className="hero-lede">
            <strong>空间想象跟不上？把分子转起来。</strong>
            面向高中「有机化学基础」与「物质结构与性质」，用可旋转的 3D 模型看清电子域、键角与分子间作用力，再一步步完成结构诊断。
          </p>

          <div className="hero-actions">
            <a className="button button--primary" href="#lab">
              <span>打开 3D 诊断台</span>
              <span className="button-icon">
                <ArrowRight size={17} strokeWidth={2.3} aria-hidden="true" />
              </span>
            </a>
            <a className="button button--text" href="#quiz">
              先诊断一道题
              <ArrowDown size={16} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </div>

          <div className="hero-stats" aria-label="内容规模">
            <div className="hero-stat">
              <span className="hero-stat-value">{MOLECULES.length}</span>
              <span className="hero-stat-label">高频分子</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">4</span>
              <span className="hero-stat-label">可视化模型</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">5</span>
              <span className="hero-stat-label">即时诊断题</span>
            </div>
            <span className="hero-stats-note">无需登录 · 即开即用</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-blob" aria-hidden="true" />
          <div className="hero-sticker" aria-hidden="true">
            <Sparkles size={14} />
            看得见，才记得住
          </div>

          <div className="hero-viewer" aria-label="可交互分子模型体验区">
            <div className="hero-viewer-top">
              <div className="hero-molecule-tabs" role="group" aria-label="选择示例分子">
                {HERO_MOLECULE_IDS.map((id) => {
                  const item = MOLECULE_BY_ID[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`hero-molecule-tab${moleculeId === id ? ' is-active' : ''}`}
                      aria-pressed={moleculeId === id}
                      onClick={() => setMoleculeId(id)}
                    >
                      <span>{item.name}</span>
                      <span className="hero-molecule-formula">{item.formula}</span>
                    </button>
                  );
                })}
              </div>
              <span className="hero-live">
                <i aria-hidden="true" />
                LIVE 3D
              </span>
            </div>

            <div className="hero-stage stage-wrap">
              <MoleculeStage
                molecule={molecule}
                viewMode={viewMode}
                showAngles
                showLonePairs
                showDipole={false}
                resetSignal={resetSignal}
                variant="hero"
              />
              <ViewerMeta molecule={molecule} light />
              <button
                type="button"
                className="stage-icon-button hero-reset"
                aria-label="复位分子视角"
                title="复位视角"
                onClick={() => setResetSignal((value) => value + 1)}
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
              <div className="hero-drag-hint">
                <span className="drag-orbit" aria-hidden="true" />
                拖动，转一圈
              </div>
            </div>

            <div className="hero-viewer-bottom">
              <ModeSwitch value={viewMode} onChange={setViewMode} />
              <span className="hero-mode-note">
                <i aria-hidden="true" />
                {heroModeNote(moleculeId, viewMode)}
              </span>
            </div>
          </div>

          <div className="hero-angle-strip" aria-hidden="true">
            <span>孤对越多</span>
            <strong>键角越小</strong>
            <span className="hero-angle-values">CH₄ 109°28′ → NH₃ 107°18′ → H₂O 104°30′</span>
          </div>
        </div>
      </div>
    </section>
  );
}
