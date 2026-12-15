@echo off
setlocal
cd /d "%~dp0"
if exist scripts\experimental.js (
  call "Start Experimental.cmd" %*
  exit /b
)
if not exist .git goto wrong
if exist .git\ goto wrong
if not exist node_modules\vite\bin\vite.js (
  echo Run npm ci in the development checkout first.
  exit /b 1
)
set "REVIEWROOM_APP=%CD%"
set "REVIEWROOM_DATA=%CD%\data"
set "REVIEWROOM_SHARE="
if /i "%~1"=="mcp" goto mcp
echo Review Room development http://127.0.0.1:8766
echo Test library "%REVIEWROOM_DATA%"
node node_modules\vite\bin\vite.js dev --host 127.0.0.1 --port 8766 --strictPort
exit /b %errorlevel%
:mcp
node bin\reviewroom.js mcp --data "%REVIEWROOM_DATA%"
exit /b %errorlevel%
:wrong
echo Use the separate development worktree. Leave the live checkout running.
exit /b 1
