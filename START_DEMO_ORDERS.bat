@echo off
setlocal
cd /d "%~dp0"
echo Binance DEMO ONLY. No real-money account.
echo Start only after confirming the saved strategy, exchange orders and positions.
where python >nul 2>nul
if not errorlevel 1 (
  python -u .\demo\demo_bridge.py --open-browser --enable-demo-orders
) else (
  py -3 -u .\demo\demo_bridge.py --open-browser --enable-demo-orders
)
if errorlevel 1 pause
