# 构见 · 分子结构 VSEPR 诊断器

面向高中化学「有机化学基础」与「物质结构与性质」的交互式 3D 学习网页。纯前端、无需登录，使用 hash 路由，重点解决“空间结构抽象、只能死记构型”的学习痛点。

> **v1.16.0 · 桌面版移除下载入口**：在 Electron 桌面软件里运行时，首页顶部不再显示「下载软件」，恢复为「开始探索」；首页桌面版下载区与手机菜单下载项不再显示，帮助菜单也移除了下载项。桌面端通过 preload 暴露只读的 `goujianDesktop.runtime` 标记识别环境，普通浏览器仍显示全部网站下载入口。模型、题库、路由与网页版功能不变。

> **v1.15.0 · Windows 桌面软件可下载**：本项目现已打包为可下载的 Windows 软件（Electron 桌面版，Windows 10/11 x64），提供 NSIS 安装版与免安装便携版 ZIP。桌面版把完整站点装进本地窗口，所有模型、3D 建模、知识题库与字体都随软件一起打包，**不联网也能使用**。首页顶部「下载软件」与首页下载区可直达最新安装包；在线网站继续保留。当前安装包未做商业代码签名，首次运行出现「未知发布者」提示时请选择「更多信息 → 仍要运行」。

> **v1.14.0 · 启用新名称「3D 建模」与「知识题库」**：学习总览、顶部/移动导航、页脚、标题、返回按钮与相关文案中，原「3D 诊断台」统一改为「3D 建模」，原「即时诊断」统一改为「知识题库」。路由 `#/lab`、`#/quiz` 保持不变：3D 建模仍先进入搜索中转窗口，知识题库仍提供 5 道题与解析。模型与数据口径不变。

> **v1.13.0 · 化学方程式板块（敬请期待）**：学习总览第二入口、顶部导航与页脚的「三步诊断法」统一替换为「化学方程式」。点击「化学方程式」会进入 `#/equations` 占位页并显示「敬请期待」与「即将上线」；旧的 `#/method` / `#method` 自动跳转到新页面。模型、3D 诊断台与即时诊断数据口径不变。

> **v1.12.0 · 3D 诊断台改为模型检索窗口**：点击「3D 诊断台」先进入 `#/lab` 分子搜索中转页，而不是直接展示模型。页面上有大号搜索框、按章教材目录（264 条）与元素配色；搜索或从目录选中之后，才进入 `#/molecule/<id>` 查看模型。3D 诊断台、三步诊断法、即时诊断及全部模型页均提供返回按钮。模型数据、题库与化学口径不变。

> **v1.11.0 · 三入口学习总览**：进入网站先看到学习总览首页，原来的三个区块已各自成为独立页面：**3D 诊断台 `#/lab`**、**三步诊断法 `#/method`**、**即时诊断 `#/quiz`**。顶部导航、页脚与页内按钮都改为跨界面跳转；旧锚点 `#lab` / `#method` / `#quiz` 会自动跳转到对应的新地址，未知 hash 回到总览。模型数据与业务口径保持 v1.10.0（264 个模型、258 条键线式、5 道题）。

**当前版本：v1.16.0（Windows 桌面软件；模型库 264）** · [GitHub Release](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.16.0) · [更新日志](CHANGELOG.md)

> v1.10.0 按独立审查员最终签核的 `v1.10-fullbook-candidates.review-manifest.normalized.json`（126/126 `checked`，0 returned）一次性录入**全书余量 126 个条目**，模型库由 138 增至 **264**：新增覆盖第一章 3、第二章 +9（累计 57）、第三章 +22（累计 81）、第四章 +35（累计 36）、第五章 +57（累计 76）。新增 = **48 个确定结构四视图分子 + 33 个立体未指定仅键线式小分子 + 1 个离子盐仅键线式（丙烯酸钠）+ 44 个高分子重复单元仅键线式**；糖类（葡萄糖链式/α、β-D-吡喃葡萄糖/果糖/核糖/脱氧核糖/木糖/蔗糖/麦芽糖/乳糖/木糖醇/阿斯巴甜）、氨基酸、核酸碱基/核苷/AMP/ADP/ATP、天然产物/油脂，以及 44 个 repeat-unit（含淀粉/纤维素/糖原/甲壳质/壳聚糖、加聚/缩聚/共聚习题结构等）随清单并入；具体 126 条及排除台账见 `vsepr-review/inventory/v1.10-fullbook-candidates.review-manifest.normalized.json`（work area）与 CHANGELOG。纯不命名材料、蛋白质/核酸大分子、交联网络与本次未准确建模项在 excluded（11组，不计入模型数）；**不声称全宇宙/教材每一物质，且不将排除项算已建模**。

> v1.9.0 录入**第四批 20 个经独立复核的教材模型**，模型库由 118 个增至 **138 个**：第四章 生物大分子 1 条（甘氨酸，第二节 蛋白质）；第五章 合成高分子 19 条（第一节 合成高分子的基本方法 14：乙酸乙烯酯、4-甲基苯乙烯、丙烯酰胺、1,1-二氯乙烯、5-羟基戊酸、戊二酸、1,3-丙二醇、间苯二甲酸、1,4-丁二醇、丁二酸、1,6-己二醇、己二酸、对苯二甲酸、二氟一氯甲烷；第二节 高分子材料 5：己二胺、癸二酸、癸二胺、6-氨基己酸、对苯二胺）。20条名称、结构、SMILES、分子式与页码均经独立审查员逐页看图 checked；新模型同样默认显示键线式。清单为第4–5章首批少量候选，**不代表第4–5章或全书完成**；23条 defer 与未核销条目不进入。

> v1.8.0 为**所有已上线的 112 个有机条目**（原有甲烷、乙烯、乙炔、苯、甲醛 5 个 + 三批 107 个 reviewed 有机物种）加入**键线式**视图，并把它排在视图切换的第一位、作为打开有机条目后的默认视图。键线式不是截图或手绘：由离线脚本从 canonical isomeric SMILES 用 RDKit 2026.09.3 的 `MolDraw2DSVG + CoordGen` 生成静态 SVG（透明背景、暗底高对比配色），保留杂原子符号、多重键、环、形式电荷与已确定的顺反构型（油酸 Z、顺/反-2-丁烯）。在模型舞台内可缩放（100%–250%）/复位；首次进入首页不加载键线式数据，打开有机条目才懒加载。6 个非有机 legacy 模型（水、氨、二氧化碳、二氧化硫、三氟化硼、六氟化硫）不出现键线式；原有三维视图与交互保留。模型库仍为 **118**，本次是视图改进，不新增未核销条目。

> v1.7.0 录入**第三批 58 个经独立复核的教材模型**，模型库由 60 个增至 **118 个**。第二章补全 29 条（第一节烷烃 13、第二节烯烃 炔烃 6、第三节芳香烃 10）；第三章补全 29 条（第一节卤代烃 11、第二节醇 酚 5、第三节醛 酮 2、第四节羧酸 羧酸衍生物 11）。新增硝基化合物、磺酸、腈等类别；硝基苯/TNT 用 `formalCharge` 保留电荷分离式，油酸保留 Z 双键并显示「顺式 / Z」，1,2,4-三甲苯的题面错名纠正由 `nameNote` 说明。23 条 `defer` 未进入数据；完整名单和边界见 [CHANGELOG v1.7.0](CHANGELOG.md)。这次只完成第三批核销范围，**不代表第三章或全书完成**。

