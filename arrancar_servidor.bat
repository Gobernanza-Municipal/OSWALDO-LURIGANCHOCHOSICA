@echo off
title Servidor Web Oswaldo Vargas - Topologia A Modular
echo ======================================================================
echo    ARRANCANDO PORTAL OSWALDO VARGAS (Topologia A: backend + frontend)
echo ======================================================================
cd /d "%~dp0"

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado o no se encuentra en el PATH.
    echo Por favor descarga e instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

node backend/server.js
pause
