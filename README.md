# 构见 · 分子结构 VSEPR 诊断器

面向高中化学「有机化学基础」与「物质结构与性质」的交互式 3D 学习网页。首版为纯前端、无需登录的单页站点，重点解决“空间结构抽象、只能死记构型”的学习痛点。

## 公网访问（手机、其他电脑可直接打开）

**公网地址：<https://stem-xhhy6j8jx6.brewpage.app/>**

- 无需登录、无需密码，任何电脑或手机浏览器输入这个链接即可打开。
- 当前为免账号部署的未列出站点，有效期 30 天（至 2027-01-24，太平洋时间 06:00 左右）。到期后需要重新部署或改用长期托管。
- 手机扫码访问：

  ![公网访问二维码](docs/public-qr.png)

- `http://127.0.0.1:4173/` 或 `http://127.0.0.1:5173/` 都只在本机可用，不能发给别人；其他设备上的 `127.0.0.1` 指的是那台设备自己。
- 本次公网部署的编辑 / 删除凭据保存在本机 `.deploy/brewpage-response.json`（已被 `.gitignore` 忽略），不要公开或提交 `.deploy/`。

## 名称与参考资料

- 项目名「分子结构 VSEPR 诊断器」来自用户最开始的建站需求。
- 品牌名「构见」是本次设计提出的**暂定工作名**，由“构型 / 结构 + 看见”组合而来，不是从参考网站搬来的；主标题「把分子，转过来看。」等文案也是本项目原创。
- 公开检索可见已有同名公司、商标与网站，例如「北京构见科技有限公司」和「构见」相关商标；因此「构见」不是独占名称。正式上线或商用前请做正式商标 / 字号检索，或改名。
- **完整来源、参考网址、名称来源、技术架构、化学数据口径与部署记录**见：[项目构建全记录](docs/项目构建全记录.md)。

![桌面端首屏](docs/preview-desktop.png)

## 首版内容

- **10 个精选分子**：CH₄、C₂H₄、C₂H₂、C₆H₆、H₂O、NH₃、CO₂、SO₂、BF₃、SF₆。
- **4 种可视化模型**：
  - 球棍模型：球体、化学键、键角、孤对电子、偶极矩。
  - 空间填充模型：按范德华半径近似呈现。
  - 电子云模型：原子电子云、成键骨架、孤对电子云（教学示意）。
  - 分子间作用力：相邻分子的氢键、取向力或色散力示意。
- **结构诊断单**：随所选分子同步给出 VSEPR 记号、成键域 / 孤电子对 / 电子域计数、电子对构型、分子构型、杂化方式、特征键角、分子极性、分子间作用力与推理过程。
- **3D 操作**：拖动旋转、滚轮缩放、双击复位、全屏查看；聚焦模型后可用方向键旋转、`+` / `-` 缩放、`R` 复位。
- **三步诊断法**：数电子域 → 定电子对构型 → 去掉孤对看外形，并总结“孤对越多，键角越小”。
- **5 道即时诊断题**：选择后立刻显示正误、解析和答题抓手；可回看错题、重练，或一键跳回 3D 工坊验证对应分子。
- **响应式布局**：桌面、平板与手机均可使用；在 320 px 宽度下也没有横向溢出。
- **基础无障碍**：语义化按钮、键盘焦点样式、`aria-pressed` 状态、3D 模型的文字说明、`prefers-reduced-motion` 支持。

![互动诊断台](docs/preview-lab.png)

## 本地运行

环境建议：Node.js 22 及以上（Vite 8 最低要求 Node.js 20.19+），包管理器使用 pnpm。

```bash
pnpm install
pnpm dev
```

打开终端提示的地址（默认 `http://127.0.0.1:5173/`）。

> 本地地址只用于这台电脑上开发调试。要让手机或其他电脑访问，请使用上方的公网地址，或部署到自己的托管账号。

生产构建与预览：

```bash
pnpm build
pnpm preview
```

预览地址默认为 `http://127.0.0.1:4173/`。也可以使用 `npm install`、`npm run dev` 和 `npm run build`。

## 长期保留与更新

免账号的公网托管有有效期，适合先发给同学 / 老师试用。若希望长期固定保留：

