# Git 使用指南（零基础版）

> 写于 2026-12-26。这份指南是给第一次接触 Git 的项目所有者看的，不需要你事先懂任何 Git 命令。
>
> 先说结论：**这个项目已经保存在你的 GitHub 上，本机 Git 也可以正常使用。** 以后改完文件，只要双击项目文件夹里的 **`一键保存并发布.cmd`**，按提示按回车即可。

## 1. 现在的保存状态（已检测）

| 检查项 | 结果 |
|---|---|
| 本机 Git | 已安装，版本 `2.56.1.windows.1` |
| 本机 Git 身份 | `user.name = ANLUOYUNXING`，邮箱已配置（这份公开指南不写邮箱） |
| 远程仓库 `origin` | `https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab.git` |
| 当前分支 | `main`（本地 `main` 与 `origin/main` 同步） |
| GitHub 登录 | 已通过 Git Credential Manager 保存，账号 `ANLUOYUNXING` |
| 仓库权限 | 仓库为 public；当前登录账号拥有 push / admin 权限；`git push --dry-run origin main` 成功 |
| 最新正式版本 | **v1.13.0**（Git 标签、GitHub Release、`package.json`、网站页脚一致） |
| 自动部署 | 最新 GitHub Actions 工作流成功；正式网站返回 HTTP 200，线上版本为 v1.13.0 |

也就是说，你不需要重新安装或重新注册 Git。**代码已经在两个地方各存了一份：**

1. 你电脑上的项目文件夹（连同里面的隐藏文件夹 `.git`，这是本机历史档案）；
2. GitHub 上的仓库 <https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab>。

网站地址：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>

## 2. Git 到底是什么

可以把 Git 想成**给文件夹用的“游戏存档 / 时光机”**：

- **Git**：装在你电脑上的工具。它把每次保存都记成一条历史记录，以后可以看“什么时候改了什么”，也可以回到旧版本。
- **GitHub**：云端网站。它保存这份 Git 仓库的副本，同时还负责把网站公开到互联网。
- **仓库（repository）**：被 Git 管理的整个项目文件夹，里面的隐藏文件夹 `.git` 保存了全部历史。
- **提交（commit）**：在电脑上按下的一次“存档”。每次 commit 都有说明、作者和时间。
- **推送（push）**：把电脑上的新存档上传到 GitHub。
- **拉取（pull）**：把 GitHub 上的新内容下载到电脑。
- **分支（branch）**：并行开发用的“路线”。本项目的正式路线叫 `main`。
- **远程（remote）**：GitHub 在 Git 里的名字，本项目叫 `origin`。
- **标签（tag）/ 发布（Release）**：给某个版本钉上的书签，例如 `v1.13.0`。
- **GitHub Actions**：GitHub 的自动流水线。每次我们 push 到 `main`，它会自动安装、检查、构建并部署网站。
- **GitHub Pages**：GitHub 的免费网站托管。正式网址就是由它提供的。

最直观的理解：

```text
你改文件              Git 记一次存档            上传到云端                 自动发布
修改并保存 ──→ git add / git commit ──→ git push origin main ──→ GitHub Actions ──→ 正式网站
```

其中 `git add` 是把改动放进“待存档区”，`git commit` 是真正按下存档，`git push` 是把存档上传。**你不必背命令——双击工具会替你做这三步。**

## 3. 最简单的日常用法：双击工具

在项目文件夹（也就是有 `package.json`、`README.md` 的这个文件夹）里，有一个：

**`一键保存并发布.cmd`**

以后每次修改完文件并保存：

1. 双击 `一键保存并发布.cmd`；
2. 黑色窗口会显示本次改了哪些文件；
3. 输入这次修改的说明（例如“修改了水分子说明”），不想输入就直接按回车；工具会自动用日期时间当说明；
4. 看到“**保存成功**”后按回车关闭窗口；
5. 等 1–3 分钟，刷新正式网站，GitHub Actions 会自动更新上线。

它会自动执行：

```bash
git add -A
git commit -m "你写的说明"
git push origin main
```

说明：

- 需要电脑联网；
- 你的 GitHub 登录已经保存在这台电脑上，一般不需要再登录；
- 如果窗口出现“操作失败”，**不要反复双击，也不要删除任何文件**；把黑色窗口截图发给助手即可；
- 如果没有修改任何文件，工具会显示“没有新的文件改动需要存档”，不会制造空提交。

### 怎么确认真的保存了

- 工具显示“保存成功”；
- 打开 GitHub 的提交记录：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/commits/main> ，最上面能看到刚刚的说明；
- 打开 Actions 页面：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/actions> ，最新一条 `Deploy to GitHub Pages` 显示绿色对勾；
- 打开正式网站，等待 1–3 分钟并刷新（必要时按 `Ctrl + F5` 强制刷新）。

