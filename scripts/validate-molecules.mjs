// Deterministic data gate for the VSEPR model library.
// Run with: pnpm validate:data  (or: node scripts/validate-molecules.mjs)
// Node 24 can import the TypeScript data module directly (types are stripped).
import { ELEMENTS, MOLECULES } from '../src/data/molecules.ts';
import { ORGANIC_SPECIES } from '../src/data/organicSpecies.ts';
import { SKELETAL_FORMULAS } from '../src/data/skeletalFormulas.ts';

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
  Cl: [1],
  Br: [1],
  I: [1],
  P: [3, 5],
  Si: [4],
};

/** Shared aromatic-ring checks for both legacy VSEPR molecules and new organic species. */
const getAromaticAtomIndices = (rings) => {
  const indices = new Set();
  for (const ring of rings ?? []) {
    if (!ring || typeof ring !== 'object' || !Array.isArray(ring.atomIndices)) continue;
    for (const atomIndex of ring.atomIndices) {
      if (Number.isInteger(atomIndex)) indices.add(atomIndex);
    }
  }
  return indices;
};

const checkAromaticRings = (rings, atoms, check, p) => {
  if (rings === undefined) return;
  if (!Array.isArray(rings)) {
    check(false, p('aromaticRings 必须是数组'));
    return;
  }
  rings.forEach((ring, ringIndex) => {
    const prefix = `aromaticRings[${ringIndex}]`;
    check(ring !== null && typeof ring === 'object' && !Array.isArray(ring), p(`${prefix} 必须是对象`));
    if (ring === null || typeof ring !== 'object' || Array.isArray(ring)) return;
    const validAtoms =
      Array.isArray(ring.atomIndices) &&
      ring.atomIndices.length >= 5 &&
      new Set(ring.atomIndices).size === ring.atomIndices.length &&
      ring.atomIndices.every((atomIndex) => Number.isInteger(atomIndex) && atoms[atomIndex] !== undefined);
    check(validAtoms, p(`${prefix}.atomIndices 必须是至少 5 个互不重复的有效原子索引`));
    check(isFiniteVec(ring.center), p(`${prefix}.center 必须是三维有限向量`));
    check(
      ring.normal === undefined || (isFiniteVec(ring.normal) && length(ring.normal) > 1e-6),
      p(`${prefix}.normal 必须是非零三维有限向量或不写`),
    );
    check(typeof ring.radius === 'number' && Number.isFinite(ring.radius) && ring.radius > 0, p(`${prefix}.radius 必须是正数`));
  });
};

