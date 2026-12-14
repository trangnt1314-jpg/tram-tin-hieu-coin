@echo off
powershell.exe -NoProfile -Command "$p=Join-Path ([Environment]::GetFolderPath('Startup')) 'TramTinHieuCoin-Demo.lnk'; Remove-Item -LiteralPath $p -ErrorAction SilentlyContinue; Write-Host 'Startup shortcut removed.'"
pause
