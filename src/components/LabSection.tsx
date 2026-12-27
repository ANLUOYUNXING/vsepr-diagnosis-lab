import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Lightbulb, Maximize2, Minimize2, Rotate3D, RotateCcw } from 'lucide-react';
import {
  LIBRARY_CATEGORY_LABEL,
  MOLECULES,
  MOLECULE_BY_ID,
  type MoleculeId,
  type ViewMode,
} from '../data/molecules';
import { moleculePageHash } from '../lib/moleculeRoutes';
import { MoleculeStage } from './MoleculeStage';
import { MoleculePageHeading } from './MoleculePageHeading';
import {
  ElementLegend,
  ModeSwitch,
  ViewerCaption,
  ViewerMeta,
  VseprNotation,
} from './ui';

interface LabSectionProps {
  selectedId: MoleculeId;
  onSelect: (id: MoleculeId) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  showAngles: boolean;
  onShowAnglesChange: (visible: boolean) => void;
  showLonePairs: boolean;
  onShowLonePairsChange: (visible: boolean) => void;
  showDipole: boolean;
  onShowDipoleChange: (visible: boolean) => void;
  /** Dedicated molecule page: hide the library and show a page heading + pager instead. */
  standalone?: boolean;
}

export function LabSection({
  selectedId,
  onSelect,
  viewMode,
  onViewModeChange,
  showAngles,
  onShowAnglesChange,
  showLonePairs,
  onShowLonePairsChange,
  showDipole,
  onShowDipoleChange,
  standalone = false,
}: LabSectionProps) {
  const molecule = MOLECULE_BY_ID[selectedId];
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === viewerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (viewer.requestFullscreen) {
        await viewer.requestFullscreen();
      }
    } catch {
      // Fullscreen can be denied by an embedding browser; the viewer stays usable inline.
    }
  };

  const layersAvailable = viewMode === 'ball-stick' || viewMode === 'cloud';
  const hasLonePairs = molecule.lonePairCount > 0;
  const hasDipole = Boolean(molecule.dipole);
  const totalDomains = molecule.bondingDomains + molecule.lonePairCount;
  const currentIndex = MOLECULES.findIndex((item) => item.id === molecule.id);
  const previousMolecule = MOLECULES[(currentIndex - 1 + MOLECULES.length) % MOLECULES.length];
  const nextMolecule = MOLECULES[(currentIndex + 1) % MOLECULES.length];
  const unavailableLayerNote = '切换到「球棍」或「电子云」模型后可用';

  const toggleClass = (active: boolean) => `toggle-chip${active ? ' is-active' : ''}`;

  return (
    <section
      className={`lab-section${standalone ? ' lab-section--molecule' : ''}`}
      id="lab"
      aria-labelledby={standalone ? 'molecule-page-heading' : 'lab-heading'}
    >
      <div className="container">
        {standalone ? (
          <MoleculePageHeading molecule={molecule} />
        ) : (
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-number">3D</span>
                高中化学 · 交互式 3D 学习工具
                <span className="eyebrow-en">VSEPR LAB</span>
              </span>
              <h1 className="section-title" id="lab-heading">
                把分子，
                <br />
                转过来看。
              </h1>
            </div>
            <p className="section-lede">
              空间想象跟不上？把分子转起来。面向高中「有机化学基础」与「物质结构与性质」，拖动、缩放、切换图层，看清电子域、键角与分子间作用力。
            </p>
          </div>
        )}

        <div className="workbench" id="workbench">
          <div className="lab-viewer" ref={viewerRef}>
            <div className="viewer-toolbar">
              <ModeSwitch value={viewMode} onChange={onViewModeChange} />
              <div className="layer-toggles" role="group" aria-label="显示图层">
                <button
                  type="button"
                  className={toggleClass(showAngles && layersAvailable)}
                  aria-pressed={showAngles && layersAvailable}
                  disabled={!layersAvailable}
                  title={layersAvailable ? '显示或隐藏键角标注' : unavailableLayerNote}
                  onClick={() => onShowAnglesChange(!showAngles)}
                >
                  <i className="toggle-dot" aria-hidden="true" />
                  键角
                </button>
                <button
                  type="button"
                  className={toggleClass(showLonePairs && layersAvailable && hasLonePairs)}
                  aria-pressed={showLonePairs && layersAvailable && hasLonePairs}
                  disabled={!layersAvailable || !hasLonePairs}
                  title={
                    !layersAvailable
                      ? unavailableLayerNote
                      : hasLonePairs
                        ? '显示或隐藏孤对电子'
                        : '该中心原子上没有孤对电子'
                  }
                  onClick={() => onShowLonePairsChange(!showLonePairs)}
                >
                  <i className="toggle-dot" aria-hidden="true" />
                  孤对电子
                </button>
                <button
                  type="button"
                  className={toggleClass(showDipole && layersAvailable && hasDipole)}
                  aria-pressed={showDipole && layersAvailable && hasDipole}
                  disabled={!layersAvailable || !hasDipole}
                  title={
                    !layersAvailable
                      ? unavailableLayerNote
                      : hasDipole
                        ? '显示或隐藏偶极矩方向（δ+ → δ−）'
                        : '该分子没有净偶极矩'
                  }
                  onClick={() => onShowDipoleChange(!showDipole)}
                >
                  <i className="toggle-dot" aria-hidden="true" />
                  偶极矩
                </button>
              </div>
            </div>

            <div className="lab-stage stage-wrap">
              <MoleculeStage
                molecule={molecule}
                viewMode={viewMode}
                showAngles={showAngles}
                showLonePairs={showLonePairs}
                showDipole={showDipole}
                resetSignal={resetSignal}
                variant="lab"
              />
              <ViewerMeta molecule={molecule} light />
              <div className="stage-actions">
                <button
                  type="button"
                  className="stage-icon-button"
                  aria-label="复位分子视角"
                  title="复位视角"
                  onClick={() => setResetSignal((value) => value + 1)}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="stage-icon-button"
                  aria-label={isFullscreen ? '退出全屏查看' : '全屏查看分子模型'}
                  title={isFullscreen ? '退出全屏' : '全屏查看'}
                  onClick={toggleFullscreen}
                >
                  {isFullscreen ? (
                    <Minimize2 size={16} aria-hidden="true" />
                  ) : (
                    <Maximize2 size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
              <ElementLegend molecule={molecule} />
              <div className="stage-hint">
                <Rotate3D size={14} aria-hidden="true" />
                拖动旋转 · 滚轮缩放
              </div>
            </div>

            <ViewerCaption
              molecule={molecule}
              viewMode={viewMode}
              showDipole={showDipole && layersAvailable && hasDipole}
              showLonePairs={showLonePairs && layersAvailable && hasLonePairs}
            />
          </div>

          <aside className="diagnosis-card" aria-label={`${molecule.name}的结构诊断单`}>
            <div className="diag-head">
              <span className="diag-title">
                <i aria-hidden="true" />
                结构诊断单
              </span>
              <span className="diag-code">
                DIAG / {molecule.order} · {molecule.level}
              </span>
            </div>

            <div className="diag-hero">
              <div className="diag-hero-main">
                <span className="diag-kicker">VSEPR 预测构型</span>
                <h3 className="diag-shape">
                  {molecule.shape}
                  {molecule.shapeAlias && (
                    <span className="diag-shape-alias">{molecule.shapeAlias}</span>
                  )}
                </h3>
                <span
                  className={`polarity-badge ${
                    molecule.polarity === '极性分子'
                      ? 'polarity-badge--polar'
                      : 'polarity-badge--nonpolar'
                  }`}
                >
                  <i aria-hidden="true" />
                  {molecule.polarity}
                </span>
              </div>
              <div className="vsepr-box">
                <span className="vsepr-box-label">VSEPR 记号</span>
                <VseprNotation
                  bondingDomains={molecule.bondingDomains}
                  lonePairCount={molecule.lonePairCount}
                  size="lg"
                />
              </div>
            </div>

            <div className="domain-row" aria-label="电子域计数">
              <div className="domain-cell">
                <strong>{molecule.bondingDomains}</strong>
                <span>成键域</span>
              </div>
              <div className={`domain-cell${molecule.lonePairCount > 0 ? ' has-lone-pairs' : ''}`}>
                <strong>{molecule.lonePairCount}</strong>
                <span>孤电子对</span>
              </div>
              <div className="domain-cell domain-cell--total">
                <strong>{totalDomains}</strong>
                <span>电子域总数</span>
              </div>
            </div>

            <div className="diag-steps" aria-label="诊断推理过程">
              <div className="diag-step">
                <span className="step-no">01</span>
                <div className="step-content">
                  <span className="step-label">数电子域</span>
                  <strong className="step-title">
                    {molecule.bondingDomains} 个成键域
                    {molecule.lonePairCount > 0
                      ? ` + ${molecule.lonePairCount} 对孤对`
                      : ' + 0 对孤对'}{' '}
                    = {totalDomains} 个电子域
                  </strong>
                  <p className="step-note">{molecule.domainNote}</p>
                </div>
              </div>

              <div className="diag-step">
                <span className="step-no">02</span>
                <div className="step-content">
                  <span className="step-label">定电子对构型</span>
                  <strong className="step-title">{molecule.electronGeometry}</strong>
                  <p className="step-note">孤对和成键域一起参与排斥，先确定电子域的空间排布。</p>
                </div>
              </div>

              <div className="diag-step">
                <span className="step-no">03</span>
                <div className="step-content">
                  <span className="step-label">去孤对，看分子构型</span>
                  <strong className="step-title">
                    {molecule.shape}
                    {molecule.shapeAlias ? `（${molecule.shapeAlias}）` : ''}
                  </strong>
                  <p className="step-note">{molecule.shapeNote}</p>
                </div>
              </div>
            </div>

            <div className="fact-grid">
              <div className="fact">
                <span>杂化方式</span>
                <strong>{molecule.hybridization}</strong>
              </div>
              <div className="fact">
                <span>特征键角</span>
                <strong>{molecule.angle}</strong>
              </div>
              <div className="fact fact--wide">
                <span>分子间作用力</span>
                <strong>{molecule.imf.short}</strong>
              </div>
            </div>

            <div className="takeaway">
              <Lightbulb size={17} strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>答题抓手</strong>
                <p>{molecule.takeaway}</p>
              </div>
            </div>

            {!standalone && (
              <a
                className="molecule-permalink"
                href={moleculePageHash(molecule.id)}
                aria-label={`单独打开「${molecule.name}」的专属展示页`}
              >
                <span>单独打开「{molecule.name}」的专属展示页</span>
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
          </aside>
        </div>


        {!standalone && (
          <div className="molecule-library">
            <div className="library-top">
              <div className="library-title">
                <span>选择分子</span>
                <span className="library-hint">点一下，模型与诊断同步更新</span>
              </div>
              <div className="library-legend" aria-label="分子分类图例">
                <span>
                  <i className="tab-category-dot tab-category-dot--organic" aria-hidden="true" />
                  有机化学基础
                </span>
                <span>
                  <i className="tab-category-dot tab-category-dot--structure" aria-hidden="true" />
                  物质结构与性质
                </span>
              </div>
            </div>

            <div className="library-grid" role="group" aria-label="选择要诊断的分子">
              {MOLECULES.map((item) => {
                const active = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`molecule-tab${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => onSelect(item.id)}
                    title={`${item.name} ${item.formula} · ${LIBRARY_CATEGORY_LABEL[item.category]}`}
                  >
                    <span className="tab-order">{item.order}</span>
                    <span className="tab-main">
                      <span className="tab-formula">{item.formula}</span>
                      <span className="tab-name">{item.name}</span>
                    </span>
                    <i
                      className={`tab-category-dot tab-category-dot--${item.category}`}
                      aria-hidden="true"
                    />
                    <span className="sr-only">{LIBRARY_CATEGORY_LABEL[item.category]}</span>
                  </button>
                );
              })}
            </div>
              </div>
        )}

        {standalone && (
          <nav className="molecule-pager" aria-label="浏览其他分子">
            <a className="molecule-pager-link" href={moleculePageHash(previousMolecule.id)}>
              <span className="molecule-pager-dir">← 上一个</span>
              <span className="molecule-pager-name">
                {previousMolecule.name} <span>{previousMolecule.formula}</span>
              </span>
            </a>
            <a className="molecule-pager-all" href="#lab">
              全部 {MOLECULES.length} 个模型
            </a>
            <a
              className="molecule-pager-link molecule-pager-link--next"
              href={moleculePageHash(nextMolecule.id)}
            >
              <span className="molecule-pager-dir">下一个 →</span>
              <span className="molecule-pager-name">
                {nextMolecule.name} <span>{nextMolecule.formula}</span>
              </span>
            </a>
          </nav>
        )}
      </div>
    </section>
  );
}
