import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import {
  ELEMENTS,
  type AngleMark,
  type Dipole,
  type ElementSymbol,
  type LonePair,
  type MoleculeData,
  type Vec3,
  type ViewMode,
} from '../data/molecules';

export interface MoleculeStageProps {
  molecule: MoleculeData;
  viewMode: ViewMode;
  showAngles?: boolean;
  showLonePairs?: boolean;
  showDipole?: boolean;
  resetSignal?: number;
  variant?: 'hero' | 'lab';
}

interface LayerState {
  showAngles: boolean;
  showLonePairs: boolean;
  showDipole: boolean;
}

interface LayerHandles {
  angles: THREE.Group | null;
  lonePairs: THREE.Group | null;
  dipole: THREE.Group | null;
}

interface FitInfo {
  center: THREE.Vector3;
  radius: number;
}

interface StageRuntime {
  host: HTMLDivElement;
  renderer: THREE.WebGLRenderer;
  labelRenderer: CSS2DRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  environmentTexture: THREE.Texture;
  content: THREE.Group | null;
  handles: LayerHandles;
  fit: FitInfo | null;
  currentMolecule: MoleculeData | null;
  mode: ViewMode;
  sceneKey: string;
  viewportWidth: number;
  viewportHeight: number;
  animationFrame: number;
  isVisible: boolean;
  resizeObserver: ResizeObserver;
  visibilityObserver: IntersectionObserver;
  onKeyDown: (event: KeyboardEvent) => void;
  onDoubleClick: () => void;
}

const ACCENT = '#D9F45C';
const WARM_ACCENT = '#FFC857';
const PI_RING = '#F2C45D';
const BOND_GLOW = '#C4E2D2';
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

const CLOUD_VERTEX_SHADER = [
  'varying vec3 vNormal;',
  'varying vec3 vViewDir;',
  'void main() {',
  '  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);',
  '  vNormal = normalize(normalMatrix * normal);',
  '  vViewDir = normalize(-mvPosition.xyz);',
  '  gl_Position = projectionMatrix * mvPosition;',
  '}',
].join('\n');

const CLOUD_FRAGMENT_SHADER = [
  'uniform vec3 uColor;',
  'uniform float uAlpha;',
  'varying vec3 vNormal;',
  'varying vec3 vViewDir;',
  'void main() {',
  '  float facing = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);',
  '  float rim = pow(1.0 - facing, 1.75);',
  '  float alpha = uAlpha * (0.19 + 0.81 * rim);',
  '  gl_FragColor = vec4(uColor * (0.76 + 0.45 * rim), alpha);',
  '  #include <tonemapping_fragment>',
  '  #include <colorspace_fragment>',
  '}',
].join('\n');

function toVector(value: Vec3): THREE.Vector3 {
  return new THREE.Vector3(value[0], value[1], value[2]);
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromString(value: string): number {
  let seed = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  return seed >>> 0;
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    if (object instanceof CSS2DObject) {
      object.element.remove();
    }
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const rawMaterial = (mesh as THREE.Mesh).material;
    if (!rawMaterial) return;
    const materials = Array.isArray(rawMaterial) ? rawMaterial : [rawMaterial];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) {
          value.dispose();
        }
      }
      material.dispose();
    }
  });
}

function createViewerLabel(text: string, position: THREE.Vector3, className: string): CSS2DObject {
  const el = document.createElement('div');
  el.className = `viewer-label ${className}`;
  el.textContent = text;
  el.setAttribute('aria-hidden', 'true');
  const label = new CSS2DObject(el);
  label.position.copy(position);
  return label;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(0.55, 'rgba(255,255,255,0.28)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCloudMaterial(color: string, alpha: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: CLOUD_VERTEX_SHADER,
    fragmentShader: CLOUD_FRAGMENT_SHADER,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uAlpha: { value: alpha },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

function createBallMaterial(color: string, spaceFilling = false): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: spaceFilling ? 0.38 : 0.2,
    metalness: 0.03,
    clearcoat: spaceFilling ? 0.45 : 0.95,
    clearcoatRoughness: spaceFilling ? 0.3 : 0.14,
    envMapIntensity: spaceFilling ? 0.75 : 1.05,
  });
}

function addBallAtom(group: THREE.Group, element: ElementSymbol, position: THREE.Vector3, spaceFilling: boolean) {
  const info = ELEMENTS[element];
  const radius = spaceFilling ? info.vdwRadius : info.ballRadius;
  const geometry = new THREE.SphereGeometry(radius, 48, 32);
  const material = createBallMaterial(info.color, spaceFilling);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  group.add(mesh);
  return mesh;
}

