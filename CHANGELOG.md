# 更新日志

本项目遵循语义化版本号。当前版本为 **v1.0.1**。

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

首个长期公开的正式版本（Latest）。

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
