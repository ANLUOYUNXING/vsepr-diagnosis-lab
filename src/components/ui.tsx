import {
  ELEMENTS,
  VIEW_MODE_LABEL,
  getUniqueElements,
  subscript,
  vseprNotation,
  type MoleculeData,
  type StructureViewData,
  type ViewMode,
} from '../data/molecules';

export const VIEW_MODES: ViewMode[] = ['ball-stick', 'space-filling', 'cloud', 'intermolecular'];

export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      role="img"
      aria-label="构见标志"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect className="logo-bg" width="40" height="40" rx="12" fill="currentColor" />
      <ellipse className="logo-orbit" cx="20" cy="20" rx="14" ry="5.7" transform="rotate(33 20 20)" stroke="#D9F45C" strokeWidth="1.7" />
      <ellipse className="logo-orbit" cx="20" cy="20" rx="14" ry="5.7" transform="rotate(-33 20 20)" stroke="#D9F45C" strokeWidth="1.7" />
      <circle className="logo-core" cx="20" cy="20" r="3.7" fill="#D9F45C" />
      <circle className="logo-electron" cx="30.5" cy="12.2" r="1.7" fill="#F3F0E6" />
    </svg>
  );
}

export function ModeSwitch({
  value,
  onChange,
  hasIntermolecular = true,
  modes,
}: {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  /** Hide the intermolecular view when a species has no reviewed IMF scene. */
  hasIntermolecular?: boolean;
  /** Explicit view capability list (used by organic species). */
  modes?: ViewMode[];
}) {
  const visibleModes = modes ?? (hasIntermolecular ? VIEW_MODES : VIEW_MODES.filter((mode) => mode !== 'intermolecular'));
  return (
    <div className="mode-switch" role="group" aria-label="模型视图">
      {visibleModes.map((mode) => (
        <button
          key={mode}
          type="button"
          className={`mode-button${value === mode ? ' is-active' : ''}`}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
        >
          {VIEW_MODE_LABEL[mode]}
        </button>
      ))}
    </div>
  );
}

export function VseprNotation({
  bondingDomains,
  lonePairCount,
  size = 'md',
}: {
  bondingDomains: number;
  lonePairCount: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const label = vseprNotation(bondingDomains, lonePairCount);
  return (
    <span
      className={`vsepr-notation vsepr-notation--${size}`}
      aria-label={`VSEPR 记号 ${label}`}
      title={`VSEPR 记号：${label}`}
    >
      <span className="vsepr-a">A</span>
      <span className="vsepr-x">X{subscript(bondingDomains)}</span>
      {lonePairCount > 0 && <span className="vsepr-e">E{subscript(lonePairCount)}</span>}
    </span>
  );
}

export function ElementLegend({ molecule }: { molecule: Pick<StructureViewData, 'atoms'> }) {
  const elements = getUniqueElements(molecule);
  return (
    <div className="viewer-legend" aria-label="原子颜色图例">
      {elements.map((element) => (
        <span key={element} className="legend-item">
          <i
            className="legend-swatch"
            style={{ backgroundColor: ELEMENTS[element].color }}
            aria-hidden="true"
          />
          <span>
            {element}
            <span className="legend-name">{ELEMENTS[element].name}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

export function ViewerMeta({
  molecule,
  light = false,
}: {
  molecule: MoleculeData;
  light?: boolean;
}) {
  return (
    <div className={`viewer-meta${light ? ' viewer-meta--light' : ''}`}>
      <span className="viewer-meta-label">诊断中心</span>
      <span className="viewer-meta-atom">{molecule.centerLabel}</span>
      <span className="viewer-meta-divider" aria-hidden="true" />
      <VseprNotation
        bondingDomains={molecule.bondingDomains}
        lonePairCount={molecule.lonePairCount}
        size="sm"
      />
    </div>
  );
}

export function ViewerCaption({
  molecule,
  viewMode,
  showDipole,
  showLonePairs = false,
}: {
  molecule: MoleculeData;
  viewMode: ViewMode;
  showDipole: boolean;
  showLonePairs?: boolean;
}) {
  let note = '拖动旋转 · 滚轮缩放 · 双击复位';
  if (viewMode === 'skeletal') {
    note = '键线式：折点与端点代表碳原子，碳上的氢通常省略；杂原子、形式电荷与已确定的构型显式标出';
  } else if (viewMode === 'space-filling') {
    note = '按范德华半径近似呈现，原子间会有重叠';
  } else if (viewMode === 'cloud') {
    note = '电子云与孤对电子为教学示意，并非量化计算结果';
  } else if (viewMode === 'intermolecular') {
    note = molecule.imf?.sceneNote ?? '分子间作用力示意';
  } else if (showDipole && molecule.dipole) {
    note = '橙色箭头表示偶极矩方向：δ+ → δ−';
  } else if (molecule.id === 'h2o' && showLonePairs) {
    note = '两对孤对分别伸向 H—O—H 平面的前后两侧，与两根 O—H 键构成四面体电子域';
  }
  if (molecule.viewLimits && viewMode !== 'intermolecular' && viewMode !== 'skeletal') {
    note = `${note}；俯仰视角已锁定，可左右拖动旋转`;
  }

  return (
    <div className="viewer-caption">
      <span className="viewer-caption-note">
        <i aria-hidden="true" />
        {note}
      </span>
      <span className="viewer-caption-aside">
        {viewMode === 'skeletal' ? '高中化学 · 结构式' : '高中化学 · 教学近似模型'}
      </span>
    </div>
  );
}
