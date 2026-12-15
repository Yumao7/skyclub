@echo off
cd /d "%~dp0"
node server/lan.mjs --stop
if errorlevel 1 pause