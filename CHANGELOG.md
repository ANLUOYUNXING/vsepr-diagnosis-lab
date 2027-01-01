# 更新日志

本项目遵循语义化版本号。当前版本为 **v1.16.0**。

## [1.16.0] - 2027-01-01

### 桌面软件内不再显示下载入口

- 新增只读桌面运行时标记：`electron/preload.cjs` 通过 `contextBridge` 向渲染层暴露 `window.goujianDesktop = { runtime: 'electron' }`；`src/lib/desktopRuntime.ts` 据此识别 Electron 环境。普通浏览器没有这个标记，因此网页版不受影响。
- 在桌面端运行时，首页顶部 CTA 从「下载软件」恢复为「开始探索」（进入 `#/lab`），首页桌面版下载区不渲染，手机菜单不显示「下载 Windows 桌面版」链接，帮助菜单移除了「查看并下载最新版」。
- 普通浏览器访问正式网站时，继续显示顶部「下载软件」、首页下载区（安装版 / 便携版 / 版本说明）与手机菜单下载项；下载地址不变，固定指向 `releases/latest/download/...`。
- 版本、页脚与桌面安装包升级到 v1.16.0；模型 264、键线式 258、题库 5 道与路由口径均不变。
- 验证：`typecheck`、`build`、electron-builder 与便携版 ZIP 脚本通过；Electron 开发版、打包 `win-unpacked`、便携版 ZIP 解压后的程序均实际启动并验证：顶部「开始探索」、无下载区、手机菜单 4 项且无下载链接、帮助菜单为「访问在线版 / 关于构见」；离线 3D canvas、知识题库、重载继续正常，0 console error / 失败请求。普通浏览器回归确认「下载软件」、3 个下载链接和手机下载项仍在。
- 发布资产：`Goujian-VSEPR-Setup.exe` 118,063,628 字节，SHA-256 `9143582eeec7216a84e7000a0089c0bf359255712ad7414853a8ccea22ecbc9a`；`Goujian-VSEPR-Portable.zip` 151,501,091 字节，SHA-256 `5e9345c443b56488691dd56e76c8072cb3d8a020bf1ac94e70e527cf49a43bab`。
- 如果电脑里已有安装的 v1.15.0，旧的已安装程序不会自动变化；重新安装 v1.16.0（或换用新版便携版）后即可看到本次调整。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.16.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.15.0] - 2027-01-01

### Windows 桌面软件可下载：安装版 + 免安装便携版

- 新增 Electron 45.8.3 Windows 桌面壳 `electron/main.cjs`：原生窗口 + 中文菜单（文件 / 编辑 / 视图 / 帮助），单实例运行，`contextIsolation` / `sandbox` 开启；通过 `goujian://app` 本地安全协议加载打包后的完整站点，HTTP(S) 外链交给系统默认浏览器。
- 应用名为「构见 VSEPR 诊断器」；应用图标由品牌 Logo 生成 `build/icon.ico` / `build/icon.png`；加入 `electron-builder.yml`、`pnpm-workspace.yaml`（仅关闭不需要的 electron-winstaller 构建脚本）与桌面构建脚本。
- **Windows 安装版** `Goujian-VSEPR-Setup.exe`（NSIS，约 112.6 MiB）：可选安装目录、创建桌面 / 开始菜单快捷方式、带卸载程序；**免安装便携版** `Goujian-VSEPR-Portable.zip`（约 144.5 MiB）：解压后双击 `GoujianVSEPR.exe` 使用，内含 `README.txt`。
- 桌面版离线可用：264 个模型、3D 建模、化学方程式占位页、知识题库与字体全部内嵌，不依赖任何本地服务器；安装与便携版直接运行于 Windows 10/11 x64。当前未做代码签名，首次运行可能提示未知发布者。
- 网站新增下载入口：首页顶部按钮改为「下载软件」，首页新增桌面版下载区（下载安装版 / 免安装便携版 / 版本说明）；手机菜单新增「下载 Windows 桌面版」。下载链接使用 `releases/latest/download/...` 固定地址。
- 验证：`validate:data`、`typecheck`、`build`、electron-builder 与便携版 ZIP 脚本通过；`win-unpacked`、静默安装后的程序、便携版 ZIP 解压后的程序均实际启动并通过 Playwright + Electron 离线测试（3D canvas、知识题库、路由重载、0 console error / 失败请求）；安装与卸载测试后快捷方式清理完毕。网页端 40 组宽度检查无重叠、无溢出。
- 发布资产：`Goujian-VSEPR-Setup.exe` 118,063,179 字节，SHA-256 `cecf167e28e512d9a9ec7d219023bacd85943f0e0994f47f318ddf7ea8479abd`；`Goujian-VSEPR-Portable.zip` 151,501,896 字节，SHA-256 `449b3652ebe1ab7a6e0910642bcfb66569eba72e304f72793a0f0fecf3f4a4db`。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.15.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.14.0] - 2027-01-01

### “3D 诊断台”改名“3D 建模”，“即时诊断”改名“知识题库”

- 学习总览两张入口卡片改为「3D 建模」与「知识题库」；知识题库卡片的小标签改为「练习 · PRACTICE」，按钮改为「打开题库」。
- 顶部桌面导航、移动端导航、页脚、推荐路径、各页面标题、3D 建模检索页标题与步骤标签、分子页返回按钮、化学方程式页链接全部同步新名称。
- 原 `#/lab` 与 `#/quiz` 路由保持不变；3D 建模仍先进入大搜索 / 目录 / 元素配色的检索窗口，选中后进入模型页；知识题库仍为 5 道题及解析、错题回看、重练。
- 相关辅助文案同步：题库进度改为「本次答题进度」，结果按钮改为「查看答题结果」，3D 模型跳转按钮改为「去 3D 建模」；题库结果页英文小标改为「QUIZ COMPLETE」。
- 验证：`validate:data`、`typecheck`、`build` 通过；Edge 真实浏览器验证新名称在首页、桌面/移动导航、页脚、模型检索页、知识题库、结果页与返回按钮全部生效；中文字符串无旧的「3D 诊断台 / 即时诊断」残留；5 题全对流程、3D 视图与移动端布局通过。
- 数据口径不变：模型 264、键线式 258、题库 5 道；版本标签、GitHub Release、`package.json` 与页脚同步为 v1.14.0。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.14.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.13.0] - 2027-01-01

### “三步诊断法”板块改为“化学方程式 · 敬请期待”

