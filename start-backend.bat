@echo off
title Spring Boot Backend - Resolution Platform
cd /d "%~dp0backend"
echo ========================================================
echo Starting Customer Service Knowledge Resolution Backend
echo URL: http://localhost:8080
echo ========================================================
call mvnw.cmd spring-boot:run
pause