interface BondStyle {
  radius: number;
  solidColor?: string;
  opacity?: number;
  additive?: boolean;
}

function addBondCylinder(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  order: number,
  colorA: string,
  colorB: string,
  style: BondStyle,
) {
  const delta = end.clone().sub(start);
  const length = delta.length();
  if (length < 0.0001) return;
  const unit = delta.clone().normalize();
  let normal = new THREE.Vector3().crossVectors(unit, Z_AXIS);
  if (normal.lengthSq() < 0.0001) {
    normal = new THREE.Vector3().crossVectors(unit, Y_AXIS);
  }
  normal.normalize();

  const offsets = order === 1 ? [0] : order === 2 ? [-0.115, 0.115] : [-0.13, 0, 0.13];
  const radius = order === 1 ? style.radius : style.radius * (order === 2 ? 0.63 : 0.58);

  for (const offset of offsets) {
    const shift = normal.clone().multiplyScalar(offset);
    const shiftedStart = start.clone().add(shift);
    const shiftedEnd = end.clone().add(shift);
    const midpoint = shiftedStart.clone().add(shiftedEnd).multiplyScalar(0.5);

    const halves: Array<[THREE.Vector3, THREE.Vector3, string]> = style.solidColor
      ? [
          [shiftedStart, midpoint, style.solidColor],
          [midpoint, shiftedEnd, style.solidColor],
        ]
      : [
          [shiftedStart, midpoint, colorA],
          [midpoint, shiftedEnd, colorB],
        ];

    for (const [from, to, color] of halves) {
      const halfLength = from.distanceTo(to);
      const geometry = new THREE.CylinderGeometry(radius, radius, halfLength, 18, 1, true);
      const material = style.solidColor
        ? new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: style.opacity ?? 0.55,
            depthWrite: false,
            blending: style.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
            toneMapped: false,
          })
        : new THREE.MeshPhysicalMaterial({
            color,
            roughness: 0.33,
            metalness: 0.02,
            clearcoat: 0.35,
            clearcoatRoughness: 0.28,
            envMapIntensity: 0.75,
          });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(Y_AXIS, unit);
      group.add(mesh);
    }
  }
}

function transformPoint(local: THREE.Vector3, origin: THREE.Vector3, rotationZ: number, target: THREE.Vector3) {
  return local
    .clone()
    .sub(origin)
    .applyAxisAngle(Z_AXIS, rotationZ)
    .add(target);
}

function addBallStickBody(root: THREE.Group, molecule: MoleculeData, includeAromaticRing: boolean) {
  const positions = molecule.atoms.map((atom) => toVector(atom.position));

  molecule.atoms.forEach((atom, index) => {
    addBallAtom(root, atom.element, positions[index], false);
  });

  molecule.bonds.forEach((bond) => {
    addBondCylinder(
      root,
      positions[bond.a],
      positions[bond.b],
      bond.order,
      ELEMENTS[molecule.atoms[bond.a].element].bondColor,
      ELEMENTS[molecule.atoms[bond.b].element].bondColor,
      { radius: 0.088 },
    );
  });

  if (molecule.isAromatic && includeAromaticRing) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.035, 0.026, 12, 112),
      new THREE.MeshBasicMaterial({ color: PI_RING, toneMapped: false }),
    );
    ring.renderOrder = 2;
    root.add(ring);
  }
}