- 学习总览第二张入口卡片由「三步诊断法」改为「化学方程式」：标题、说明、反应式预览与标签（即将上线 / 敬请期待）同步更新；按钮为「查看方程式」。
- 顶部桌面导航、移动端导航、页脚和总览推荐路径全部改为「化学方程式」，不再向用户展示「三步诊断法」入口。
- 新独立页面 `#/equations`：显示大标题「化学方程式」、醒目的「敬请期待」与「即将上线」提示，提供返回学习总览与前往 3D 诊断台的按钮；页面没有模型画布。
- 新路由已加入 `appRoutes`；旧 `#/method` 与 `#method` 自动跳转到 `#/equations`。原 `MethodSection` 组件与入口移除，化学方程式板块暂为占位页，内容尚未上线。
- 验证：`validate:data`、`typecheck`、`build` 通过；Edge 真实浏览器在 1440 / 1024 / 768 / 390 / 320 宽度验证入口、跳转、敬请期待文案、返回按钮与无横向溢出；首页三张入口卡片在 390×844 首屏完整显示；`#/equations` 与旧 `#/method` / `#method` 均正确显示占位页。
- 数据口径不变：模型 264、键线式 258、题库 5 道；版本标签、GitHub Release、`package.json` 与页脚同步为 v1.13.0。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.13.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.12.0] - 2027-01-01

### 3D 诊断台改为模型检索窗口；所有内页加返回按钮

- **进入 `#/lab` 不再直接展示模型**：首先看到大号「分子检索窗口」、按章教材目录与元素配色，页面没有 WebGL canvas 或工作台；只有从搜索结果、快捷词或目录选中分子后，才进入 `#/molecule/<id>` 模型专属页。
- 大号搜索框支持名称、分子式、官能团与别名搜索，带结果计数、空态、清空、快捷搜索（H₂O / NH₃ / CH₄ / C₂H₄ / C₆H₆ / 乙醇 / 乙酸）与键盘操作（↑↓ 切换、Enter 打开、Esc 清空）；最多即时展示前 12 个结果并提示继续输入缩小范围。
- 检索页内常驻「教材分子目录」：六组章节按钮（已有基础 11 / 结构 3 / 烃 57 / 烃的衍生物 81 / 生物大分子 36 / 合成高分子 76），目录可滚动浏览全部 264 个模型并直接进入对应模型页。
- 「元素配色」展示 O / N / C / H / F / Cl / S / Br 的模型原子色样与 HEX 色值，与 3D 模型舞台一致；同时列出墨绿、纸白、青柠、珊瑚、靛蓝五种界面主题色。
- **统一返回按钮**：3D 诊断台（返回学习总览）、三步诊断法（返回学习总览）、即时诊断（返回学习总览）、所有通用/有机分子模型页（返回 3D 诊断台）顶部都有 `page-back` 返回按钮；学习总览为根入口。
- 新增 `LabHubPage.tsx` / `LabHubPage.css`、`BackLink.tsx`；`App.tsx` 的 `#/lab` 路由改接检索页，移除不再使用的首屏工作台状态；PortalPage 的 3D 诊断台入口文案改为「先搜再选 / 进入分子检索」。
- 验证：`validate:data`、`typecheck`、`build` 通过；本机 Edge 真实浏览器 74 组宽度扫描无头部重叠/横向溢出/console 报错；检索窗口（74 组宽度均无 canvas）、搜索回车进入模型、空态、快捷词、章节目录、模型页返回、3D 视图/图层/拖动、5 题全流程、答题进度保留和手机端均通过。
- 数据口径不变：模型 264、键线式 258、题库 5 道；版本标签、GitHub Release、`package.json` 与页脚同步为 v1.12.0。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.12.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.11.0] - 2027-01-01

### 三入口学习总览：三个区块各自独立

