# ==============================================================================
# VIGILANTE EPSON USB - SCRIPT NATIVO DE POWERSHELL PARA WINDOWS 10 / 11
# No requiere instalar nada ni compilar código. Funciona con Windows nativo.
# ==============================================================================

$ServerUrl = "http://localhost:3000/api/analyze-print"

Clear-Host
Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host "   VIGILANTE DE IMPRESION EPSON USB (POWERSHELL NATIVO)       " -ForegroundColor Cyan
Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host "[INFO] Usuario actual de Windows: $env:USERDOMAIN\$env:USERNAME" -ForegroundColor Gray
Write-Host "[INFO] Servidor backend configurado: $ServerUrl" -ForegroundColor Gray
Write-Host "[INFO] Monitoreando colas de impresion Epson por USB..." -ForegroundColor Green
Write-Host "--------------------------------------------------------------" -ForegroundColor DarkGray

while ($true) {
    try {
        # Busca todas las impresoras que contengan 'Epson'
        $jobs = Get-PrintJob -PrinterName "*Epson*" -ErrorAction SilentlyContinue
        
        foreach ($job in $jobs) {
            $user = if (![string]::IsNullOrWhiteSpace($job.UserName)) { $job.UserName } else { "$env:USERDOMAIN\$env:USERNAME" }
            $docName = if (![string]::IsNullOrWhiteSpace($job.DocumentName)) { $job.DocumentName } else { "Documento_Impreso" }
            $pages = if ($job.TotalPages -gt 0) { $job.TotalPages } else { 1 }

            Write-Host "`n[NUEVO TRABAJO CAPTURADO]" -ForegroundColor Yellow
            Write-Host "  - Archivo: $docName" -ForegroundColor White
            Write-Host "  - Usuario: $user" -ForegroundColor White
            Write-Host "  - Paginas: $pages" -ForegroundColor White

            # Armar payload para el backend con Gemini
            $payload = @{
                fileName = $docName
                fileType = [System.IO.Path]::GetExtension($docName).TrimStart('.').ToUpper()
                windowsUser = $user
                printerName = "Epson EcoTank L5290"
                fileContent = "Documento impreso en Epson USB por $user. Contiene $pages paginas."
            } | ConvertTo-Json

            # Enviar a la API
            try {
                $response = Invoke-RestMethod -Uri $ServerUrl -Method Post -Body $payload -ContentType "application/json"
                Write-Host "  -> [EXITO] Auditado por Gemini y registrado en Base de Datos!" -ForegroundColor Green
            } catch {
                Write-Host "  -> [AVISO] Servidor web no respondio en $ServerUrl" -ForegroundColor Red
            }
        }
    } catch {
        # Ignora excepciones de polling
    }

    Start-Sleep -Seconds 2
}