function buildAngleLayer(molecule: MoleculeData): THREE.Group {
  const group = new THREE.Group();
  const positions = molecule.atoms.map((atom) => toVector(atom.position));

  molecule.angles.forEach((mark: AngleMark) => {
    const center = positions[mark.b];
    const u = positions[mark.a].clone().sub(center).normalize();
    const v = positions[mark.c].clone().sub(center).normalize();
    const cosine = THREE.MathUtils.clamp(u.dot(v), -1, 1);
    const theta = Math.acos(cosine);
    const radius =
      mark.radius ??
      Math.min(positions[mark.a].distanceTo(center), positions[mark.c].distanceTo(center)) * 0.56;

    let w: THREE.Vector3;
    const isStraight = Math.PI - theta < 0.02;
    if (isStraight) {
      const normal = mark.normal ? toVector(mark.normal) : Z_AXIS.clone();
      w = new THREE.Vector3().crossVectors(normal, u);
      if (w.lengthSq() < 0.0001) {
        w = new THREE.Vector3().crossVectors(Y_AXIS, u);
      }
      w.normalize();
      if (w.y < -0.001) w.negate();
    } else {
      w = v.clone().addScaledVector(u, -cosine).normalize();
    }

    const points: THREE.Vector3[] = [];
    const segments = 34;
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const angle = t * theta;
      const direction = u
        .clone()
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(w, Math.sin(angle));
      points.push(center.clone().addScaledVector(direction, radius));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 44, 0.017, 8, false),
      new THREE.MeshBasicMaterial({ color: ACCENT, toneMapped: false }),
    );
    tube.renderOrder = 4;
    group.add(tube);

    let labelPosition: THREE.Vector3;
    if (isStraight) {
      labelPosition = center.clone().addScaledVector(w, radius + 0.32);
    } else {
      const bisector = u.clone().add(v).normalize();
      labelPosition = center
        .clone()
        .addScaledVector(bisector, radius * Math.cos(theta / 2) + 0.34);
    }
    group.add(createViewerLabel(mark.value, labelPosition, 'angle-label'));
  });

  return group;
}

function buildLonePairLayer(
  molecule: MoleculeData,
  style: 'ball-stick' | 'cloud',
): THREE.Group | null {
  if (molecule.lonePairs.length === 0) return null;
  const group = new THREE.Group();
  const origin = toVector(molecule.atoms[molecule.centerAtomIndex].position);
  const cloud = style === 'cloud';
  const offset = cloud ? 0.61 : 0.56;
  const length = cloud ? 0.58 : 0.44;
  const width = cloud ? 0.34 : 0.275;
  const beadMaterial = new THREE.MeshBasicMaterial({ color: '#F3FFC4', toneMapped: false });
  const shellMaterial = createCloudMaterial('#E5FF78', cloud ? 0.97 : 0.88);

  molecule.lonePairs.forEach((pair: LonePair, index: number) => {
    const direction = toVector(pair.direction).normalize();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), shellMaterial);
    shell.scale.set(width, length, width);
    shell.quaternion.setFromUnitVectors(Y_AXIS, direction);
    shell.position.copy(origin).addScaledVector(direction, offset);
    shell.renderOrder = 3;
    group.add(shell);

    for (const sign of [-1, 1]) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(cloud ? 0.052 : 0.045, 16, 12), beadMaterial);
      bead.position.copy(origin).addScaledVector(direction, offset + sign * length * 0.27);
      bead.renderOrder = 4;
      group.add(bead);
    }

    const labelPosition = origin
      .clone()
      .addScaledVector(direction, offset + length + (cloud ? 0.08 : 0.16));
    const labelText = molecule.lonePairs.length > 1 ? `孤对电子 ${index + 1}` : '孤对电子';
    group.add(createViewerLabel(labelText, labelPosition, 'lp-label'));
  });

  return group;
}

function buildDipoleLayer(dipole: Dipole | undefined): THREE.Group | null {
  if (!dipole) return null;
  const group = new THREE.Group();
  const from = toVector(dipole.from);
  const to = toVector(dipole.to);
  const delta = to.clone().sub(from);
  const totalLength = delta.length();
  const direction = delta.clone().normalize();
  const material = new THREE.MeshBasicMaterial({ color: WARM_ACCENT, toneMapped: false });
  const shaftLength = Math.max(0.1, totalLength - 0.22);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, shaftLength, 14),
    material,
  );
  shaft.position.copy(from).addScaledVector(direction, shaftLength / 2);
  shaft.quaternion.setFromUnitVectors(Y_AXIS, direction);
  shaft.renderOrder = 5;
  group.add(shaft);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.24, 22), material);
  head.position.copy(to).addScaledVector(direction, -0.12);
  head.quaternion.setFromUnitVectors(Y_AXIS, direction);
  head.renderOrder = 5;
  group.add(head);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), material);
  tail.position.copy(from);
  tail.renderOrder = 5;
  group.add(tail);

  const labelPosition = to.clone().addScaledVector(direction, 0.34);
  group.add(createViewerLabel('μ 偶极', labelPosition, 'dipole-label'));
  return group;
}

