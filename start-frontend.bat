@echo off
title React Frontend - Resolution Platform
cd /d "%~dp0frontend"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo ========================================================
echo Starting Customer Service Resolution Platform UI
echo URL: http://localhost:5173
echo ========================================================
call npm run dev
pause