- 新增总览首页：进入根地址先看到「看懂分子，不止一条路。」和三张入口卡片（3D 诊断台 / 三步诊断法 / 即时诊断），桌面端一屏完整展示三个入口，窄屏改为紧凑横向卡片。
- 三个原来上下堆叠的区块拆成独立 hash 路由：`#/lab`、`#/method`、`#/quiz`；`#/` 为学习总览。每个界面有自己的 `h1`、文档标题、当前导航高亮和直达链接，刷新/前进/后退可用。
- 顶部导航、页脚、方法页「用 3D 验证」、题库结果「去 3D 诊断台」、分子页返回链接和分页条全部改为新路由；旧 `#lab`、`#method`、`#quiz`、`#top`、`#about` 等锚点自动替换到对应新地址，未知 hash 回退首页。
- 新增移动端导航抽屉（≤960px）：可随时在总览与三个独立界面之间切换，支持 Esc、点击外部关闭与活动页标记。
- 答题状态提升到 `App`：从即时诊断点「在 3D 中查看 X」进入分子专属页后，用浏览器返回仍保留已选答案、解析和进度；刷新页面不持久化。
- 验证：`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过；真实浏览器覆盖 1440/1366/1024/768/390/320 视口与 320–1920px 共 72 组宽度检查，无头部重叠、无横向溢出与 console/page error；搜索→分子页、有机/legacy 模型目录（264 条）、3D 视图/图层/拖动、5 题流程、错题回看、重练和旧锚点跳转均通过。
- 数据口径不变：模型 264、键线式 258、题库 5 道；版本标签、GitHub Release、`package.json` 与页脚同步为 v1.11.0。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.11.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.10.0] - 2026-12-28

### 全书余量一次性收口：126 条已核销条目，模型库 264

- 输入为独立审查员最终签核的 `v1.10-fullbook-candidates.review-manifest.normalized.json`：**126/126 checked，0 returned**（冻结归一内容后回填 reviewed；signoff 对应 126 条）。模型库 138 → **264**：旧基础 11 + 253 reviewed organic（19 + 30 + 58 + 20 + 126）。
- 章节分布：第一章 3、第二章 57、第三章 81、第四章 36、第五章 76。新增分别 +3 / +9 / +22 / +35 / +57；包含第一章遗留小分子、ch3 漏项、糖类/氨基酸/核酸碱基、核苷/AMP/ADP/ATP、油脂与天然产物、有机硅/增塑剂等。
- **126 = 48 个确定结构四视图分子 + 33 个立体未指定仅键线式小分子 + 1 个钠盐离子仅键线式（丙烯酸钠）+ 44 个高分子 repeat-unit 仅键线式**。`availableViews`：48 条 `[skeletal, ball-stick, space-filling, cloud]`；78 条严格 `[skeletal]`，无 atoms/bonds/坐标生成器。
- 新增 repeat-unit 44 条：聚氯乙烯/聚四氟乙烯/聚丙烯腈/聚乙炔/聚丙烯/聚苯乙烯、聚乙烯、顺丁橡胶（顺式编码）、天然橡胶（顺式）、杜仲胶（反式）、PET/PBT、锦纶66/6/1010、芳纶1414、聚碳酸酯（双酚A型 O3 正确端）、PLA/PHB、聚乙烯醇、聚己二酸乙二酯、聚-6-羟基己酸酯、酚醛/脲醛线型示意、聚丙烯酸钠、聚乙酸乙烯酯、聚丙烯酸、聚4-甲基苯乙烯、聚丙烯酰胺、聚偏二氯乙烯、聚间苯二甲酸丁二酯、聚丁二酸己二酯、聚戊二酸-1,3-丙二酯、聚5-羟基戊酸、聚乙烯醇缩甲醛、聚二甲基硅氧烷、PHEMA、丁腈橡胶习题结构、三元共聚物，以及 **淀粉/糖原 α-1,4、纤维素/甲壳质/壳聚糖 β-1,4** 的糖单元（D-糖构型、C4 开放端、N/NAc 在 C2；不是完整高分子）。每条带 `*` 开放端 `repeatUnit.openBondSmiles`、`bracketLabel` 与“不代表完整高分子”说明。
- 33 条 stereo-unspecified（仅键线式）：旧 defer 歧义小分子（2-丁烯、氯溴碘代甲烷、2,3-/2,4-二甲基己烷、二氯丁烯、二溴乙烯等、2-氯/溴丁烷、2-丁醇、乳酸）、氨基酸5+天冬氨酸/赖氨酸、木糖、蔗糖、麦芽糖、乳糖、木糖醇、维生素C、天冬氨酸等。页面在模型舞台前显示 **「立体化学未指定」** 披露；SMILES 不含 `@ / \`。
- 实现：`build-organic-species.py` 支持 skeletal-only 不生成坐标、repeat-unit ion 例外；新增 deterministic `randomCoords` fallback（仅默认 ETKDG 失败的大型甘油三酯），formula 组成按元素计数比较（phosgene COCl2/CCl2O 顺序差异）；validator 反向强制单视图、unspecified 无立体描述符、repeat-unit 开放端一致且严禁 3D 字段；Si 加入 `ElementSymbol/ELEMENTS` 与价态表（4），异芳环 N 芳香键价2/3允许；`skeletalFormulae.py` alt 标明重复单元并支持 Si/Na 深底配色。UI 增加 33 条立体未指定披露、44 条重复单元提示及离子标签；`repeat-unit` 已存在的不可冒充完整分子 caveat 保留。
- 独立核销过程发现并修正：聚碳酸酯 O 数、芳纶1414 N 数、果糖开链D型、木糖开链醛糖、木糖醇/麦芽糖/乳糖等未指定立体、不饱和橡胶顺反、多糖 α/β 与 C2/C4 连接/氨基位置、酚醛邻位开放端、糖类/习题等引文分类；最终按审查员第四轮及复核签核后的126条并入。未将任何 pending/未核销或错误结构带入产品。
- 排除台账（11组，不计入模型数，见 manifest.excluded 与 coverage ledger）：生物大分子序列型蛋白/酶/胰岛素、DNA/RNA、交联网络与共聚物、材料、糖精钠/甜味剂复方等；多糖未完成旧稿已由正确的5条 repeat-unit 替代；咖啡因仅 p22 文字/元素分析无结构图仍列 excluded（不冒充教材图核销）。不将这些排除项计入“已建模”数量，也不宣称教材每条材料/混合物都为单一分子。
- 验证：`validate:data` → `Organic species check passed — 253 reviewed records.` + `Skeletal formula check passed — 258 depictions (253 reviewed organic + 5 legacy organic).`；两个生成器 `--check`通过（organic combined sha `b0c9c105d133…`，skeletal input sha `ae557b1831e3…`）。工程师浏览器：目录 264 rows（11 + 第一章3 + 第二57 + 第三81 + 第四36 + 第五76）；126 新页全量：126 默认检查 +48条四视图×4=318 checks problems=[]；手机390×844新126全默认键线式、SVG在舞台内、披露条可见、无横溢；旧138回归通过；console0。
- 独立审查员最终签核：`vsepr-review/inventory/v1.10-fullbook-reviewer-signoff.json`，126/126 checked；`patch is correct`。前端设计师独立回归与线上复验另见发布报告。

## [1.9.0] - 2026-12-28

### 第四批 20 个已核销第4–5章教材模型

- 模型库由 118 个增至 **138 个**：原有旧基础模型 11 + 四批 127 个 reviewed organic（首批 19、第二批 30、第三批 58、第四批 20）。第四批来自 `v1.9-ch45-candidates.review-manifest.json`：20/20 独立审查员逐条 `checked`，教材 p112/p118/p133/p134/p135/p139/p142/p143/p153 页图已逐页核对；无退回。只代表第4–5章首批少量候选，**不代表第4–5章或全书完成**；设计师的23条 defer 重评（含10条立体未指定 2D-only 提议）不并入本轮。
- 第四章 生物大分子补入 **1 条**：甘氨酸（氨基乙酸，第二节 蛋白质，p112/p118）。
- 第五章 合成高分子补入 **19 条**：第一节 合成高分子的基本方法 **14**（乙酸乙烯酯、4-甲基苯乙烯、丙烯酰胺、1,1-二氯乙烯、5-羟基戊酸、戊二酸、1,3-丙二醇、间苯二甲酸、1,4-丁二醇、丁二酸、1,6-己二醇、己二酸、对苯二甲酸、二氟一氯甲烷）；第二节 高分子材料 **5**（己二胺、癸二酸、癸二胺、6-氨基己酸、对苯二胺）。
- 新批 `scripts/organic-sources/batch-4.json` 20 条全部 `reviewStatus=reviewed`、教材原文名 `textbook_name`、无未指定手性/E-Z、无形式电荷；每条 `availableViews=["skeletal","ball-stick","space-filling","cloud"]`（新模型同样默认键线式）。旧条目与 6 个非有机 legacy 的视图边界不变。
- 生成器：四来源 19 + 30 + 58 + 20 = **127 reviewed organic**；`build-organic-species.py --check` 通过（combined sha `1e828d66c726…`）。`build-skeletal-formulae.py` 重新生成 **132 条**（127 organic + 5 legacy organic）键线式；`--check` 通过（input sha `68e94823f7b7…`）。validator 的键线式计数文案改为动态，当前输出 `Organic species check passed — 127 reviewed records.` 与 `Skeletal formula check passed — 132 depictions (127 reviewed organic + 5 legacy organic).`。
- 目录现为 **138 条** = 已有基础模型 11 + 第二章 烃 48 + 第三章 烃的衍生物 59 + 第四章 生物大分子 1 + 第五章 合成高分子 19；第五章小节 14 / 5。官能团/类别计数：烷烃20、烯烃13、炔烃2、二烯烃2、环烷烃1、芳香烃9、顺反异构2、卤代烃23、醇12、酚4、醚2、醛4、酮2、羧酸17、酯7、胺5、酰胺5、硝基化合物2、磺酸1、腈1、氨基酸2。
- 验证：`pnpm validate:data`、`pnpm typecheck`、`pnpm build`、两个生成器 `--check` 通过。真实浏览器：目录 138 rows / 五章节组计数正确；20 个新物种逐条默认键线式→球棍→空间填充→电子云→键线式共 80 checks problems=[]；手机 390×844 新20页全部默认键线式、SVG在舞台内、无横溢、canvas0、console0；旧模型回归通过。教材新页图为 `inventory/pages_png/pdf117_p112` 等9张。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.9.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.8.0] - 2026-12-27

### 有机条目默认显示键线式（同一模型舞台）

- 范围：**112 个已上线有机条目** = 107 个 reviewed 有机物种 + 5 个 legacy 有机模型（CH₄、C₂H₄、C₂H₂、C₆H₆、CH₂O）。6 个 legacy 非有机模型（H₂O、NH₃、CO₂、SO₂、BF₃、SF₆）不加入键线式。模型库仍为 118，不新增未核销数据。
- 新离线脚本 `scripts/build-skeletal-formulae.py` 从 canonical isomeric SMILES 经 RDKit 2026.09.3 `MolDraw2DSVG + CoordGen` 生成 `src/data/skeletalFormulas.ts`（112 条，`--check` 可复现）。每条含 `svg`（640×420，透明背景、暗底高对比元素配色、浅色键线）、`sourceSmiles`、`alt`、`viewBox`、生成器元数据；保留杂原子符号、多重键、环、形式电荷（N⁺/O⁻）与 Z/E 标记（油酸 Z、顺/反-2-丁烯）。
- 107 个 reviewed organic 的 `availableViews` 首位加入 `skeletal`（`["skeletal","ball-stick","space-filling","cloud"]`）；`ViewMode` 增加 `skeletal`，`VIEW_MODE_LABEL.skeletal = '键线式'`。5 个 legacy 有机模型在 UI 中显式提供 `键线式/球棍/空间填充/电子云/分子间` 五视图；其余 6 个非有机仍为原四视图（球棍默认）。
- UI：模型舞台视图切换首位是「键线式」，打开任何有机条目默认选中；直接在舞台内显示 SVG，不挂 Three.js canvas。支持 100%–250% 缩放、复位、滚动查看、键盘焦点与 alt；切回球棍/空间填充/电子云/分子间时原三维画布、图层开关、复位、图例、旋转交互保持；skeletal 时图层开关禁用并隐藏不适用的旋转提示。`SkeletalFormula` 为独立懒加载 chunk（约 397.6KB JS / 49.7KB gzip，CSS 2.41KB），首页首屏不加载，仅打开有机页时加载；主 bundle 仅增加接线约 4.6KB。
- 数据校验扩展：`validate:data` 验证 112 条覆盖（107 organic + 5 legacy；6 非有机不含）、107 organic 的 `availableViews[0] === 'skeletal'`、各条 sourceSmiles 与 organic SMILES 一致、完整 inline SVG、透明背景、尺寸/生成器元数据、无脚本/事件等；输出 `Skeletal formula check passed — 112 depictions (107 reviewed organic + 5 legacy organic).`。`build-organic-species.py --check` 通过（107 records from 3 sources，combined sha `dd05e4f8cbe7…`）；`build-skeletal-formulae.py --check` 通过。
- 真实浏览器验证：107 organic 全部默认键线式、首位按钮、SVG 在舞台内、无 canvas；112 organic 手机 390×844 全部默认键线式、无横溢、stage 下沿 ≤837；107 organic × 4 视图切换=428 checks、legacy 5 × 5 + 非有机 6 × 4=49 checks，均 problems=[]；缩放 100→125→100、3D 切回 canvas1/图层恢复、skeletal 时无 canvas；SPA 从油酸 3D 切到乙醇自动回默认键线式；首页不加载 SkeletalFormula chunk。`validate:data`、`typecheck`、`build` 通过。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.8.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.7.0] - 2026-12-27

### 第三批 58 个已核销教材模型

- 模型库由 60 个增至 **118 个**：原有 11 个基础 VSEPR 模型 + 三批 107 个已核销有机模型（首批 19 烃类、第二批 30 烃的衍生物、第三批 58 教材模型）。第三批只消费独立审查员 `checked` 的 58 条；23 条 `defer` 与未核销草稿未进入 source/数据。本轮仍不代表第三章或全书完成。
- 第二章补全 29 条（按设计目录建议）：第一节 烷烃 13（正己烷、正庚烷、辛烷、正壬烷、十一烷、十六烷、十八烷、2-甲基己烷、3-甲基戊烷、2-甲基戊烷、2,2-二甲基丁烷、2,2,3,3-四甲基丁烷、2,3,3-三甲基戊烷）；第二节 烯烃 炔烃 6（1-戊烯、异丁烯、2-甲基-2-丁烯、3-甲基-1-丁烯、1,1,2,2-四溴乙烷、丙烯腈）；第三节 芳香烃 10（邻/间/对二甲苯、1,2,3-三甲苯、1,2,4-三甲苯、硝基苯、苯磺酸、2,4,6-三硝基甲苯、氯化苄、对溴甲苯）。
- 第三章补全 29 条：第一节 卤代烃 11（1,2-二溴乙烷、邻/间/对二氯苯、二氯二氟甲烷、氯乙烯、1-氯丙烷、1-氯丁烷、1-氯戊烷、1-溴丁烷、四氟乙烯）；第二节 醇 酚 5（环己醇、邻甲酚、对甲酚、对溴苯酚、丙三醇）；第三节 醛 酮 2（丙醛、3-己酮）；第四节 羧酸 羧酸衍生物 11（苯甲酸甲酯、对乙酰氧基苯甲酸、硬脂酸、乙酰苯胺、甲酸、乙二酸、乙酸异戊酯、油酸、苯胺、苯甲酰胺、甲酸甲酯）。
- 新增的 `Atom.formalCharge`（可选非零形式电荷）保留硝基苯/TNT 的电荷分离式 `[N+](=O)[O-]`；validator 校验整数、电荷总和，并明确允许审阅过的 N+ 四价/O− 一价，其他异常价态仍失败。新增可选 `nameNote`：`1,2,4-三甲苯` 的 p49 题面误写「1,3,4-三甲苯」，按复核结论使用 `inferred_from_structure` 并由页面显示纠正说明。`1,2-二溴乙烷`、`硬脂酸` 经复核改为 `textbook_name`；`油酸` 保留 Z 型双键并显示「顺式 / Z」。
- 第三批 13 条推断名均按 `nameStatus` 显示：`2,3,3-三甲基戊烷、2-甲基-2-丁烯、1,2,4-三甲苯、氯化苄、对溴甲苯、3-甲基-1-丁烯、丙烯腈、苯甲酸甲酯、对甲酚、二氯二氟甲烷、邻甲酚、对乙酰氧基苯甲酸、对溴苯酚`；其中丙烯腈为 `inferred_from_reaction`、二氯二氟甲烷为 `inferred_from_formula`。
- 目录现为 **118 条** = 已有基础模型 11 + 第二章 烃 48（第一节 20 / 第二节 14 / 第三节 14）+ 第三章 烃的衍生物 59（第一节卤代烃 18 / 第二节醇 酚 13 / 第三节醛 酮 7 / 第四节羧酸 羧酸衍生物 21）。官能团筛选更新为：烷烃 20、烯烃 9、炔烃 2、二烯烃 2、环烷烃 1、芳香烃 8、顺反异构 2、卤代烃 21、醇 8、酚 4、醚 2、醛 4、酮 2、羧酸 10、酯 6、胺 2、酰胺 4、硝基化合物 2、磺酸 1、腈 1，并调整了芯片排序。
- 全部新物种继续使用通用结构卡与声明式 `availableViews`（ball-stick / space-filling / cloud），无 `vseprCenters`、无 IMF、无「分子间」按钮，不伪造 VSEPR。
- 生成器默认读取三个 `batch-*.json` 来源：batch-1 19 + batch-2 30 + batch-3 58 = **107 reviewed**；`--check` 通过，combined sha256 `ea54cdcf71d6…`，reviewed-only 守卫保持有效。
- 校验：`pnpm validate:data` 通过（11 个旧模型 + `Organic species check passed — 107 reviewed records.`）；`pnpm typecheck`、`pnpm build` 通过。浏览器：目录 118 条；新 58 页逐条 ×3 视图 = 174 次，旧 49 organic ×3 = 147 次，旧 11 ×4 = 44 次，全部单 canvas、console 0、无横溢；390×844 新批 stage 下沿 ≤812px。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.7.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.6.0] - 2026-12-27

### 第二批 30 个已核销烃的衍生物

- 模型库由 30 个增至 **60 个**：原有 11 个基础 VSEPR 模型 + 第一批 19 个烃类 + 第二批 **30 个烃的衍生物**。
- 卤代烃 7：溴乙烷、氯乙烷、溴苯、一氯甲烷、二氯甲烷、三氯甲烷、四氯化碳。醇、酚、醚 8：甲醇、乙醇、1-丙醇、2-丙醇、乙二醇、苯酚、二甲醚、乙醚。醛、酮及芳香醇 5：乙醛、丙酮、丙烯醛、苯甲醛、苯甲醇。羧酸及酯 7：乙酸、丙酸、正丁酸、苯甲酸、丙烯酸、乙酸乙酯、丙酸甲酯。胺及酰胺 3：甲胺、乙酰胺、尿素。
- 第二批 30 条全部来自独立审查员逐条 `checked` 的 manifest；72 条 occurrence 均保留出处（此清单覆盖第 1–2 章相关出处，**尚未并入第 3 章全部 occurrence，不代表第 3 章或全书完成**）。未核销草稿不进入产品。
- 6 个非教材原文直写名称保留 `nameStatus` 并在物种页/卡片显示推断标记：丙烯醛、苯甲醛、苯甲醇、乙二醇、丙酸甲酯为 `inferred_from_structure`（页面「结构推断名」）；丙酸为 `inferred_from_formula`（页面「推断名」）。一氯甲烷 `textbook_alias_merged` 保留“氯甲烷 / 氯代甲烷”别名；溴苯归入卤代烃。
- 所有新物种使用共享 3D 舞台 + 通用结构卡，不伪造 VSEPR 诊断；`availableViews` 为 `ball-stick / space-filling / cloud`，无「分子间」视图、无 `vseprCenters`。目录新增「第三章 烃的衍生物 30」：第一节 卤代烃 7、第二节 醇 酚 8、第三节 醛 酮 5、第四节 羧酸 羧酸衍生物 10。
- 官能团筛选更新为：卤代烃 7、醇 6、酚 1、醚 2、醛 3、酮 1、羧酸 5、酯 2、胺 1、酰胺 2（另保留前批的烷烃/烯烃/炔烃/芳香烃/二烯烃/环烷烃/顺反异构）。

### 多批次离线生成器

- `scripts/build-organic-species.py` 现在默认读取全部 `scripts/organic-sources/batch-*.json`（也支持可重复的 `--source`），把两批 49 条合并排序生成 `src/data/organicSpeciesData.ts`，并校验跨来源 id 唯一；`--check` 可复核，最终 combined sha256 为 `6e10f91e7588…`。
- 生成器在写出数据前强制检查 **source 与每条 record 的 `reviewStatus` 均为 `reviewed`**；遇到 draft、machine-checked 或其他状态立即失败，绝不静默生成运行时数据。
- 新增 `scripts/organic-sources/batch-2.json`：只含检查通过的 30 条；保留来源 `inventoryId`、canonical isomeric SMILES、InChIKey、原子映射、每环 aromaticRings、坐标生成参数和 `availableViews`。生成器仍以 RDKit 2026.09.3、ETKDGv3 seed 42 + MMFF94 maxIters 600 固化坐标。
- 校验：`pnpm validate:data` 通过（11 个旧模型 + 19 个首批 + 30 个第二批 = 60 个上线模型；`Organic species check passed — 49 reviewed records.`）；`pnpm typecheck`、`pnpm build` 通过。
- 浏览器：目录 60 条 = 已有基础模型 11 + 第二章 烃 19 + 第三章 烃的衍生物 30；第二阶段 30 个新物种页逐条打开并切换 3 个声明视图（90 次），旧 30 条回归通过；单 canvas、console 0、无横向溢出。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.6.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.5.0] - 2026-12-27

### 首批 19 个已核销烃类模型

- 模型库由 11 个增至 **30 个**：原有 11 个基础 VSEPR 模型 + 首批 19 个经独立复核的烃类——乙烷、丙烷、正丁烷、异丁烷、正戊烷、异戊烷、新戊烷、环己烷、丙烯、1-丁烯、顺-2-丁烯、反-2-丁烯、1,3-丁二烯、异戊二烯、丙炔、1-丁炔、甲苯、乙苯、苯乙烯。
- 首批范围以独立审查员逐条 `checked` 的 19 条清单为限；**不代表第 1–2 章或全书已完成**。其他草稿候选、待定条目与后续章节仍未录入，`ORGANIC_SPECIES` 只包含这 19 条 `reviewStatus: "reviewed"` 的记录。
- 新模型走共享 3D 舞台 + `SpeciesOverviewCard` 通用结构卡，不伪造单中心 VSEPR 诊断单。`availableViews` 仅声明 `ball-stick / space-filling / cloud`，不提供「分子间」视图。
- 顺-2-丁烯与反-2-丁烯独立成条：分别保留 isomeric SMILES `C/C=C\C` / `C/C=C/C`、InChIKey（`…ARJAWSKDSA-N` / `…ONEGZZNKSA-N`）与「顺式 / Z」「反式 / E」标签；生成坐标的二面角分别约 0° / 180°。
- 异戊二烯、丙炔保留 `nameStatus: "inferred_from_structure"`，物种页与结构卡显示「结构推断名」标记；环己烷明确注明三维模型是离线生成的一种椅式构象快照、不代表唯一构象。
- 目录新增「第二章 烃 19」，按第一节 烷烃 7、第二节 烯烃 炔烃 8、第三节 芳香烃 4 排序；官能团筛选实时显示烷烃 7、烯烃 5、炔烃 2、芳香烃 3、二烯烃 2、环烷烃 1、顺反异构 2。顶部搜索同步命中新物种。

### 可复现的 SMILES → RDKit → 静态数据生成器

- 新增 `scripts/build-organic-species.py` 与已核销来源 `scripts/organic-sources/batch-1.json`；运行 `VSEPR_RDKIT_PATH=... python scripts/build-organic-species.py` 生成 `src/data/organicSpeciesData.ts`，`--check` 用于校验生成文件与来源一致。运行时站点不加载 RDKit。
- 来源 JSON 的 SMILES 先 canonicalize，再用 RDKit 2026.09.3 的 `ETKDGv3`（randomSeed 42）+ `MMFF94`（maxIters 600）生成显式氢 3D 坐标；写入 canonical isomeric SMILES、InChIKey、覆盖全部原子的 `atomMapping`、每环 `aromaticRings`、`coordinateGenerator{tool,version,method,seed}` 与 `availableViews`。同一来源重复生成输出哈希一致。
- `OrganicSpeciesData` 增加 `nameStatus`、`inchiKey` 字段，`textbookRefs` 可附带 PDF 页与证据备注；`validate:data` 同步校验，并保留产物级原子映射/坐标/价态/视图等检查。
- 补上目录章内小节按教科书顺序（第一节 → 第二节 → 第三节）排序；新增通用物种卡样式。

### 验证与发布

- 发布前本地 `pnpm validate:data`（11 个旧模型 + 19 个 reviewed 有机物种）、`pnpm typecheck`、`pnpm build` 通过；生成器 `--check` 通过。
- 真实浏览器：目录 30 条 = 已有基础模型 11 + 第二章 烃 19；19 个新物种页逐个打开、3 个声明视图切换，单 canvas、console error=0、无「分子间」按钮；1280×800 与 390×844 无横向溢出，390×844 新物种 stage 下沿 837px 可见；旧 11 个分子回归通过。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.5.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.4.0] - 2026-12-27

### 通用有机物种契约（本次未新增教材物种）

- **模型库仍是原有 11 个分子**；本版本发布的是通用有机物种的数据底座、分子目录与搜索、校验器修复。`ORGANIC_SPECIES` 保持为空，教材物种须经清单核销、逐条审校后分批录入。
- 新增共享结构类型 `StructureViewData`：3D 舞台可接受没有单中心 VSEPR、没有分子间场景的有机结构；`imf` 改为可选能力，无可靠两副本场景时不显示「分子间」按钮/视图。
- 元素扩展 `Cl / Br / I / P`（补全名称、颜色、云色、键色、球半径与范德华半径及价态校验）。
- 芳香环由全局 `isAromatic` 改为 `aromaticRings` 每环声明（`atomIndices / center / normal / radius`）；苯迁移为等价环数据，球棍与电子云渲染按环数据画离域环。支持多个芳香环。
- 新增 `OrganicSpeciesData` 契约：`kind`（`molecule / ion / repeat-unit / fragment`）、章/节、family、functionalGroups、textbookRefs、availableViews、可选 `vseprCenters[]`、summary、stereo；同时记录 `smiles`、`structureSource`、覆盖全部原子的 `atomMapping`、`coordinateGenerator`（工具/版本/参数/seed）、`reviewStatus`，SMILES 不作为唯一事实来源。
- `ModeSwitch` 支持显式 `availableViews` 能力列表；`LonePair.centerAtomIndex` 支持多中心孤对的归属；`MoleculeStage` 按每个孤对的中心定位。
- 新增通用有机物种页 `OrganicSpeciesSection` 与结构概览卡 `SpeciesOverviewCard`：没有 VSEPR 时不伪造诊断单；`repeat-unit / fragment` 明确标注不是完整分子；只显示声明的视图。当前没有正式有机数据，因此公共目录只展示旧 11 个模型。
- `MoleculeId` 放宽为字符串别名；新的有机物种 id 由数据集校验唯一性，`#/molecule/<id>` 路由可解析 organic id。

