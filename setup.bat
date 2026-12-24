@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is missing. Install version 22.19 or newer from https://nodejs.org and run this again. & pause & exit /b 1)
call npm install || (echo Install failed. & pause & exit /b 1)
node kineforge.mjs doctor
pause
