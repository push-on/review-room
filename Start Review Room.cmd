@echo off
rem Starts Review Room and opens it in the browser. Add --share after the file name to let clients review.
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (py -3 reviewroom.py serve --open %*) else (python reviewroom.py serve --open %*)
pause
