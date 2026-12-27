# MoleculeData 数据契约与录入模板

数据文件：`src/data/molecules.ts`。接口 `MoleculeData` 与 `ElementSymbol` 在同一文件；新增 id 要同时改顶部 `MoleculeId` 联合类型和 `MOLECULES` 数组（**追加到末尾**，`order` 用下一个两位数编号，现有 01–10 → 新的是 `'11'`）。不要重排旧条目或用新 id 覆盖旧 id。

## 1. 字段清单

| 字段 | 类型/取值 | 含义与约定 |
|---|---|---|
| `id` | `MoleculeId` 小写字母数字 | 新增时同时加入联合类型；如 `ch2o` |
| `order` | 两位字符串 `'01'`… | 与数组顺序一致；`validate:data` 会检查 |
| `name` / `formula` | 中文名 / Unicode 下标分子式 | 如 `甲醛` / `CH₂O`；公式元素计数须等于 `atoms` |
| `category` | `'organic'` \| `'structure'` | 有机放 `organic`；不影响渲染 |
| `level` | `'基础'` \| `'高频'` \| `'易错'` \| `'拓展'` | 诊断单右上角难度标签 |
| `centerAtomIndex` | 数组索引 | 诊断单/孤对/部分角度围绕它；通常为 0 |
| `centerLabel` / `centerElement` | 字符串 / `ElementSymbol` | 如 `C`、`C₁`；`centerLabel` 必须以 `centerElement` 开头；中心原子元素须一致 |
| `bondingDomains` | 整数 | 中心连接的成键域数 = 中心键的根数（**重键只算 1**） |
| `lonePairCount` | 整数 | 必须等于 `lonePairs.length`；只表示**诊断中心**的孤对 |
| `electronGeometry` / `shape` | 中文构型 | 如 `平面三角形`、`V 形`；`shapeAlias` 可选（如 `4 个原子共平面`） |
| `hybridization` / `angle` | 字符串 | 如 `sp²` / `理想 120°`；`angle` 应与第一个角度标注数值一致 |
| `polarity` | `'极性分子'` \| `'非极性分子'` | 与 `dipole` 是否提供严格一一对应（`validate:data` 检查） |
| `atoms` | `{element, position:[x,y,z]}[]` | `element` 必须在 `ELEMENTS` 中；坐标单位是近似 Å 的教学单位 |
| `bonds` | `{a,b,order:1\|2\|3}[]` | `a`/`b` 是原子索引；无自环、无重复；图连通；非芳香/非特殊价态按常见价态校验 |
| `lonePairs` | `{direction:[x,y,z]}[]` | **诊断中心**的孤对方向向量（从中心指向孤对）；可多对；不要归一化也不必，会归一化 |
| `angles` | `AngleMark[]` | 至少 1 个；`a-b-c` 的 `b` 是中心原子索引；显示角度以坐标为准，必须 ≤0.05° 一致 |
| `dipole` | `{from:[x,y,z], to:[x,y,z]}` | 仅极性分子；方向 `from → to` 表示 δ+ → δ−；应避开原子，长度约 1.5–2.5 单位 |
| `highlight` | `{text, position, tone:'amber'\|'lime'}` 可选 | 如苯环 `离域大 π 键`、HCHO 可不加 |
| `cameraDirection` | `Vec3` 可选 | 默认取 `[0.32,0.22,1]`；`buildScene` 的 `cameraDirectionFor` 优先此值；排除孤对/原子遮挡、偶极箭头与标签 |
| `viewLimits` | `{minPolarAngle,maxPolarAngle}` 可选 | 极角从 +Y 起算（弧度）；防止某些分子的后方原子被误看成在中心原子上方（NH₃ 的例子）；默认视角必须在范围内 |
| `domainNote` / `shapeNote` / `takeaway` | 字符串 | 1 步/3 步/4 步诊断卡文案；必须与计数、构型、角度一致，不要用“我以为” |
| `imf` | `IntermolecularForce` | `type: hydrogen\|dipole\|dispersion`；`short`、`detail`、`contactLabel`、`sceneNote` 都要写；氢键只给真正有 N/O/F—H 给体的极性分子 |
| `isMultiCenter` | 可选 boolean | 如乙烯/乙炔/苯；在 `domainNote` 明说“以 C₁ 为中心” |
| `isAromatic` | 可选 boolean | 影响芳香环视觉和价态校验的允许值；普通新分子不要乱标 |

