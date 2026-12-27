// Deterministic data gate for the VSEPR model library.
// Run with: pnpm validate:data  (or: node scripts/validate-molecules.mjs)
// Node 24 can import the TypeScript data module directly (types are stripped).
import { ELEMENTS, MOLECULES } from '../src/data/molecules.ts';

const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const sub = (a, b) => a.map((value, index) => value - b[index]);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const length = (a) => Math.hypot(...a);
const isFiniteVec = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);

const rotateZDeg = ([x, y, z], degrees) => {
  const radians = (degrees * Math.PI) / 180;
  return [x * Math.cos(radians) - y * Math.sin(radians), x * Math.sin(radians) + y * Math.cos(radians), z];
};

const scenePoint = (point, copy) => {
  const rotated = rotateZDeg(
    [point[0] - copy.origin[0], point[1] - copy.origin[1], point[2] - copy.origin[2]],
    copy.rotation,
  );
  return [rotated[0] + copy.target[0], rotated[1] + copy.target[1], rotated[2] + copy.target[2]];
};

// Parse a displayed teaching angle such as "109°28′" or "理想 120°" (degree-minute notation).
const parseAngle = (text) => {
  const match = /\d+°(?:\s*\d+[′'])?/.exec(text);
  if (!match) return Number.NaN;
  const [degrees, minutes] = match[0].match(/\d+/g).map(Number);
  return degrees + (minutes ?? 0) / 60;
};

// Formula is for display; subscripts are Unicode. Compare element inventory, not ordering.
const parseFormula = (formula) => {
  const counts = {};
  for (const [, element, count = ''] of formula.matchAll(/([A-Z][a-z]?)([₀-₉\d]*)/g)) {
    const normalised = [...count].map((char) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(char) >= 0 ? String('₀₁₂₃₄₅₆₇₈₉'.indexOf(char)) : char).join('');
    counts[element] = (counts[element] ?? 0) + (normalised ? Number(normalised) : 1);
  }
  return counts;
};

// Standard neutral valences used by this teaching library. Aromatic carbons use bond order 1.
const allowedValences = {
  H: [1],
  C: [4],
  N: [3],
  O: [2],
  F: [1],
  B: [3],
  S: [2, 4, 6],
};

const seenIds = new Set();
const seenOrders = new Set();

for (const [index, molecule] of MOLECULES.entries()) {
  const p = (message) => `${molecule.id ?? '(missing id)'} ${molecule.formula ?? ''}: ${message}`;
  const name = molecule.name ?? '';

  check(typeof molecule.id === 'string' && /^[a-z0-9]+$/.test(molecule.id), p('id 必须是小写字母 + 数字'));
  check(!seenIds.has(molecule.id), p('id 重复'));
  seenIds.add(molecule.id);
  check(molecule.order === String(index + 1).padStart(2, '0'), p('order 应与数组顺序一致（01 起连续编号）'));
  check(!seenOrders.has(molecule.order), p('order 重复'));
  seenOrders.add(molecule.order);
  check(molecule.name === name && name.length > 0, p('name 不能为空'));
  check(molecule.category === 'organic' || molecule.category === 'structure', p('category 只能是 organic / structure'));
  check(['基础', '高频', '易错', '拓展'].includes(molecule.level), p('level 不合法'));

  const { atoms, bonds, angles, lonePairs } = molecule;
  check(Array.isArray(atoms) && atoms.length >= 2, p('至少需要 2 个原子'));
  check(Array.isArray(bonds) && bonds.length >= 1, p('至少需要 1 根键'));
  check(Number.isInteger(molecule.centerAtomIndex) && atoms[molecule.centerAtomIndex] !== undefined, p('centerAtomIndex 越界'));
  const center = atoms[molecule.centerAtomIndex];
  check(center !== undefined && center.element === molecule.centerElement, p('centerElement 与中心原子不一致'));
  check(center !== undefined && molecule.centerLabel?.startsWith(molecule.centerElement), p('centerLabel 应以中心元素符号开头，如 C 或 C₁'));

  atoms.forEach((atom, atomIndex) => {
    check(Object.hasOwn(ELEMENTS, atom.element), p(`atom[${atomIndex}] 的元素 ${atom.element} 未在 ELEMENTS 中定义`));
    check(isFiniteVec(atom.position), p(`atom[${atomIndex}] 的坐标必须是 3 个有限数字`));
  });

  const bondKeys = new Set();
  const adjacency = Array.from({ length: atoms.length }, () => new Set());
  bonds.forEach((bond, bondIndex) => {
    check(Number.isInteger(bond.a) && Number.isInteger(bond.b) && atoms[bond.a] !== undefined && atoms[bond.b] !== undefined, p(`bond[${bondIndex}] 索引越界`));
    check(bond.a !== bond.b, p(`bond[${bondIndex}] 不能连接同一个原子`));
    check([1, 2, 3].includes(bond.order), p(`bond[${bondIndex}] order 必须为 1/2/3`));
    if (atoms[bond.a] !== undefined && atoms[bond.b] !== undefined) {
      const key = [bond.a, bond.b].sort((a, b) => a - b).join('-');
      check(!bondKeys.has(key), p(`bond[${bondIndex}] 与已有键重复（${key}）`));
      bondKeys.add(key);
      adjacency[bond.a].add(bond.b);
      adjacency[bond.b].add(bond.a);
    }
  });

  // Connectivity: a molecule model must be one connected component.
  if (atoms.length > 0) {
    const visited = new Set([0]);
    const queue = [0];
    while (queue.length > 0) {
      const current = queue.shift();
      for (const next of adjacency[current]) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    check(visited.size === atoms.length, p(`原子图应连通，但有 ${atoms.length - visited.size} 个原子未连接`));
  }

  // Valence sanity (aromatic carbons are represented with localised alternating single bonds).
  atoms.forEach((atom, atomIndex) => {
    const used = bonds
      .filter((bond) => bond.a === atomIndex || bond.b === atomIndex)
      .reduce((sum, bond) => sum + bond.order, 0);
    const allowed = [...(allowedValences[atom.element] ?? [])];
    if (molecule.isAromatic && atom.element === 'C') allowed.push(3);
    if (allowed.length > 0) {
      check(allowed.includes(used), p(`atom[${atomIndex}] ${atom.element} 的键级和为 ${used}，允许 ${allowed.join('/')}（如为特殊价态请在审核中说明）`));
    }
  });

  const centerBonds = bonds.filter((bond) => bond.a === molecule.centerAtomIndex || bond.b === molecule.centerAtomIndex);
  check(molecule.bondingDomains === centerBonds.length, p(`bondingDomains=${molecule.bondingDomains}，但中心原子实际连了 ${centerBonds.length} 根键（重键也按 1 个成键域计）`));
  check(molecule.lonePairCount === lonePairs.length, p(`lonePairCount=${molecule.lonePairCount}，但 lonePairs 有 ${lonePairs.length} 项`));
  check(molecule.bondingDomains + molecule.lonePairCount > 0, p('电子域总数必须大于 0'));

  lonePairs.forEach((pair, pairIndex) => {
    check(isFiniteVec(pair.direction) && length(pair.direction) > 1e-6, p(`lonePairs[${pairIndex}].direction 必须是非零三维向量`));
  });

  // Every angle annotation must have a valid atom triplet and should be centred on the diagnostic atom.
  check(Array.isArray(angles) && angles.length >= 1, p('至少需要 1 个角度标注'));
  const primaryAngle = angles[0];
  angles.forEach((mark, markIndex) => {
    check(atoms[mark.a] !== undefined && atoms[mark.b] !== undefined && atoms[mark.c] !== undefined, p(`angles[${markIndex}] 的原子索引越界`));
    check(mark.b === molecule.centerAtomIndex, p(`angles[${markIndex}] 的中心 b 应是诊断中心 ${molecule.centerAtomIndex}`));
    check(isFiniteVec(mark.normal) || mark.normal === undefined, p(`angles[${markIndex}].normal 必须是三维向量或不写`));
    if (atoms[mark.a] !== undefined && atoms[mark.b] !== undefined && atoms[mark.c] !== undefined) {
      const calc =
        (Math.acos(
          Math.max(
            -1,
            Math.min(
              1,
              dot(sub(atoms[mark.a].position, atoms[mark.b].position), sub(atoms[mark.c].position, atoms[mark.b].position)) /
                (length(sub(atoms[mark.a].position, atoms[mark.b].position)) * length(sub(atoms[mark.c].position, atoms[mark.b].position))),
            ),
          ),
        ) *
          180) /
        Math.PI;
      const shown = parseAngle(mark.value);
      check(Number.isFinite(shown), p(`angles[${markIndex}].value 无法解析：“${mark.value}”`));
      check(Math.abs(calc - shown) <= 0.05, p(`angles[${markIndex}] 标注 ${mark.value} 与坐标计算值 ${calc.toFixed(2)}° 不一致`));
      if (Math.abs(calc - 180) < 0.1) {
        check(mark.normal !== undefined, p(`angles[${markIndex}] 是 180° 角，建议提供 normal 以确定弧线平面`));
      }
    }
  });
  if (primaryAngle) {
    const shownAngle = parseAngle(molecule.angle);
    const markAngle = parseAngle(primaryAngle.value);
    check(Number.isFinite(shownAngle), p(`angle 字段无法解析：“${molecule.angle}”`));
    check(Math.abs(shownAngle - markAngle) < 0.001, p(`angle 字段（${molecule.angle}）应与第一个角度标注（${primaryAngle.value}）一致`));
  }

  // Displayed formula should match the atom inventory (ordering is display-only).
  const formulaCounts = parseFormula(molecule.formula);
  const atomCounts = {};
  for (const atom of atoms) atomCounts[atom.element] = (atomCounts[atom.element] ?? 0) + 1;
  check(
    JSON.stringify(Object.entries(formulaCounts).sort()) === JSON.stringify(Object.entries(atomCounts).sort()),
    p(`formula ${molecule.formula} 与 atoms（${JSON.stringify(atomCounts)}）的元素数量不一致`),
  );

  // Polarity and dipole layer: this library draws a dipole arrow iff the molecule is polar.
  const isPolar = molecule.polarity === '极性分子';
  check(molecule.polarity === '极性分子' || molecule.polarity === '非极性分子', p('polarity 不合法'));
  check(Boolean(molecule.dipole) === isPolar, p(`极性为 ${molecule.polarity}，但 dipole ${molecule.dipole ? '存在' : '缺失'}（应一一对应）`));
  if (molecule.dipole) {
    check(isFiniteVec(molecule.dipole.from) && isFiniteVec(molecule.dipole.to), p('dipole.from/to 必须是三维有限向量'));
    check(length(sub(molecule.dipole.to, molecule.dipole.from)) > 0.1, p('dipole 箭头长度太短'));
  }

  check(['hydrogen', 'dipole', 'dispersion'].includes(molecule.imf?.type), p('imf.type 不合法'));
  check(typeof molecule.imf?.short === 'string' && molecule.imf.short.length > 0, p('imf.short 不能为空'));
  if (molecule.imf?.type === 'hydrogen') check(isPolar, p('只有极性分子才应使用氢键类型 imf'));
  check(typeof molecule.imf?.contactLabel === 'string' && molecule.imf.contactLabel.length > 0, p('imf.contactLabel 不能为空'));

  // Intermolecular scenes are fully declarative: two placed copies plus the
  // atom pairs that carry dashed contacts. No renderer-side molecule-id branches.
  const scene = molecule.imf?.scene;
  check(Array.isArray(scene?.copies) && scene.copies.length === 2, p('imf.scene 必须声明两个副本'));
  check(Array.isArray(scene?.contacts) && scene.contacts.length > 0, p('imf.scene 至少声明一个接触点'));
  if (scene && Array.isArray(scene.copies) && Array.isArray(scene.contacts)) {
    scene.copies.forEach((copy, copyIndex) => {
      check(typeof copy.rotation === 'number' && Number.isFinite(copy.rotation), p(`imf.scene.copies[${copyIndex}].rotation 必须是有限数字（度）`));
      check(isFiniteVec(copy.origin), p(`imf.scene.copies[${copyIndex}].origin 必须是三维有限向量`));
      check(isFiniteVec(copy.target), p(`imf.scene.copies[${copyIndex}].target 必须是三维有限向量`));
    });

    const seenContacts = new Set();
    scene.contacts.forEach((contact, contactIndex) => {
      const ends = [contact.from, contact.to];
      const validCopy = (value) => value === 0 || value === 1;
      const endsValid = ends.every(
        (end) =>
          Array.isArray(end) &&
          end.length === 2 &&
          validCopy(end[0]) &&
          Number.isInteger(end[1]) &&
          atoms[end[1]] !== undefined,
      );
      check(endsValid, p(`imf.scene.contacts[${contactIndex}] 必须是 [副本 0|1, 原子索引] 且索引有效`));
      if (!endsValid) return;
      check(contact.from[0] !== contact.to[0], p(`imf.scene.contacts[${contactIndex}] 应连接两个不同副本`));
      const key = `${contact.from[0]}:${contact.from[1]}>${contact.to[0]}:${contact.to[1]}`;
      check(!seenContacts.has(key), p(`imf.scene.contacts[${contactIndex}] 重复（${key}）`));
      seenContacts.add(key);

      const fromCopy = scene.copies[contact.from[0]];
      const toCopy = scene.copies[contact.to[0]];
      const fromPoint = scenePoint(atoms[contact.from[1]].position, fromCopy);
      const toPoint = scenePoint(atoms[contact.to[1]].position, toCopy);
      check(Math.hypot(...sub(fromPoint, toPoint)) > 0.5, p(`imf.scene.contacts[${contactIndex}] 两端距离过近，疑似重叠`));

      if (molecule.imf.type === 'hydrogen') {
        const elements = [atoms[contact.from[1]].element, atoms[contact.to[1]].element];
        const pairsHydrogenWithAcceptor =
          (elements[0] === 'H' && ['N', 'O', 'F'].includes(elements[1])) ||
          (elements[1] === 'H' && ['N', 'O', 'F'].includes(elements[0]));
        check(pairsHydrogenWithAcceptor, p(`imf.scene.contacts[${contactIndex}] 的氢键应连接 H 与 N/O/F`));
      }

      if (molecule.imf.type === 'dipole' && molecule.dipole) {
        // The two dashed ends of an orientation-force contact must sit on opposite
        // sides (δ+ / δ−) of the dipole arrow after each copy is placed.
        const dipoleMid = molecule.dipole.from.map((value, axis) => (value + molecule.dipole.to[axis]) / 2);
        const dipoleDir = sub(molecule.dipole.to, molecule.dipole.from);
        const projection = (copy, point) => {
          const mid = scenePoint(dipoleMid, copy);
          const dir = rotateZDeg(dipoleDir, copy.rotation);
          return dot(sub(point, mid), dir);
        };
        const fromProjection = projection(fromCopy, fromPoint);
        const toProjection = projection(toCopy, toPoint);
        check(
          fromProjection * toProjection < 0,
          p(`imf.scene.contacts[${contactIndex}] 的取向力应连接偶极两端（δ+ 与 δ−），不能是同号端`),
        );
      }
    });
  }

  if (molecule.cameraDirection !== undefined) check(isFiniteVec(molecule.cameraDirection) && length(molecule.cameraDirection) > 0, p('cameraDirection 必须是非零三维向量'));
  if (molecule.viewLimits !== undefined) {
    check(molecule.cameraDirection !== undefined, p('设置 viewLimits 时也应检查默认 cameraDirection'));
    if (molecule.cameraDirection !== undefined) {
      const polar = Math.acos(molecule.cameraDirection[1] / length(molecule.cameraDirection));
      check(polar >= molecule.viewLimits.minPolarAngle && polar <= molecule.viewLimits.maxPolarAngle, p('默认视角的极角不在 viewLimits 内'));
    }
  }
}

if (failures.length > 0) {
  console.error(`Molecule data check failed: ${failures.length} problem(s).`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log(`Molecule data check passed — ${MOLECULES.length} molecules.`);
for (const molecule of MOLECULES) {
  const mark = molecule.angles[0];
  const a = molecule.atoms[mark.a].position;
  const b = molecule.atoms[mark.b].position;
  const c = molecule.atoms[mark.c].position;
  const calc = (Math.acos(dot(sub(a, b), sub(c, b)) / (length(sub(a, b)) * length(sub(c, b)))) * 180) / Math.PI;
  console.log(`  ✓ ${molecule.id.padEnd(5)} ${molecule.formula.padEnd(5)}  ${molecule.name.padEnd(6)}  AX${molecule.bondingDomains}${molecule.lonePairCount ? `E${molecule.lonePairCount}` : ''}  ${molecule.angle.padEnd(8)}  (坐标 ${calc.toFixed(2)}°)`);
}
