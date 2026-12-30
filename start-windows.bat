@echo off
title OpenRix - Self-Hosted Streaming Bot ^& OBS Overlays
echo ======================================================
echo  OpenRix - Windows Tek Tik Baslatici
echo ======================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo [HATA] Node.js bulunamadi!
  echo Lutfen https://nodejs.org adresinden Node.js 20+ indirip kurun.
  pause
  exit /b 1
)

if not exist node_modules (
  echo [1/3] Bagimliliklar kuruluyor...
  call npm install
)

if not exist dist\server.js (
  echo [2/3] TypeScript derleniyor...
  call npm run build
)

echo [3/3] OpenRix baslatiliyor ve tarayici aciliyor...
echo.
echo   Yonetim Paneli : http://localhost:3000
echo   OBS Canli Dock : http://localhost:3000/dock
echo.
start "" http://localhost:3000
node dist/server.js
pause