function buildCloudBody(group: THREE.Group, molecule: MoleculeData) {
  const random = seededRandom(seedFromString(molecule.id));
  const glowTexture = createGlowTexture();
  const positions = molecule.atoms.map((atom) => toVector(atom.position));
  const pointPositions: number[] = [];
  const pointColors: number[] = [];

  molecule.atoms.forEach((atom, index) => {
    const info = ELEMENTS[atom.element];
    const center = positions[index];
    const cloudRadius = info.vdwRadius * 0.78;

    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 28),
      createCloudMaterial(info.cloudColor, atom.element === 'H' ? 0.46 : 0.58),
    );
    shell.scale.setScalar(cloudRadius);
    shell.position.copy(center);
    shell.renderOrder = 1;
    group.add(shell);

    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(atom.element === 'H' ? 0.07 : 0.12, 20, 16),
      new THREE.MeshBasicMaterial({ color: info.color, toneMapped: false }),
    );
    nucleus.position.copy(center);
    group.add(nucleus);

    const count = atom.element === 'H' ? 52 : atom.element === 'S' || atom.element === 'B' ? 96 : 72;
    const color = new THREE.Color(info.cloudColor);
    for (let i = 0; i < count; i += 1) {
      const z = random() * 2 - 1;
      const azimuth = random() * Math.PI * 2;
      const radial = Math.sqrt(Math.max(0, 1 - z * z));
      const distance = cloudRadius * Math.pow(random(), 0.72) * 0.94;
      pointPositions.push(
        center.x + distance * radial * Math.cos(azimuth),
        center.y + distance * radial * Math.sin(azimuth),
        center.z + distance * z,
      );
      pointColors.push(color.r, color.g, color.b);
    }
  });

  molecule.bonds.forEach((bond) => {
    addBondCylinder(
      group,
      positions[bond.a],
      positions[bond.b],
      bond.order,
      BOND_GLOW,
      BOND_GLOW,
      {
        radius: 0.045,
        solidColor: BOND_GLOW,
        opacity: 0.52,
        additive: true,
      },
    );
  });

  if (molecule.isAromatic) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.035, 0.022, 10, 104),
      new THREE.MeshBasicMaterial({
        color: PI_RING,
        transparent: true,
        opacity: 0.82,
        toneMapped: false,
      }),
    );
    ring.renderOrder = 3;
    group.add(ring);
  }

  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(pointPositions, 3));
  pointsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(pointColors, 3));
  const pointsMaterial = new THREE.PointsMaterial({
    size: 0.15,
    map: glowTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    toneMapped: false,
  });
  const points = new THREE.Points(pointsGeometry, pointsMaterial);
  points.renderOrder = 2;
  group.add(points);
}

function addDashedInteraction(
  group: THREE.Group,
  from: THREE.Vector3,
  to: THREE.Vector3,
  label: string,
  labelOffset = 0,
) {
  const delta = to.clone().sub(from);
  const length = delta.length();
  const unit = delta.clone().normalize();
  const material = new THREE.MeshBasicMaterial({ color: ACCENT, toneMapped: false });
  const dashLength = 0.16;
  const gapLength = 0.11;
  const step = dashLength + gapLength;

  for (let begin = 0.03; begin + dashLength <= length; begin += step) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.029, 0.029, dashLength, 12),
      material,
    );
    mesh.position.copy(from).addScaledVector(unit, begin + dashLength / 2);
    mesh.quaternion.setFromUnitVectors(Y_AXIS, unit);
    mesh.renderOrder = 4;
    group.add(mesh);
  }

  const midpoint = from.clone().add(to).multiplyScalar(0.5);
  if (labelOffset !== 0) midpoint.addScaledVector(unit, labelOffset);
  midpoint.y += 0.46;
  if (label) {
    group.add(createViewerLabel(label, midpoint, 'hbond-label'));
  }
}

interface RotatedCopy {
  pivot: THREE.Group;
  rotationZ: number;
  target: THREE.Vector3;
  origin: THREE.Vector3;
}

function addRotatedCopy(
  root: THREE.Group,
  molecule: MoleculeData,
  origin: THREE.Vector3,
  rotationZ: number,
  target: THREE.Vector3,
): RotatedCopy {
  const body = new THREE.Group();
  addBallStickBody(body, molecule, true);
  body.position.copy(origin).multiplyScalar(-1);
  const pivot = new THREE.Group();
  pivot.add(body);
  pivot.position.copy(target);
  pivot.rotation.z = rotationZ;
  root.add(pivot);
  return { pivot, rotationZ, target, origin };
}

