---
name: add-vsepr-molecule
description: "把一个符合条件的简单有机化合物拆解并录入「构见 · 分子结构 VSEPR 诊断器」模型库：资格判定、VSEPR 拆解卡、来源核对、三维坐标、MoleculeData、数据校验、多视图 QA、文档、版本发布与上线。"
whenToUse: "用户要求向模型库新增一个简单有机化合物，或要求示范/复用“从化合物到平台模型”的录入流程时。"
---

# 把一个简单有机化合物录入 VSEPR 模型库

本项目的工作目录是包含 `package.json`、`src/data/molecules.ts` 的文件夹。用户不会 Git；发版保存请优先走仓库根目录的 `一键保存并发布.cmd`（等价于 add → commit → push），不要使用强制推送或改写历史。

目标：让某一种“化合物名 / 分子式 / 结构式或 SMILES”经过有据可查的拆解，成为网站中可旋转、可诊断、可交互、能通过自动部署的模型。**先判资格，再定数值，再画坐标，最后才是改代码；任何一步无法确定时停下来说明，不要猜。**

## 开始前必读

1. [适用范围与验收标准](references/criteria.md)：什么化合物允许直接录入、什么需要停下来；输入的拆解卡模板。
2. [MoleculeData 数据契约](references/data-contract.md)：每个字段的含义、索引规则、角度/弧线/孤对/偶极/分子间的约定。
3. [完整范例：水分子 H₂O](references/worked-example-water.md)：从 H₂O 到平台模型的全过程、计算和踩坑。
4. [验证、预览、版本与上线](references/qa-release.md)：必须执行的自动校验、浏览器 QA、文档、发版和回滚。
5. 已完成的真实样本：[甲醛 CH₂O 录入案例](../../../docs/新增分子案例-甲醛.md)。

## 第 1 步 · 判资格（不通过就停）

- 先按 `criteria.md` 检查：中性闭壳、价态正常、元素是否已有配色、是否只有一个可讲清楚的 VSEPR 诊断中心、重键/环/杂原子是否在支持范围内。
- 对甲醛、乙烷、乙烯、乙炔这类 **C/H/O/N/F 小分子、单一中心** 可走标准路径。若需要新元素、多个非末端中心、离子/自由基、立体异构、共振/离域判断（羧酸、酯、酰胺、硝基等），不要硬套；先向用户说明超纲原因，另做平台扩展。
- 不要为了让化合物“通过”而修改或弱化 `scripts/validate-molecules.mjs` 的门槛。先解释事实，再决定是否扩展平台。

## 第 2 步 · 形成拆解卡

用 `criteria.md` 的表格/模板，先写出：

- 名称、分子式（Unicode 下标，如 `CH₂O`）、`id`（小写字母数字，如 `ch2o`）、`order`（追加到末尾，连续两位数）、分类 `category`、难度 `level`；
- **诊断中心**（通常是一个 C；多中心沿用现有 `C₁` 写法并标 `isMultiCenter`）；
- 中心周围每个 σ 成键域；**重键只算 1 个成键域**；中心孤对数 E；
- `bondingDomains + lonePairCount` = 电子域总数 → VSEPR 记号 AXₙEₘ；
- 电子对构型 / 分子构型 / 杂化 / 特征键角（度分）；键角要区分 **理想值** 与 **实测值**；
- 极性、偶极方向（δ+ → δ−）、分子间作用力类型；是否氢键只按高中教学口径判断。

常用的对应关系：2 域→直线形/sp；3 域→平面三角形/sp²；4 域→四面体形/sp³。示例：H₂O 为 2 个成键域 + 2 对孤对 = AX₂E₂ → 四面体电子域、V 形、sp³、104°30′；甲醛 CH₂O 为 3 个成键域 + 0 对孤对 = AX₃ → 平面三角形、sp²、理想 120°。

数值标准：至少核对 1–2 个公开、可追溯的来源（优先 NIST CCCBDB、期刊/教科书）；把链接、查看日期、采用值写进案例卡。度分写法用 `109°28′`（U+2032，不是 ASCII 撇号）；精确角 180°、120°、90° 可写整度。**标注“理想”时不得声称实测值就是它**；测量值有来源差异时写在文档中（如 NH₃ 107°18′ 与 NIST 实验 106.7°）。

