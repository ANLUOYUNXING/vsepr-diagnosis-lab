# 验证、QA、文档、发版与上线检查表

## 1. 自动闸门（缺一不可）

在项目根目录（含 `package.json`）执行：

```bash
pnpm validate:data
pnpm typecheck
pnpm build
```

- `validate:data` 当前实现是 `node scripts/validate-molecules.mjs`，读取 `src/data/molecules.ts`（Node 24 原生剥离 TS 类型；CI 的 Node 24 可直接执行）。本地 PATH 没有 node 时，用 harness 自带的 Node 调 `pnpm.mjs`（`node .../pnpm/bin/pnpm.mjs typecheck` 等）。
- 新字段/新校验逻辑要同时改 `scripts/validate-molecules.mjs`、`data-contract.md` 和本页；失败必须修数据，不要调低容差。
- 构建后记录 `dist` 的新文件数、总字节、主 JS 文件名/字节/gzip 大小（构建输出自带 gzip，也可读）。它们要写回 `docs/项目构建全记录.md`；通常 CSS 和字体不变，主 JS 的哈希会变。

## 2. 本地浏览器 QA

启动开发服务器（后台作业）：

```bash
pnpm dev --host 127.0.0.1 --port 5173 --strictPort
```

用 Playwright（本机可用 `playwright-core` + Edge；无 GPU 时可加 `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`）或人工浏览器检查。**QA 脚本/截图放 `.deploy/`（已在 `.gitignore`，勿提交、勿写进公开文档的内容）。**

重要坑：**先滚动到 `#workbench .molecule-stage` 可见，再读 `:visible` 标签。** `IntersectionObserver` 会在模型滚出视口时暂停渲染；用 Playwright 的 `.click()` 选分子后，它可能自动把页面滚回分子库，导致舞台不在视口、CSS2D 标签不生成。这不是 bug。用 DOM `.click()` 或再次 `scrollIntoViewIfNeeded()` 后等 300–700ms。

逐项检查新分子（不能只看 JSON 文本）：

- **库**：分子数量 +1，tab 顺序/编号为追加后的 `NN`，名称、分子式正确；首屏统计“高频分子”计数随 `MOLECULES.length` 更新（由于本版起动态，不必改文字）。
- **顶部搜索与专属页**：顶部搜索输入新分子中文名、带下标分子式、无下标分子式（NFKC 规范化）都能搜到；点击结果进入 `#/molecule/<id>`，整页只展示该分子的 3D Workbench + 诊断单；刷新直达、文档 `title` 变为该分子、复制链接按钮/剪贴板、上一个与下一个、返回全部模型、浏览器前进/后退都正常；搜索没有 localStorage/sessionStorage 历史。公式用前缀匹配，`H₂O` 不应命中 `CH₂O`。
- **诊断单**：VSEPR 记号（AXE）、成键域 / 孤对 / 电子域总数、电子构型、分子构型、杂化、`特征键角`、极性、IMF、三段文案与事实一致；`AXE` 下标正确（E 不显示时如 AX₃）。
- **球棍**：原子颜色/半径、键级（双键=2 根圆柱）、角度弧和值、偶极箭头/标签（极性时）或“孤对电子”开关禁用（中心孤对为 0）；新分子能拖动、缩放、复位。
- **空间填充**：不显示角/孤对/偶极（按钮禁用），球体合理重叠。
- **电子云**：电子云、键的辉光、角度标签、孤对云（如中心有孤对）；说明写着“教学示意，并非量化计算结果”。
- **分子间**：两个分子朝向是否化学上合理（极性分子的 δ+ / δ− 两端靠近；氢键给体/受体对接；色散力示意）；标签文本正确；`sceneNote` 存在。**重点检查新分子是否需在 `buildIntermolecularScene` 加专属分支**，以及专属分支的虚线起点/终点是否在正确原子上。
- **图层开关**：键角、孤对（如有）、偶极（仅极性）的禁用/可用与 `aria-pressed` 正确；切换模式后状态一致。
- **视口**：桌面 1440、1024，手机 390、320 无横向溢出；手机隐藏文案/图例时不溢出；诊断卡和新文案不破版。
- **错误**：控制台无 error、无 pageerror、无网络失败/4xx（字体/CDN 偶发网络错误可重试确认，不要把持续错误当噪声）。
- **首选/复位**：选新分子、复位或切换模式后的默认视角是否清楚；`cameraDirection` 是否导致标签被遮挡；`viewLimits`（如有）在默认、上/下极值、水平旋转后都不出现结构误读。

保存 QA 证据（路径写进案例卡）：

- 新分子四种视图截图（`.deploy/<id>-ball.png` 等）；
- 桌面/手机诊断单与模型库截图；
- 纯文本输出：`labels`、`facts`、`caption`、`toggles`、`errors`、`bad`。

## 3. 更新文档与预览

