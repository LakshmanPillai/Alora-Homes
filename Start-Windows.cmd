@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ and try again.
 pause
 exit /b 1
)
node serve.mjs --open
pause
