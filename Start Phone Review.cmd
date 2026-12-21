@echo off
cd /d "%~dp0"
if not exist node_modules\qrcode-terminal\package.json (
  call npm install || goto done
)
if not exist build\index.js (
  call npm run build || goto done
)
node scripts\phone.js %*
:done
pause
