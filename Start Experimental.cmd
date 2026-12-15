@echo off
setlocal
cd /d "%~dp0"
if /i "%~1"=="mcp" (
  node scripts\experimental.js mcp
  exit /b
)
node scripts\experimental.js --open
if errorlevel 1 pause