function atomWorldPosition(copy: RotatedCopy, molecule: MoleculeData, atomIndex: number): THREE.Vector3 {
  const local = toVector(molecule.atoms[atomIndex].position);
  return transformPoint(local, copy.origin, copy.rotationZ, copy.target);
}

function boundsForRotatedAtoms(molecule: MoleculeData, rotationZ: number) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const atom of molecule.atoms) {
    const p = toVector(atom.position).applyAxisAngle(Z_AXIS, rotationZ);
    const r = ELEMENTS[atom.element].ballRadius;
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
  }
  return { minX, maxX, minY, maxY };
}

function buildIntermolecularScene(molecule: MoleculeData): THREE.Group {
  const group = new THREE.Group();

  if (molecule.id === 'h2o') {
    const origin = toVector(molecule.atoms[0].position);
    const rotationA = -Math.PI / 2;
    const rotationB = THREE.MathUtils.degToRad(-37.75);
    const targetA = new THREE.Vector3(-1.38, 0.12, 0);
    const targetB = new THREE.Vector3(1.45, 0.12, 0);
    const copyA = addRotatedCopy(group, molecule, origin, rotationA, targetA);
    const copyB = addRotatedCopy(group, molecule, origin, rotationB, targetB);
    const donorHydrogen = atomWorldPosition(copyB, molecule, 1);
    addDashedInteraction(group, targetA, donorHydrogen, molecule.imf.contactLabel);
    // Keep the reference alive for readability of the scene geometry.
    void copyA;
    return group;
  }

  if (molecule.id === 'nh3') {
    const origin = toVector(molecule.atoms[0].position);
    const rotationA = -Math.PI / 2;
    const rotationB = THREE.MathUtils.degToRad(201.84);
    const targetA = new THREE.Vector3(-1.58, 0.03, 0);
    const targetB = new THREE.Vector3(1.55, 0.03, 0);
    addRotatedCopy(group, molecule, origin, rotationA, targetA);
    const copyB = addRotatedCopy(group, molecule, origin, rotationB, targetB);
    const donorHydrogen = atomWorldPosition(copyB, molecule, 1);
    addDashedInteraction(group, targetA, donorHydrogen, molecule.imf.contactLabel);
    return group;
  }

  if (molecule.id === 'ch2o') {
    // Head-to-tail copies along the C=O direction: the δ− O of the left molecule
    // faces the δ+ C—H end of the right molecule, so the labelled contacts are attractive.
    const rotation = -Math.PI / 2;
    const bounds = boundsForRotatedAtoms(molecule, rotation);
    const gap = 0.36;
    const centerY = -(bounds.minY + bounds.maxY) / 2;
    const targetA = new THREE.Vector3(-gap / 2 - bounds.maxX, centerY, 0);
    const targetB = new THREE.Vector3(gap / 2 - bounds.minX, centerY, 0);
    const origin = new THREE.Vector3(0, 0, 0);
    const copyA = addRotatedCopy(group, molecule, origin, rotation, targetA);
    const copyB = addRotatedCopy(group, molecule, origin, rotation, targetB);
    const oxygen = atomWorldPosition(copyA, molecule, 1);
    addDashedInteraction(group, oxygen, atomWorldPosition(copyB, molecule, 2), molecule.imf.contactLabel);
    addDashedInteraction(group, oxygen, atomWorldPosition(copyB, molecule, 3), '');
    return group;
  }

  const rotationA = 0;
  const rotationB = Math.PI;
  const boundsA = boundsForRotatedAtoms(molecule, rotationA);
  const boundsB = boundsForRotatedAtoms(molecule, rotationB);
  const gap = molecule.imf.type === 'dipole' ? 0.36 : 0.6;
  const centerY = (bounds: ReturnType<typeof boundsForRotatedAtoms>) => -(bounds.minY + bounds.maxY) / 2;
  const targetA = new THREE.Vector3(
    -gap / 2 - boundsA.maxX,
    centerY(boundsA),
    0,
  );
  const targetB = new THREE.Vector3(
    gap / 2 - boundsB.minX,
    centerY(boundsB),
    0,
  );
  const origin = new THREE.Vector3(0, 0, 0);
  const copyA = addRotatedCopy(group, molecule, origin, rotationA, targetA);
  const copyB = addRotatedCopy(group, molecule, origin, rotationB, targetB);

  const pairs: Array<{ a: number; b: number; distance: number }> = [];
  for (let a = 0; a < molecule.atoms.length; a += 1) {
    for (let b = 0; b < molecule.atoms.length; b += 1) {
      const pa = atomWorldPosition(copyA, molecule, a);
      const pb = atomWorldPosition(copyB, molecule, b);
      pairs.push({ a, b, distance: pa.distanceTo(pb) });
    }
  }
  pairs.sort((left, right) => left.distance - right.distance);

  const contactCount = molecule.imf.type === 'dipole' ? 2 : 1;
  const usedA = new Set<number>();
  const usedB = new Set<number>();
  let added = 0;
  for (const pair of pairs) {
    if (usedA.has(pair.a) || usedB.has(pair.b)) continue;
    usedA.add(pair.a);
    usedB.add(pair.b);
    addDashedInteraction(
      group,
      atomWorldPosition(copyA, molecule, pair.a),
      atomWorldPosition(copyB, molecule, pair.b),
      added === 0 ? molecule.imf.contactLabel : '',
    );
    added += 1;
    if (added >= contactCount) break;
  }

  return group;
}