> v1.6.0 录入**第二批 30 个经独立复核的烃的衍生物**，模型库由 30 个增至 **60 个**：卤代烃 7（溴乙烷、氯乙烷、溴苯、一氯甲烷、二氯甲烷、三氯甲烷、四氯化碳）、醇/酚/醚 8（甲醇、乙醇、1-丙醇、2-丙醇、乙二醇、苯酚、二甲醚、乙醚）、醛/酮/芳香醇 5（乙醛、丙酮、丙烯醛、苯甲醛、苯甲醇）、羧酸/酯 7（乙酸、丙酸、正丁酸、苯甲酸、丙烯酸、乙酸乙酯、丙酸甲酯）、胺/酰胺 3（甲胺、乙酰胺、尿素）。目录新增「第三章 烃的衍生物 30」，按第一节卤代烃 7 → 第二节醇 酚 8 → 第三节醛 酮 5 → 第四节羧酸 羧酸衍生物 10 排列。生成器改为读取全部已核销 batch 来源。第二批清单核对的是第 1–2 章相关出处，**未并入第 3 章全部 occurrence，且不代表第 3 章或全书完成**；未核销草稿未进入产品。

> v1.5.0 曾录入**首批 19 个经独立复核的烃类模型**（乙烷、丙烷、正丁烷、异丁烷、正戊烷、异戊烷、新戊烷、环己烷、丙烯、1-丁烯、顺-2-丁烯、反-2-丁烯、1,3-丁二烯、异戊二烯、丙炔、1-丁炔、甲苯、乙苯、苯乙烯），模型库由 11 个增至 30 个。坐标由离线可复现的 SMILES → RDKit 生成器固化；目录新增「第二章 烃 19」并按第一节/第二节/第三节分组。

> v1.4.0 发布**通用有机物种数据底座与教材分子目录**：首页分子条改为「正在看 X｜教材分子目录」的收起态触发条，桌面弹层 / 手机底部抽屉，可按章、节、官能团筛选并用名称、别名、分子式搜索；顶部搜索也读取同一份目录数据。新增 `OrganicSpeciesData` 契约（可选多中心 VSEPR / IMF、按环声明的芳香环、Cl/Br/I/P 元素、来源与审校状态、可用视图）和通用物种页兜底；校验器同步扩展并修复畸形 IMF 输入导致的崩溃。v1.4.0 当时没有新增教材化合物，`ORGANIC_SPECIES` 为空；模型库从 v1.5.0 起才包含首批 19 个新物种。

> v1.3.0 曾把主页收束为一个**共享状态的 3D 工作台**：首屏就是可拖动模型（手机 390×844 一屏内完整可见），页面只保留一个 WebGL 实例。`imf.scene` 以数据声明 11 个分子的分子间场景与接触端点；正文对比度提高到 5.44:1，装饰性英文小字与巨型水印已移除。

> v1.2.0 在站点顶部加入**无历史记录的即时搜索**（11 个已有分子，可按名称 / 分子式 / 构型搜索，键盘可操作），并为每个分子提供**可分享的独立展示页**：`https://anluoyunxing.github.io/vsepr-diagnosis-lab/#/molecule/<id>`（如 `#/molecule/ch2o`、`#/molecule/h2o`）。搜索和专属页自动从 `MOLECULES` 数据派生，无需手动索引。

> v1.1.0 新增模型库第 11 个分子 **甲醛 CH₂O**：AX₃、平面三角形、sp²、理想 120°（实测 H—C—H 约 116°08′、O—C—H 约 121°56′）、极性分子、取向力·色散力。配套新增零基础可复用的 **`add-vsepr-molecule` skill**、甲醛录入案例、`pnpm validate:data` 分子数据校验（已接入 CI）与甲醛的取向力示意图。

**品牌 Logo 素材**：[SVG / PNG 图标与横版组合](docs/brand/README.md)。

> v1.0.3 保持 NH₃ 的真实三角锥坐标与 107°18′ 键角不变；针对“旋转到分子上方时后方 H 投影到 N 上方”的误读，把 NH₃ 的俯仰视角限制在标准观察区内，同时保留水平 360° 旋转、缩放、复位，并增加“俯仰视角已锁定”的提示。

> v1.0.2 将键角统一改为更精细的度分表示：CH₄ 109°28′、NH₃ 107°18′、H₂O 104°30′、SO₂ 119°30′；乙烯标为“理想 120°”并补充实测偏差 H—C—H 约 117°24′、C—C—H 约 121°18′。同时同步 3D 标签、诊断单、首屏角度趋势、三步诊断法和题库。
>
> v1.0.1 曾修正水分子孤对电子空间位置：两对孤对按四面体电子域示意，分别伸向 H—O—H 平面的前后两侧。



## 下载 Windows 桌面软件

**构见现在是可以下载安装的 Windows 桌面软件，离线也能用。**

- **[下载 Windows 安装版（.exe）](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/latest/download/Goujian-VSEPR-Setup.exe)**：约 113 MB，适合日常使用；安装时可自选目录，自动创建桌面与开始菜单快捷方式，并带卸载程序。
- **[下载免安装便携版（.zip）](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/latest/download/Goujian-VSEPR-Portable.zip)**：约 145 MB；解压整个文件夹后双击 `GoujianVSEPR.exe` 即可，无需安装。
- 支持 **Windows 10 / 11 x64**；电脑无需安装 Node.js、Python 或其他运行环境，也无需启动本地服务器。
- 桌面版内嵌完整站点、264 个模型资料、3D 建模、化学方程式占位页、知识题库与字体资源，**断网也能使用**；在线版仍保留在 <https://anluoyunxing.github.io/vsepr-diagnosis-lab/>。
- 当前安装包未做商业代码签名；Windows 首次运行可能提示「未知发布者」，请选择「更多信息 → 仍要运行」。只建议从本仓库的 **GitHub Releases** 下载。
- 版本文件固定名为 `Goujian-VSEPR-Setup.exe` 与 `Goujian-VSEPR-Portable.zip`，每次都指向最新正式发布；历史版本和校验值见 [Releases](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases)。
- 如果你的电脑上已安装/打开 v1.15.0，需要下载并安装 v1.16.0（或解压新版便携版 ZIP）后，桌面界面才会隐藏下载入口。

## 正式网站（长期固定地址）

**正式网址：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>**

- 无需登录、无需密码，任何电脑或手机浏览器输入这个链接即可打开。
- 这是长期固定地址：网站托管在 **GitHub Pages**，由公开仓库 [ANLUOYUNXING/vsepr-diagnosis-lab](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab) 自动构建、自动发布。只要 GitHub 账号、仓库和 Pages 功能保持启用，网址就会持续有效（GitHub 免费账号的 Pages 要求仓库公开，仓库内不含任何管理令牌）。
- 更新方式：把修改 push 到 `main` 分支，GitHub Actions 的 “Deploy to GitHub Pages” 会自动重新构建并发布；也可以在仓库的 Actions 页面手动运行该工作流。
- 手机扫码访问：

  ![正式网站二维码](docs/public-qr.png)