/** Shared IMF scene checks used by legacy VSEPR molecules and new organic species. */
const validateIntermolecularForce = (imf, molecule, atoms, check, p) => {
  check(imf !== null && typeof imf === 'object', p('imf 必须是对象'));
  if (imf === null || typeof imf !== 'object') return;
    check(['hydrogen', 'dipole', 'dispersion'].includes(imf.type), p('imf.type 不合法'));
    check(typeof imf.short === 'string' && imf.short.length > 0, p('imf.short 不能为空'));
    if (imf.type === 'hydrogen' && typeof molecule.polarity === 'string') {
      check(molecule.polarity === '极性分子', p('只有极性分子才应使用氢键类型 imf'));
    }
    check(typeof imf.contactLabel === 'string' && imf.contactLabel.length > 0, p('imf.contactLabel 不能为空'));

    // Intermolecular scenes are fully declarative: two placed copies plus the
    // atom pairs that carry dashed contacts. No renderer-side molecule-id branches.
    const scene = imf.scene;
    check(Array.isArray(scene?.copies) && scene.copies.length === 2, p('imf.scene 必须声明两个副本'));
    check(Array.isArray(scene?.contacts) && scene.contacts.length > 0, p('imf.scene 至少声明一个接触点'));
    // Only check contact geometry after the two-copy precondition passed.
    // Otherwise an invalid short `copies` array would leave an undefined copy
    // and crash scenePoint() instead of reporting readable validation errors.
    if (scene && Array.isArray(scene.copies) && scene.copies.length === 2 && Array.isArray(scene.contacts)) {
      let copiesValid = true;
      scene.copies.forEach((copy, copyIndex) => {
        check(copy !== null && typeof copy === 'object' && !Array.isArray(copy), p(`imf.scene.copies[${copyIndex}] 必须是对象`));
        if (copy === null || typeof copy !== 'object' || Array.isArray(copy)) {
          copiesValid = false;
          return;
        }
        const rotationOk = typeof copy.rotation === 'number' && Number.isFinite(copy.rotation);
        const originOk = isFiniteVec(copy.origin);
        const targetOk = isFiniteVec(copy.target);
        check(rotationOk, p(`imf.scene.copies[${copyIndex}].rotation 必须是有限数字（度）`));
        check(originOk, p(`imf.scene.copies[${copyIndex}].origin 必须是三维有限向量`));
        check(targetOk, p(`imf.scene.copies[${copyIndex}].target 必须是三维有限向量`));
        if (!rotationOk || !originOk || !targetOk) copiesValid = false;
      });
      const atomsValid = atoms.every((atom) => atom !== null && typeof atom === 'object' && isFiniteVec(atom.position));
      if (!atomsValid) check(false, p('atoms 中存在无效坐标，跳过 IMF 接触几何计算'));
      const dipole = molecule.dipole;
      const dipoleValid =
        dipole === undefined ||
        (dipole !== null && typeof dipole === 'object' && isFiniteVec(dipole.from) && isFiniteVec(dipole.to));
      if (!dipoleValid) check(false, p('dipole.from / dipole.to 必须是三维有限向量，跳过取向力几何计算'));
      const geometrySafe = copiesValid && atomsValid && (imf.type !== 'dipole' || dipoleValid);

      const seenContacts = new Set();
      scene.contacts.forEach((contact, contactIndex) => {
        check(contact !== null && typeof contact === 'object' && !Array.isArray(contact), p(`imf.scene.contacts[${contactIndex}] 必须是对象`));
        if (contact === null || typeof contact !== 'object' || Array.isArray(contact)) return;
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
        if (!fromCopy || !toCopy) {
          check(false, p(`imf.scene.contacts[${contactIndex}] 引用了不存在的副本`));
          return;
        }
        // Invalid placement vectors, atom coordinates or dipole vectors were
        // already reported above; never feed them to scenePoint()/projection
        // (malformed input must yield readable errors, not a TypeError).
        if (!geometrySafe) return;
        const fromPoint = scenePoint(atoms[contact.from[1]].position, fromCopy);
        const toPoint = scenePoint(atoms[contact.to[1]].position, toCopy);
        check(Math.hypot(...sub(fromPoint, toPoint)) > 0.5, p(`imf.scene.contacts[${contactIndex}] 两端距离过近，疑似重叠`));

        if (imf.type === 'hydrogen') {
          const elements = [atoms[contact.from[1]].element, atoms[contact.to[1]].element];
          const pairsHydrogenWithAcceptor =
            (elements[0] === 'H' && ['N', 'O', 'F'].includes(elements[1])) ||
            (elements[1] === 'H' && ['N', 'O', 'F'].includes(elements[0]));
          check(pairsHydrogenWithAcceptor, p(`imf.scene.contacts[${contactIndex}] 的氢键应连接 H 与 N/O/F`));
        }

        if (imf.type === 'dipole' && molecule.dipole) {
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
    if (atom.formalCharge !== undefined) check(Number.isInteger(atom.formalCharge), p(`atom[${atomIndex}].formalCharge 必须是整数`));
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

  checkAromaticRings(molecule.aromaticRings, atoms, check, p);
  const aromaticAtomIndices = getAromaticAtomIndices(molecule.aromaticRings);

  // Valence sanity: legacy benzene-ring carbons may carry three single-bond
  // neighbours plus the declared aromatic ring; other atoms use standard valences.
  atoms.forEach((atom, atomIndex) => {
    const used = bonds
      .filter((bond) => bond.a === atomIndex || bond.b === atomIndex)
      .reduce((sum, bond) => sum + bond.order, 0);
    const allowed = [...(allowedValences[atom.element] ?? [])];
    if (aromaticAtomIndices.has(atomIndex) && atom.element === 'C') allowed.push(3);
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

  validateIntermolecularForce(molecule.imf, molecule, atoms, check, p);

  if (molecule.cameraDirection !== undefined) check(isFiniteVec(molecule.cameraDirection) && length(molecule.cameraDirection) > 0, p('cameraDirection 必须是非零三维向量'));
  if (molecule.viewLimits !== undefined) {
    check(molecule.cameraDirection !== undefined, p('设置 viewLimits 时也应检查默认 cameraDirection'));
    if (molecule.cameraDirection !== undefined) {
      const polar = Math.acos(molecule.cameraDirection[1] / length(molecule.cameraDirection));
      check(polar >= molecule.viewLimits.minPolarAngle && polar <= molecule.viewLimits.maxPolarAngle, p('默认视角的极角不在 viewLimits 内'));
    }
  }
}

// ---------------------------------------------------------------------------
// Organic textbook species (non-legacy records). The list is empty in S0;
// the contract and its validation are ready for the chapter batches.
// ---------------------------------------------------------------------------

for (const [index, species] of ORGANIC_SPECIES.entries()) {
  if (species === null || typeof species !== 'object' || Array.isArray(species)) {
    check(false, `ORGANIC_SPECIES[${index}] 必须是对象`);
    continue;
  }
  const p = (message) => `${species.id ?? '(missing id)'} ${species.formula ?? ''}: ${message}`;
  const kind = species.kind;

  check(typeof species.id === 'string' && /^[a-z0-9]+$/.test(species.id), p('id 必须是小写字母 + 数字'));
  check(!seenIds.has(species.id), p('id 重复或与旧 VSEPR 库冲突'));
  seenIds.add(species.id);
  check(typeof species.name === 'string' && species.name.length > 0, p('name 不能为空'));
  if (species.nameStatus !== undefined) {
    check(
      ['textbook_name', 'textbook_alias_merged', 'inferred_from_structure', 'inferred_from_formula', 'inferred_common_name', 'inferred_from_reaction', 'inferred_from_route'].includes(species.nameStatus),
      p('nameStatus 不合法'),
    );
  }
  if (species.nameNote !== undefined) {
    check(typeof species.nameNote === 'string' && species.nameNote.trim().length > 0, p('nameNote 必须是非空字符串'));
  }
  if (species.inchiKey !== undefined) {
    check(/^[A-Z]{14}-[A-Z]{10}-[A-Z]$/.test(species.inchiKey), p('inchiKey 格式不合法'));
  }
  check(typeof species.formula === 'string' && species.formula.length > 0, p('formula 不能为空'));
  check(['molecule', 'ion', 'repeat-unit', 'fragment'].includes(kind), p('kind 不合法'));
  if (species.aliases !== undefined) {
    check(Array.isArray(species.aliases) && species.aliases.every((alias) => typeof alias === 'string' && alias.length > 0), p('aliases 必须是非空字符串数组'));
  }
  check(typeof species.smiles === 'string' && species.smiles.trim().length > 0, p('smiles 必须是非空 canonical isomeric SMILES'));
  check(typeof species.structureSource === 'string' && species.structureSource.trim().length > 0, p('structureSource 必须写明结构来源（页码/图号/审校）'));
  check(['draft', 'machine-checked', 'reviewed'].includes(species.reviewStatus), p('reviewStatus 不合法'));
  const skeletalOnly = Array.isArray(species.availableViews) && species.availableViews.length === 1 && species.availableViews[0] === 'skeletal';
  if (!skeletalOnly) {
    const generator = species.coordinateGenerator;
    check(generator && typeof generator.tool === 'string' && generator.tool.length > 0, p('coordinateGenerator.tool 不能为空'));
    check(generator && typeof generator.version === 'string' && generator.version.length > 0, p('coordinateGenerator.version 不能为空'));
    if (generator?.seed !== undefined) check(Number.isInteger(generator.seed), p('coordinateGenerator.seed 必须是整数'));
    if (generator?.method !== undefined) check(typeof generator.method === 'string' && generator.method.length > 0, p('coordinateGenerator.method 必须是非空字符串'));
    if (generator?.params !== undefined) check(typeof generator.params === 'string' && generator.params.length > 0, p('coordinateGenerator.params 必须是非空字符串'));
  }
  check(Array.isArray(species.availableViews) && species.availableViews.length > 0, p('availableViews 至少声明一个可用视图'));
  if (Array.isArray(species.availableViews)) {
    check(species.availableViews.every((view) => ['skeletal', 'ball-stick', 'space-filling', 'cloud', 'intermolecular'].includes(view)), p('availableViews 含未知视图'));
    check(new Set(species.availableViews).size === species.availableViews.length, p('availableViews 不能重复'));
    if (species.availableViews.includes('intermolecular')) {
      check(species.imf !== undefined, p('声明了 intermolecular 视图就必须有审校过的 imf 场景'));
    }
  }
  check(Number.isInteger(species.chapter) && species.chapter >= 1 && species.chapter <= 5, p('chapter 必须是 1–5'));
  check(typeof species.family === 'string' && species.family.length > 0, p('family 不能为空'));
  check(
    Array.isArray(species.functionalGroups) && species.functionalGroups.every((group) => typeof group === 'string' && group.length > 0),
    p('functionalGroups 必须是字符串数组'),
  );
  check(Array.isArray(species.textbookRefs) && species.textbookRefs.length > 0, p('textbookRefs 至少一条'));
  (species.textbookRefs ?? []).forEach((ref, refIndex) => {
    check(Number.isInteger(ref.chapter) && ref.chapter >= 1 && ref.chapter <= 5, p(`textbookRefs[${refIndex}].chapter 必须是 1–5`));
    check(Number.isInteger(ref.printedPage) && ref.printedPage > 0, p(`textbookRefs[${refIndex}].printedPage 必须是正整数`));
    check(Array.isArray(ref.contexts) && ref.contexts.length > 0, p(`textbookRefs[${refIndex}].contexts 至少一项`));
    check(
      (ref.contexts ?? []).every((context) => ['正文', '实验', '插图', '资料卡片', '习题', '整理提升'].includes(context)),
      p(`textbookRefs[${refIndex}].contexts 含未知出现形式`),
    );
    if (ref.pdfPage !== undefined) check(Number.isInteger(ref.pdfPage) && ref.pdfPage > 0, p(`textbookRefs[${refIndex}].pdfPage 必须是正整数`));
    if (ref.evidence !== undefined) check(typeof ref.evidence === 'string' && ref.evidence.length > 0, p(`textbookRefs[${refIndex}].evidence 必须是非空字符串`));
  });
  if (kind === 'repeat-unit' || kind === 'fragment') {
    check(typeof species.summary === 'string' && species.summary.length > 0, p('repeat-unit / fragment 必须写 summary，明确说明不是完整单分子'));
  }
  if (species.charge !== undefined) check(Number.isInteger(species.charge), p('charge 必须是整数'));
  const unspecified = species.stereoStatus === 'unspecified';
  if (species.stereoStatus !== undefined) check(unspecified, p('stereoStatus 目前只允许 unspecified'));
  if (unspecified) {
    check(skeletalOnly, p('stereoStatus=unspecified 的记录必须严格 availableViews=[skeletal]'));
    check(kind === 'molecule', p('stereoStatus=unspecified 只能用于 molecule（repeat-unit/fragment另有规则）'));
    check(typeof species.stereoNote === 'string' && species.stereoNote.trim().length > 0, p('stereoStatus=unspecified 必须写 stereoNote'));
    check(!/[@/\\]/.test(species.smiles), p('stereoStatus=unspecified 的 SMILES 不得含 @ / \\ 立体描述符'));
  }
  if (kind === 'repeat-unit' || kind === 'fragment') {
    check(skeletalOnly, p(`${kind} 必须严格 availableViews=[skeletal]`));
  }

  // 2D-only records: stereo-unspecified small molecules and honest polymer
  // repeat units. They must not carry 3D coordinates or a coordinate generator.
  if (skeletalOnly) {
    check(['molecule', 'ion', 'repeat-unit', 'fragment'].includes(kind), p('skeletal-only 记录只允许 molecule/ion/repeat-unit/fragment'));
    check(Array.isArray(species.atoms) && species.atoms.length === 0, p('skeletal-only 记录不得携带三维原子/坐标（atoms 必须为空）'));
    check(Array.isArray(species.bonds) && species.bonds.length === 0, p('skeletal-only 记录不得携带三维键（bonds 必须为空）'));
    check(!species.coordinateGenerator, p('skeletal-only 记录不得带 coordinateGenerator'));
    check(!Array.isArray(species.atomMapping) || species.atomMapping.length === 0, p('skeletal-only 记录的 atomMapping 必须为空/省略'));
    check((species.vseprCenters ?? []).length === 0, p('skeletal-only 记录不得带 vseprCenters'));
    check((species.aromaticRings ?? []).length === 0, p('skeletal-only 记录不得带 aromaticRings'));
    check((species.stereo ?? []).length === 0, p('skeletal-only 记录不得带 stereo 标记'));
    check((species.angles ?? []).length === 0 && (species.lonePairs ?? []).length === 0, p('skeletal-only 记录不得带 angles/lonePairs'));
    check(!species.imf && !species.cameraDirection && !species.viewLimits, p('skeletal-only 记录不得带三维视图字段'));
    if (kind === 'molecule') {
      check(species.stereoStatus === 'unspecified', p('skeletal-only molecule 必须声明 stereoStatus=unspecified'));
      check(typeof species.stereoNote === 'string' && species.stereoNote.trim().length > 0, p('stereoStatus=unspecified 必须写 stereoNote'));
    }
    if (kind === 'repeat-unit') {
      check(typeof species.repeatUnit === 'object' && species.repeatUnit !== null, p('repeat-unit 必须带 repeatUnit'));
      if (species.repeatUnit) {
        check(typeof species.repeatUnit.openBondSmiles === 'string' && species.repeatUnit.openBondSmiles.length > 0, p('repeatUnit.openBondSmiles 不能为空'));
        check(species.repeatUnit.openBondSmiles === species.smiles, p('repeatUnit.openBondSmiles 应与 smiles 一致'));
        check(typeof species.repeatUnit.bracketLabel === 'string' && species.repeatUnit.bracketLabel.length > 0, p('repeatUnit.bracketLabel 不能为空'));
        if (species.repeatUnit.note !== undefined) check(typeof species.repeatUnit.note === 'string' && species.repeatUnit.note.length > 0, p('repeatUnit.note 必须非空'));
      }
    }
    continue;
  }

  const { atoms, bonds } = species;
  check(Array.isArray(atoms) && atoms.length >= 2, p('至少需要 2 个原子'));
  check(Array.isArray(bonds) && bonds.length >= 1, p('至少需要 1 根键'));
  if (!Array.isArray(atoms) || !Array.isArray(bonds)) continue;

  if (Array.isArray(species.atomMapping)) {
    const mappedAtoms = new Set();
    species.atomMapping.forEach((entry, mapIndex) => {
      const validEntry =
        entry &&
        Number.isInteger(entry.atomIndex) &&
        atoms[entry.atomIndex] !== undefined &&
        Number.isInteger(entry.smilesAtomIndex) &&
        entry.smilesAtomIndex >= 0;
      check(validEntry, p(`atomMapping[${mapIndex}] 必须是 { atomIndex, smilesAtomIndex } 且索引有效`));
      if (validEntry) {
        check(!mappedAtoms.has(entry.atomIndex), p(`atomMapping[${mapIndex}] 的 atomIndex 重复`));
        mappedAtoms.add(entry.atomIndex);
      }
    });
    check(mappedAtoms.size === atoms.length, p(`atomMapping 应覆盖全部 ${atoms.length} 个原子，实际 ${mappedAtoms.size} 个`));
  } else {
    check(false, p('atomMapping 必须是数组并覆盖全部原子'));
  }

  atoms.forEach((atom, atomIndex) => {
    check(Object.hasOwn(ELEMENTS, atom.element), p(`atom[${atomIndex}] 的元素 ${atom.element} 未在 ELEMENTS 中定义`));
    check(isFiniteVec(atom.position), p(`atom[${atomIndex}] 的坐标必须是 3 个有限数字`));
    if (atom.formalCharge !== undefined) check(Number.isInteger(atom.formalCharge), p(`atom[${atomIndex}].formalCharge 必须是整数`));
  });
  const formalChargeSum = atoms.reduce((sum, atom) => sum + (atom.formalCharge ?? 0), 0);
  if (atoms.some((atom) => atom.formalCharge !== undefined)) {
    check(formalChargeSum === (species.charge ?? 0), p(`atoms 的 formalCharge 总和 ${formalChargeSum} 应等于 species.charge ${species.charge ?? 0}`));
  }

  const bondKeys = new Set();
  const adjacency = Array.from({ length: atoms.length }, () => new Set());
  bonds.forEach((bond, bondIndex) => {
    check(Number.isInteger(bond.a) && Number.isInteger(bond.b) && atoms[bond.a] !== undefined && atoms[bond.b] !== undefined, p(`bond[${bondIndex}] 索引越界`));
    check(bond.a !== bond.b, p(`bond[${bondIndex}] 不能连接同一个原子`));
    check([1, 2, 3].includes(bond.order), p(`bond[${bondIndex}] order 必须为 1/2/3`));
    if (atoms[bond.a] !== undefined && atoms[bond.b] !== undefined) {
      const key = [bond.a, bond.b].sort((x, y) => x - y).join('-');
      check(!bondKeys.has(key), p(`bond[${bondIndex}] 重复（${key}）`));
      bondKeys.add(key);
      adjacency[bond.a].add(bond.b);
      adjacency[bond.b].add(bond.a);
    }
  });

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

  checkAromaticRings(species.aromaticRings, atoms, check, p);
  const aromaticAtoms = getAromaticAtomIndices(species.aromaticRings);
  if (!species.charge) {
    atoms.forEach((atom, atomIndex) => {
      const used = bonds
        .filter((bond) => bond.a === atomIndex || bond.b === atomIndex)
        .reduce((sum, bond) => sum + bond.order, 0);
      const allowed = [...(allowedValences[atom.element] ?? [])];
      if (aromaticAtoms.has(atomIndex) && atom.element === 'C') allowed.push(3);
      // Aromatic N may be pyridine-like (two aromatic bonds, no H) or
      // pyrrole-like ([nH], two aromatic bonds plus an implicit H). Both are
      // normal reviewed heteroaromatic purines/pyrimidines/nucleosides.
      if (aromaticAtoms.has(atomIndex) && atom.element === 'N') allowed.push(2, 3);
      // Charge-separated Lewis forms used by the reviewed textbook records:
      // nitro N+ has four bonds, O− has one bond. Any other unusual charged
      // valence still fails until explicitly reviewed and added here.
      if (atom.formalCharge === 1 && atom.element === 'N') allowed.push(4);
      if (atom.formalCharge === -1 && atom.element === 'O') allowed.push(1);
      if (allowed.length > 0) {
        check(allowed.includes(used), p(`atom[${atomIndex}] ${atom.element} 的键级和为 ${used}，允许 ${allowed.join('/')}`));
      }
    });
  }

  // Formula ↔ atom inventory only applies to complete finite molecules/ions.
  // Fragments and repeat units intentionally carry a representative formula.
  if (kind === 'molecule' || kind === 'ion') {
    const formulaCounts = parseFormula(species.formula);
    const atomCounts = {};
    for (const atom of atoms) atomCounts[atom.element] = (atomCounts[atom.element] ?? 0) + 1;
    check(
      JSON.stringify(Object.entries(formulaCounts).sort()) === JSON.stringify(Object.entries(atomCounts).sort()),
      p(`formula ${species.formula} 与 atoms 的元素数量不一致`),
    );
  }

  const centers = species.vseprCenters;
  if (centers !== undefined) {
    check(Array.isArray(centers), p('vseprCenters 必须是数组'));
  }
  if (Array.isArray(centers)) {
    check(centers.length > 0, p('vseprCenters 若声明，至少给一个中心'));
    const centerIndices = new Set();
    centers.forEach((center, centerIndex) => {
      const validCenter = Number.isInteger(center.atomIndex) && atoms[center.atomIndex] !== undefined;
      check(validCenter, p(`vseprCenters[${centerIndex}].atomIndex 越界`));
      check(!centerIndices.has(center.atomIndex), p(`vseprCenters[${centerIndex}].atomIndex 重复`));
      centerIndices.add(center.atomIndex);
      check(typeof center.label === 'string' && center.label.length > 0, p(`vseprCenters[${centerIndex}].label 不能为空`));
      check(Number.isInteger(center.bondingDomains) && center.bondingDomains >= 0, p(`vseprCenters[${centerIndex}].bondingDomains 非负整数`));
      check(Number.isInteger(center.lonePairCount) && center.lonePairCount >= 0, p(`vseprCenters[${centerIndex}].lonePairCount 非负整数`));
      check(typeof center.electronGeometry === 'string' && center.electronGeometry.length > 0, p(`vseprCenters[${centerIndex}].electronGeometry 不能为空`));
      check(typeof center.shape === 'string' && center.shape.length > 0, p(`vseprCenters[${centerIndex}].shape 不能为空`));
      if (!validCenter) return;
      const incident = bonds.filter((bond) => bond.a === center.atomIndex || bond.b === center.atomIndex).length;
      check(center.bondingDomains === incident, p(`vseprCenters[${centerIndex}].bondingDomains=${center.bondingDomains}，实际连了 ${incident} 根键`));
      const pairsAtCenter = (species.lonePairs ?? []).filter((pair) => (pair.centerAtomIndex ?? (centers.length === 1 ? center.atomIndex : undefined)) === center.atomIndex).length;
      check(center.lonePairCount === pairsAtCenter, p(`vseprCenters[${centerIndex}].lonePairCount=${center.lonePairCount}，实际 ${pairsAtCenter} 对`));
    });
    (species.angles ?? []).forEach((mark, markIndex) => {
      check(atoms[mark.a] !== undefined && atoms[mark.b] !== undefined && atoms[mark.c] !== undefined, p(`angles[${markIndex}] 的原子索引越界`));
      check(centerIndices.has(mark.b), p(`angles[${markIndex}].b 应是已声明 VSEPR 中心之一`));
    });
    (species.lonePairs ?? []).forEach((pair, pairIndex) => {
      const centerIndex = pair.centerAtomIndex ?? (centers.length === 1 ? centers[0].atomIndex : undefined);
      check(centerIndex !== undefined && centerIndices.has(centerIndex), p(`lonePairs[${pairIndex}] 必须指向已声明的 VSEPR 中心`));
      check(isFiniteVec(pair.direction) && length(pair.direction) > 1e-6, p(`lonePairs[${pairIndex}].direction 必须是非零三维向量`));
    });
  } else {
    check((species.angles ?? []).length === 0, p('未声明 vseprCenters 时不应带 angles'));
    check((species.lonePairs ?? []).length === 0, p('未声明 vseprCenters 时不应带 lonePairs'));
  }

  if (species.imf !== undefined) {
    validateIntermolecularForce(species.imf, species, atoms, check, p);
  }

  if (species.cameraDirection !== undefined) check(isFiniteVec(species.cameraDirection) && length(species.cameraDirection) > 0, p('cameraDirection 必须是非零三维向量'));
  if (species.viewLimits !== undefined && species.cameraDirection !== undefined) {
    const polar = Math.acos(species.cameraDirection[1] / length(species.cameraDirection));
    check(polar >= species.viewLimits.minPolarAngle && polar <= species.viewLimits.maxPolarAngle, p('默认视角的极角不在 viewLimits 内'));
  }
}

// Skeletal (bond-line) formulas: every reviewed organic species and the five
// legacy organic VSEPR teaching models must have one RDKit 2D depiction; the
// six legacy inorganic models must not be given a skeletal view.
const legacyOrganicMolecules = MOLECULES.filter((molecule) => molecule.category === 'organic');
const legacyInorganicMolecules = MOLECULES.filter((molecule) => molecule.category !== 'organic');
const expectedSkeletalIds = new Set([
  ...legacyOrganicMolecules.map((molecule) => molecule.id),
  ...ORGANIC_SPECIES.map((species) => species.id),
]);
const skeletalIds = Object.keys(SKELETAL_FORMULAS);
const sp = (message) => `skeletal: ${message}`;
check(skeletalIds.length === expectedSkeletalIds.size, sp(`SKELETAL_FORMULAS 应覆盖 ${expectedSkeletalIds.size} 个有机条目，实际 ${skeletalIds.length} 个`));
for (const id of expectedSkeletalIds) check(Object.hasOwn(SKELETAL_FORMULAS, id), sp(`SKELETAL_FORMULAS 缺少有机条目 ${id}`));
for (const id of skeletalIds) check(expectedSkeletalIds.has(id), sp(`SKELETAL_FORMULAS 含非有机/未知条目 ${id}`));
for (const species of ORGANIC_SPECIES) {
  check(species.availableViews[0] === 'skeletal', sp(`${species.id} 的 availableViews 首位应为 skeletal`));
  const depiction = SKELETAL_FORMULAS[species.id];
  if (depiction) check(depiction.sourceSmiles === species.smiles, sp(`${species.id} 的键线式 sourceSmiles 应与 organic SMILES 一致`));
}
const expectedLegacySkeletalSmiles = { ch4: 'C', c2h4: 'C=C', c2h2: 'C#C', c6h6: 'c1ccccc1', ch2o: 'C=O' };
for (const molecule of legacyOrganicMolecules) {
  const depiction = SKELETAL_FORMULAS[molecule.id];
  if (depiction) {
    check(depiction.sourceSmiles === expectedLegacySkeletalSmiles[molecule.id], sp(`${molecule.id} legacy 键线式 SMILES 不符`));
    check(depiction.alt.includes(molecule.name), sp(`${molecule.id} 键线式 alt 应包含名称 ${molecule.name}`));
  }
}
for (const molecule of legacyInorganicMolecules) check(!SKELETAL_FORMULAS[molecule.id], sp(`非有机 legacy 模型 ${molecule.id} 不应有键线式`));
for (const [id, depiction] of Object.entries(SKELETAL_FORMULAS)) {
  check(typeof depiction.svg === 'string' && depiction.svg.startsWith('<svg') && depiction.svg.endsWith('</svg>'), sp(`${id} 键线式 svg 应为完整 inline svg`));
  check(!/<script\b|<foreignObject\b|\son\w+\s*=/i.test(depiction.svg), sp(`${id} 键线式 svg 不应含可执行内容`));
  check(depiction.width === 640 && depiction.height === 420 && depiction.viewBox === '0 0 640 420', sp(`${id} 键线式尺寸/viewBox 应为 640×420`));
  check(depiction.svg.includes("viewBox='0 0 640 420'") || depiction.svg.includes('viewBox="0 0 640 420"'), sp(`${id} 键线式 svg 自带 viewBox 不符`));
  check(!/<rect\b/i.test(depiction.svg), sp(`${id} 键线式应透明底（不应有背景 rect）`));
  check(typeof depiction.sourceSmiles === 'string' && depiction.sourceSmiles.length > 0, sp(`${id} 键线式缺少 sourceSmiles`));
  check(typeof depiction.alt === 'string' && depiction.alt.trim().length > 0, sp(`${id} 键线式缺少 alt`));
  check(depiction.generator?.tool === 'RDKit' && depiction.generator?.method === 'MolDraw2DSVG + CoordGen' && depiction.generator?.background === 'transparent', sp(`${id} 键线式生成器元数据不符`));
  check(typeof depiction.generator?.version === 'string' && depiction.generator.version.length > 0, sp(`${id} 键线式缺少 RDKit 版本`));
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
if (ORGANIC_SPECIES.length > 0) {
  console.log(`Organic species check passed — ${ORGANIC_SPECIES.length} reviewed records.`);
}
console.log(`Skeletal formula check passed — ${skeletalIds.length} depictions (${ORGANIC_SPECIES.length} reviewed organic + ${legacyOrganicMolecules.length} legacy organic).`);
