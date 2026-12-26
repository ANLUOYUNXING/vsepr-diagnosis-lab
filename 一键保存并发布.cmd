@echo off
chcp 65001 >nul
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\git-publish.ps1" %*
if errorlevel 1 (
  echo.
  echo The Git publish helper failed. Please take a screenshot and send it to your assistant.
  pause
)