- **每个分子的专属链接**：在站点顶部搜索分子，或点击诊断单底部「单独打开该分子的专属展示页」，即可进入只属于该分子的独立页面；地址形如 `https://anluoyunxing.github.io/vsepr-diagnosis-lab/#/molecule/ch2o`。页面内可一键复制专属链接，也可用「上一个 / 下一个」浏览相邻分子。

## 名称与参考资料

- 项目名「分子结构 VSEPR 诊断器」来自用户最开始的建站需求。
- 品牌名「构见」是本次设计提出的**暂定工作名**，由“构型 / 结构 + 看见”组合而来，不是从参考网站搬来的；主标题「把分子，转过来看。」等文案也是本项目原创。
- 公开检索可见已有同名公司、商标与网站，例如「北京构见科技有限公司」和「构见」相关商标；因此「构见」不是独占名称。正式上线或商用前请做正式商标 / 字号检索，或改名。
- **完整来源、参考网址、名称来源、技术架构、化学数据口径与部署记录**见：[项目构建全记录](docs/项目构建全记录.md)。

![v1.16.0 Windows 桌面软件 · 无下载入口](docs/preview-v116-desktop.png)

![v1.15.0 Windows 桌面软件](docs/preview-v115-desktop.png)

![v1.15.0 学习总览 · 下载桌面软件](docs/preview-v115-home.png)

![v1.15.0 手机端下载入口](docs/preview-v115-home-mobile.png)

![v1.14.0 学习总览 · 3D 建模 / 知识题库 · 桌面端](docs/preview-v114-home.png)

![v1.14.0 学习总览 · 3D 建模 / 知识题库 · 手机端](docs/preview-v114-home-mobile.png)

![v1.14.0 知识题库 · 桌面端](docs/preview-v114-quiz.png)

![v1.13.0 化学方程式 · 敬请期待 · 桌面端](docs/preview-v113-equations.png)

![v1.13.0 学习总览 · 化学方程式入口 · 手机端](docs/preview-v113-home-mobile.png)

![v1.12.0 3D 诊断台 · 分子检索窗口 · 桌面端](docs/preview-v112-hub.png)

![v1.12.0 3D 诊断台 · 分子检索窗口 · 手机端](docs/preview-v112-hub-mobile.png)

![v1.11.0 学习总览 · 桌面端](docs/preview-v111-home.png)

![v1.11.0 学习总览 · 手机端](docs/preview-v111-home-mobile.png)

![旧版桌面端首屏（含顶部搜索）](docs/preview-desktop.png)

![顶部搜索](docs/preview-search.png)

![甲醛 CH₂O 的独立展示页](docs/preview-molecule-ch2o.png)

## 首版内容

- **模型库 264 个条目**：原有 11 个基础 VSEPR 模型（CH₄、C₂H₄、C₂H₂、C₆H₆、H₂O、NH₃、CO₂、SO₂、BF₃、SF₆、甲醛 CH₂O）+ 第一批 19 个已核销烃类（v1.5.0）+ 第二批 30 个已核销烃的衍生物（v1.6.0）+ 第三批 58 个已核销教材模型（v1.7.0）+ 第四批 20 个已核销第4–5章模型（v1.9.0）+ 第五批 126 个全书余量已核销条目（v1.10.0）。五批共 **253** 条 reviewed organic 记录（19 + 30 + 58 + 20 + 126）全部来自独立复核的 `checked` 清单；未核销草稿与 excluded 不计入。v1.8.0 起有机条目默认显示键线式，现共 **258** 个有机展示条目（253 reviewed + 5 legacy organic）。
- **3D 建模（独立入口 `#/lab`，v1.12.0 起为模型检索中转页）**：进入后先看到大号分子搜索框、按章教材目录与元素配色，页面不直接展示模型、不创建 WebGL canvas。输入名称 / 分子式 / 官能团，或点击快捷词 / 目录条目后，才进入 `#/molecule/<id>` 模型专属页；该页继续保留球棍、空间填充、电子云、分子间、键线式视图（按条目能力）与结构诊断单，且 3D 视图仍只有一个 WebGL canvas。
- **教材分子目录（v1.12.0 起常驻检索页）**：`#/lab` 按六组章节按钮浏览全部 **264** 条：已有基础模型 11 +「第一章 有机化合物的结构特点与研究方法 3」+「第二章 烃 57」+「第三章 烃的衍生物 81」+「第四章 生物大分子 36」+「第五章 合成高分子 76」。目录分组、计数与模型数据实时派生；顶部即时搜索与检索页大搜索共用同一数据口径，搜索支持名称 / 别名 / 分子式 / 官能团与键盘操作。
- **通用有机物种契约（v1.4.0 数据底座，v1.10.0 已录入 253 条）**：`OrganicSpeciesData` 支持 `molecule / ion / repeat-unit / fragment`、按环声明的 `aromaticRings`、可选多中心 `vseprCenters[]` 与可选 IMF、`availableViews`、教材出处、canonical isomeric SMILES、InChIKey、结构来源、原子映射、坐标生成器版本、nameStatus 与审校状态。v1.10.0 新增可选 `stereoStatus:'unspecified'`/`stereoNote`：此类分子严格 `availableViews:['skeletal']`，SMILES无`@ / \`，**不生成三维坐标**（atoms/bonds 空、无 coordinateGenerator）；`kind:'repeat-unit'`/`'fragment'` 也仅骨骼视，repeat-unit 带 `repeatUnit{openBondSmiles,bracketLabel,note,chainAtoms?}` 且 `openBondSmiles===smiles`，开放端用 `*`；`ion` 盐也可仅键线式。generator 对 skeletal-only 跳过 Embed，validator 反向断言，普通四视图分子仍走 ETKDGv3+MMFF94（超大甘油三酯回退确定性 randomCoords）。当前 `ORGANIC_SPECIES` 为五批 **253 条**（19+30+58+20+126）；其余未核销草稿不入产品。
- **键线式数据（v1.8.0 起，v1.10.0 含 258 条）**：258 条静态键线式（253 reviewed organic + 5 legacy organic）由离线 `scripts/build-skeletal-formulae.py` 从 canonical isomeric SMILES 生成到 `src/data/skeletalFormulas.ts`；每条带 `svg`、`sourceSmiles`、`alt`、`width/height/viewBox` 与 RDKit 生成器元数据，`--check` 可复现。253 条 reviewed organic 的 `availableViews` 首位均为 `skeletal`；5 条 legacy 有机模型同样使用键线式首位。键线式单独懒加载成 chunk，不在首页首屏加载。
- **顶部即时搜索（无搜索历史）**：读取公共目录数据（旧 11 + reviewed 有机），按名称、别名、分子式、官能团或类别搜索；支持 `↑↓` / `Enter` / `Esc` 和点击；不写 localStorage / sessionStorage，也不把输入写进 URL。
- **每个分子一个专属展示页**：`#/molecule/<id>`；旧 11 个显示完整 VSEPR 诊断单与上一个/下一个导航，新 253 个显示共享模型舞台 + 通用结构卡（教材出处、官能团与审校说明）。直接访问、刷新、分享链接、浏览器前进后退均可用；页面标题随分子变化。
- **可视化模型**：**258 个有机展示条目**把「键线式」排在第一位并默认选中；键线式是可缩放（100%–250%）的矢量图，不是截图。253 条 reviewed 中 175 条（含 v1.10 的 48 条）提供键线式/球棍/空间填充/电子云；其余 78 条仅键线式（33 立体未指定小分子、1 钠盐离子、44 高分子重复单元），页面在模型舞台上方明确披露。旧 11 个提供球棍、空间填充、电子云、分子间；6 个 legacy 非有机模型保持原 4 视图且不出现键线式。
  - 键线式：折点与端点代表碳原子，碳上的氢通常省略；杂原子符号、多重键、环、形式电荷与已确定的顺反构型显式标出。
  - 球棍模型：球体、化学键、键角、孤对电子、偶极矩。
  - 空间填充模型：按范德华半径近似呈现。
  - 电子云模型：原子电子云、成键骨架、孤对电子云（教学示意）。
  - 分子间作用力：相邻分子的氢键、取向力或色散力示意。