## 第 3 步 · 用坐标把数值算出来

按 `data-contract.md` 的约定画 Å 级教学坐标：

- 让中心原子为 `centerAtomIndex`（模板通常放 0 号位），所有重原子/氢原子按实际成键关系连接；平面分子放 xy 平面（z=0）更省事。
- 用键长和键角反推坐标（向量/极坐标），不要靠肉眼。写完后用坐标反算每个键角、键长，验证与显示值一致（`validate:data` 要求误差 ≤ 0.05°）。
- **重键（C=O、C=C 等）仍然按 1 个成键域**；只是键的 `order` 写 2/3。
- 若诊断中心有孤对：孤对方向必须在中心原子上，指向成键域留下的立体空位，不能硬塞进分子平面；原子上有两个及以上孤对时，检查它们不是同一方向，且与成键方向的夹角合理。**H₂O 的坑：** 两对孤对要在 H—O—H 平面的前后两侧（`z=±`），不能画在分子平面内；正确后的 LP–LP≈114.0°，LP–O—H≈109.5°。具体推导见 `worked-example-water.md`。
- 偶极矩只给**极性分子**画，箭头从 δ+ 端指向 δ− 端，并偏离原子球体避免遮挡；用相机投影检查箭头和标签不要被球体/弧线挡住。
- 可选 `cameraDirection` 用于更清楚的默认视角；若某视角会让后方原子投影到中心原子上方、造成“结构不对”的误读，参考 NH₃ 的 `viewLimits` 方案并实际验证（默认方向、上下极限加水平旋转都不能再误读）。不是每个分子都需要。

## 第 4 步 · 录入数据与必要代码

1. 在 `src/data/molecules.ts` 的 `MoleculeId` 联合类型加新 id，并在 `MOLECULES` 数组**末尾**加条目（`order` 顺延；不要重排旧分子）。模板见 `data-contract.md`。
2. 字段完整：`id`、`order`、`name`、`formula`、`category`、`level`、`centerAtomIndex`、`centerLabel`、`centerElement`、`bondingDomains`、`lonePairCount`、`electronGeometry`、`shape`、`shapeAlias`、`hybridization`、`angle`、`polarity`、`atoms`、`bonds`、`lonePairs`、`angles`、`dipole`（仅极性）、`cameraDirection`（可选）、`viewLimits`（可选）、`domainNote`、`shapeNote`、`takeaway`、`imf`。按需使用 `highlight`、`isMultiCenter`、`isAromatic`。
3. **只给中心原子画孤对**：现有 schema 的 `lonePairs` 是诊断中心的孤对；端基 O/N 上不展示的孤对不要塞进这里（SO₂/CO₂ 就是先例）。新分子的教学目标如果必须同时展示端基孤对，说明需要平台扩展，不要假造 `lonePairCount`。
4. 若默认的通用分子间场景把两个亲电/亲核端配错（如显示成 H···H 而不是 Oδ−···Hδ+），在 `MoleculeStage.tsx` 的 `buildIntermolecularScene` 增加有注释的专属分支；**先看通用分支是否已经合理，能不动引擎就不动**。新专属分支要 QA 截图确认接触点和标签。
5. 一般新分子可自动进入分子库、诊断单、4 种视图、顶部搜索和专属展示页，无需改 `LabSection` / `MoleculeSearch` / `moleculeRoutes` 的索引：搜索从 `MOLECULES` 的 `name`、`formula`、`id`、`shape` 等字段派生，专属页固定为 `#/molecule/<id>`（文档标题、复制链接、上下一个分子都自动生成）。但仍要 QA 搜索名称与分子式能命中，并直接打开/刷新该专属页。另检查 `Hero.tsx` 的分子计数等是否有硬编码并更新（当前计数已改为 `MOLECULES.length`），搜索文档中的旧分子数。
6. 不主动改 5 道诊断题，除非用户另要求；如果改了题库，记得同步答案解析和文档题表。不要添加未经验证的“额外功能”。

## 第 5 步 · 自动校验闸门

