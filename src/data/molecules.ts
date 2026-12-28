export type ElementSymbol = 'H' | 'C' | 'N' | 'O' | 'F' | 'B' | 'S' | 'Cl' | 'Br' | 'I' | 'P' | 'Si';

export type Vec3 = [number, number, number];

export type ViewMode = 'skeletal' | 'ball-stick' | 'space-filling' | 'cloud' | 'intermolecular';

/**
 * Legacy name kept for compatibility. Catalogue ids are plain strings so that
 * textbook batches do not have to edit a handwritten union for every species;
 * the data gate and the runtime lookup enforce uniqueness/existence instead.
 */
export type MoleculeId = string;

export interface ElementInfo {
  name: string;
  color: string;
  cloudColor: string;
  bondColor: string;
  /** Radius used in the ball-and-stick model. */
  ballRadius: number;
  /** Van der Waals radius used in the space-filling and electron-cloud models. */
  vdwRadius: number;
}

export const ELEMENTS: Record<ElementSymbol, ElementInfo> = {
  H: {
    name: '氢',
    color: '#F6F1E5',
    cloudColor: '#F0FFD0',
    bondColor: '#DCD8CC',
    ballRadius: 0.29,
    vdwRadius: 1.2,
  },
  C: {
    name: '碳',
    color: '#3C4F46',
    cloudColor: '#67DDB4',
    bondColor: '#83968B',
    ballRadius: 0.5,
    vdwRadius: 1.7,
  },
  N: {
    name: '氮',
    color: '#446BE0',
    cloudColor: '#7D9EFF',
    bondColor: '#738FE6',
    ballRadius: 0.47,
    vdwRadius: 1.55,
  },
  O: {
    name: '氧',
    color: '#EE6549',
    cloudColor: '#FF8E74',
    bondColor: '#F0866F',
    ballRadius: 0.47,
    vdwRadius: 1.52,
  },
  F: {
    name: '氟',
    color: '#6BC97D',
    cloudColor: '#94EFA4',
    bondColor: '#95D5A2',
    ballRadius: 0.41,
    vdwRadius: 1.47,
  },
  B: {
    name: '硼',
    color: '#F0B348',
    cloudColor: '#FFD37A',
    bondColor: '#E9BD6A',
    ballRadius: 0.52,
    vdwRadius: 1.92,
  },
  S: {
    name: '硫',
    color: '#E8C64B',
    cloudColor: '#FFE27A',
    bondColor: '#E3C574',
    ballRadius: 0.58,
    vdwRadius: 1.8,
  },
  Cl: {
    name: '氯',
    color: '#2FAF65',
    cloudColor: '#7CE6A0',
    bondColor: '#7DD69A',
    ballRadius: 0.44,
    vdwRadius: 1.75,
  },
  Br: {
    name: '溴',
    color: '#A94D2E',
    cloudColor: '#D9926F',
    bondColor: '#C98A6D',
    ballRadius: 0.5,
    vdwRadius: 1.85,
  },
  I: {
    name: '碘',
    color: '#8A4BC2',
    cloudColor: '#C39AE6',
    bondColor: '#B18BD0',
    ballRadius: 0.58,
    vdwRadius: 1.98,
  },
  P: {
    name: '磷',
    color: '#E97724',
    cloudColor: '#FFB36B',
    bondColor: '#F2A26D',
    ballRadius: 0.52,
    vdwRadius: 1.8,
  },
  Si: {
    name: '硅',
    color: '#7D8C93',
    cloudColor: '#B8CAD1',
    bondColor: '#C4D2D7',
    ballRadius: 0.58,
    vdwRadius: 2.1,
  },
};

export interface Atom {
  element: ElementSymbol;
  position: Vec3;
  /** Optional nonzero formal charge for charge-separated Lewis forms (e.g. nitro N+/O−). */
  formalCharge?: number;
}