function buildContent(molecule: MoleculeData, mode: ViewMode): { content: THREE.Group; handles: LayerHandles } {
  const handles: LayerHandles = { angles: null, lonePairs: null, dipole: null };
  const content = new THREE.Group();

  if (mode === 'intermolecular') {
    content.add(buildIntermolecularScene(molecule));
    return { content, handles };
  }

  if (mode === 'space-filling') {
    molecule.atoms.forEach((atom) => {
      addBallAtom(content, atom.element, toVector(atom.position), true);
    });
    return { content, handles };
  }

  if (mode === 'cloud') {
    buildCloudBody(content, molecule);
  } else {
    addBallStickBody(content, molecule, true);
  }

  if (molecule.highlight) {
    content.add(
      createViewerLabel(
        molecule.highlight.text,
        toVector(molecule.highlight.position),
        molecule.highlight.tone === 'amber' ? 'pi-label' : 'neutral-label',
      ),
    );
  }

  const angleLayer = buildAngleLayer(molecule);
  content.add(angleLayer);
  handles.angles = angleLayer;

  const lonePairLayer = buildLonePairLayer(molecule, mode === 'cloud' ? 'cloud' : 'ball-stick');
  if (lonePairLayer) {
    content.add(lonePairLayer);
    handles.lonePairs = lonePairLayer;
  }

  const dipoleLayer = buildDipoleLayer(molecule.dipole);
  if (dipoleLayer) {
    content.add(dipoleLayer);
    handles.dipole = dipoleLayer;
  }

  return { content, handles };
}

function layersAreAvailable(mode: ViewMode): boolean {
  return mode === 'ball-stick' || mode === 'cloud';
}

function updateLayerVisibility(runtime: StageRuntime, layers: LayerState) {
  const available = layersAreAvailable(runtime.mode);
  if (runtime.handles.angles) {
    runtime.handles.angles.visible = available && layers.showAngles;
  }
  if (runtime.handles.lonePairs) {
    runtime.handles.lonePairs.visible = available && layers.showLonePairs;
  }
  if (runtime.handles.dipole) {
    runtime.handles.dipole.visible = available && layers.showDipole;
  }
}

function cameraDirectionFor(molecule: MoleculeData, mode: ViewMode): THREE.Vector3 {
  if (mode === 'intermolecular') {
    return new THREE.Vector3(0.03, 0.1, 1).normalize();
  }
  if (molecule.cameraDirection) {
    return toVector(molecule.cameraDirection).normalize();
  }
  return new THREE.Vector3(0.32, 0.22, 1).normalize();
}

function frameContent(runtime: StageRuntime) {
  if (!runtime.fit || !runtime.currentMolecule) return;
  const width = Math.max(1, runtime.viewportWidth);
  const height = Math.max(1, runtime.viewportHeight);
  const aspect = width / height;
  const verticalFov = THREE.MathUtils.degToRad(runtime.camera.fov);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
  const limitingHalfFov = Math.min(verticalFov, horizontalFov) / 2;
  const distance = (runtime.fit.radius / Math.sin(limitingHalfFov)) * 1.04;
  const direction = cameraDirectionFor(runtime.currentMolecule, runtime.mode);

  runtime.camera.aspect = aspect;
  runtime.camera.near = Math.max(0.01, distance / 100);
  runtime.camera.far = distance * 20;
  runtime.camera.position
    .copy(runtime.fit.center)
    .addScaledVector(direction, distance);
  runtime.camera.updateProjectionMatrix();
  runtime.controls.target.copy(runtime.fit.center);
  runtime.controls.minDistance = distance * 0.46;
  runtime.controls.maxDistance = distance * 1.85;
  const limits = runtime.mode === 'intermolecular' ? undefined : runtime.currentMolecule.viewLimits;
  runtime.controls.minPolarAngle = limits?.minPolarAngle ?? 0.08;
  runtime.controls.maxPolarAngle = limits?.maxPolarAngle ?? Math.PI - 0.08;
  runtime.controls.update();
}

