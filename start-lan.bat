@echo off
cd /d "%~dp0"
if not exist "dist\index.html" call npm run build
node server/lan.mjs
if errorlevel 1 pause