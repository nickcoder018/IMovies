@echo off
cd /d "%~dp0"
if not exist node_modules\vite\package.json (
  call npm.cmd ci --no-audit --no-fund || goto fail
)
call npm.cmd run build || goto fail
set OPEN_BROWSER=1
call npm.cmd start
:fail
pause
