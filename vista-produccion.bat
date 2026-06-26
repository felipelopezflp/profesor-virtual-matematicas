@echo off
title Vista de produccion - Profesor Virtual de Matematicas
cd /d "%~dp0"
echo Abriendo vista de produccion...
if not exist package.json (
  echo No se encontro package.json. Abre este archivo desde la carpeta del proyecto.
  pause
  exit /b 1
)
start "" http://127.0.0.1:5173
call npm run preview
pause