1. 新建 `docs/新增分子案例-<中文名>.md`（填写 `criteria.md` 的完整拆解卡 + QA 证据 + 上线链接）。
2. `README.md`：当前版本与 Release 链接、首版内容里的分子数量/名单（“10 个”→“11 个”，加甲醛）、项目结构的变更（新脚本/skill）、验证记录里加新分子的验证行；常用 `pnpm validate:data`。
3. `docs/项目构建全记录.md`：
   - 头部版本与最近更新、版本发布链接；
   - 3.1 新增参考来源（NIST/期刊等）；如新增 3.1.1 的小节，写清采用值与来源差异；
   - 5.1 诊断表加新行（列：order/分子/中心/AXE/成键域/孤对/电子域/电子对构型/构型/杂化/特征键角/极性/IMF）；
   - 5.2 键角口径、近似说明、单中心孤对边界；
   - 7 验证记录写上新分子的验证结果；
   - 8 代码规模、文件树、命令/脚本说明（新增 `validate:data`）；
   - 11 当前版本与 Release；替换历史版本链接只改“当前”入口；
   - 构建统计：本机 `pnpm build` 得到的 dist 文件数/字节、主 JS 文件名/字节、源文件行数。
4. 预览图：`docs/preview-desktop.png`（首屏统计由 10→11 等）、`docs/preview-lab.png`（分子库 11 个 tab、选中新分子或保持默认水但 tab 数变化）、`docs/preview-mobile.png` 都须重新截图；用真实浏览器在新版刷新后截，不用旧图。
5. `docs/public-link.txt` 的当前版本与发布页；`CHANGELOG.md` 新版本段（改了什么、怎么验证、发布链接）。
6. 版本号：新增一个分子是向后兼容的功能 → **minor bump**（v1.0.3 → **v1.1.0**）。更新 `package.json` 的 `version` 与 `src/components/Footer.tsx` 的 `vX.Y.Z`。如只改文档/工具不升产品版本，不要假装升了。

## 4. 提交、CI、标签、Release、正式站

1. 先 `git status --short` 确认没有 `.deploy/`、`dist/`、`node_modules/`。然后优先运行根目录 `一键保存并发布.cmd`；或在终端用普通 git：

   ```bash
   git add -A
   git commit -m "feat(molecule): add formaldehyde CH2O and release v1.1.0"
   git push origin main
   ```

   绝不 `git push --force`、绝不改历史。Git 已登录（credential manager）；凭据只用于命令，**不要把 token / 密码 / 浏览器弹窗内容打印或写入文件**。
2. 等这个 head 的 GitHub Actions “Deploy to GitHub Pages” 两个 job（build + deploy）都 success。可复用 GitHub API：`GET /repos/ANLUOYUNXING/vsepr-diagnosis-lab/actions/runs?per_page=5`，根据 `head_sha` 找 run，轮询直到 `status=completed` 且 `conclusion=success`。这次流水线包含 `validate:data`、typecheck、build。
3. 创建并推送 annotated tag：

   ```bash
   git tag -a v1.1.0 -m "v1.1.0 - 新增甲醛 CH2O 模型"
   git push origin v1.1.0
   ```

4. 用 GitHub API 创建 Release：`POST /repos/ANLUOYUNXING/vsepr-diagnosis-lab/releases`，`tag_name:"v1.1.0"`、`target_commitish:<发布 commit SHA>`、`name`、`body`、`draft:false`、`prerelease:false`、`make_latest:"true"`。验证 `GET .../releases/latest` 的 `tag_name` 是新版本且不是 draft/prerelease。
5. 正式站 QA：`https://anluoyunxing.github.io/vsepr-diagnosis-lab/` HTTP 200；页脚显示新版本；选择新分子检查四视图和标签（用与本地相同的断言）；桌面 1440 + 手机 390 无溢出、无控制台错误、无失败资源；确认线上 JS 是新哈希（从 HTML 的 `assets/index-*.js` 对比构建产物）；在线上搜索新分子并打开它的 `#/molecule/<id>` 专属页验证一遍。
6. 收尾：停止 dev server（`job_kill` 或关进程）；`git status -sb` 应干净且 `main...origin/main`；确认 `git log -1` 与线上一致。最终答复中给用户：新增了什么、改了哪些文件/数字/验证、版本号与新 Release 链接、网站链接。

## 5. 可能的异常

- **Playwright 选择分子后标签丢失**：多为舞台滚出视口导致 IntersectionObserver 暂停，不是几何 bug；滚回舞台可见后再断言。
- **字体/资源偶发 5xx / TLS reset**：网络瞬断，重试一次；仍持续则检查 Pages 部署/网络并如实记录。
- **新分子无孤对**：孤对按钮应为禁用，CSS `aria-pressed=false`；`lonePairs: []`、`lonePairCount:0`，不要复制 H₂O 的 caption。
- **搜索 `H₂O` 却命中 CH₂O**：公式字段用前缀匹配而不是任意包含匹配（v1.2.0 起已如此）；输入 `CH₂O` 只应准确匹配甲醛，输入 `H₂O` 只应得水。检查 NFKC 是否把下标转为普通数字。
- **新分子极性但有端基孤对**：仍可能 `lonePairCount:0`（只算中心）；不要因为端基 O 有孤对就填 2。
- **通用 IMF 图不对**：先看是否最近接触选错（如 H···H），必要时加专属分支并注释；不要修改通用分支到影响别的分子。
- **忘记同步版本/发布**：如果已经 push 但尚未打 tag，可补 tag/Release；若已发布错误版本，不要重写 tag/强制推送，发新的 patch 版本并记录。