export interface Bond {
  a: number;
  b: number;
  order: 1 | 2 | 3;
}

export interface LonePair {
  direction: Vec3;
  /** Optional for legacy data: the atom carrying this lone pair. Falls back to the molecule's single center. */
  centerAtomIndex?: number;
}

export interface AromaticRing {
  /** Atom indices around the delocalised ring (used for validation and aromatic-atom valence). */
  atomIndices: number[];
  /** Centre of the ring in the same coordinates as the atom positions. */
  center: Vec3;
  /** Plane normal; defaults to +Z when omitted. */
  normal?: Vec3;
  /** Radius of the drawn torus, not the atom-centre radius. */
  radius: number;
}

export interface AngleMark {
  a: number;
  b: number;
  c: number;
  value: string;
  radius?: number;
  /** Only needed for 180° angles, where the arc plane is not uniquely defined. */
  normal?: Vec3;
}

export interface Dipole {
  from: Vec3;
  to: Vec3;
}

export interface Highlight {
  text: string;
  position: Vec3;
  tone: 'amber' | 'lime';
}

export interface IntermolecularCopy {
  /** Rotation around the z-axis, in degrees. */
  rotation: number;
  /** Pivot point in the molecule's own coordinates. */
  origin: Vec3;
  /** Where that pivot lands in the scene. */
  target: Vec3;
}

export interface IntermolecularContact {
  /** [copyIndex, atomIndex] at each end of a dashed contact. */
  from: [0 | 1, number];
  to: [0 | 1, number];
}

export interface IntermolecularScene {
  copies: [IntermolecularCopy, IntermolecularCopy];
  /** Contacts are drawn in order; the first one carries imf.contactLabel. */
  contacts: IntermolecularContact[];
}

export interface IntermolecularForce {
  type: 'hydrogen' | 'dipole' | 'dispersion';
  short: string;
  detail: string;
  contactLabel: string;
  sceneNote: string;
  /** Declarative two-copy scene used by the intermolecular view. */
  scene: IntermolecularScene;
}

export interface ViewLimits {
  /** Polar angle from +Y, in radians. Keeps a clear teaching view for pyramidal molecules. */
  minPolarAngle: number;
  maxPolarAngle: number;
}

/**
 * Structural subset shared by the legacy VSEPR molecules and organic species.
 * It is everything the 3D stage needs; teaching/diagnostic fields live in the
 * VSEPR-specific record or in an OrganicSpecies record.
 */
export interface StructureViewData {
  id: string;
  name: string;
  formula: string;
  atoms: Atom[];
  bonds: Bond[];
  angles?: AngleMark[];
  lonePairs?: LonePair[];
  /** Legacy single-centre fallback for lone-pair placement. */
  centerAtomIndex?: number;
  dipole?: Dipole;
  highlight?: Highlight;
  cameraDirection?: Vec3;
  viewLimits?: ViewLimits;
  imf?: IntermolecularForce;
  aromaticRings?: AromaticRing[];
}

export interface MoleculeData {
  id: MoleculeId;
  order: string;
  name: string;
  formula: string;
  category: 'organic' | 'structure';
  level: '基础' | '高频' | '易错' | '拓展';
  centerAtomIndex: number;
  centerLabel: string;
  centerElement: ElementSymbol;
  bondingDomains: number;
  lonePairCount: number;
  electronGeometry: string;
  shape: string;
  shapeAlias?: string;
  hybridization: string;
  angle: string;
  polarity: '极性分子' | '非极性分子';
  atoms: Atom[];
  bonds: Bond[];
  lonePairs: LonePair[];
  angles: AngleMark[];
  dipole?: Dipole;
  highlight?: Highlight;
  /** Optional camera direction for a clearer default view of a specific geometry. */
  cameraDirection?: Vec3;
  /** Optional pitch limits so rear atoms cannot visually overlap the lone pair in NH3. */
  viewLimits?: ViewLimits;
  domainNote: string;
  shapeNote: string;
  takeaway: string;
  imf: IntermolecularForce;
  isMultiCenter?: boolean;
  aromaticRings?: AromaticRing[];
}

