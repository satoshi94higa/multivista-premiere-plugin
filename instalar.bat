@echo off
setlocal enabledelayedexpansion
title Instalador Multivista - Adobe Premiere Pro

echo ==================================================
echo    Instalando Multivista para Adobe Premiere Pro
echo ==================================================
echo.

set "SRC_DIR=%~dp0"
set "DEST_DIR=%APPDATA%\Adobe\CEP\extensions\Multivista"

echo [1/2] Habilitando PlayerDebugMode en registro (CSXS.9 - CSXS.22)...
for /L %%v in (9,1,22) do (
    reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)

echo [2/2] Copiando archivos a "%DEST_DIR%"...
if not exist "%DEST_DIR%" mkdir "%DEST_DIR%"
xcopy "%SRC_DIR%*" "%DEST_DIR%\" /E /I /Y /Q >nul

echo.
echo Instalacion completada con exito.
echo Abre Adobe Premiere Pro y ve a: Ventana ^> Extensiones ^> Multivista
echo.
pause
