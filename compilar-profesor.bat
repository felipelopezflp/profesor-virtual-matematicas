@echo off
title Compilar Profesor Virtual de Matematicas
cd /d "%~dp0"
echo Revisando compilacion del proyecto...
if not exist package.json (
  echo No se encontro package.json. Abre este archivo desde la carpeta del proyecto.
  pause
  exit /b 1
)
call npm run build
pause
