import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Rotate3D, RotateCcw } from 'lucide-react';
import { SPECIES_KIND_LABEL, type OrganicSpeciesData } from '../data/organicSpecies';
import { VIEW_MODE_LABEL, type ViewMode } from '../data/molecules';
import { PAGE_HASH } from '../lib/appRoutes';
import { ElementLegend, ModeSwitch } from './ui';
import { MoleculeStage } from './MoleculeStage';
import { SpeciesOverviewCard } from './SpeciesOverviewCard';

const SkeletalFormula = lazy(() => import('./SkeletalFormula'));

function captionFor(species: OrganicSpeciesData, viewMode: ViewMode): string {
  if (viewMode === 'skeletal') {
    return '键线式：折点与端点代表碳原子，碳上的氢通常省略；杂原子、形式电荷与已确定的构型显式标出';
  }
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
  const hasSkeletal = species.availableViews.includes('skeletal');
  const viewModes = useMemo<ViewMode[]>(
    () =>
      hasSkeletal
        ? ['skeletal', ...species.availableViews.filter((mode) => mode !== 'skeletal')]
        : species.availableViews,
    [hasSkeletal, species.availableViews],
  );
  const firstView = viewModes[0] ?? 'ball-stick';
  const [viewMode, setViewMode] = useState<ViewMode>(firstView);
  const [resetSignal, setResetSignal] = useState(0);
  const [showAngles, setShowAngles] = useState(true);
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showDipole, setShowDipole] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewMode(viewModes[0] ?? 'ball-stick');
    setResetSignal((value) => value + 1);
  }, [species.id, species.availableViews, hasSkeletal]);

  const layersAvailable = viewMode === 'ball-stick' || viewMode === 'cloud';
  const isSkeletal = viewMode === 'skeletal' && hasSkeletal;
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
          <a className="molecule-back-link" href={PAGE_HASH.lab}>
            ← 返回 3D 诊断台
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
              `${species.formula} 的交互式结构模型${viewModes.length > 0 ? `，支持${viewModes.map((view) => VIEW_MODE_LABEL[view]).join(' / ')}视图` : ''}。`}
          </p>
        </div>
        {(species.stereoStatus === 'unspecified' || (species.kind === 'repeat-unit' && species.repeatUnit) || species.kind === 'fragment') && (
          <div className="species-disclosure-notes">
            {species.stereoStatus === 'unspecified' && (
              <p className="species-disclosure-note" role="note">
                <strong>立体化学未指定</strong>
                {species.stereoNote ?? '教材没有指定该分子的手性/顺反构型；这里只展示未指定构型的键线式，不生成三维模型。'}
              </p>
            )}
            {species.kind === 'repeat-unit' && species.repeatUnit && (
              <p className="species-disclosure-note" role="note">
                <strong>重复单元 · 不代表完整高分子</strong>
                {species.repeatUnit.bracketLabel}
                {species.repeatUnit.note ? ` ${species.repeatUnit.note}` : ' 仅表示高分子的重复单元，省略了端基与聚合度。'}
              </p>
            )}
            {species.kind === 'fragment' && (
              <p className="species-disclosure-note" role="note">
                <strong>示意片段 · 不代表完整生物大分子</strong>
                {species.summary || '这里只展示生物大分子的示意片段，不是完整的蛋白质或核酸。'}
              </p>
            )}
          </div>
        )}

        <div className="workbench" id="workbench">
          <div className="lab-viewer" ref={viewerRef}>
            <div className="viewer-toolbar">
              <ModeSwitch value={viewMode} onChange={setViewMode} modes={viewModes} />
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

            <div className={`lab-stage stage-wrap${isSkeletal ? ' lab-stage--skeletal' : ''}`}>
              {isSkeletal ? (
                <Suspense
                  fallback={
                    <div className="skeletal-missing" role="status">
                      正在展开键线式…
                    </div>
                  }
                >
                  <SkeletalFormula id={species.id} name={species.name} />
                </Suspense>
              ) : (
                <>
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
                </>
              )}
            </div>

            <div className="viewer-caption">
              <span className="viewer-caption-note">
                <i aria-hidden="true" />
                {captionFor(species, viewMode)}
              </span>
              <span className="viewer-caption-aside">
                {isSkeletal ? '高中化学 · 结构式' : '高中化学 · 教学近似模型'}
              </span>
            </div>
          </div>

          <SpeciesOverviewCard species={species} />
        </div>
      </div>
    </section>
  );
}
