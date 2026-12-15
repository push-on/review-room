@echo off
rem Starts Review Room and opens it in the browser. Run "npm run share" instead to let clients review.
cd /d "%~dp0"
if exist scripts\experimental.js (
  call "Start Experimental.cmd" %*
  exit /b
)
where node >nul 2>nul
if not %errorlevel%==0 (
  echo Node.js is needed: https://nodejs.org
  pause
  exit /b 1
)
if not exist node_modules call npm install
node bin\reviewroom.js serve --open %*
pause