`AngleMark`：

- `a`、`b`、`c`：三个原子索引；夹角是向量 `b→a` 与 `b→c` 的夹角；**`b` 必须是诊断中心**（校验器强制）。
- `value`：显示值，度分字符串（`104°30′`、`理想 120°` 也可被解析，取第一个度分数字）。应取两键在坐标中的实际夹角的合理舍入；`validate:data` 容差 0.05°（度数）。
- `radius`：弧线半径（可省略，默认两中心键较短者 ×0.56）；一般 0.54–0.8，按两原子球半径留出空间。
- `normal`：只在接近 180° 时用于确定弧线所在平面（默认 `[0,0,1]`）；近 180° 没有 `normal` 时校验器会失败并提示补上（非直线中心通常不需要写，但现有平面分子会写）。

## 2. 文件骨架

把一个新条目加到 `MOLECULES` 数组末尾（下面是结构性模板，占位不是数值）：

```ts
{
  id: 'xyz',
  order: '11',
  name: '中文名',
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
    // 其余原子按中心键/角度计算
  ],
  bonds: [
    // 重键用 order: 2 或 3；成键域数仍按“根”计
  ],
  lonePairs: [],
  angles: [{ a: 2, b: 0, c: 3, value: '120°', radius: 0.63, normal: [0, 0, 1] }],
  dipole: { from: [x1, y1, z1], to: [x2, y2, z2] }, // 仅极性分子需要
  // cameraDirection: [x, y, z], // 默认视角不清时再加
  // viewLimits: { minPolarAngle, maxPolarAngle }, // 仅防误读必需时
  domainNote: '……中心 σ 键/孤对计数……',
  shapeNote: '……去掉孤对后看到什么构型……',
  takeaway: '……一两句话的答题抓手（含角度的口径）……',
  imf: {
    type: 'dipole',
    short: '取向力 · 色散力',
    detail: '为什么极性/有无氢键……',
    contactLabel: '取向力',
    sceneNote: '虚线仅示意相邻……分子间的……，不对应真实分子间距。',
  },
},
```

加入后记得给 `MoleculeId` 联合类型加上相应 id。`MOLECULE_BY_ID`、库列表、诊断卡、四视图都从 `MOLECULES` 派生，通常不需要手动登记。

## 3. 哪些 UI 逻辑会读取数据（检查点）

