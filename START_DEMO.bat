@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if not errorlevel 1 (
  python -u .\demo\demo_bridge.py --open-browser
) else (
  py -3 -u .\demo\demo_bridge.py --open-browser
)
if errorlevel 1 pause