### 教材分子目录与搜索

- 首页旧的 11 个平铺按钮换成「正在看 X｜教材分子目录」收起态触发条：桌面为居中弹层，手机为底部抽屉（92dvh）。可按章、节、官能团筛选；支持名称、别名、化学式、类别搜索；计数实时计算。
- 目录只收旧 11 个（中立分组「已有基础模型」，清单未核销前不硬塞章节）与 `reviewStatus === 'reviewed'` 的有机物种；`draft / machine-checked` 不进公共目录。教材新物种数据尚未录入。
- 键盘与无障碍：焦点陷阱、Esc、↑↓ / Enter、`aria-current` / `aria-pressed` / `aria-live`；手机打开聚焦 dialog（不自动弹键盘）；选中后焦点回触发条、body 滚动恢复；打开/关闭保留滚动位置。
- 顶部即时搜索改读公共目录（旧 11 + reviewed 有机），覆盖名称、别名、分子式、类别、官能团；选择 organic 结果进入其 `#/molecule/<id>` 通用物种页，legacy 结果仍在原工作台更新；不写浏览器存储。
- 手机 390×844 触发条 52px、完整 viewer（含 caption）留在首屏；1280×800 触发条 56px、完整 viewer 在首屏。整页仍只有一个 WebGL canvas。

