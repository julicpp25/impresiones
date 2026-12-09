@echo off
title Creador de EpsonPrintGuard.exe
color 0b
echo =================================================================
echo        GENERADOR DE ARCHIVO EJECUTABLE (.EXE) PARA WINDOWS
echo =================================================================
echo [INFO] Creando archivo EpsonPrintGuard.exe en esta misma carpeta...
echo.

set CSC=C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe
if not exist "%CSC%" set CSC=C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe

if not exist "%CSC%" (
    echo [ERROR] No se encontro el compilador nativo de Windows (csc.exe).
    echo Asegurate de estar ejecutando en Windows 10 u 11.
    pause
    exit /b
)

:: Generar temporalmente el codigo fuente en C#
(
echo using System;
echo using System.IO;
echo using System.Net;
echo using System.Text;
echo using System.Threading;
echo using System.Management;
echo.
echo class Program
echo {
echo     static string serverUrl = "http://localhost:3000/api/analyze-print";
echo.
echo     static void Main^(string[] args^)
echo     {
echo         Console.Title = "Epson USB PrintGuard (.EXE)";
echo         Console.ForegroundColor = ConsoleColor.Cyan;
echo         Console.WriteLine^("=============================================================="^);
echo         Console.WriteLine^("      EPSON PRINTGUARD - VIGILANTE USB EJECUTABLE (.EXE)      "^);
echo         Console.WriteLine^("=============================================================="^);
echo         Console.ResetColor^(^);
echo.
echo         string user = Environment.UserDomainName + "\\" + Environment.UserName;
echo         Console.WriteLine^("[INFO] Usuario Windows activo: " + user^);
echo         Console.WriteLine^("[INFO] Monitoreando impresiones en colas Epson USB...\n"^);
echo.
echo         try
echo         {
echo             WqlEventQuery q = new WqlEventQuery^("SELECT * FROM __InstanceCreationEvent WITHIN 2 WHERE TargetInstance ISA 'Win32_PrintJob'"^);
echo             ManagementEventWatcher w = new ManagementEventWatcher^(q^);
echo             w.EventArrived += ^(s, e^) =^>
echo             {
echo                 try
echo                 {
echo                     ManagementBaseObject job = ^(ManagementBaseObject^)e.NewEvent["TargetInstance"];
echo                     string u = job["Owner"] != null ? job["Owner"].ToString^(^) : user;
echo                     string doc = job["Document"] != null ? job["Document"].ToString^(^) : "Documento_Impreso";
echo                     int pages = job["TotalPages"] != null ? Convert.ToInt32^(job["TotalPages"]^) : 1;
echo                     string prn = job["Name"] != null ? job["Name"].ToString^(^) : "Epson EcoTank";
echo.
echo                     Console.ForegroundColor = ConsoleColor.Yellow;
echo                     Console.WriteLine^("\n[TRABAJO CAPTURADO]"^);
echo                     Console.WriteLine^("  - Documento: " + doc^);
echo                     Console.WriteLine^("  - Usuario: " + u^);
echo                     Console.WriteLine^("  - Paginas: " + pages^);
echo                     Console.ResetColor^(^);
echo.
echo                     new Thread^(^(^) =^>
echo                     {
echo                         try
echo                         {
echo                             using ^(WebClient client = new WebClient^(^)^)
echo                             {
echo                                 client.Headers[HttpRequestHeader.ContentType] = "application/json; charset=utf-8";
echo                                 string json = string.Format^("{{\"windowsUser\":\"{0}\",\"fileName\":\"{1}\",\"printerName\":\"{2}\",\"fileContent\":\"Documento de {3} paginas impreso por {0}\"}}", u.Replace^("\\", "\\\\"^).Replace^("\"", "\\\""^), doc.Replace^("\"", "\\\""^), prn.Replace^("\"", "\\\""^), pages^);
echo                                 client.UploadString^(serverUrl, "POST", json^);
echo                                 Console.ForegroundColor = ConsoleColor.Green;
echo                                 Console.WriteLine^("  -> [OK] Auditado con Gemini y registrado en Base de Datos!"^);
echo                                 Console.ResetColor^(^);
echo                             }
echo                         }
echo                         catch ^(Exception ex^)
echo                         {
echo                             Console.ForegroundColor = ConsoleColor.DarkYellow;
echo                             Console.WriteLine^("  -> [AVISO] Servidor web desconectado: " + ex.Message^);
echo                             Console.ResetColor^(^);
echo                         }
echo                     }^).Start^(^);
echo                 }
echo                 catch ^(Exception ex^) { Console.WriteLine^("[ERROR] " + ex.Message^); }
echo             };
echo             w.Start^(^);
echo             Console.ForegroundColor = ConsoleColor.Green;
echo             Console.WriteLine^("[LISTO] Vigilante activo. Ya puedes imprimir en tu Epson para probar."^);
echo             Console.ResetColor^(^);
echo             while ^(true^) Thread.Sleep^(1000^);
echo         }
echo         catch ^(Exception ex^)
echo         {
echo             Console.ForegroundColor = ConsoleColor.Red;
echo             Console.WriteLine^("[ERROR WMI] " + ex.Message^);
echo             Console.ResetColor^(^);
echo             Console.ReadLine^(^);
echo         }
echo     }
echo }
) > "%TEMP%\epson_temp.cs"

echo [Compilando con Microsoft C# Compiler]...
"%CSC%" /nologo /optimize /r:System.Management.dll /out:"%~dp0EpsonPrintGuard.exe" "%TEMP%\epson_temp.cs"
del "%TEMP%\epson_temp.cs" >nul 2>&1

if exist "%~dp0EpsonPrintGuard.exe" (
    echo.
    echo =================================================================
    echo   ¡LISTO! Tu archivo .EXE ha sido generado con exito:
    echo   ==^> %~dp0EpsonPrintGuard.exe
    echo =================================================================
    echo.
    echo Ya tienes tu archivo ejecutable puro EpsonPrintGuard.exe.
    echo Puedes copiarlo a tu Escritorio o enviarlo a cualquier PC.
    echo.
    echo Iniciando EpsonPrintGuard.exe...
    start "" "%~dp0EpsonPrintGuard.exe"
) else (
    echo [ERROR] No se pudo generar el archivo .exe
    pause
)