- **结构诊断单 / 通用结构卡**：旧 11 个的 VSEPR 诊断单给出记号、电子域计数、构型、杂化、键角、极性与推理过程；新 253 个不伪造单中心 VSEPR，改为通用结构卡，显示名称、式、类别、教材出处与摘要。所有推断名按 `nameStatus` 标记。v1.10 的 33 条未指定立体化学分子在页头显示「立体化学未指定」提示条，44 条 repeat-unit 显示「重复单元 · 不代表完整高分子」提示条及括号式，1 条离子盐仅键线式显示「离子」。
- **3D 操作**：拖动旋转、滚轮缩放、双击复位、全屏查看；聚焦模型后可用方向键旋转、`+` / `-` 缩放、`R` 复位。NH₃ 为防后方 H 被 N 遮挡造成误读，上下俯仰限制在标准观察区，仍可左右 360° 旋转与缩放。
- **键线式操作**：缩放按钮 100%–250%、复位到适合窗口；放大后可在舞台内滚动查看。切回球棍等 3D 视图后，原有图层开关、复位、图例与旋转交互正常。
- **化学方程式（独立页面 `#/equations`，v1.13.0 起）**：原「三步诊断法」入口已替换为「化学方程式」。当前为展示「敬请期待 / 即将上线」的占位页，页面提供返回学习总览与前往 3D 建模的入口；真正的化学方程式学习内容尚未上线。
- **知识题库（独立页面 `#/quiz`）**：5 道题，选择后立刻显示正误、解析和答题抓手；可回看错题、重练，或一键进入对应分子的 3D 专属页验证。跨界面往返时保留本次答题进度（不写入浏览器存储，刷新即重置）。
- **Windows 桌面软件（v1.16.0）**：Electron 45.8.3 桌面壳，原生窗口与中文菜单（文件 / 编辑 / 视图 / 帮助），通过 `goujian://app` 本地安全协议加载打包后的完整站点；提供带自选安装目录与快捷方式的 **NSIS 安装版** 和免安装 **ZIP 便携版**。整个应用可离线运行，外链由系统浏览器打开。桌面版运行时首页顶部是「开始探索」，**不显示**「下载软件」、首页下载区、手机菜单或帮助菜单中的下载入口；普通浏览器访问网页版则完整保留下载入口。
- **响应式布局**：桌面、平板与手机均可使用；在 320 px 宽度下也没有横向溢出。
- **返回按钮（v1.12.0 起）**：3D 建模、化学方程式、知识题库、通用与有机分子模型页顶部均有返回按钮；学习总览是根入口。
- **基础无障碍**：语义化按钮、键盘焦点样式、`aria-pressed` 状态、3D 模型的文字说明、`prefers-reduced-motion` 支持；顶部搜索使用 `role=combobox/listbox/option`、`aria-activedescendant`，键盘可完整操作。

![互动诊断台](docs/preview-lab.png)

![首批 19 个已核销烃类进入教材分子目录（第二章 烃）](docs/preview-first-batch-catalog.png)

![第二批 30 个已核销烃的衍生物进入教材分子目录（第三章）](docs/preview-second-batch-catalog.png)

![第三批 58 个已核销教材模型进入教材分子目录](docs/preview-third-batch-catalog.png)

![有机条目默认显示键线式（油酸，v1.8.0）](docs/preview-skeletal.png)

![手机内可缩放键线式（v1.8.0）](docs/preview-skeletal-mobile.png)

![第四批 20 个教材模型进入目录：第四章 生物大分子 1、第五章 合成高分子 19](docs/preview-ch45-catalog.png)

![甘氨酸（第四章 生物大分子）默认键线式](docs/preview-glycine-skeletal.png)

![v1.10.0 全书余量录入后教材分子目录：264 个模型](docs/preview-v110-catalog.png)

![立体化学未指定的小分子只展示键线式，并在页面提示披露（2-丁醇）](docs/preview-v110-stereo-unspecified.png)

![高分子重复单元仅展示键线式，明确标注不代表完整高分子（聚氯乙烯）](docs/preview-v110-repeat-unit.png)

## 本地运行

环境建议：Node.js 22 及以上（Vite 8 最低要求 Node.js 20.19+），包管理器使用 pnpm。

```bash
pnpm install
pnpm dev
```

打开终端提示的地址（默认 `http://127.0.0.1:5173/`）。

> 本地地址只用于这台电脑上开发调试。要让手机或其他电脑访问，请使用上方的正式网址。

生产构建与预览：

```bash
pnpm validate:data
pnpm build
pnpm preview
```

`pnpm validate:data` 会检查 11 个基础 VSEPR 分子的坐标与角度、电子域/孤对计数、价态、极性与偶极等，也会校验 253 个已核销有机物种的来源、视图能力、价态、坐标、原子映射与审校字段，以及 258 个键线式的有机条目覆盖、sourceSmiles 一致性、透明安全 SVG 与 253 条 organic 的首视图。预览地址默认为 `http://127.0.0.1:4173/`。也可以使用 `npm install`、`npm run dev` 和 `npm run build`。

### 构建 Windows 桌面软件

需要 Node.js 20.19+/22+、pnpm，以及 Windows 10/11 x64 环境。首次构建会下载 Electron 与 NSIS 打包组件，需要网络；打包完成后运行软件本身不需要网络。

```bash
pnpm install --frozen-lockfile
pnpm desktop:dist      # 构建内置站点 + release/Goujian-VSEPR-Setup.exe
pnpm desktop:portable  # 把 release/win-unpacked 打成 release/Goujian-VSEPR-Portable.zip
# 或一条命令：pnpm desktop:all
pnpm desktop:dev       # 先用 pnpm build，再用本地 Electron 启动测试
```

