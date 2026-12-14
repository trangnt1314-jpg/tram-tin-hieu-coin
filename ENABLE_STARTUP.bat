@echo off
setlocal
set "DEMO_LAUNCHER=%~dp0START_DEMO.bat"
choice /C YN /M "Create Windows login shortcut (preview only)"
if errorlevel 2 exit /b
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $p=[Environment]::GetFolderPath('Startup'); $w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut((Join-Path $p 'TramTinHieuCoin-Demo.lnk')); $s.TargetPath=$env:DEMO_LAUNCHER; $s.WorkingDirectory=Split-Path $env:DEMO_LAUNCHER; $s.Save(); Write-Host 'Startup shortcut created (preview only).'"
pause