### 校验器扩展与修复

- `validate:data` 扩展：新元素、芳香环（索引/中心/法向量/半径）、每物种 kind/章节/family/functionalGroups/textbookRefs、溯源字段（SMILES/来源/原子映射/生成器/审校状态）、视图能力、可选多中心 VSEPR、重复单元/片段必须说明不是完整单分子等。
- 旧 11 个分子与有机物种共用同一份 IMF 校验（副本、接触端点、距离、氢键 H↔N/O/F、取向力两端投影异号）。修复畸形 `scene.copies` / 端点导致的异常：长度不为 2、缺字段、`origin/target/rotation`、原子坐标或偶极向量非法时，只输出记录级错误并跳过几何计算，不抛 TypeError。
- 修复 `aromaticRings` 中 null / 非对象条目和 `copies/contacts` null 项造成的 validator 崩溃。

### 验证与发布

- 发布前本地 `pnpm validate:data`（11 个分子）、`pnpm typecheck`、`pnpm build` 通过。
- 真实浏览器回归：1280×800 与 390×844 目录收起/打开、筛选、搜索、键盘选择、焦点返回、Esc、单 canvas、无横向溢出、console error=0；旧 11 个分子 × 4 视图切换无回归。
- 曾用临时 RDKit 压力夹具（不提交、不进入 `ORGANIC_SPECIES`）验证 Cl/Br/I、取代/多环芳烃、多中心多官能团、手性氨基酸、糖环、repeat-unit、fragment 的契约与渲染；恢复空数据后再次通过校验与构建。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.4.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.3.0] - 2026-12-27

