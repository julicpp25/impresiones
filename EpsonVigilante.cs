using System;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Management;

namespace EpsonPrintGuard
{
    class Program
    {
        // URL de tu servidor backend de auditoría Gemini
        private static string serverUrl = "http://localhost:3000/api/analyze-print";

        static void Main(string[] args)
        {
            Console.Title = "Epson USB PrintGuard (.EXE Nativo)";
            Console.ForegroundColor = ConsoleColor.Cyan;
            Console.WriteLine("==============================================================");
            Console.WriteLine("    EPSON USB PRINTGUARD - EJECUTABLE NATIVO DE WINDOWS (.EXE) ");
            Console.WriteLine("==============================================================");
            Console.ResetColor();

            string currentUser = Environment.UserDomainName + "\\" + Environment.UserName;
            Console.WriteLine("[INFO] Usuario de Windows detectado: " + currentUser);
            Console.WriteLine("[INFO] Servidor de auditoria Gemini: " + serverUrl);
            Console.WriteLine("[INFO] Monitoreando cola de impresion Epson USB en tiempo real...\n");

            try
            {
                // Observador de eventos WMI nativo de Windows (detecta cualquier trabajo de impresion)
                WqlEventQuery query = new WqlEventQuery("SELECT * FROM __InstanceCreationEvent WITHIN 2 WHERE TargetInstance ISA 'Win32_PrintJob'");
                ManagementEventWatcher watcher = new ManagementEventWatcher(query);

                watcher.EventArrived += new EventArrivedEventHandler((sender, e) =>
                {
                    try
                    {
                        ManagementBaseObject job = (ManagementBaseObject)e.NewEvent["TargetInstance"];
                        string user = job["Owner"] != null ? job["Owner"].ToString() : currentUser;
                        string doc = job["Document"] != null ? job["Document"].ToString() : "Documento_Impreso";
                        int pages = job["TotalPages"] != null ? Convert.ToInt32(job["TotalPages"]) : 1;
                        string printer = job["Name"] != null ? job["Name"].ToString() : "Epson EcoTank L5290";

                        Console.ForegroundColor = ConsoleColor.Yellow;
                        Console.WriteLine("\n[TRABAJO CAPTURADO POR EL .EXE]");
                        Console.WriteLine("  - Archivo: " + doc);
                        Console.WriteLine("  - Usuario: " + user);
                        Console.WriteLine("  - Paginas: " + pages);
                        Console.WriteLine("  - Impresora: " + printer);
                        Console.ResetColor();

                        // Envio al servidor de auditoria
                        SendToAuditServer(user, doc, pages, printer);
                    }
                    catch (Exception ex)
                    {
                        Console.ForegroundColor = ConsoleColor.Red;
                        Console.WriteLine("[ERROR] Al procesar trabajo: " + ex.Message);
                        Console.ResetColor();
                    }
                });

                watcher.Start();
                Console.ForegroundColor = ConsoleColor.Green;
                Console.WriteLine("[LISTO] Vigilante activo. Imprime cualquier archivo en tu Epson para probar.");
                Console.ResetColor();
                Console.WriteLine("Presiona Ctrl+C o cierra esta ventana para detener.\n");

                // Mantener el programa activo
                while (true)
                {
                    Thread.Sleep(1000);
                }
            }
            catch (Exception ex)
            {
                Console.ForegroundColor = ConsoleColor.Red;
                Console.WriteLine("[ERROR CRITICO] " + ex.Message);
                Console.WriteLine("Sugerencia: Ejecuta este .exe como Administrador si Windows bloquea permisos WMI.");
                Console.ResetColor();
                Console.WriteLine("\nPresiona Enter para salir...");
                Console.ReadLine();
            }
        }

        private static void SendToAuditServer(string user, string doc, int pages, string printer)
        {
            new Thread(() =>
            {
                try
                {
                    using (WebClient client = new WebClient())
                    {
                        client.Headers[HttpRequestHeader.ContentType] = "application/json; charset=utf-8";
                        string json = string.Format(
                            "{{\"windowsUser\":\"{0}\",\"fileName\":\"{1}\",\"printerName\":\"{2}\",\"fileContent\":\"Documento de {3} paginas enviado por {0}\"}}",
                            user.Replace("\\", "\\\\").Replace("\"", "\\\""),
                            doc.Replace("\"", "\\\""),
                            printer.Replace("\"", "\\\""),
                            pages
                        );
                        client.UploadString(serverUrl, "POST", json);
                        Console.ForegroundColor = ConsoleColor.Green;
                        Console.WriteLine("  -> [OK] Trabajo enviado a Gemini IA y registrado en la Base de Datos!");
                        Console.ResetColor();
                    }
                }
                catch (Exception ex)
                {
                    Console.ForegroundColor = ConsoleColor.DarkYellow;
                    Console.WriteLine("  -> [AVISO] Servidor web desconectado o no responde en " + serverUrl + " (" + ex.Message + ")");
                    Console.ResetColor();
                }
            }).Start();
        }
    }
}