- 主进程：`electron/main.cjs`。使用 `goujian://app` 本地安全协议加载 `dist/`，不依赖外部服务器；采用 `contextIsolation` / `sandbox`，HTTP(S) 外链交给系统浏览器，单实例运行。
- 应用图标与便携版说明在 `build/`（`icon.ico`、`icon.png`、`portable-readme.txt`）。
- `pnpm-workspace.yaml` 的 `allowBuilds` 仅关闭了本方案不使用的 `electron-winstaller` 安装脚本，避免 `pnpm install --frozen-lockfile` 因可选构建脚本报警。
- 桌面产物输出到 `release/`（已 `.gitignore`）。GitHub Pages 工作流只部署网页；桌面安装包与本仓库 GitHub Release 附件一起手动上传发布。当前不做自动更新与代码签名。

## 部署、长期使用与更新

- **正式站点**：GitHub Pages，地址 <https://anluoyunxing.github.io/vsepr-diagnosis-lab/>；仓库 <https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab>。
- **当前版本**：`v1.16.0`。Git 标签、Release、网站页脚与 `package.json` 版本号保持一致；查看 [Release v1.16.0](https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases/tag/v1.16.0) 和 [CHANGELOG.md](CHANGELOG.md)。
- **自动部署工作流**：`.github/workflows/deploy.yml`。每次 push 到 `main` 或手动触发 `workflow_dispatch` 时，GitHub Actions 会依次执行 `pnpm install --frozen-lockfile`、`pnpm validate:data`、`pnpm typecheck`、`pnpm build`，然后上传 Pages 构建产物并部署。
- **桌面版发布**：`v1.15.0` 起 GitHub Release 同时附带 `Goujian-VSEPR-Setup.exe`（NSIS 安装版）与 `Goujian-VSEPR-Portable.zip`（免安装便携版）；首页与顶部的下载按钮使用 `releases/latest/download/...` 固定地址，自动指向最新正式版。
- **日常更新**：

  最省事的方式是双击项目根目录的 `一键保存并发布.cmd`（见 [Git 使用指南](docs/Git使用指南.md)）。等价的命令是：

  ```bash
  # 修改内容后
  git add -A
  git commit -m "更新说明"
  git push origin main
  ```

  等 1–3 分钟，在仓库的 Actions 页面看到 “Deploy to GitHub Pages” 成功即可。
- **停止或迁移**：在 GitHub 仓库 Settings → Pages 可以关闭/调整 Pages；改名仓库会改变默认网址，届时同步修改 `index.html` 里的 canonical、README、二维码即可。
- **自定义域名（可选）**：在 GitHub 仓库 Settings → Pages → Custom domain 绑定域名，并按 GitHub 提示配置 DNS 和 HTTPS；同时更新 `index.html` 的 canonical。
- **早期临时部署**：BrewPage 试用地址（<https://stem-xhhy6j8jx6.brewpage.app/>，至 2027-01-24）与 Netlify 匿名部署（认领信息在 `.deploy/netlify-anonymous.json`）只作历史记录/备用，长期请使用上方 GitHub Pages 地址。
- `.deploy/` 保存本机部署响应、管理令牌与旧平台凭据，已被 `.gitignore` 忽略，**不要提交到公开仓库**。

## 项目结构

```text
.
├─ public/
│  ├─ .nojekyll
│  └─ favicon.svg
├─ .github/workflows/
│  └─ deploy.yml                 # GitHub Pages 自动构建和部署
├─ electron/
│  ├─ main.cjs                   # Electron 主进程：本地协议、窗口、中文菜单、外链拦截
│  └─ preload.cjs                # 只读桌面运行时标记 goujianDesktop（供隐藏下载入口）
├─ electron-builder.yml          # Windows NSIS 安装包 / 版本元数据配置
├─ build/
│  ├─ icon.ico / icon.png        # 桌面应用与安装包图标
│  └─ portable-readme.txt        # 便携版 ZIP 内的使用说明
├─ src/
│  ├─ components/
│  │  ├─ Header.tsx / Footer.tsx
│  │  ├─ PortalPage.tsx / PortalPage.css # 学习总览首页：三入口卡片
│  │  ├─ LabHubPage.tsx / .css  # 3D 建模：模型检索窗口
│  │  ├─ EquationSection.tsx / .css # 化学方程式：敬请期待占位页
│  │  ├─ BackLink.tsx           # 所有内页的返回按钮
│  │  ├─ MoleculeSearch.tsx     # 顶部即时搜索（无历史记录）
│  │  ├─ MoleculeCatalog.tsx / .css # 教材分子目录触发条 + 桌面弹层 / 手机底部抽屉
│  │  ├─ OrganicSpeciesSection.tsx # 通用有机物种页（按 availableViews 渲染）
│  │  ├─ SpeciesOverviewCard.tsx   # 无单中心 VSEPR 时的通用结构卡
│  │  ├─ MoleculePageHeading.tsx # 分子专属页标题与复制链接
│  │  ├─ LabSection.tsx         # 分子专属模型页 Workbench
│  │  ├─ QuizSection.tsx
│  │  ├─ MoleculeStage.tsx      # Three.js 分子渲染与交互
│  │  ├─ SkeletalFormula.tsx    # 键线式视图（SVG、缩放/复位、懒加载）
│  │  └─ ui.tsx                 # 模式切换、VSEPR 记号、图例等
│  ├─ data/
│  │  ├─ molecules.ts           # 11 个分子的坐标、键、构型与诊断文案
│  │  ├─ organicSpecies.ts      # OrganicSpeciesData 契约与 ORGANIC_SPECIES 导出
│  │  ├─ organicSpeciesData.ts  # 由生成器写入的 253 条静态有机数据（勿手改）
│  │  ├─ skeletalFormulas.ts    # 由离线脚本生成的 258 条 RDKit 键线式 SVG（勿手改）
│  │  └─ quiz.ts                # 5 道诊断题
│  ├─ lib/
│  │  ├─ catalog.ts             # 目录数据整形、章节 / 官能团 / 搜索筛选
│  │  ├─ appRoutes.ts           # 三个独立界面 + 分子页 + 旧锚点兼容
│  │  ├─ desktopRuntime.ts      # 识别 Electron 桌面环境；决定是否显示下载入口
│  │  ├─ downloads.ts           # 桌面软件安装版 / 便携版 / Releases 的固定下载地址
│  │  └─ moleculeRoutes.ts      # 搜索匹配 + 分子专属 hash 路由
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ styles.css
├─ docs/                        # 预览图、公网二维码、构建全记录与链接
│  ├─ brand/                     # 平台 Logo 素材（SVG / PNG）
│  ├─ Git使用指南.md             # Git 零基础说明与保存流程
│  └─ 新增分子案例-甲醛.md        # 首份完整录入案例（CH₂O）
├─ .dsh/skills/add-vsepr-molecule/  # “把简单有机化合物录入模型库”的可复用 skill
├─ scripts/
│  ├─ git-publish.ps1           # 一键保存工具的 PowerShell 实现
│  ├─ package-portable.ps1      # 把 win-unpacked 打成便携版 ZIP（README.txt 随包）
│  ├─ validate-molecules.mjs    # 分子/有机物种数据校验（pnpm validate:data）
│  ├─ build-organic-species.py  # 离线 RDKit → 静态坐标生成器（运行时不用 RDKit）
│  ├─ build-skeletal-formulae.py # 离线 RDKit 2D → 258 条键线式 SVG（--check）
│  └─ organic-sources/          # 已核销批次来源 JSON 与生成说明（batch-1 19 + batch-2 30 + batch-3 58 + batch-4 20 + batch-5 126）
├─ 一键保存并发布.cmd             # 改完后双击：add → commit → push
├─ .deploy/                     # 本机部署凭据与管理链接（已忽略，勿公开）
├─ index.html
├─ CHANGELOG.md                  # 版本更新记录
├─ package.json
└─ vite.config.ts
```