function resizeStage(runtime: StageRuntime, refit: boolean) {
  const width = runtime.host.clientWidth;
  const height = runtime.host.clientHeight;
  if (width < 2 || height < 2) return;
  runtime.viewportWidth = width;
  runtime.viewportHeight = height;
  runtime.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  runtime.renderer.setSize(width, height);
  runtime.labelRenderer.setSize(width, height);
  runtime.camera.aspect = width / height;
  runtime.camera.updateProjectionMatrix();
  if (refit && runtime.fit) frameContent(runtime);
}

function rebuildScene(runtime: StageRuntime, molecule: MoleculeData, mode: ViewMode, layers: LayerState) {
  const key = `${molecule.id}:${mode}`;
  if (runtime.sceneKey === key) {
    updateLayerVisibility(runtime, layers);
    return;
  }

  if (runtime.content) {
    runtime.scene.remove(runtime.content);
    disposeObject(runtime.content);
    runtime.content = null;
  }

  const { content, handles } = buildContent(molecule, mode);
  runtime.content = content;
  runtime.handles = handles;
  runtime.currentMolecule = molecule;
  runtime.mode = mode;
  runtime.sceneKey = key;
  runtime.scene.add(content);
  content.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(content);
  const sphere = new THREE.Sphere();
  bounds.getBoundingSphere(sphere);
  runtime.fit = {
    center: sphere.center.clone(),
    radius: Math.max(0.65, sphere.radius),
  };

  updateLayerVisibility(runtime, layers);
  frameContent(runtime);
}

function zoomCamera(runtime: StageRuntime, factor: number) {
  const offset = runtime.camera.position.clone().sub(runtime.controls.target);
  const nextDistance = THREE.MathUtils.clamp(
    offset.length() * factor,
    runtime.controls.minDistance,
    runtime.controls.maxDistance,
  );
  offset.setLength(nextDistance);
  runtime.camera.position.copy(runtime.controls.target).add(offset);
  runtime.controls.update();
}

function rotateCamera(runtime: StageRuntime, azimuthDelta: number, polarDelta: number) {
  const offset = runtime.camera.position.clone().sub(runtime.controls.target);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  spherical.theta += azimuthDelta;
  spherical.phi = THREE.MathUtils.clamp(
    spherical.phi + polarDelta,
    runtime.controls.minPolarAngle,
    runtime.controls.maxPolarAngle,
  );
  offset.setFromSpherical(spherical);
  runtime.camera.position.copy(runtime.controls.target).add(offset);
  runtime.camera.lookAt(runtime.controls.target);
  runtime.controls.update();
}

