param(
    [string]$Message = $env:GIT_PUBLISH_MESSAGE
)

# Beginner-friendly helper: stage, commit and push every change in this project.
# It never force-pushes and never rewrites history.
$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot

function Pause-IfNeeded {
    if (-not $env:NO_PAUSE) {
        Read-Host "按回车键关闭窗口" | Out-Null
    }
}

function Fail([string]$text) {
    Write-Host ""
    Write-Host "======================================" -ForegroundColor Red
    Write-Host "操作失败：$text" -ForegroundColor Red
    Write-Host "请保留本窗口截图，并发给助手。"
    Write-Host "======================================" -ForegroundColor Red
    Pause-IfNeeded
    exit 1
}

Write-Host "======================================"
Write-Host "  构见 · 一键保存并发布到 GitHub"
Write-Host "======================================"
Write-Host ""

if (-not (Test-Path -LiteralPath ".git")) {
    Fail "当前文件夹不是 Git 仓库。请把本工具放在项目文件夹里再运行。"
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Fail "没有找到 Git。请先安装 Git（https://git-scm.com/download/win）后再试一次。"
}

$remote = & git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0 -or -not $remote) {
    Fail "没有找到 GitHub 远程仓库 origin。"
}

$branch = & git branch --show-current
if ($LASTEXITCODE -ne 0 -or -not $branch) {
    Fail "无法读取当前分支。"
}
if ($branch -ne "main") {
    Fail "当前分支不是 main（现在是 $branch）。请先在项目文件夹里运行 git switch main，或把截图发给助手。"
}

Write-Host "仓库：$remote"
Write-Host "分支：$branch"
Write-Host ""
Write-Host "--- 当前改动 ---"
$status = & git status --short
if ($status) {
    $status | ForEach-Object { Write-Host $_ }
} else {
    Write-Host "（没有新的文件改动）"
}
Write-Host ""

if (-not $Message) {
    $Message = Read-Host "给这次保存写一句说明（直接按回车会自动用日期时间）"
}
if (-not $Message) {
    $Message = "site update " + (Get-Date -Format "yyyy-MM-dd HH:mm")
}

Write-Host ""
Write-Host "正在把改动放进待存档区（git add）..."
& git add -A
if ($LASTEXITCODE -ne 0) {
    Fail "git add 没有成功。"
}

& git diff --cached --quiet
$hasStaged = $LASTEXITCODE -ne 0

if ($hasStaged) {
    Write-Host ""
    Write-Host "正在保存本地存档（git commit）..."
    & git commit -m $Message
    if ($LASTEXITCODE -ne 0) {
        Fail "git commit 没有成功。"
    }
} else {
    Write-Host ""
    Write-Host "没有新的文件改动需要存档，继续检查是否有未上传的提交。"
}

Write-Host ""
Write-Host "正在上传到 GitHub（git push）..."
& git push origin main
if ($LASTEXITCODE -ne 0) {
    Fail "git push 没有成功。请检查网络，或确认 GitHub 登录仍然有效。"
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host "保存成功！" -ForegroundColor Green
Write-Host "GitHub 已收到最新文件。"
Write-Host "GitHub Pages 通常会在 1–3 分钟内自动更新网站。"
Write-Host "正式网站：https://anluoyunxing.github.io/vsepr-diagnosis-lab/"
Write-Host "查看自动部署：https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/actions"
Write-Host "======================================" -ForegroundColor Green

Pause-IfNeeded
exit 0
