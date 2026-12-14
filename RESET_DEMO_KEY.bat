@echo off
setlocal
cd /d "%~dp0"
echo Stop the previous Bridge before replacing credentials. Check positions first.
where python >nul 2>nul
if not errorlevel 1 (
  python -u .\demo\demo_bridge.py --new-key --open-browser
) else (
  py -3 -u .\demo\demo_bridge.py --new-key --open-browser
)
if errorlevel 1 pause