## 4. 手动命令（想自己学 Git 时看）

如果不想用双击工具，也可以在项目文件夹里打开终端（PowerShell / Git Bash 都行），执行：

```bash
# 1. 看看现在有哪些改动、当前在哪个分支
git status

# 2. 把这次所有改动放进待存档区
git add -A

# 3. 在本地记一次存档，说明用引号括起来
git commit -m "修改了xxx说明"

# 4. 上传到 GitHub
git push origin main
```

常用检查命令：

```bash
git log --oneline --decorate -5   # 看最近 5 次存档
git diff                          # 看还没存档的具体文字改动
git branch                        # 看当前分支
git remote -v                     # 看远程仓库地址
git show v1.13.0                   # 看 v1.13.0 这个存档
```

### 如果换到另一台电脑

新电脑需要先装 Git（Windows 版：<https://git-scm.com/download/win>），然后：

```bash
git clone https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab.git
```

进入下载下来的文件夹，再双击 `一键保存并发布.cmd`。第一次 push 很可能会弹出 GitHub 登录窗口，按提示登录你的账号即可。也可以不敲命令，改用图形界面 **GitHub Desktop**：<https://desktop.github.com/>，登录 → Clone 仓库 → 修改 → Commit → Push。

在另一台电脑第一次提交前，如果 Git 提示不知道作者是谁：

```bash
git config --global user.name "ANLUOYUNXING"
git config --global user.email "你的 GitHub 邮箱"
```

本机已经配置好了，不需要重复设置。

## 5. 经常遇到的几个情形

| 情形 | 怎么办 |
|---|---|
| 双击后窗口一闪而过 | 右键该 .cmd 文件 → 选择“在终端中打开”或在 PowerShell 里运行；也可以直接让助手帮你保存，并把截图发给助手 |
| 窗口显示“没有新的文件改动” | 说明文件还没保存或确实没改动；先确认编辑器里按了 `Ctrl + S`，再试一次 |
| push 失败，提示 Authentication failed / 登录失效 | 检查网络；重新登录 GitHub（可能会弹浏览器窗口）；仍不行就截图发给助手 |
| push 失败，提示 rejected / non-fast-forward | 说明 GitHub 上有本机没有的新提交（例如在网页或另一台电脑改过）。**不要使用强制推送**，让助手先帮你同步 |
| 网站没变化 | 等 1–3 分钟，刷新并 `Ctrl + F5`；到 Actions 页面看最新工作流是否成功 |
| 想恢复旧版本 | 不要自己敲改写历史的命令；旧版本都保留在 GitHub Releases / 标签里，让助手处理最安全 |
| 担心把文件删了 | `.git` 里保存了历史；先别做任何操作，截图或告诉助手即可 |

## 6. 哪些事不要做

- **不要删除或移动 `.git` 文件夹**；删了它，本机的 Git 历史就没了（GitHub 上的副本还在，但需要重新 clone）。
- **不要提交密码、令牌、`.deploy` 文件夹**：`.deploy/` 保存了旧平台的临时凭据，已被 `.gitignore` 忽略，不要在文件夹里新建可公开的凭据文件。
- **不要使用 `git push --force`**、`git reset --hard` 这类命令；新手阶段很容易把文件覆盖掉。
- **不要同时在网页、另一台电脑和本机各自修改后各自 push**；推送被拒绝时先找助手，而不是强行推送。
- **不要把本地临时地址 `127.0.0.1` 当公开网址发给别人**；正式网站只有上面的 GitHub Pages 地址。

## 7. 版本号和你需要知道的事

- 当前正式版本是 **v1.13.0**；它是通过 Git 标签、GitHub Release、`package.json`、网站页脚四处同步标记的。
- **每次 push 不一定都会升版本号**：例如只补文档或保存工具，会触发网站重新部署，但版本仍是 v1.13.0。真正需要发新版本时，助手会一起修改版本号、写 CHANGELOG、打标签并发布 Release。
- 你只需要记住一件事：**改完 → 双击 `一键保存并发布.cmd` → 等一分钟。** 版本号这些细节可以交给助手。

## 8. 常用链接

- 仓库：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab>
- 提交记录：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/commits/main>
- Actions 自动部署：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/actions>
- Releases 版本页：<https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases>
- 正式网站：<https://anluoyunxing.github.io/vsepr-diagnosis-lab/>
- Git 官方下载：<https://git-scm.com/download/win>
- GitHub Desktop：<https://desktop.github.com/>
- 互动学习 Git：<https://learngitbranching.js.org/?locale=zh_CN>
- GitHub 官方文档（中文）：<https://docs.github.com/zh/get-started>
