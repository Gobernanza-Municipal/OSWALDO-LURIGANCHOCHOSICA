@echo off
setlocal
title Compartir Portal Oswaldo Vargas por Tunel Cloudflare
chcp 65001 >nul
color 0A
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado o no se encuentra en el PATH.
    echo Por favor descarga e instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

node bin\tunnel.js
pause
