@echo off
title Vigilante de Impresiones Epson USB
color 0b
echo ===================================================================
echo   VIGILANTE DE IMPRESION EPSON USB - WINDOWS NATIVO (SIN COMPILAR)
echo ===================================================================
echo [INFO] Este script no requiere instalar .NET, ni C#, ni compilar.
echo [INFO] Funciona directamente con el sistema de impresion de Windows.
echo [INFO] Detectando usuario de Windows, impresora Epson y paginas...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$server = 'http://localhost:3000/api/analyze-print'; " ^
  "Write-Host '[VIGILANTE ACTIVO] Esperando trabajos en la impresora Epson...' -ForegroundColor Green; " ^
  "while ($true) { " ^
  "  Get-PrintJob -PrinterName '*Epson*' -ErrorAction SilentlyContinue | ForEach-Object { " ^
  "    $job = $_; " ^
  "    $user = if ($job.UserName) { $job.UserName } else { $env:USERNAME }; " ^
  "    $doc = $job.DocumentName; " ^
  "    $pages = if ($job.TotalPages -gt 0) { $job.TotalPages } else { 1 }; " ^
  "    Write-Host ('[TRABAJO CAPTURADO] ' + $doc + ' (' + $pages + ' pag) por ' + $user) -ForegroundColor Yellow; " ^
  "    $body = @{ windowsUser = $user; fileName = $doc; printerName = 'Epson EcoTank L5290'; fileContent = ('Documento impreso por ' + $user + ' con ' + $pages + ' paginas.') } | ConvertTo-Json; " ^
  "    try { " ^
  "      Invoke-RestMethod -Uri $server -Method Post -Body $body -ContentType 'application/json' | Out-Null; " ^
  "      Write-Host '[OK] Auditado con Gemini y registrado en Base de Datos!' -ForegroundColor Green; " ^
  "    } catch { " ^
  "      Write-Host ('[AVISO] No se pudo conectar a ' + $server) -ForegroundColor Red; " ^
  "    } " ^
  "  }; " ^
  "  Start-Sleep -Seconds 2; " ^
  "}"
pause
