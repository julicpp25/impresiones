using System;
using System.IO;
using System.Net.Http;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Printing;
using Newtonsoft.Json;

namespace EpsonPrintAgent
{
    class Program
    {
        // URL de tu servidor backend de auditoría Gemini
        private static readonly string BackendApiUrl = "http://localhost:3000/api/analyze-print";
        private static readonly HttpClient httpClient = new HttpClient();

        static void Main(string[] args)
        {
            Console.Title = "PrintGuard C# - Agente de Impresión Epson USB";
            Console.ForegroundColor = ConsoleColor.Cyan;
            Console.WriteLine("==============================================================");
            Console.WriteLine("   PRINTGUARD C# - SERVICIO DE AUDITORIA EPSON USB (WINDOWS)  ");
            Console.WriteLine("==============================================================");
            Console.ResetColor();

            string windowsUser = $"{Environment.UserDomainName}\\{Environment.UserName}";
            Console.WriteLine($"[INFO] Usuario Windows Detectado: {windowsUser}");
            Console.WriteLine($"[INFO] Conectando con servidor: {BackendApiUrl}");
            Console.WriteLine("[INFO] Iniciando monitoreo de colas de impresion Epson USB...\n");

            // Bucle de monitoreo continuo
            while (true)
            {
                try
                {
                    CheckUsbPrintQueues(windowsUser);
                }
                catch (Exception ex)
                {
                    Console.ForegroundColor = ConsoleColor.Red;
                    Console.WriteLine($"[ERROR] Falla al consultar cola de impresion: {ex.Message}");
                    Console.ResetColor();
                }

                Thread.Sleep(2000); // Polling cada 2 segundos
            }
        }

        private static void CheckUsbPrintQueues(string defaultUser)
        {
            var server = new LocalPrintServer();
            var queues = server.GetPrintQueues(new[] { EnumeratedPrintQueueTypes.Local });

            foreach (var queue in queues)
            {
                // Filtra impresoras Epson conectadas a USB o coincidentes en nombre
                if (queue.Name.ToLower().Contains("epson") || queue.QueuePort.Name.StartsWith("USB", StringComparison.OrdinalIgnoreCase))
                {
                    queue.Refresh();
                    var jobs = queue.GetPrintJobInfoCollection();

                    foreach (var job in jobs)
                    {
                        if (job.IsPaused || job.IsCompleted || job.IsDeleting) continue;

                        string actualUser = !string.IsNullOrWhiteSpace(job.Submitter) ? job.Submitter : defaultUser;
                        string docName = job.Name ?? "Documento_Sin_Nombre";
                        int pages = job.NumberOfPages;

                        Console.ForegroundColor = ConsoleColor.Yellow;
                        Console.WriteLine($"\n[CAPTURA] Nuevo trabajo detectado:");
                        Console.WriteLine($"  - Impresora: {queue.Name} (Puerto: {queue.QueuePort.Name})");
                        Console.WriteLine($"  - Usuario Windows: {actualUser}");
                        Console.WriteLine($"  - Archivo: {docName}");
                        Console.WriteLine($"  - Paginas estimadas por Spooler: {pages}");
                        Console.ResetColor();

                        // Envio al backend con Gemini
                        SendJobToAuditApi(actualUser, queue.Name, docName, pages);
                    }
                }
            }
        }

        private static void SendJobToAuditApi(string user, string printer, string docName, int pages)
        {
            Task.Run(async () =>
            {
                try
                {
                    var payload = new
                    {
                        fileName = docName,
                        fileType = Path.GetExtension(docName).TrimStart('.').ToUpper(),
                        windowsUser = user,
                        printerName = printer,
                        fileContent = $"Documento enviado a imprimir por {user} a la cola {printer}. Paginas registradas: {pages}."
                    };

                    string json = JsonConvert.SerializeObject(payload);
                    var content = new StringContent(json, Encoding.UTF8, "application/json");

                    var response = await httpClient.PostAsync(BackendApiUrl, content);
                    string respString = await response.Content.ReadAsStringAsync();

                    if (response.IsSuccessStatusCode)
                    {
                        Console.ForegroundColor = ConsoleColor.Green;
                        Console.WriteLine($"[OK] Impresion auditada con exito por Gemini IA y costo registrado en BD.");
                        Console.ResetColor();
                    }
                    else
                    {
                        Console.ForegroundColor = ConsoleColor.Red;
                        Console.WriteLine($"[AVISO] Respuesta del servidor: {respString}");
                        Console.ResetColor();
                    }
                }
                catch (Exception ex)
                {
                    Console.ForegroundColor = ConsoleColor.DarkRed;
                    Console.WriteLine($"[ERROR API] No se pudo enviar al servidor: {ex.Message}");
                    Console.ResetColor();
                }
            });
        }
    }
}