### 模型优先：一个连续的 3D 工作台

- 主页不再渲染独立的 Hero 迷你预览台：首屏改为唯一的 `LabSection`，由 `App` 的 `selectedId / viewMode / 图层` 同时驱动模型、分子条与诊断单；首屏选中的分子进入工作台后保持不变。
- 首屏顺序：短标题 → 分子选择条 → 可拖动模型 → 结构诊断单。手机 390×844 下模型舞台位于 y=440–810，完整落在首屏内且可拖；桌面 1280×800 下舞台位于 y=417–777；整页只保留一个 WebGL canvas（旧 Hero 组件与未使用的 `HERO_MOLECULE_IDS` 导出已删除）。
- 首屏标题改为「把分子，转过来看。」；手机端标题压为单行、分子条排成两行，桌面端一行 11 个分子。
- 可读性：`--muted` 由 #65766d 调整为 #53655c，正文对比度由 4.22:1 提高到 5.44:1；手机关键小字提级；移除装饰性英文眉题、巨型 VSEPR 水印和 STEP 水印，保留真实步骤编号。
- 修正页面 `og:description` 中仍写“10 个高频分子”的过期信息（改为 11）。

### 分子间场景改为数据声明

- `MoleculeData.imf.scene` 声明两个副本的旋转 / 原点 / 目标与虚线接触原子对（全部 11 个分子），`MoleculeStage` 不再按 `molecule.id` 分特判；H₂O、NH₃、CH₂O 原有摆位数值迁入数据。
- SO₂ 取向力修正：原先按最近原子误配的 O—O / S—S 接触，改为 Sδ+ → 两个 Oδ− 的接触。
- `validate:data` 增加：副本坐标合法性、接触索引、接触距离、氢键应为 H 与 N/O/F、偶极型取向力两端必须落在偶极轴的两侧（投影异号）。

