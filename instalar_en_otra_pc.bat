@echo off
setlocal enabledelayedexpansion
title Instalador Splitz Pro - Adobe Premiere Pro

echo ========================================================
echo      Instalador de Splitz Pro para Adobe Premiere Pro
echo ========================================================
echo.

REM 1. Habilitar PlayerDebugMode en el Registro de Windows (CSXS.9 a CSXS.22)
echo [1/3] Habilitando extensiones CEP en Windows (CSXS.9 - CSXS.22)...
for /L %%i in (9,1,22) do (
    reg add "HKCU\Software\Adobe\CSXS.%%i" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)

REM 2. Crear directorio de destino y subcarpetas
echo [2/3] Preparando carpeta de extensiones de Adobe...
set "TARGET=%APPDATA%\Adobe\CEP\extensions\SplitzPro"
if not exist "%TARGET%" mkdir "%TARGET%"
if not exist "%TARGET%\CSXS" mkdir "%TARGET%\CSXS"
if not exist "%TARGET%\overlays" mkdir "%TARGET%\overlays"
if not exist "%TARGET%\thumbs" mkdir "%TARGET%\thumbs"

REM 3. Copiar archivos (soporta raiz descomprimida o subcarpeta SplitzPro)
echo [3/3] Copiando archivos de la extension...
set "SOURCE=%~dp0."
if exist "%~dp0SplitzPro\index.html" (
    set "SOURCE=%~dp0SplitzPro"
)

copy /Y "%SOURCE%\CSInterface.js" "%TARGET%\CSInterface.js" >nul 2>&1
copy /Y "%SOURCE%\host.jsx" "%TARGET%\host.jsx" >nul 2>&1
copy /Y "%SOURCE%\index.html" "%TARGET%\index.html" >nul 2>&1
copy /Y "%SOURCE%\index.js" "%TARGET%\index.js" >nul 2>&1
copy /Y "%SOURCE%\style.css" "%TARGET%\style.css" >nul 2>&1
copy /Y "%SOURCE%\README.md" "%TARGET%\README.md" >nul 2>&1
copy /Y "%SOURCE%\CSXS\manifest.xml" "%TARGET%\CSXS\manifest.xml" >nul 2>&1

if not exist "%TARGET%\index.html" (
    echo.
    echo [ERROR] No se encontro index.html en "%TARGET%".
    echo Asegurate de descomprimir todo el ZIP antes de ejecutar este instalador.
    pause
    exit /b 1
)

if not exist "%TARGET%\CSXS\manifest.xml" (
    echo.
    echo [ERROR] No se encontro CSXS\manifest.xml en "%TARGET%".
    echo Asegurate de descomprimir todo el ZIP manteniendo las carpetas.
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   INSTALACION COMPLETADA CON EXITO!
echo ========================================================
echo.
echo Carpeta instalada:
echo   "%TARGET%"
echo.
echo 1. Abre (o reinicia) Adobe Premiere Pro.
echo 2. Ve a: Ventana -^> Extensiones -^> Splitz Pro.
echo.
pause