1. **认领本次 Netlify 部署**：已额外生成一个可认领的 Netlify 站点。认领入口、临时密码和部署 ID 保存在本机 `.deploy/netlify-anonymous.json`；需要在部署后 1 小时内登录或注册免费 Netlify 账号并完成认领。未认领的临时站点会在一小时后删除，且认领前有临时密码，不适合直接群发。认领后请在 Netlify 后台确认站点公开可见，并检查是否还需移除临时访问密码。
2. **使用自己的托管账号**：GitHub Pages、Cloudflare Pages、Netlify 或 Vercel 均可。构建命令为 `pnpm build`，发布目录为 `dist`；接上 Git 仓库即可持续更新。
3. **自定义域名**：如需正式名称，可购买域名并在托管平台绑定。

> 当前公网快捷版基于 [BrewPage](https://brewpage.app/) 的免注册静态站点托管。任何拿到链接的人都能访问，因此不要把密码、私人资料或 `.deploy/` 目录放进 `dist/` 或公开仓库。

## 项目结构

```text
.
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ components/
│  │  ├─ Header.tsx / Footer.tsx
│  │  ├─ Hero.tsx
│  │  ├─ LabSection.tsx
│  │  ├─ MethodSection.tsx
│  │  ├─ QuizSection.tsx
│  │  ├─ MoleculeStage.tsx      # Three.js 分子渲染与交互
│  │  └─ ui.tsx                 # 模式切换、VSEPR 记号、图例等
│  ├─ data/
│  │  ├─ molecules.ts           # 10 个分子的坐标、键、构型与诊断文案
│  │  └─ quiz.ts                # 5 道诊断题
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ styles.css
├─ docs/                        # 预览图、公网二维码、构建全记录与链接
├─ .deploy/                     # 本机部署凭据与管理链接（已忽略，勿公开）
├─ index.html
├─ package.json
└─ vite.config.ts
```

### 想改内容从哪里开始

- 增加分子：在 `src/data/molecules.ts` 的 `MOLECULES` 中增加一条数据（坐标、键、孤对方向、角度标注、诊断文案）。
- 调整题库：编辑 `src/data/quiz.ts` 的 `QUIZ_QUESTIONS`。
- 调整视觉样式：主要变量在 `src/styles.css` 顶部的 `:root` 中。
- 调整 3D 表现：渲染逻辑在 `src/components/MoleculeStage.tsx` 中，围绕 `buildContent`、`buildCloudBody`、`buildIntermolecularScene` 等函数组织。

## 内容口径与边界

- 键长与键角使用高中化学常见的教学近似值，不包含真实的分子振动、电子离域动态或溶剂效应。
- 电子云与孤对电子是帮助建立空间直觉的概念示意，**不是**量子化学 / DFT 计算结果。
- 分子间作用力画面只示意相邻分子的相对位置和主要作用类型，不对应真实分子间距；非极性分子的色散力方向本身没有固定取向。
- SF₆ 的 sp³d² 杂化属于高中拓展内容，页面已作标记。
- 当前版本是精选分子库，暂不支持自由输入分子式、画结构式或从外部数据库自动生成 3D 构型。后续可接入 RDKit、3Dmol.js 或自建构型求解器扩展这一能力。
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
- `pnpm build` 通过。
- 使用本机 Edge 与 Playwright 做了端到端检查：
  - 首屏分子切换、四种模型切换、全屏与复位；
  - 10 个分子的球棍模型、关键视图（空间填充 / 电子云 / 分子间）；
  - 图层开关、诊断单同步；
  - 鼠标拖动、滚轮缩放、键盘旋转与复位；
  - 5 道题作答、解析、跳转 3D 验证、结果页、错题回看和重练；
  - 1440 / 1024 / 768 / 390 / 360 / 320 px 布局无横向溢出。
- 生产构建在预览服务器上再次通过冒烟检查，无控制台错误。
- 公网地址已从外部请求验证返回 HTTP 200；并在手机视口（390 px）实际打开，确认分子切换、电子云视图正常，无控制台错误、失败请求或 4xx 资源。

![手机端模型](docs/preview-mobile.png)

## 下一步可以加什么

1. 接入名称 / 分子式 / SMILES 输入，自动生成或查询 3D 构型，扩大到任意分子。
2. 增加“自己搭电子域”的拖拽式构型练习，而不只是看现成模型。
3. 将题目按知识点、难度分层，并记录错题与学习进度。
4. 增加课堂演示模式（大屏字号、逐步显示推理、隐藏答案）、截图导出。
5. 由化学老师逐条审校文案和题库，再决定是否公开上线。