### 想改内容从哪里开始

- 增加分子：在 `src/data/molecules.ts` 的 `MOLECULES` 中增加一条数据（坐标、键、孤对方向、角度标注、诊断文案）。
- 调整题库：编辑 `src/data/quiz.ts` 的 `QUIZ_QUESTIONS`。
- 调整视觉样式：主要变量在 `src/styles.css` 顶部的 `:root` 中。
- 调整 3D 表现：渲染逻辑在 `src/components/MoleculeStage.tsx` 中，围绕 `buildContent`、`buildCloudBody`、`buildIntermolecularScene` 等函数组织。
- 录入教材有机物种：先核销教材清单并完成独立审校，再把只含 `checked` 条目的来源写入 `scripts/organic-sources/batch-*.json`，运行 `scripts/build-organic-species.py` 生成 `src/data/organicSpeciesData.ts`；不要手改生成文件。只有 `reviewStatus === 'reviewed'` 的记录会进入公共目录。当前五批共 253 条已核销（19 + 30 + 58 + 20 + 126）。
- 键线式：在已核销 organic source 的 `availableViews` 首位保留 `skeletal`；新增/变更有机记录后运行 `VSEPR_RDKIT_PATH=… python scripts/build-skeletal-formulae.py` 生成 `src/data/skeletalFormulas.ts`，再用 `--check` 复核。该脚本读取 253 条 reviewed organic 的 canonical isomeric SMILES，并包含 5 条 legacy 有机模型的固定 SMILES；6 条非有机不得加入。不要手改生成文件。

### 录入一个新分子的完整流程（Skill）

本仓库新增了可在 DSH 中自动发现的 **[`add-vsepr-molecule` skill](.dsh/skills/add-vsepr-molecule/SKILL.md)**，把“一个符合规定的简单有机化合物 → 平台模型”的全过程写成可复用步骤：

1. 资格判定与 VSEPR 拆解卡（`references/criteria.md`）；
2. 数据契约（`references/data-contract.md`）；
3. **以水分子 H₂O 为例的完整录入推导**（`references/worked-example-water.md`）；
4. 自动校验、四视图 QA、版本发布与上线（`references/qa-release.md`）。

本次实际执行样本是 **甲醛 CH₂O**，完整记录：**[新增分子案例-甲醛](docs/新增分子案例-甲醛.md)**。以后对 Agent 说“用 `add-vsepr-molecule` skill 把某化合物录入模型库”即可复用。数据校验命令 `pnpm validate:data` 已加入开发脚本和 GitHub Actions。

![新增甲醛 CH₂O 模型与诊断单](docs/preview-formaldehyde.png)

## 内容口径与边界

- 键长与键角使用高中化学常见的教学近似值，不包含真实的分子振动、电子离域动态或溶剂效应。
- 电子云与孤对电子是帮助建立空间直觉的概念示意，**不是**量子化学 / DFT 计算结果。
- 分子间作用力画面只示意相邻分子的相对位置和主要作用类型，不对应真实分子间距；非极性分子的色散力方向本身没有固定取向。
- SF₆ 的 sp³d² 杂化属于高中拓展内容，页面已作标记。
- 当前模型库含原有 11 个 VSEPR 教学模型 + 五批共 253 个已核销有机模型（19 烃类 + 30 烃的衍生物 + 58 第三批教材模型 + 20 第4–5章首批模型 + 126 全书余量 v1.10.0）；其余未核销草稿与 excluded 条目未录入。暂不支持在浏览器内自由输入分子式、画结构式或从外部数据库自动生成 3D 构型（RDKit 只在离线录入时使用，不进入运行时）。
- 首版为纯前端站点，没有账号、后端、学习进度持久化或教师端管理。

## 参考与启发

本项目为原创实现，没有直接打包第三方分子查看器；以下项目与资料影响了交互和可视化方向：