function createRuntime(host: HTMLDivElement): StageRuntime {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.className = 'molecule-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.className = 'molecule-labels';
  labelRenderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(labelRenderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environmentTexture = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  scene.environment = environmentTexture;
  scene.environmentIntensity = 0.62;

  scene.add(new THREE.AmbientLight(0xffffff, 0.28));
  const keyLight = new THREE.DirectionalLight(0xfff5df, 3.1);
  keyLight.position.set(4, 6, 7);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xa5c8ff, 1.35);
  fillLight.position.set(-5, 2, 5);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xe1ff93, 2.35);
  rimLight.position.set(-3, 4, -5);
  scene.add(rimLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.rotateSpeed = 0.82;
  controls.zoomSpeed = 0.72;
  controls.minPolarAngle = 0.08;
  controls.maxPolarAngle = Math.PI - 0.08;
  controls.autoRotate = false;

  const runtime: StageRuntime = {
    host,
    renderer,
    labelRenderer,
    scene,
    camera,
    controls,
    environmentTexture,
    content: null,
    handles: { angles: null, lonePairs: null, dipole: null },
    fit: null,
    currentMolecule: null,
    mode: 'ball-stick',
    sceneKey: '',
    viewportWidth: 0,
    viewportHeight: 0,
    animationFrame: 0,
    isVisible: true,
    resizeObserver: new ResizeObserver(() => resizeStage(runtime, true)),
    visibilityObserver: new IntersectionObserver(
      (entries) => {
        runtime.isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: '60px' },
    ),
    onKeyDown: () => undefined,
    onDoubleClick: () => undefined,
  };

  runtime.onDoubleClick = () => frameContent(runtime);
  runtime.onKeyDown = (event: KeyboardEvent) => {
    const key = event.key;
    const handledKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', 'r', 'R', '0'];
    if (!handledKeys.includes(key)) return;
    event.preventDefault();
    if (key === 'ArrowLeft') rotateCamera(runtime, 0.13, 0);
    if (key === 'ArrowRight') rotateCamera(runtime, -0.13, 0);
    if (key === 'ArrowUp') rotateCamera(runtime, 0, -0.1);
    if (key === 'ArrowDown') rotateCamera(runtime, 0, 0.1);
    if (key === '+' || key === '=') zoomCamera(runtime, 0.9);
    if (key === '-' || key === '_') zoomCamera(runtime, 1.1);
    if (key === 'r' || key === 'R' || key === '0') frameContent(runtime);
  };

  host.addEventListener('keydown', runtime.onKeyDown);
  renderer.domElement.addEventListener('dblclick', runtime.onDoubleClick);
  runtime.resizeObserver.observe(host);
  runtime.visibilityObserver.observe(host);

  const animate = () => {
    runtime.animationFrame = window.requestAnimationFrame(animate);
    if (!runtime.isVisible) return;
    runtime.controls.update();
    runtime.renderer.render(runtime.scene, runtime.camera);
    runtime.labelRenderer.render(runtime.scene, runtime.camera);
  };
  animate();

  return runtime;
}

export function MoleculeStage({
  molecule,
  viewMode,
  showAngles = true,
  showLonePairs = true,
  showDipole = false,
  resetSignal = 0,
  variant = 'lab',
}: MoleculeStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<StageRuntime | null>(null);
  const latestRef = useRef({ molecule, viewMode, showAngles, showLonePairs, showDipole });
  latestRef.current = { molecule, viewMode, showAngles, showLonePairs, showDipole };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const runtime = createRuntime(host);
    runtimeRef.current = runtime;
    resizeStage(runtime, false);
    rebuildScene(runtime, latestRef.current.molecule, latestRef.current.viewMode, latestRef.current);

    return () => {
      window.cancelAnimationFrame(runtime.animationFrame);
      runtime.resizeObserver.disconnect();
      runtime.visibilityObserver.disconnect();
      host.removeEventListener('keydown', runtime.onKeyDown);
      runtime.renderer.domElement.removeEventListener('dblclick', runtime.onDoubleClick);
      runtime.controls.dispose();
      if (runtime.content) {
        runtime.scene.remove(runtime.content);
        disposeObject(runtime.content);
      }
      runtime.environmentTexture.dispose();
      runtime.renderer.dispose();
      runtime.renderer.forceContextLoss();
      runtime.renderer.domElement.remove();
      runtime.labelRenderer.domElement.remove();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    const latest = latestRef.current;
    rebuildScene(runtime, latest.molecule, latest.viewMode, latest);
  }, [molecule.id, viewMode]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    updateLayerVisibility(runtime, { showAngles, showLonePairs, showDipole });
  }, [showAngles, showLonePairs, showDipole, molecule.id, viewMode]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    frameContent(runtime);
  }, [resetSignal]);

  const viewLimitNotice =
    molecule.viewLimits && viewMode !== 'intermolecular'
      ? '为避免后方氢原子被中心原子遮挡，俯仰视角限制在标准范围内；'
      : '';

  const accessibleLabel = `${molecule.name} ${molecule.formula} 的交互式三维${
    viewMode === 'intermolecular'
      ? '分子间作用力示意图'
      : viewMode === 'cloud'
        ? '电子云模型'
        : viewMode === 'space-filling'
          ? '空间填充模型'
          : '球棍模型'
  }。${viewLimitNotice}可拖动旋转，滚轮缩放，双击复位；聚焦后可用方向键旋转，加减号缩放，R 键复位。`;

  return (
    <div
      ref={hostRef}
      className={`molecule-stage molecule-stage--${variant}`}
      role="img"
      aria-roledescription="可交互的三维分子模型"
      aria-label={accessibleLabel}
      tabIndex={0}
      data-testid="molecule-stage"
      data-molecule={molecule.id}
      data-view-mode={viewMode}
    />
  );
}
