@echo off
title Profesor Virtual de Matematicas
cd /d "%~dp0"
echo Iniciando Profesor Virtual de Matematicas...
if not exist package.json (
  echo No se encontro package.json. Abre este archivo desde la carpeta del proyecto.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Preparando dependencias...
  call npm install
)
start "" http://127.0.0.1:5173
call npm run dev
pause