### 验证与发布

- `pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过。
- 真实浏览器 390×844 / 360×800 / 320×700 无横向溢出，canvas=1，console error=0；点 NH₃ 后诊断单为“氨”、`aria-pressed` 仍为 NH₃；拖动前后截图哈希变化；11 个分子逐一在分子间视图正常切换；桌面 1280×800 下模型舞台完整在首屏内。
- GitHub Actions：validate:data、typecheck、build、deploy 全部成功；线上站点复验为 v1.3.0。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.3.0>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>
## [1.2.0] - 2026-12-27

### 新增：顶部搜索栏（无搜索历史）

- 在站点顶部 Header 加入即时分子搜索：搜索现有 **11 个**分子，支持中文名（水、甲醛）、带下标 / 不带下标或大小写的分子式（`H₂O` / `H2O` / `h2o`、`CH₂O` / `CH2O`）、id，以及构型、杂化、分类等辅助文字。
- NFKC 规范化下标；名称 / 构型字段支持包含匹配，分子式与 id 使用前缀匹配，避免搜索 `H₂O` 误命中 `CH₂O`。
- 搜索不保存历史：不使用 localStorage / sessionStorage、不把每次输入写进 URL；关闭或切换路由时清空（无历史记录接口）；`autoComplete="off"`。
- 完整键盘操作：`↑` / `↓` 选择、`Enter` 打开、`Esc` 关闭、Tab 离开；`role="combobox"` / `listbox` / `option` 与 `aria-activedescendant` 等 ARIA 属性；点击外部关闭。
- 无结果时给出可尝试的示例（水 / H₂O、甲醛 / CH₂O、苯 / C₆H₆）；聚焦空搜索框时显示全部 11 个分子，方便浏览。
- 顶部搜索栏在窄屏使用紧凑布局（≤680px 隐藏重复的 Header CTA，保留搜索输入与 44px 高度的搜索面板；320px 仍可用）。

### 新增：每个分子的独立展示页

- 每个分子拥有独立 URL：`https://anluoyunxing.github.io/vsepr-diagnosis-lab/#/molecule/<id>`（如 `#/molecule/ch2o`、`#/molecule/h2o`）。
- 专属页只显示该分子的 3D Workbench + 完整诊断单，不含 Hero、分子库、方法、题库；保留 Header/Footer 与搜索。
- 专属页包含「返回全部模型」、分类/难度/构型摘要、**复制专属链接**按钮（剪贴板成功后显示“链接已复制”，失败提示复制地址栏）、上一个 / 下一个分子导航（11 个模型闭环）以及“全部 11 个模型”返回。
- 浏览器原生 hash 路由：直接访问 / 刷新 / 分享链接 / 前进后退均可恢复对应专属页；`document.title` 随分子更新为“甲醛 CH₂O · 构见 VSEPR 诊断器”。从专属页返回 `#lab` 后会滚动回主页面分子库，保留当前选中分子。
- 主页每个分子的诊断单底部增加「单独打开该分子的专属展示页」入口；顶部搜索选择结果也直接进入该专属页。
- 搜索、专属页、上下一个分子和页面标题全部由现有 `MOLECULES` 数据自动派生；新增分子无需另写索引或路由表。

### 验证与发布

- `pnpm validate:data` 11 个分子通过；`pnpm typecheck`、`pnpm build` 通过。
- Playwright/Edge 校验：搜索名称 / 分子式 / 下标 / 大小写、空结果、Esc、点击外部、键盘上下与 Enter；专属页直接加载、刷新、复制链接、上一页/下一页、返回全部、浏览器后退；桌面 1440 / 1024 / 961 / 960 与 680 / 560 / 430 / 390 / 360 / 320px 无横向溢出；无 console error / pageerror / 4xx；localStorage、sessionStorage 均为空。
- GitHub Actions 的 validate:data、typecheck、build、deploy 全部成功；线上验证最新 Release 与网站。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.2.0>  
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.1.0] - 2026-12-27

### 新增：甲醛 CH₂O 模型（第 11 个分子）

- 分子身份：甲醛（methanal / formaldehyde），`id: ch2o`，`order: 11`，分类「有机化学基础」，难度「高频」。
- VSEPR：C 周围 2 个 C—H σ 成键域 + 1 个 C=O 双键（按 1 个成键域计）= **3 个电子域、0 对孤对 → AX₃**；电子对构型与分子构型均为平面三角形，sp² 杂化，**理想键角 120°**（实测 H—C—H 约 116°08′、O—C—H 约 121°56′，已在答题抓手中写明），极性分子，分子间作用力为 **取向力 · 色散力**（无典型氢键）。
- 3D 坐标：C `[0,0,0]`、O `[0,1.205,0]`、两个 H `[±0.961,-0.555,0]`，坐标反算 H—C—H 119.99°；含 C=O 双键、120° 角度弧、偶极箭头（δ+ → δ− 指向 O 一侧）与 4 种视图。
- 分子间场景：新增甲醛专属分支，两份分子同向头尾排列，左侧分子的 δ− O 对着右侧分子的 δ+H，两条虚线示意 O···H 接触；标签「取向力」。
- 首屏分子数改为读取 `MOLECULES.length`（11），计算/统计不再写死。

### 新增：可复用的录入 skill 与校验

- 新增 **`add-vsepr-molecule` skill**（`.dsh/skills/add-vsepr-molecule/`）：资格判定、VSEPR 拆解卡、数据契约、**以水分子 H₂O 为例的完整录入过程**、自动校验、四视图 QA、文档与发版清单。
- 新增真实样本记录：[新增分子案例-甲醛](docs/新增分子案例-甲醛.md)。
- 新增 `scripts/validate-molecules.mjs` 与 `pnpm validate:data`：校验 11 个分子的 id/编号、键与常见价态、连通性、中心与计数、公式组成、角度与坐标（≤0.05°）、极性/dipole、viewLimits；GitHub Actions 在 typecheck/build 前运行。
- 更新 README、构建全记录、预览图与本更新日志。