- [MolView](https://molview.com/)：2D 结构式与 3D 模型同步的交互方式。
- [3Dmol.js](https://3dmol.csb.pitt.edu/)：WebGL 分子可视化库，也是后续支持任意分子文件时可考虑的技术选项。
- [ChemForge 3D](https://github.com/Ibrahim-debug08/chemforge-3d)：VSEPR 诊断、球棍 / 空间填充 / 电子云视图与极性表示的产品参考。
- [Three.js](https://threejs.org/)：本项目的 WebGL 渲染基础。
- [Chemistry LibreTexts · VSEPR Theory](<https://chem.libretexts.org/Courses/Morehead_State_University/Survey_of_General_Chemistry_(Schmittzehe-Skarbek)/04%3A_Chemical_Structures_and_Interactions/4.05%3A_VSEPR_Theory>)：VSEPR 构型与孤对排斥的教学参考。

字体使用 [Noto Sans SC](https://fontsource.org/fonts/noto-sans-sc) 与 [Space Grotesk](https://fontsource.org/fonts/space-grotesk)，通过 Fontsource 本地打包；图标来自 [Lucide](https://lucide.dev/)。Three.js 为 MIT 许可，字体为 SIL OFL 许可，Lucide 为 ISC 许可。

以上为产品思路和化学概念参考；本项目的页面布局、视觉系统、3D 渲染代码、分子数据、题库、中文文案与 Logo 均由本项目自行实现，未复制参考站的代码、模型、图片或品牌素材。ChemForge 3D 与 Uniter Chemistry Lab 在核对时未声明标准开源许可证，仅作调研参考；3Dmol.js 本版未打包使用。完整说明与链接清单见 [项目构建全记录](docs/项目构建全记录.md)。

## 已做的验证

- `pnpm typecheck` 通过。
- `pnpm validate:data` 通过：11 个旧分子的 id/顺序、键与常见价态、连通性、成键域/孤对计数、公式组成、角度标注与坐标（≤0.05°）、极性与 dipole、viewLimits 均一致；253 个已核销有机物种的章节来源、canonical SMILES/InChIKey、原子映射、坐标、芳香环、价态、视图能力与审校字段也通过（其中 78 条 skeletal-only 严格无三维坐标/生成器）。
- `pnpm build` 通过。
- 使用本机 Edge 与 Playwright 做了端到端检查：
  - 首屏分子切换、四种模型切换、全屏与复位；
  - 顶部搜索：名称 / 带下标分子式 / 无下标分子式 / 大小写（如 `CH₂O`、`CH2O`、`H2O`、`ch4`）、空结果、清空、Esc、上下键 + Enter、点击外部关闭；`H₂O` 不误命中 `CH₂O`；
  - 分子专属页：搜索进入、`#/molecule/<id>` 直接访问与刷新、复制专属链接、上一个 / 下一个、返回全部模型并滚动到 `#lab`、浏览器前进/后退、`document.title` 随分子更新；
  - 11 个分子的球棍模型、关键视图（空间填充 / 电子云 / 分子间）；
  - 图层开关、诊断单同步；
  - 鼠标拖动、滚轮缩放、键盘旋转与复位；
  - 5 道题作答、解析、跳转 3D 验证、结果页、错题回看和重练；
  - 1440 / 1024 / 768 / 390 / 360 / 320 px 布局无横向溢出。
- 生产构建在预览服务器上再次通过冒烟检查，无控制台错误。
- GitHub Pages 工作流首次运行成功（build + deploy 两个 job 均 success）；GitHub Actions 已完成 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm build`、Pages 部署。
- 正式网址 <https://anluoyunxing.github.io/vsepr-diagnosis-lab/> 已从外部请求验证返回 HTTP 200；并在手机视口（390 px）和桌面视口（1440 px）实际打开，确认 NH₃ 诊断单、电子云、氢键视图和答题正常，无控制台错误、失败请求或 4xx 资源。页面 favicon 与 canonical 均指向正确子路径。
- v1.0.1 水分子几何校验：H—O—H = 104.5°，孤对—孤对约 114.0°，孤对—O—H 约 109.5°；两对孤对均位于 H—O—H 平面之外（`z = ±0.8388`）。球棍、电子云与分子间视图均已重新截图检查，两个孤对标注正常显示，关闭孤对图层后失效状态正确。
- v1.0.2 键角校验：10 个分子的 3D 标签、诊断单特征键角、首屏角度趋势条、三步诊断法和题库选项均已逐项核对；CH₄ 109°28′、H₂O 104°30′、NH₃ 107°18′、SO₂ 119°30′ 正常显示。NH₃ 与 H₂O 的坐标已按新角度重新计算；几何核算得 H—N—H = 107.30°、H—O—H = 104.50°。
- v1.0.3 NH₃ 视角校验：默认视角及俯仰上下限处，3 个 H 均位于 N 下方；水平旋转 360°、缩放、复位、键盘旋转与图层开关正常。NH₃ 的 H—N—H = 107.30°，3 个 N—H 键长均为 1.012 Å，孤对方向沿 C₃ 轴指向三个 H 所在平面的反侧；坐标未改变，只收紧了俯仰观察范围。
- v1.1.0 甲醛 CH₂O 校验：`pnpm validate:data` 11 个分子通过（H—C—H 坐标 119.99°，理想 120°，容差内）；球棍、电子云、空间填充、分子间（专属取向力示意：Oδ−···Hδ+ 两端）均逐一截图检查；诊断单特征键角、sp²、AX₃、偶极标签与手机 390px 布局正常，无控制台错误/4xx。新增 skill 与案例见 [新增分子案例-甲醛](docs/新增分子案例-甲醛.md)。
- v1.2.0 顶部搜索与专属页校验：1440 / 1200 / 1024 / 1000 / 961 / 960 / 820 / 700 / 681 / 680 / 560 / 430 / 390 / 360 / 320px 的 Header 无重叠、无横向溢出（品牌、搜索、导航、CTA 各区域边界已测量）；搜索只匹配现有分子库且 `localStorage.length=0`、`sessionStorage.length=0`；点击结果或键盘 Enter 进入 `#/molecule/<id>`；直接 URL 加载、刷新、剪贴板复制、上一/下一、返回全部模型与 `#lab` 滚动、浏览器后退均通过；`title`、诊断单、四视图、手机专属页布局均正常，无 console error / pageerror / 4xx。
- v1.3.0 单一工作台与数据声明校验：`node scripts/validate-molecules.mjs` 通过（11 个分子，新增 imf.scene 的副本/接触索引/距离/H 键与偶极两端检查）；`tsc -b` 与 `vite build` 通过。真实浏览器 390×844：canvas=1，舞台 y=440–810 完整在首屏内，无横向溢出、0 条 console error；点 NH₃ 后诊断单 aria-label 为「氨的结构诊断单」，aria-pressed 仍为 NH₃，canvas=1；拖动前后截图哈希不同；1280×800 下舞台 y=417–777 完整在首屏；320/360/390/430/680/768/1024/1366/1440 宽度无横向溢出；11 个分子在「分子间」视图轮播正常，SO₂ 的取向力虚线为 Sδ+ → 两个 Oδ−。
- v1.4.0 通用有机物种契约与目录：`pnpm validate:data`（11 个分子）、`pnpm typecheck`、`pnpm build` 通过；真实浏览器 1280×800 / 390×844 下新目录触发条、桌面弹层 / 手机底部抽屉、搜索与筛选、键盘选择 / Esc / 焦点返回、单 canvas、无横向溢出、console error=0；旧 11 个分子 × 4 视图切换无回归。`ORGANIC_SPECIES=[]`，未录任何未核销教材物种；输入校验对畸形 IMF 向量只报错不崩溃。
- v1.5.0 首批 19 个已核销烃类：`pnpm validate:data` 通过（11 个旧模型 + 19 个 reviewed 有机物种）、`pnpm typecheck`、`pnpm build` 通过；`scripts/build-organic-species.py --check` 通过，同一来源重复生成 sha256 一致。真实浏览器：目录 30 条 = 已有基础模型 11 + 第二章 烃 19（第一节 7 / 第二节 8 / 第三节 4），官能团计数实时；19 个新物种页逐个打开并切换 3 个声明视图，单 canvas、console 0、无「分子间」按钮；顺/反-2-丁烯二面角约 0°/180°；1280×800 与 390×844 布局无横向溢出，390×844 新物种 stage 下沿 837px 仍在首屏内。异戊二烯/丙炔显示「结构推断名」，环己烷注明椅式构象快照。
- v1.6.0 第二批 30 个已核销烃的衍生物：`pnpm validate:data` 通过（11 个旧模型 + 49 个 reviewed 有机物种）、`pnpm typecheck`、`pnpm build` 通过；`scripts/build-organic-species.py --check` 通过，两来源 combined sha256 一致。真实浏览器：目录 60 条 = 已有基础模型 11 + 第二章 烃 19 + 第三章 烃的衍生物 30（第一节卤代烃 7 / 第二节醇 酚 8 / 第三节醛 酮 5 / 第四节羧酸 羧酸衍生物 10）；30 个新物种页逐条打开并切换 3 个声明视图（90 次），旧 30 条回归通过；单 canvas、console 0、无「分子间」按钮；1280×800 与 390×844 无横向溢出。6 个推断名（丙烯醛、苯甲醛、苯甲醇、乙二醇、丙酸、丙酸甲酯）均有标记。
- v1.7.0 第三批 58 个已核销教材模型：`pnpm validate:data` 通过（11 个旧模型 + 107 个 reviewed 有机物种）、`pnpm typecheck`、`pnpm build` 通过；`scripts/build-organic-species.py --check` 通过，三来源 combined sha256 一致。真实浏览器：目录 118 条 = 已有基础模型 11 + 第二章 烃 48（第一节 20 / 第二节 14 / 第三节 14）+ 第三章 烃的衍生物 59（第一节卤代烃 18 / 第二节醇 酚 13 / 第三节醛 酮 7 / 第四节羧酸 羧酸衍生物 21）；新批 58 个物种页逐条打开并切换 3 个声明视图（174 次），旧 49 organic ×3 = 147 次、旧 11 ×4 = 44 次回归通过；单 canvas、console 0、无「分子间」按钮；1280×800 与 390×844 无横向溢出、390×844 新批 stage 下沿 ≤812；nitrobenzene/TNT 带电荷分离的 formalCharge、油酸 Z 与 1,2,4-三甲苯的 nameNote 在页面验证。
- v1.8.0 键线式首视图：`pnpm validate:data` 通过（11 旧 + 107 reviewed + `Skeletal formula check passed — 112 depictions (107 reviewed organic + 5 legacy organic).`）、`pnpm typecheck`、`pnpm build`、两个生成器 `--check` 通过。`src/data/skeletalFormulas.ts` 由 RDKit 2026.09.3 MolDraw2DSVG + CoordGen 从 canonical isomeric SMILES 生成（107 organic + CH₄/C₂H₄/C₂H₂/C₆H₆/CH₂O；不含 6 个非有机）。真实浏览器：107 organic 默认+首位键线式、SVG 在舞台内、无 canvas、无横溢；112 有机条目手机 390×844 全部默认键线式；107 organic ×4 视图=428 次切换、legacy 5×5 + 非有机6×4=49 次切换 problems=[]；缩放 100→125→100；3D 切回 canvas1/图层恢复；首页不加载 SkeletalFormula chunk，仅打开有机页懒加载。
- v1.9.0 第四批 20 个已核销第4–5章模型：`pnpm validate:data` 通过（11 旧 + 127 reviewed + `Organic species check passed — 127 reviewed records.` + `Skeletal formula check passed — 132 depictions (127 reviewed organic + 5 legacy organic).`）、`pnpm typecheck`、`pnpm build`、两个生成器 `--check` 通过（organic combined sha `1e828d66c726…`；skeletal input sha `68e94823f7b7…`）。真实浏览器：目录 138 条 = 已有基础模型 11 + 第二章 48 + 第三章 59 + 第四章 1（甘氨酸）+ 第五章 19（第一节 14 / 第二节 5）；20 个新物种页逐条默认键线式并完成 4 视图切换 80 checks、legacy/旧有机回归通过、手机 390×844 新 20 页无横溢且 SVG 在舞台内；旧 132 键线式含新增 20 全部覆盖。
- v1.10.0 全书余量：`pnpm validate:data` 通过（11旧 + 253 reviewed + `Organic species check passed — 253 reviewed records.` + `Skeletal formula check passed — 258 depictions (253 reviewed organic + 5 legacy organic).`）；`pnpm typecheck`、`pnpm build`、两个生成器 `--check` 通过（organic combined sha `b0c9c105d133…`；skeletal input sha `ae557b1831e3…`）。真实浏览器：目录 264 rows = 已有基础11 + 第一章3 + 第二章57 + 第三章81 + 第四章36 + 第五章76；v1.10 新增126页面全量：126页默认检查+48条四视图×4=318 checks problems=[]（含33立体未指定+44重复单元+1离子仅键线式披露/无canvas检查）；390×844 新126全默认键线式、SVG在舞台内、无横溢、披露条可见；原有138模型回归仍通过。独立审查员对归一版126/126最终 `checked`，signoff JSON 已存。
- v1.11.0 三入口学习总览：`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过；真实浏览器检查 72 组宽度（320–1920px）无头部重叠、无横向溢出、0 console/page error；学习总览三入口、独立路由与旧锚点跳转、移动端导航、搜索、264 条目录、有机/legacy 分子页、3D 视图/图层/拖动、5 题流程、错题回看、重练、跨页面答题进度保留均通过。
- v1.12.0 3D 诊断台模型检索窗口：`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过；Edge 真实浏览器 74 组宽度扫描（含 hub 各宽度 0 canvas）无头部重叠、无横向溢出、0 console/page error；大搜索（回车打开、空态、快捷词、清空）、章节切换（81 条目录可滚动）、元素/主题配色、模型页返回、3D 视图 / 图层 / 拖动、5 题全流程与答题进度保留、手机搜索与返回均通过。
- v1.13.0 化学方程式（敬请期待）：`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过；Edge 真实浏览器验证首页第二入口、桌面与移动导航、页脚均为「化学方程式」；点击后进入 `#/equations` 并显示「敬请期待 / 即将上线」；旧 `#/method` 与 `#method` 自动重定向；返回按钮、3D 诊断台入口与 1440 / 1024 / 768 / 390 / 320 宽度无横向溢出通过。
- v1.14.0 改名「3D 建模 / 知识题库」：`pnpm validate:data`、`pnpm typecheck`、`pnpm build` 通过；Edge 真实浏览器核对首页、桌面导航、移动导航、页脚、3D 建模检索页、知识题库、结果页、分子页返回按钮、化学方程式链接全部使用新名称且无旧名称残留；5 题全对流程、3D 视图、移动端菜单与核心流程回归通过。
- v1.15.0 Windows 桌面软件：`pnpm install --frozen-lockfile`、`pnpm validate:data`、`pnpm typecheck`、`pnpm build`、`electron-builder --win --x64` 与便携版 ZIP 脚本通过。打包后的 `win-unpacked`、静默安装后的程序和便携版 ZIP 解压后的程序均通过 Playwright + Electron 真实启动验收：应用版本 1.15.0、`goujian://app` 本地协议、离线状态下打开 3D 建模并显示 canvas、知识题库作答、页面重载正常，0 条 console error / 失败请求；安装后的桌面与开始菜单快捷方式可由卸载程序清除。最终 `Setup.exe` 118,063,179 字节（SHA-256 `cecf167e…`），`Portable.zip` 151,501,896 字节（SHA-256 `449b3652…`）。网页端首页下载区与顶部「下载软件」按钮经 40 组宽度检查无重叠、无横向溢出。

- v1.16.0 桌面版隐藏下载入口：`electron/preload.cjs` 通过 `contextBridge` 暴露只读的 `goujianDesktop.runtime` 标记，`desktopRuntime.ts` 据此只在 Electron 中隐藏下载入口。开发版与打包版均实测：顶部为「开始探索」（`#/lab`）、无首页下载区与下载链接、手机菜单 4 项且无下载项、帮助菜单仅「访问在线版 / 关于构见」；普通浏览器版仍保留「下载软件」、3 个下载链接与手机下载项。桌面离线 3D、答题与重载继续通过，0 console error / 失败请求。最终 `Setup.exe` 118,063,628 字节（SHA-256 `9143582e…`）、`Portable.zip` 151,501,091 字节（SHA-256 `5e9345c4…`）。

![手机端（顶部搜索 + 3D 模型）](docs/preview-mobile.png)

## 下一步可以加什么

1. 在现有“按名称 / 分子式搜索模型库”的基础上，接入 SMILES 输入与外部结构数据，自动生成或查询 3D 构型，扩大到任意分子。
2. 增加“自己搭电子域”的拖拽式构型练习，而不只是看现成模型。
3. 将题目按知识点、难度分层，并记录错题与学习进度。
4. 增加课堂演示模式（大屏字号、逐步显示推理、隐藏答案）、截图导出。
5. 由化学老师逐条审校文案和题库，再决定是否公开上线。