- `LabSection.tsx`：分子库遍历 `MOLECULES`；`hasLonePairs = lonePairCount > 0`（为 0 时“孤对电子”按钮禁用）；`hasDipole = Boolean(molecule.dipole)`；“键角/偶极”只在 `ball-stick`/`cloud` 可用。层显隐由 `MoleculeStage` 重建后统一处理。
- **顶部搜索与专属页（v1.2.0 起，自动派生）**：`MoleculeSearch.tsx` 搜索 `MOLECULES` 的 `name`、`formula`、`id`、`shape`、`shapeAlias`、`hybridization`、`electronGeometry`、分类中文名；使用 NFKC（`CH₂O` 与 `CH2O` 等价）、大小写不敏感；名称/构型类字段允许包含匹配，分子式 / id 只从开头匹配，防 `H₂O` 误命中 `CH₂O`。输入状态只在 React 内存里，不写 localStorage/sessionStorage，也不把每次输入写进 URL；切换路由会清空。`moleculeRoutes.ts` 的 `moleculePageHash(id)` 生成 `#/molecule/<id>`，`moleculeIdFromHash` 校验已有 id；`App.tsx` 负责 hash 路由、标题和滚动恢复。`LabSection.tsx` 的每个诊断单底部有“单独打开该分子的专属展示页”，独立页面用 `MoleculePageHeading` + 上下一个分子导航，共用同一个 Workbench。新增分子不需要注册索引或路由；只要 id/name/formula 合法就自动获得搜索与专属页。
- `MoleculeStage.tsx`
  - 球棍/电子云：原子球半径/颜色来自 `ELEMENTS`；键级 2/3 会画多圆柱（见 `addBondCylinder`）；
  - `buildAngleLayer`：按 `angles` 标注画弧并生成 label；非直线角由两键方向决定弧平面；标签位置在角平分线上；
  - `buildLonePairLayer`：只画 `molecule.lonePairs`，方向按 `direction`；1 对标签为“孤对电子”，≥2 对为“孤对电子 1/2…”；
  - `buildDipoleLayer`：`dipole.from/to` 的原点、方向、长度直接决定箭头与“μ 偶极”标签；
  - `buildIntermolecularScene`：对 `h2o`/`nh3`/`ch2o` 有专属定向；其他分子走通用分支（A 不旋转、B 旋转 180°，最近的一对/两对原子画虚线）。若通用分支的最近接触与化学直觉不符，增加到该函数的专属分支并在注释说明。
  - `viewLimits` 同时约束拖动、键盘方向键和相机初始设置（`frameContent` 中设置 `controls.min/maxPolarAngle`；`rotateCamera` 用同样范围）；`intermolecular` 模式例外，不限制。
- `ui.tsx` 的 `ViewerCaption`：H₂O 球棍的专属底部说明、极性箭头说明等；新分子若需要自定义解说，在这里加条件并保持“教学近似”口径，不要抢掉更重要的通用提示。
- `Hero.tsx`：首屏 3 个 quick tabs（`HERO_MOLECULE_IDS`）和角度趋势条是**手动策展**，新分子通常不加入；顶部统计已用 `MOLECULES.length` 动态计数。若文档/按钮还有“10 个分子”，一起更新。
- `MoleculeSearch.tsx` / `moleculeRoutes.ts` 的搜索匹配字段若新增（例如要在数据里添加别名），记得在 `data-contract.md` 类型表里加对应可选字段并更新 QA 用例；不要为了一个新分子修改现有搜索排序影响别的分子。
- `MethodSection.tsx`：三步诊断法是通用原理，不因新分子逐个改；它举的 CH₄/NH₃/H₂O 例子保持不变。
- `quiz.ts`：5 道题是策展内容，不要求每个新分子都出题。

## 4. 常见错误（都实际发生过）

- **把孤对放进分子平面**：H₂O 旧版把两个孤对方向写成分子平面内 `(±0.82,0.57,0)`，导致四个电子域不是四面体。正确是 `(0,0.5445,±0.8388)` 且 `z` 明确不为 0；用坐标反算 LP–LP≈114°、LP–O—H≈109.5°。
- **角度与坐标不一致**：只改显示文本、不重算坐标（NH₃ 从 107° 改 107°18′ 时重新算了 H 坐标）；`validate:data` 会抓 0.05° 以上偏差。
- **用实测口径说理想值**：乙烯/HCHO 的“理想 120°”与实测（C₂H₄ 117°24′/121°18′；CH₂O 116°08′/121°56′）要写清，不要把 120° 写成精确实测。
- **把端基孤对写进 `lonePairs`**：只画中心原子的孤对；CO₂/SO₂ 的端基 O 孤对不纳入中心计数。
- **从别的分子复制专属分支/注释**：`h2o` 的 caption、NH₃ 的 viewLimits、H₂O/NH₃ 的 IMF 专属分支不是通用要求；只在新分子真的需要时加。
- **忘记更新文档和版本**：Hero 计数、README、构建全记录 5.1 表/5.2 近似说明/7 验证/8 文件规模/11 版本、预览图、CHANGELOG、public-link、package/footer。新分子是 minor 版本。
- **直接 `git add -A` 把 `.deploy` 提交**：绝不要。使用 `一键保存并发布.cmd` 会遵守 `.gitignore`，但 agent 在提交前仍应查看 `git status --short`。