在项目根目录依次运行（Windows 本机若 PATH 未含 node，可使用 deepseek harness 的 Node；CI 用 Node 24）：

```bash
pnpm validate:data   # node scripts/validate-molecules.mjs
pnpm typecheck
pnpm build
```

`validate:data` 是硬门槛：id/顺序唯一、原子与键索引、连通性、中心与元素一致、键级/常见价态、成键域计数、`lonePairs` 数量、公式与原子组成、角度标注与坐标（≤0.05°）、极性与 dipole 一一对应、viewLimits 内含默认视角等。**不要跳过；失败了改数据，不要放宽检查。** 任何新增校验逻辑或新字段，同步更新 `data-contract.md` 与 `qa-release.md`。

## 第 6 步 · 真的打开网页看

按 `qa-release.md`：

- 在本地 dev 预览中选择新分子，检查：诊断单所有字段正确；球棍/空间填充/电子云/分子间四种视图；键角标签、孤对（如有）、偶极（如极性）、IMF 标签；图层开关的禁用/可用状态；桌面 + 手机视口无横向溢出、无控制台错误、无 4xx。
- 顶部搜索：输入新分子的中文名与分子式（例如 `CH₂O` / 不带下标的 `CH2O`）均能命中；结果点击进入 `#/molecule/<id>` 专属页；刷新、复制链接、上一页/下一页与返回全部模型正常；搜索不写 localStorage / sessionStorage。
- 截图逐张目视检查（不是只看 DOM 文本）：坐标是否怪、标签是否被球体遮挡、箭头方向与位置、弧线是否落在正确两键之间、IMF 是否真的是预期的相互作用两端。
- 更新 `docs/preview-desktop.png`、`docs/preview-lab.png`、`docs/preview-mobile.png` 等受影响的预览图（例如分子计数/分子库列表会变化）。

## 第 7 步 · 文档、版本号、上线

- 新增一份 `docs/新增分子案例-<中文名>.md`：输入 → 拆解卡 → 数值来源 → 坐标计算 → 文件改动 → QA 证据 → 上线链接。这是以后复用 skill 的样本。
- 更新 `README.md`：当前版本、分子数量与名称列表、项目结构/校验命令、验证记录；
- 更新 `docs/项目构建全记录.md`：3.1 来源表/新增来源、5.1 诊断表、5.2 近似说明、7 验证、8 文件规模、11 当前版本（版本号、Release 链接）、构建统计等；
- 更新 `CHANGELOG.md`、`docs/public-link.txt`；新增分子属于向后兼容的新功能，按语义化版本升 **minor**（如 v1.0.3 → v1.1.0）；同步改 `package.json`、`src/components/Footer.tsx` 的版本号；
- 本地 build 后统计 dist 文件名/字节数/源文件行数并回填构建记录，再 commit + push；
- 等 GitHub Actions `build` 与 `deploy` 成功（用 GitHub API 查此 head 的 run 结论）；创建 annotated tag 并 push；用 GitHub API 创建 Release（`make_latest: "true"`）；最后在正式网站验证页脚、新分子标签/四种模式、最新 Release 与 HTTP 200。

详细命令、GitHub API 注意点和失败的收尾见 `qa-release.md`。`.deploy/` 是已忽略的本机目录（有临时凭据和 QA 截图），**绝不能被 `git add`**；也不要打印任何 token。

## 完成标准（缺一不算完成）

- [ ] 资格判定与拆解卡有据可查，不确定处没有瞎编
- [ ] `MoleculeData` 条目完整，id 已加入 `MoleculeId`，已有数据未被无意修改
- [ ] 坐标反算角度 ≤0.05° 误差；`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 全部通过
- [ ] 4 种视图、图层开关、桌面/手机、无控制台错误、无 4xx；关键截图已目视确认
- [ ] 顶部搜索能找到新分子，专属页 `#/molecule/<id>` 可刷新、可复制、可切换相邻分子
- [ ] 新分子的案例文档、README、构建记录、CHANGELOG、版本号、预览图、Release 链接已同步
- [ ] GitHub Actions 成功；正式网站上确实能看到新分子、版本号正确；Git 工作区干净