export const LIBRARY_CATEGORY_LABEL = {
  organic: '有机化学基础',
  structure: '物质结构与性质',
} as const;

export const VIEW_MODE_LABEL: Record<ViewMode, string> = {
  skeletal: '键线式',
  'ball-stick': '球棍',
  'space-filling': '空间填充',
  cloud: '电子云',
  intermolecular: '分子间',
};

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export const subscript = (value: number): string =>
  String(value)
    .split('')
    .map((digit) => SUBSCRIPT_DIGITS[digit] ?? digit)
    .join('');

export const vseprNotation = (x: number, e: number): string =>
  `A${x > 0 ? `X${subscript(x)}` : ''}${e > 0 ? `E${subscript(e)}` : ''}`;

/*
 * Coordinates are in ångström-like teaching units.
 * Bond lengths and angles are rounded to values commonly used in high-school chemistry.
 * Hydrogen atoms use indices after the heavy atoms unless noted in a comment.
 */
export const MOLECULES: MoleculeData[] = [
  {
    id: 'ch4',
    order: '01',
    name: '甲烷',
    formula: 'CH₄',
    category: 'organic',
    level: '基础',
    centerAtomIndex: 0,
    centerLabel: 'C',
    centerElement: 'C',
    bondingDomains: 4,
    lonePairCount: 0,
    electronGeometry: '正四面体形',
    shape: '正四面体形',
    hybridization: 'sp³',
    angle: '109°28′',
    polarity: '非极性分子',
    atoms: [
      { element: 'C', position: [0, 0, 0] },
      { element: 'H', position: [0.629, 0.629, 0.629] },
      { element: 'H', position: [0.629, -0.629, -0.629] },
      { element: 'H', position: [-0.629, 0.629, -0.629] },
      { element: 'H', position: [-0.629, -0.629, 0.629] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
      { a: 0, b: 4, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 2, value: '109°28′', radius: 0.62 }],
    domainNote: 'C 有 4 个 C—H σ 成键域，没有孤电子对，共 4 个电子域。',
    shapeNote: '4 个电子域全是成键域，分子构型与电子对构型一致：正四面体形。',
    takeaway: '没有孤对“捣乱”，4 个电子域均匀排布，就是 109°28′ 的正四面体。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: 'CH₄ 是非极性分子，分子间主要靠色散力（范德华力的一种）聚集，没有氢键。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻甲烷分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-1.219, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [1.219, 0, 0] },
        ],
        contacts: [{ from: [0, 1], to: [1, 1] }],
      },
    },
  },
  {
    id: 'c2h4',
    order: '02',
    name: '乙烯',
    formula: 'C₂H₄',
    category: 'organic',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'C₁',
    centerElement: 'C',
    bondingDomains: 3,
    lonePairCount: 0,
    electronGeometry: '平面三角形',
    shape: '平面三角形',
    shapeAlias: '分子整体共平面',
    hybridization: 'sp²',
    angle: '理想 120°',
    polarity: '非极性分子',
    atoms: [
      { element: 'C', position: [-0.67, 0, 0] },
      { element: 'C', position: [0.67, 0, 0] },
      { element: 'H', position: [-1.21, 0.935, 0] },
      { element: 'H', position: [-1.21, -0.935, 0] },
      { element: 'H', position: [1.21, 0.935, 0] },
      { element: 'H', position: [1.21, -0.935, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
      { a: 1, b: 4, order: 1 },
      { a: 1, b: 5, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 2, value: '120°', radius: 0.63, normal: [0, 0, 1] }],
    domainNote:
      '以 C₁ 为中心：2 个 C—H σ 键 + 1 个 C=C 双键（按 1 个成键域计），共 3 个电子域。',
    shapeNote: '每个 C 都是平面三角形，两个碳及 4 个 H 共平面。',
    takeaway:
      '双键只算 1 个成键域。C₁ 周围 3 个电子域，sp² 杂化；理想键角 120°（实测 H—C—H 约 117°24′，C—C—H 约 121°18′）。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: '乙烯是非极性分子，分子间主要存在色散力；C=C 双键的极性很弱且相互抵消。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻乙烯分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-1.8, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [1.8, 0, 0] },
        ],
        contacts: [{ from: [0, 5], to: [1, 4] }],
      },
    },
    isMultiCenter: true,
  },
  {
    id: 'c2h2',
    order: '03',
    name: '乙炔',
    formula: 'C₂H₂',
    category: 'organic',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'C₁',
    centerElement: 'C',
    bondingDomains: 2,
    lonePairCount: 0,
    electronGeometry: '直线形',
    shape: '直线形',
    shapeAlias: '4 个原子共直线',
    hybridization: 'sp',
    angle: '180°',
    polarity: '非极性分子',
    atoms: [
      { element: 'C', position: [-0.6, 0, 0] },
      { element: 'C', position: [0.6, 0, 0] },
      { element: 'H', position: [-1.66, 0, 0] },
      { element: 'H', position: [1.66, 0, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 3 },
      { a: 0, b: 2, order: 1 },
      { a: 1, b: 3, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 2, value: '180°', radius: 0.7, normal: [0, 0, 1] }],
    domainNote:
      '以 C₁ 为中心：1 个 C—H σ 键 + 1 个 C≡C 三键（按 1 个成键域计），共 2 个电子域。',
    shapeNote: '两个电子域夹角 180°，H—C≡C—H 四个原子共直线。',
    takeaway: '三键只算 1 个成键域。C₁ 周围 2 个电子域，sp 杂化，直线形。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: '乙炔是非极性分子，分子间主要靠色散力；直线形结构让分子可以靠得较近。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻乙炔分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-2.25, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [2.25, 0, 0] },
        ],
        contacts: [{ from: [0, 3], to: [1, 3] }],
      },
    },
    isMultiCenter: true,
  },
  {
    id: 'c6h6',
    order: '04',
    name: '苯',
    formula: 'C₆H₆',
    category: 'organic',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'C₁',
    centerElement: 'C',
    bondingDomains: 3,
    lonePairCount: 0,
    electronGeometry: '平面三角形',
    shape: '平面正六边形',
    shapeAlias: '12 个原子共平面',
    hybridization: 'sp²',
    angle: '120°',
    polarity: '非极性分子',
    atoms: [
      { element: 'C', position: [1.39, 0, 0] },
      { element: 'C', position: [0.695, 1.2038, 0] },
      { element: 'C', position: [-0.695, 1.2038, 0] },
      { element: 'C', position: [-1.39, 0, 0] },
      { element: 'C', position: [-0.695, -1.2038, 0] },
      { element: 'C', position: [0.695, -1.2038, 0] },
      { element: 'H', position: [2.47, 0, 0] },
      { element: 'H', position: [1.235, 2.1391, 0] },
      { element: 'H', position: [-1.235, 2.1391, 0] },
      { element: 'H', position: [-2.47, 0, 0] },
      { element: 'H', position: [-1.235, -2.1391, 0] },
      { element: 'H', position: [1.235, -2.1391, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 1, b: 2, order: 1 },
      { a: 2, b: 3, order: 1 },
      { a: 3, b: 4, order: 1 },
      { a: 4, b: 5, order: 1 },
      { a: 5, b: 0, order: 1 },
      { a: 0, b: 6, order: 1 },
      { a: 1, b: 7, order: 1 },
      { a: 2, b: 8, order: 1 },
      { a: 3, b: 9, order: 1 },
      { a: 4, b: 10, order: 1 },
      { a: 5, b: 11, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 6, b: 0, c: 1, value: '120°', radius: 0.64, normal: [0, 0, 1] }],
    highlight: { text: '离域大 π 键', position: [0, 0.15, 0.05], tone: 'amber' },
    domainNote:
      '以 C₁ 为中心：2 个 C—C σ 键 + 1 个 C—H σ 键，共 3 个成键域。剩余 1 个 p 电子参与离域大 π 键，不形成孤对。',
    shapeNote: '3 个 σ 成键域呈平面三角形，6 个 C 与 6 个 H 共平面，构成平面正六边形。',
    takeaway: '每个 C 都是 sp² 杂化、平面三角形；未杂化的 p 轨道肩并肩形成离域 π 键。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: '苯是非极性分子，分子间主要存在色散力。苯环上的离域 π 电子云容易被极化，因此色散力比一般小分子更强。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻苯分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-3.06, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [3.06, 0, 0] },
        ],
        contacts: [{ from: [0, 6], to: [1, 6] }],
      },
    },
    isMultiCenter: true,
    aromaticRings: [
      { atomIndices: [0, 1, 2, 3, 4, 5], center: [0, 0, 0], normal: [0, 0, 1], radius: 1.035 },
    ],
  },
  {
    id: 'h2o',
    order: '05',
    name: '水',
    formula: 'H₂O',
    category: 'structure',
    level: '基础',
    centerAtomIndex: 0,
    centerLabel: 'O',
    centerElement: 'O',
    bondingDomains: 2,
    lonePairCount: 2,
    electronGeometry: '四面体形',
    shape: 'V 形',
    shapeAlias: '角形',
    hybridization: 'sp³',
    angle: '104°30′',
    polarity: '极性分子',
    atoms: [
      { element: 'O', position: [0, 0.3, 0] },
      { element: 'H', position: [-0.7591, -0.2877, 0] },
      { element: 'H', position: [0.7591, -0.2877, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
    ],
    lonePairs: [
      // The two tetrahedral lone-pair domains lie on opposite sides of the H–O–H plane.
      // They are perpendicular to the molecular plane, not in it.
      { direction: [0, 0.5445, 0.8388] },
      { direction: [0, 0.5445, -0.8388] },
    ],
    angles: [{ a: 1, b: 0, c: 2, value: '104°30′', radius: 0.54, normal: [0, 0, 1] }],
    dipole: { from: [0.86, -0.45, -1.04], to: [0.86, 1.28, -1.04] },
    cameraDirection: [0.85, 0.42, 0.7],
    domainNote:
      'O 有 2 个 O—H σ 成键域，另有 2 对孤电子对；两对孤对分别伸向 H—O—H 平面的前后两侧，共 4 个电子域。',
    shapeNote: '隐去 2 对孤对，只剩 O 和 2 个 H，所以是 V 形，而不是直线形。',
    takeaway:
      '4 个电子域、2 对孤对。两对孤对分别伸向 H—O—H 平面的前后两侧，把键角压到约 104°30′。',
    imf: {
      type: 'hydrogen',
      short: '氢键 · 色散力',
      detail: '水分子之间能形成氢键（O—H···O），同时还存在色散力。氢键比范德华力强，但比共价键弱得多。',
      contactLabel: '氢键 · O—H···O',
      sceneNote: '虚线仅示意相邻水分子间的氢键，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: -90, origin: [0, 0.3, 0], target: [-1.38, 0.12, 0] },
          { rotation: -37.75, origin: [0, 0.3, 0], target: [1.45, 0.12, 0] },
        ],
        contacts: [{ from: [0, 0], to: [1, 1] }],
      },
    },
  },
  {
    id: 'nh3',
    order: '06',
    name: '氨',
    formula: 'NH₃',
    category: 'structure',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'N',
    centerElement: 'N',
    bondingDomains: 3,
    lonePairCount: 1,
    electronGeometry: '四面体形',
    shape: '三角锥形',
    hybridization: 'sp³',
    angle: '107°18′',
    polarity: '极性分子',
    atoms: [
      { element: 'N', position: [0, 0.25, 0] },
      { element: 'H', position: [0.9412, -0.1219, 0] },
      { element: 'H', position: [-0.4706, -0.1219, 0.8151] },
      { element: 'H', position: [-0.4706, -0.1219, -0.8151] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
    ],
    lonePairs: [{ direction: [0, 1, 0] }],
    angles: [{ a: 1, b: 0, c: 2, value: '107°18′', radius: 0.56 }],
    dipole: { from: [1.32, -0.48, 0.26], to: [1.32, 1.3, 0.26] },
    cameraDirection: [0.42, -0.22, 1],
    viewLimits: { minPolarAngle: 1.24, maxPolarAngle: 1.91 },
    domainNote: 'N 有 3 个 N—H σ 成键域，另有 1 对孤电子对，共 4 个电子域。',
    shapeNote: '隐去 1 对孤对，3 个 H 位于三角锥的底部，N 在顶点。',
    takeaway: '4 个电子域、1 对孤对。先定四面体电子对构型，再去掉孤对，就得到三角锥形。',
    imf: {
      type: 'hydrogen',
      short: '氢键 · 色散力',
      detail: '氨分子之间能形成氢键（N—H···N），同时还存在色散力；孤对电子使 N—H 键的极性更突出。',
      contactLabel: '氢键 · N—H···N',
      sceneNote: '虚线仅示意相邻氨分子间的氢键，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: -90, origin: [0, 0.25, 0], target: [-1.58, 0.03, 0] },
          { rotation: 201.84, origin: [0, 0.25, 0], target: [1.55, 0.03, 0] },
        ],
        contacts: [{ from: [0, 0], to: [1, 1] }],
      },
    },
  },
  {
    id: 'co2',
    order: '07',
    name: '二氧化碳',
    formula: 'CO₂',
    category: 'structure',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'C',
    centerElement: 'C',
    bondingDomains: 2,
    lonePairCount: 0,
    electronGeometry: '直线形',
    shape: '直线形',
    shapeAlias: 'O=C=O',
    hybridization: 'sp',
    angle: '180°',
    polarity: '非极性分子',
    atoms: [
      { element: 'C', position: [0, 0, 0] },
      { element: 'O', position: [-1.16, 0, 0] },
      { element: 'O', position: [1.16, 0, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 2 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 2, value: '180°', radius: 0.68, normal: [0, 0, 1] }],
    domainNote: '每个 C=O 双键按 1 个成键域计，共 2 个成键域，无孤对。',
    shapeNote: '两个电子域分居 C 两侧，夹角 180°，整个分子为直线形。',
    takeaway: '双键只算 1 个成键域。2 个电子域最远，只能是 180° 直线形。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: 'CO₂ 是非极性分子，分子间主要为色散力；每个 C=O 键有极性，但两个键的极性大小相等、方向相反，相互抵消。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻二氧化碳分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-1.93, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [1.93, 0, 0] },
        ],
        contacts: [{ from: [0, 2], to: [1, 2] }],
      },
    },
  },
  {
    id: 'so2',
    order: '08',
    name: '二氧化硫',
    formula: 'SO₂',
    category: 'structure',
    level: '易错',
    centerAtomIndex: 0,
    centerLabel: 'S',
    centerElement: 'S',
    bondingDomains: 2,
    lonePairCount: 1,
    electronGeometry: '平面三角形',
    shape: 'V 形',
    shapeAlias: '角形',
    hybridization: 'sp²',
    angle: '119°30′',
    polarity: '极性分子',
    atoms: [
      { element: 'S', position: [0, 0.22, 0] },
      { element: 'O', position: [-1.235, -0.5004, 0] },
      { element: 'O', position: [1.235, -0.5004, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 2 },
    ],
    lonePairs: [{ direction: [0, 1, 0] }],
    angles: [{ a: 1, b: 0, c: 2, value: '119°30′', radius: 0.66, normal: [0, 0, 1] }],
    dipole: { from: [1.97, 0.82, 0.26], to: [1.97, -0.95, 0.26] },
    domainNote: '每个 S=O 双键按 1 个成键域计；S 另有 1 对孤电子对，共 3 个电子域。',
    shapeNote: '隐去 1 对孤对，只剩 S 和 2 个 O，所以是 V 形；孤对把键角压到 120° 以下。',
    takeaway: '双键只占 1 个成键域。3 个电子域中藏了 1 对孤对，所以先平面三角形，再变 V 形。',
    imf: {
      type: 'dipole',
      short: '取向力 · 色散力',
      detail: 'SO₂ 是极性分子，相邻分子间存在取向力（偶极—偶极作用），同时也存在色散力；没有氢键。',
      contactLabel: '取向力',
      sceneNote: '虚线仅示意相邻 SO₂ 分子间的取向力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: -90, origin: [0, 0, 0], target: [-0.98, 0, 0] },
          { rotation: -90, origin: [0, 0, 0], target: [1.1504, 0, 0] },
        ],
        contacts: [
          { from: [0, 0], to: [1, 1] },
          { from: [0, 0], to: [1, 2] },
        ],
      },
    },
  },
  {
    id: 'bf3',
    order: '09',
    name: '三氟化硼',
    formula: 'BF₃',
    category: 'structure',
    level: '基础',
    centerAtomIndex: 0,
    centerLabel: 'B',
    centerElement: 'B',
    bondingDomains: 3,
    lonePairCount: 0,
    electronGeometry: '平面三角形',
    shape: '平面三角形',
    hybridization: 'sp²',
    angle: '120°',
    polarity: '非极性分子',
    atoms: [
      { element: 'B', position: [0, 0, 0] },
      { element: 'F', position: [0, 1.31, 0] },
      { element: 'F', position: [-1.1345, -0.655, 0] },
      { element: 'F', position: [1.1345, -0.655, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 2, value: '120°', radius: 0.62, normal: [0, 0, 1] }],
    domainNote: 'B 是缺电子中心，有 3 个 B—F σ 成键域，0 对孤对，共 3 个电子域。',
    shapeNote: '3 个成键域对称分布在同一平面，F—B—F 为 120°。',
    takeaway: '3 个成键域没有孤对，平面三角形；B—F 键极性相互抵消，分子非极性。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: 'BF₃ 是非极性分子，分子间主要存在色散力。B 原子只有 6 个价电子，是典型的缺电子分子。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻 BF₃ 分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-1.8445, -0.3275, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [1.8445, 0.3275, 0] },
        ],
        contacts: [{ from: [0, 3], to: [1, 3] }],
      },
    },
  },
  {
    id: 'sf6',
    order: '10',
    name: '六氟化硫',
    formula: 'SF₆',
    category: 'structure',
    level: '拓展',
    centerAtomIndex: 0,
    centerLabel: 'S',
    centerElement: 'S',
    bondingDomains: 6,
    lonePairCount: 0,
    electronGeometry: '正八面体形',
    shape: '正八面体形',
    hybridization: 'sp³d²',
    angle: '90°',
    polarity: '非极性分子',
    atoms: [
      { element: 'S', position: [0, 0, 0] },
      { element: 'F', position: [1.56, 0, 0] },
      { element: 'F', position: [-1.56, 0, 0] },
      { element: 'F', position: [0, 1.56, 0] },
      { element: 'F', position: [0, -1.56, 0] },
      { element: 'F', position: [0, 0, 1.56] },
      { element: 'F', position: [0, 0, -1.56] },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
      { a: 0, b: 4, order: 1 },
      { a: 0, b: 5, order: 1 },
      { a: 0, b: 6, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 1, b: 0, c: 3, value: '90°', radius: 0.8, normal: [0, 0, 1] }],
    cameraDirection: [0.8, 0.55, 1],
    domainNote:
      'S 有 6 个 S—F σ 成键域，无孤对，共 6 个电子域（拓展：中心原子价层超过 8 电子）。',
    shapeNote: '6 个电子域指向正八面体的 6 个顶点，相邻 F—S—F 为 90°。',
    takeaway: '6 个成键域指向正八面体顶点，相邻夹角 90°，高度对称，分子非极性。',
    imf: {
      type: 'dispersion',
      short: '色散力',
      detail: 'SF₆ 是非极性分子，分子间主要为色散力。它的分子量大、电子云范围广，所以色散力较强。',
      contactLabel: '色散力',
      sceneNote: '虚线仅示意相邻 SF₆ 分子之间的色散力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: 0, origin: [0, 0, 0], target: [-2.27, 0, 0] },
          { rotation: 180, origin: [0, 0, 0], target: [2.27, 0, 0] },
        ],
        contacts: [{ from: [0, 1], to: [1, 1] }],
      },
    },
  },
  {
    id: 'ch2o',
    order: '11',
    name: '甲醛',
    formula: 'CH₂O',
    category: 'organic',
    level: '高频',
    centerAtomIndex: 0,
    centerLabel: 'C',
    centerElement: 'C',
    bondingDomains: 3,
    lonePairCount: 0,
    electronGeometry: '平面三角形',
    shape: '平面三角形',
    shapeAlias: '4 个原子共平面',
    hybridization: 'sp²',
    angle: '理想 120°',
    polarity: '极性分子',
    atoms: [
      { element: 'C', position: [0, 0, 0] },
      { element: 'O', position: [0, 1.205, 0] },
      { element: 'H', position: [-0.961, -0.555, 0] },
      { element: 'H', position: [0.961, -0.555, 0] },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
    ],
    lonePairs: [],
    angles: [{ a: 2, b: 0, c: 3, value: '120°', radius: 0.63, normal: [0, 0, 1] }],
    dipole: { from: [1.46, -0.82, 0.18], to: [1.46, 1.3, 0.18] },
    domainNote:
      'C 有 2 个 C—H σ 成键域 + 1 个 C=O 双键（按 1 个成键域计），共 3 个电子域，无孤对。',
    shapeNote: '3 个电子域呈平面三角形，C、O 和 2 个 H 共平面；C=O 双键电子域较大，H—C—H 比 120° 略小。',
    takeaway:
      '双键只算 1 个成键域。C 周围 3 个电子域、无孤对，sp² 杂化；理想键角 120°（实测 H—C—H 约 116°08′、O—C—H 约 121°56′）。C=O 键极性强，分子整体有偶极矩。',
    imf: {
      type: 'dipole',
      short: '取向力 · 色散力',
      detail: '甲醛是极性分子，相邻分子间存在取向力（偶极—偶极作用），同时也存在色散力；没有氢键。',
      contactLabel: '取向力',
      sceneNote: '虚线仅示意相邻甲醛分子间的取向力，不对应真实分子间距。',
      scene: {
        copies: [
          { rotation: -90, origin: [0, 0, 0], target: [-1.855, 0, 0] },
          { rotation: -90, origin: [0, 0, 0], target: [1.025, 0, 0] },
        ],
        contacts: [
          { from: [0, 1], to: [1, 2] },
          { from: [0, 1], to: [1, 3] },
        ],
      },
    },
  },
];

export const MOLECULE_BY_ID: Record<MoleculeId, MoleculeData> = Object.fromEntries(
  MOLECULES.map((molecule) => [molecule.id, molecule]),
) as Record<MoleculeId, MoleculeData>;

export function getUniqueElements(molecule: Pick<MoleculeData, 'atoms'>): ElementSymbol[] {
  return Array.from(new Set(molecule.atoms.map((atom) => atom.element)));
}
