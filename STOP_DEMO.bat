@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if not errorlevel 1 (
  python -u .\demo\stop_demo.py
) else (
  py -3 -u .\demo\stop_demo.py
)
pause
