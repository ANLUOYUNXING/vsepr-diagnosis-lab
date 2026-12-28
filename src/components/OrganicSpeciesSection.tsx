import { useEffect, useRef, useState } from 'react';
import { Rotate3D, RotateCcw } from 'lucide-react';
import { SPECIES_KIND_LABEL, type OrganicSpeciesData } from '../data/organicSpecies';
import { VIEW_MODE_LABEL, type ViewMode } from '../data/molecules';
import { ElementLegend, ModeSwitch } from './ui';
import { MoleculeStage } from './MoleculeStage';
import { SpeciesOverviewCard } from './SpeciesOverviewCard';

function captionFor(species: OrganicSpeciesData, viewMode: ViewMode): string {
  if (viewMode === 'intermolecular') return species.imf?.sceneNote ?? '分子间作用力示意';
  if (viewMode === 'space-filling') return '按范德华半径近似呈现，原子间会有重叠';
  if (viewMode === 'cloud') return '电子云与孤对电子为教学示意，并非量化计算结果';
  return '拖动旋转 · 滚轮缩放 · 双击复位';
}

/**
 * Viewer + generic structure card for a textbook OrganicSpeciesData record.
 * Only views explicitly listed in `availableViews` are offered. The route is
 * wired for species pages; the public catalogue itself is populated in S2+.
 */
export function OrganicSpeciesSection({ species }: { species: OrganicSpeciesData }) {
  const firstView = species.availableViews[0] ?? 'ball-stick';
  const [viewMode, setViewMode] = useState<ViewMode>(firstView);
  const [resetSignal, setResetSignal] = useState(0);
  const [showAngles, setShowAngles] = useState(true);
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showDipole, setShowDipole] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewMode(species.availableViews[0] ?? 'ball-stick');
    setResetSignal((value) => value + 1);
  }, [species.id, species.availableViews]);

  const layersAvailable = viewMode === 'ball-stick' || viewMode === 'cloud';
  const hasAngles = (species.angles?.length ?? 0) > 0;
  const hasLonePairs = (species.lonePairs?.length ?? 0) > 0;
  const hasDipole = Boolean(species.dipole);
  const showAnyToggle = hasAngles || hasLonePairs || hasDipole;
  const toggleClass = (active: boolean) => `toggle-chip${active ? ' is-active' : ''}`;

  return (
    <section
      className="lab-section lab-section--molecule lab-section--species"
      id="species-page"
      aria-labelledby="species-heading"
    >
      <div className="container">
        <div className="molecule-page-topline">
          <a className="molecule-back-link" href="#lab">
            ← 返回全部模型
          </a>
          <span className="molecule-page-crumb">教材模型 · 第 {species.chapter} 章</span>
        </div>

        <div className="section-head">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-number">{SPECIES_KIND_LABEL[species.kind]}</span>
              {species.family}
            </span>
            <h1 className="section-title" id="species-heading">
              {species.name}
            </h1>
            {species.nameStatus?.startsWith('inferred') && (
              <p className="species-name-status-note">
                {species.nameNote ??
                  (species.nameStatus === 'inferred_from_structure'
                    ? '结构推断名：教材此处只给结构式，没有直接写出中文名称。'
                    : '推断名：名称由清单复核推断，教材可能未直接命名。')}
              </p>
            )}
          </div>
          <p className="section-lede">
            {species.summary ??
              `${species.formula} 的交互式三维结构模型${species.availableViews.length > 0 ? `，支持${species.availableViews.map((view) => VIEW_MODE_LABEL[view]).join(' / ')}视图` : ''}。`}
          </p>
        </div>

        <div className="workbench" id="workbench">
          <div className="lab-viewer" ref={viewerRef}>
            <div className="viewer-toolbar">
              <ModeSwitch value={viewMode} onChange={setViewMode} modes={species.availableViews} />
              {showAnyToggle && (
                <div className="layer-toggles" role="group" aria-label="显示图层">
                  {hasAngles && (
                    <button
                      type="button"
                      className={toggleClass(showAngles && layersAvailable)}
                      aria-pressed={showAngles && layersAvailable}
                      disabled={!layersAvailable}
                      title={layersAvailable ? '显示或隐藏键角标注' : '切换到「球棍」或「电子云」模型后可用'}
                      onClick={() => setShowAngles((value) => !value)}
                    >
                      <i className="toggle-dot" aria-hidden="true" />
                      键角
                    </button>
                  )}
                  {hasLonePairs && (
                    <button
                      type="button"
                      className={toggleClass(showLonePairs && layersAvailable)}
                      aria-pressed={showLonePairs && layersAvailable}
                      disabled={!layersAvailable}
                      title={layersAvailable ? '显示或隐藏孤对电子' : '切换到「球棍」或「电子云」模型后可用'}
                      onClick={() => setShowLonePairs((value) => !value)}
                    >
                      <i className="toggle-dot" aria-hidden="true" />
                      孤对电子
                    </button>
                  )}
                  {hasDipole && (
                    <button
                      type="button"
                      className={toggleClass(showDipole && layersAvailable)}
                      aria-pressed={showDipole && layersAvailable}
                      disabled={!layersAvailable}
                      title={layersAvailable ? '显示或隐藏偶极矩方向（δ+ → δ−）' : '切换到「球棍」或「电子云」模型后可用'}
                      onClick={() => setShowDipole((value) => !value)}
                    >
                      <i className="toggle-dot" aria-hidden="true" />
                      偶极矩
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lab-stage stage-wrap">
              <MoleculeStage
                molecule={species}
                viewMode={viewMode}
                showAngles={showAngles && layersAvailable}
                showLonePairs={showLonePairs && layersAvailable}
                showDipole={showDipole && layersAvailable}
                resetSignal={resetSignal}
                variant="lab"
              />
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
              </div>
              <ElementLegend molecule={species} />
              <div className="stage-hint">
                <Rotate3D size={14} aria-hidden="true" />
                拖动旋转 · 滚轮缩放
              </div>
            </div>

            <div className="viewer-caption">
              <span className="viewer-caption-note">
                <i aria-hidden="true" />
                {captionFor(species, viewMode)}
              </span>
              <span className="viewer-caption-aside">高中化学 · 教学近似模型</span>
            </div>
          </div>

          <SpeciesOverviewCard species={species} />
        </div>
      </div>
    </section>
  );
}
