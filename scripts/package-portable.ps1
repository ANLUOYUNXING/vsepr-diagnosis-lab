param(
    [string]$AppDir = '',
    [string]$OutputZip = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if (-not $AppDir) { $AppDir = Join-Path $root 'release\win-unpacked' }
if (-not $OutputZip) { $OutputZip = Join-Path $root 'release\Goujian-VSEPR-Portable.zip' }
$AppDir = (Resolve-Path -LiteralPath $AppDir).Path
if (-not (Test-Path -LiteralPath (Join-Path $AppDir 'GoujianVSEPR.exe'))) {
    throw "GoujianVSEPR.exe was not found in $AppDir. Run the electron-builder step first."
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$releaseDir = Split-Path -Parent $OutputZip
$stage = Join-Path $releaseDir 'portable-stage'
$folder = Join-Path $stage 'Goujian-VSEPR-Portable'
if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
New-Item -ItemType Directory -Force -Path $folder | Out-Null

Copy-Item -Path (Join-Path $AppDir '*') -Destination $folder -Recurse -Force
$guide = [System.IO.File]::ReadAllText((Join-Path $root 'build\portable-readme.txt'), [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $folder 'README.txt'), $guide, (New-Object System.Text.UTF8Encoding($true)))

if (Test-Path -LiteralPath $OutputZip) { Remove-Item -LiteralPath $OutputZip -Force }
[System.IO.Compression.ZipFile]::CreateFromDirectory(
    $folder,
    $OutputZip,
    [System.IO.Compression.CompressionLevel]::Optimal,
    $true
)
Remove-Item -LiteralPath $stage -Recurse -Force
Write-Host "Portable ZIP created: $OutputZip"