### 验证与发布

- `pnpm validate:data`：11 个分子全部通过；`pnpm typecheck`、`pnpm build` 通过。
- Playwright/Edge 实测：11 个 tab；甲醛球棍、电子云、空间填充、分子间视图、偶极标签、诊断单与手机 390px 布局全部通过，无控制台错误/4xx。
- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.1.0>  
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.0.3] - 2026-12-26

### 修复

- **修正 NH₃ 在错误视角下产生的结构误读**：v1.0.2 中 NH₃ 的三角锥坐标、N—H 键长（1.012 Å）与 H—N—H 键角（107°18′）本身正确；但把视角向上拖到分子上方时，后方 H 会被透视投影到 N 上方，看起来像与孤对电子同侧。现已把 NH₃ 的俯仰视角限制在标准观察区（极角约 71°–109°），防止后方 H 出现在 N 上方；同时保留水平 360° 旋转、缩放与复位。
- 鼠标 / 触摸拖动与键盘方向键均遵守该俯仰范围；滚轮 / 双指缩放仍可用。切换到其他分子或分子间视图后自动恢复默认范围。
- NH₃ 的球棍、空间填充、电子云视图底部提示增加“俯仰视角已锁定，可左右拖动旋转”；首屏模式提示增加“俯仰已锁定”，3D 舞台的无障碍说明同步补充。

### 说明

- 真实结构没有改变：3 个 H 共面并位于 N 的下方，N 在三角锥顶点，孤对沿 C₃ 轴指向三个 H 平面的反侧；三个 H—N—H 均为 107.30°。
- 这是一次观察视角与防误读交互的修正，不改变分子库其他分子及 v1.0.2 的精确键角。

### 发布

- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.0.3>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.0.2] - 2026-12-26

### 键角精度升级（全部 10 个分子）

| 分子 | v1.0.1 原显示 | v1.0.2 新显示 | 说明 |
|---|---|---|---|
| 甲烷 CH₄ | 109.5° | **109°28′** | 正四面体精确值 109°28′16″，取到分 |
| 乙烯 C₂H₄ | 约 120° | **理想 120°** | 保留理想 sp² 模型角度；实测 H—C—H 约 117°24′、C—C—H 约 121°18′ |
| 乙炔 C₂H₂ | 180° | 180° | 精确直线形，数值不变 |
| 苯 C₆H₆ | 120° | 120° | 理想平面正六边形，数值不变 |
| 水 H₂O | 104.5° | **104°30′** | 同一数值的度分写法；H、O 坐标按 104°30′ 重新精化 |
| 氨 NH₃ | 107° | **107°18′** | 坐标按 107.30° 重新计算 |
| 二氧化碳 CO₂ | 180° | 180° | 精确直线形，数值不变 |
| 二氧化硫 SO₂ | 119.5° | **119°30′** | 同一数值的度分写法（电子衍射常用值约 119.5°） |
| 三氟化硼 BF₃ | 120° | 120° | 精确平面三角形，数值不变 |
| 六氟化硫 SF₆ | 90° | 90° | 精确八面体相邻夹角，数值不变 |

### 同步更新

- 10 个分子的 3D 角度标签、诊断单“特征键角”、首屏角度趋势条、三步诊断法角度阶梯全部改用新写法。
- 题库选项与解析同步：SO₂ 题干扰项中的 109.5°、107° 更新为 109°28′、107°18′，解析中的 119.5° 更新为 119°30′；答案不变。
- 氨气与水分子坐标按更精确的键角重新计算；乙烯在实际分子中的轻微键角偏离写入“答题抓手”，3D 模型仍采用理想 sp² 平面三角形。
- 同步更新预览图、README 和构建全记录。

### 数值口径

- CH₄ 精确正四面体角 109.4712° ≈ 109°28′16″，本页取 **109°28′**。
- NH₃ 采用常见中文教学资料的 **107°18′**（107.3°）；NIST CCCBDB 收录的气相实验值约 106.7°、部分计算值约 107.3°，不同来源略有差异。
- H₂O 采用 104.5° = **104°30′**；光谱实验平衡值约 104.48°–104.50°。
- SO₂ 采用 119.5° = **119°30′**（电子衍射研究约 119.5°）。
- 乙烯“120°”为理想 sp² 值；实测 H—C—H ≈117.4° = 117°24′、H—C—C ≈121.3° = 121°18′。

### 发布

- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.0.2>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.0.1] - 2026-12-26

### 修复

- **修正水分子孤对电子的空间位置**：旧模型把两对孤对电子画在 H—O—H 分子平面内；现在按四面体电子域示意，把两对孤对分别放在 H—O—H 平面的前后两侧，方向向量为 `(0, 0.5445, ±0.8388)`。
- 修正后：H—O—H 键角约 104.5°，孤对—孤对夹角约 114.0°，每对孤对与 O—H 键的夹角约 109.5°，符合“4 个电子域呈四面体排布、孤对排斥使 H—O—H 小于 109.5°”的 VSEPR 教学口径。
- 调整水分子的默认观察角度，使两对孤对位于分子平面前后两侧的关系清晰可见；两对孤对分别加上“孤对电子 1 / 2”标注。
- 更新水分子视图底部说明、诊断单中的答题抓手，并调整偶极矩箭头位置，避免遮挡。
- 同步更新相关预览图。

### 发布

- GitHub Release：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.0.1>
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## [1.0.0] - 2026-12-25

首个长期公开的正式版本。

### 新增与完善

- 10 个高中化学高频分子：CH₄、C₂H₄、C₂H₂、C₆H₆、H₂O、NH₃、CO₂、SO₂、BF₃、SF₆。
- 4 种 3D 模型：球棍、空间填充、电子云、分子间作用力。
- 键角、孤对电子、偶极矩图层，以及拖动旋转、缩放、复位、全屏和键盘操作。
- 随分子同步更新的结构诊断单、三步诊断法、5 道即时诊断题（解析、回看、重练）。
- 桌面、平板、手机响应式布局，以及 320–1440 px 检查。
- 正式部署到 GitHub Pages：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>
- 新增 GitHub Actions 自动构建与部署工作流；页面页脚与包版本号标记为 `v1.0.0`。
- 构建改用相对资源路径（`base: './'`），兼容 GitHub Pages 项目子路径。
- 补充 [项目构建全记录](docs/项目构建全记录.md)、二维码、构建来源与参考说明。

### 发布与部署

- 当前版本：`v1.0.0`（GitHub Release）
- 线上网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>
- 源码仓库：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab>
- Release 页面：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.0.0>
- 后续版本：在 `CHANGELOG.md` 顶部增加新版本记录，同时更新 `package.json` 的版本号，创建新的 Git 标签和 GitHub Release。

[1.0.0]: https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.0.0
