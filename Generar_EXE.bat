@echo off
title Generador de EpsonPrintGuard.exe
color 0a
echo =================================================================
echo   GENERADOR AUTOMATICO DE EpsonPrintGuard.exe PARA WINDOWS
echo =================================================================
echo.
echo [1/2] Localizando compilador nativo de Windows (csc.exe)...

set CSC=C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe
if not exist "%CSC%" set CSC=C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe

if not exist "%CSC%" (
    echo [ERROR] No se encontro csc.exe en C:\Windows\Microsoft.NET\
    pause
    exit /b
)

echo [OK] Compilador de Windows encontrado: %CSC%
echo.
echo [2/2] Compilando ejecutable nativo EpsonPrintGuard.exe...
"%CSC%" /nologo /optimize /r:System.Management.dll /out:"%~dp0EpsonPrintGuard.exe" "%~dp0EpsonVigilante.cs"

if exist "%~dp0EpsonPrintGuard.exe" (
    echo.
    echo =================================================================
    echo   ¡FELICIDADES! Tu archivo .EXE se ha generado con exito:
    echo   Archivo: %~dp0EpsonPrintGuard.exe
    echo =================================================================
    echo.
    echo Ya tienes tu archivo ejecutable EpsonPrintGuard.exe listo.
    echo Puedes moverlo a tu Escritorio o enviarlo a cualquier otra PC con Windows.
    echo.
    echo Presiona cualquier tecla para ejecutar EpsonPrintGuard.exe ahora mismo...
    pause >nul
    start "" "%~dp0EpsonPrintGuard.exe"
) else (
    echo.
    echo [ERROR] Ocurrio un error al generar el archivo .exe.
    pause
)
