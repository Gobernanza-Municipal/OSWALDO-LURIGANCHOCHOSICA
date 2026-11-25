@echo off
title Compartir Portal Oswaldo Vargas por Tunel Cloudflare
echo ======================================================================
echo    COMPARTIENDO PORTAL OSWALDO VARGAS VIA CLOUDFLARE TUNNEL
echo ======================================================================
cd /d "%~dp0"

echo [1/2] Iniciando servidor local en http://localhost:3000 ...
set NO_OPEN=1
start "Servidor Local OV" /min cmd /c "node backend/server.js"
timeout /t 2 /nobreak >nul

echo [2/2] Abriendo tunel publico seguro de Cloudflare...
where cloudflared >nul 2>nul
if %errorlevel% equ 0 (
    cloudflared tunnel --url http://localhost:3000
) else (
    echo cloudflared no encontrado en PATH, usando npx cloudflared...
    npx --yes cloudflared tunnel --url http://localhost:3000
)
pause
