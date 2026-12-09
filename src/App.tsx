import React, { useState, useEffect } from "react";
import {
  Printer,
  Cpu,
  Database,
  Shield,
  Users,
  FileText,
  DollarSign,
  Activity,
  CheckCircle2,
  AlertCircle,
  Play,
  Settings,
  Terminal,
  Code,
  Layers,
  HardDrive,
  UserCheck,
  RefreshCw,
  Plus,
  Trash2,
  Lock,
  Search,
  ArrowRight,
  Sparkles,
  BarChart2,
  HelpCircle,
  Server,
  Copy,
  Download,
  Laptop
} from "lucide-react";

interface PrintJob {
  id: string;
  timestamp: string;
  windowsUser: string;
  userName: string;
  department: string;
  printerName: string;
  fileName: string;
  fileType: string;
  pages: number;
  colorType: string;
  colorPages: number;
  bwPages: number;
  cost: number;
  status: string;
  aiSummary: string;
}

interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  domain: string;
  role: string;
  department: string;
  quotaLimit: number;
  quotaUsed: number;
}

interface PrinterDevice {
  id: string;
  name: string;
  port: string;
  status: string;
  driver: string;
  defaultBwCost: number;
  defaultColorCost: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "architecture" | "simulator" | "users" | "config" | "windowsGuide">("dashboard");
  const [jobs, setJobs] = useState<PrintJob[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [printers, setPrinters] = useState<PrinterDevice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2500);
  };

  const downloadFile = (filename: string, content: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Simulator state
  const [simFileName, setSimFileName] = useState("Reporte_Financiero_Anual.pdf");
  const [simFileType, setSimFileType] = useState("PDF");
  const [simWindowsUser, setSimWindowsUser] = useState("CORP\\jcastro");
  const [simPrinter, setSimPrinter] = useState("Epson EcoTank L5290");
  const [simContent, setSimContent] = useState("Informe financiero con gráficos de barras a color en páginas 3 y 7. El resto de las páginas contienen tablas y texto en blanco y negro.");
  const [simulating, setSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<PrintJob | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  // New user modal state
  const [showNewUserModal, setShowNewUserModal] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newDepartment, setNewDepartment] = useState("Ingeniería");
  const [newRole, setNewRole] = useState("Usuario");
  const [newQuota, setNewQuota] = useState(50);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [jobsRes, usersRes, printersRes] = await Promise.all([
        fetch("/api/print-jobs"),
        fetch("/api/users"),
        fetch("/api/printers")
      ]);

      const jobsData = await jobsRes.json();
      const usersData = await usersRes.json();
      const printersData = await printersRes.json();

      setJobs(jobsData);
      setUsers(usersData);
      setPrinters(printersData);

      if (usersData.length > 0 && !currentUser) {
        setCurrentUser(usersData[0]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimulating(true);
    setSimulationResult(null);
    setSuccessMessage("");

    try {
      const res = await fetch("/api/analyze-print", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: simFileName,
          fileType: simFileType,
          windowsUser: simWindowsUser,
          printerName: simPrinter,
          fileContent: simContent
        })
      });

      const data = await res.json();
      if (data.success) {
        setSimulationResult(data.job);
        setSuccessMessage("¡Trabajo de impresión interceptado, analizado por IA y registrado con éxito!");
        await fetchAllData();
      } else {
        alert(data.error || "Error en simulación");
      }
    } catch (err) {
      console.error("Error submitting simulation:", err);
      alert("Error de red al conectar con el servidor backend.");
    } finally {
      setSimulating(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
          fullName: newFullName,
          domain: "CORP",
          role: newRole,
          department: newDepartment,
          quotaLimit: Number(newQuota)
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowNewUserModal(false);
        setNewUsername("");
        setNewFullName("");
        await fetchAllData();
      }
    } catch (err) {
      console.error("Error creating user:", err);
    }
  };

  // Calculations for dashboard
  const totalCostToday = jobs.reduce((acc, j) => acc + j.cost, 0);
  const totalPagesPrinted = jobs.reduce((acc, j) => acc + j.pages, 0);
  const colorJobsCount = jobs.filter(j => j.colorType === "Color").length;
  const bwJobsCount = jobs.filter(j => j.colorType === "Blanco y Negro").length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Printer className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
                PrintGuard C# & Epson AI Audit
              </h1>
              <p className="text-xs text-slate-400">Control de Impresiones USB Windows • Gemini IA • Arquitectura Empresarial</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Active User Switcher */}
            <div className="hidden md:flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
              <UserCheck className="w-4 h-4 text-cyan-400" />
              <div className="text-xs">
                <span className="text-slate-400">Usuario Activo:</span>
                <span className="font-medium text-slate-200 ml-1">
                  {currentUser ? `${currentUser.domain}\\${currentUser.username} (${currentUser.role})` : "Cargando..."}
                </span>
              </div>
            </div>

            {/* Quick Status Badges */}
            <div className="hidden lg:flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 mr-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                Epson USB En Línea
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Sparkles className="w-3 h-3 mr-1" />
                Gemini AI Conectado
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "dashboard"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Dashboard & Registros</span>
          </button>

          <button
            onClick={() => setActiveTab("architecture")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "architecture"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Arquitectura C# & Diseño</span>
          </button>

          <button
            onClick={() => setActiveTab("simulator")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "simulator"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Simulador de Impresión USB</span>
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "users"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Usuarios & Autenticación</span>
          </button>

          <button
            onClick={() => setActiveTab("config")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "config"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Configuración Epson & Costos</span>
          </button>

          <button
            onClick={() => setActiveTab("windowsGuide")}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "windowsGuide"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span>Guía de Uso en Windows (C#)</span>
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <RefreshCw className="w-8 h-8 text-cyan-500 animate-spin" />
            <p className="text-slate-400">Cargando sistema de control de impresiones...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: DASHBOARD */}
            {activeTab === "dashboard" && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Costo Total Acumulado</p>
                        <h3 className="text-2xl font-bold text-white mt-1">${totalCostToday.toFixed(2)} USD</h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <DollarSign className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-emerald-400">
                      <span className="font-medium">Tarifa optimizada por IA</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Páginas Impresas</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{totalPagesPrinted} pág</h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                        <FileText className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-slate-400">
                      <span>{colorJobsCount} a color | {bwJobsCount} B/N</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Trabajos Registrados</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{jobs.length} trabajos</h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                        <Activity className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-purple-400">
                      <span>Monitoreo USB Activo</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Impresoras Epson USB</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{printers.length} activas</h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                        <Printer className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-blue-400">
                      <span>Puertos USB001 / USB002</span>
                    </div>
                  </div>
                </div>

                {/* Print Jobs Table */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
                  <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-semibold text-lg text-white">Registro de Impresiones en Tiempo Real</h3>
                      <p className="text-xs text-slate-400">Captura de usuarios de Windows, análisis de color por Gemini AI y cálculo de costos automático.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab("simulator")}
                      className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-cyan-500/20 transition-all"
                    >
                      <Play className="w-4 h-4" />
                      <span>Simular Nueva Impresión</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-950/50 text-xs text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                          <th className="py-3 px-4">ID / Hora</th>
                          <th className="py-3 px-4">Usuario Windows</th>
                          <th className="py-3 px-4">Impresora Epson</th>
                          <th className="py-3 px-4">Documento</th>
                          <th className="py-3 px-4">Páginas</th>
                          <th className="py-3 px-4">Modo Color</th>
                          <th className="py-3 px-4">Costo Total</th>
                          <th className="py-3 px-4">Auditoría IA Gemini</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-sm">
                        {jobs.map((job) => (
                          <tr key={job.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="py-3 px-4">
                              <span className="font-mono text-xs text-cyan-400 font-semibold">{job.id}</span>
                              <div className="text-xs text-slate-500">{new Date(job.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-medium text-white">{job.windowsUser}</span>
                              <div className="text-xs text-slate-400">{job.department}</div>
                            </td>
                            <td className="py-3 px-4 text-slate-300 text-xs">
                              {job.printerName}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-200 truncate max-w-xs" title={job.fileName}>{job.fileName}</div>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                                {job.fileType}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-semibold text-white">
                              {job.pages} pág
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                job.colorType === "Color"
                                  ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                                  : "bg-slate-700/50 text-slate-300 border border-slate-600"
                              }`}>
                                {job.colorType}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                              ${job.cost.toFixed(2)}
                            </td>
                            <td className="py-3 px-4">
                              <p className="text-xs text-slate-300 max-w-xs truncate" title={job.aiSummary}>
                                {job.aiSummary}
                              </p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ARCHITECTURE & C# BLUEPRINT */}
            {activeTab === "architecture" && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center space-x-3 mb-4">
                    <Cpu className="w-6 h-6 text-cyan-400" />
                    <h2 className="text-xl font-bold text-white">Arquitectura del Sistema: Control de Impresión C# & Gemini IA</h2>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Esta solución arquitectónica está diseñada para entornos empresariales en Windows donde se requiere auditar, restringir y tarificar las impresiones enviadas a impresoras locales <strong className="text-cyan-400">Epson USB</strong> (como las series EcoTank L3110, L5290 o WorkForce). El flujo combina un Agente de Windows en C# con procesamiento inteligente en la nube utilizando la API de Google Gemini.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div className="bg-slate-950/70 border border-slate-800 p-5 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-3">
                        <Terminal className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-white mb-2">1. Agente C# (Windows Service)</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Servicio residente en Windows que utiliza <code className="text-cyan-300">System.Printing</code> y <code className="text-cyan-300">RawPrinterHelper</code> para interceptar trabajos en la cola del puerto USB. Captura el usuario autenticado en Active Directory o Windows Session (<code className="text-cyan-300">Environment.UserName</code>).
                      </p>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 p-5 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-white mb-2">2. Análisis IA (Google Gemini)</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        El contenido o metadatos del PDF/Word se envían al backend, donde la API de Gemini analiza la distribución cromática (Color vs B/N), cuenta las páginas reales del documento y genera un resumen de auditoría.
                      </p>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 p-5 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                        <Database className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-white mb-2">3. Base de Datos & Costos</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Cálculo automático de costos por página (ej. $0.05 B/N y $0.15 Color) y persistencia en base de datos relacional (PostgreSQL / SQLite) vinculada al centro de costos del usuario.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Libraries & NuGet Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="font-bold text-lg text-white mb-3 flex items-center">
                      <Layers className="w-5 h-5 mr-2 text-cyan-400" />
                      Librerías y Paquetes NuGet Recomendados (C# .NET 8)
                    </h3>
                    <ul className="space-y-3 text-sm text-slate-300">
                      <li className="flex items-start space-x-2">
                        <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">System.Printing</span>
                        <span>Nativo de .NET para interactuar con el Spooler de Impresión de Windows.</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">PdfPig / UglyToad.PdfPig</span>
                        <span>Extracción rápida de páginas y texto de documentos PDF en C#.</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">Spire.Doc / DocX</span>
                        <span>Librería para lectura de contadores y texto en documentos Word (.docx).</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">Newtonsoft.Json / System.Text.Json</span>
                        <span>Serialización para comunicarse con la API REST del backend o Gemini.</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">Microsoft.EntityFrameworkCore</span>
                        <span>ORM para el registro transaccional en base de datos SQLite/SQL Server.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="font-bold text-lg text-white mb-3 flex items-center">
                      <Code className="w-5 h-5 mr-2 text-emerald-400" />
                      Código C# - Servicio de Monitoreo USB
                    </h3>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto max-h-64">
                      <pre>{`using System;
using System.Printing;
using System.IO;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

public class EpsonPrintMonitorService
{
    private static readonly HttpClient client = new HttpClient();
    
    public static void MonitorUSBQueue(string printerName)
    {
        var printServer = new LocalPrintServer();
        var printQueue = printServer.GetPrintQueue(printerName);
        
        printQueue.Refresh();
        foreach (var job in printQueue.GetPrintJobInfoCollection())
        {
            string windowsUser = job.Submitter ?? Environment.UserName;
            string docName = job.Name;
            
            Console.WriteLine($"[C# Agent] Trabajo detectado: {docName} por {windowsUser}");
            
            // Enviar a API para auditoría con Gemini y cálculo de costo
            Task.Run(() => SendToAuditAPI(windowsUser, printerName, docName));
        }
    }

    private static async Task SendToAuditAPI(string user, string printer, string file)
    {
        var payload = new { windowsUser = user, printerName = printer, fileName = file };
        var content = new StringContent(Newtonsoft.Json.JsonConvert.SerializeObject(payload), Encoding.UTF8, "application/json");
        await client.PostAsync("https://tu-servidor/api/analyze-print", content);
    }
}`}</pre>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SIMULATOR */}
            {activeTab === "simulator" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center space-x-2 mb-4">
                    <Play className="w-5 h-5 text-cyan-400" />
                    <h3 className="font-bold text-lg text-white">Simular Envío de Impresión</h3>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">
                    Simula el envío de un documento Word o PDF desde una sesión de Windows hacia la impresora Epson USB.
                  </p>

                  {/* Quick Scenario Presets */}
                  <div className="mb-5 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    <span className="text-[11px] font-semibold uppercase text-slate-400 tracking-wider block mb-2">Escenarios Rápidos:</span>
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSimFileName("Informe_Tecnico_10paginas.docx");
                          setSimFileType("DOCX");
                          setSimWindowsUser("CORP\\jcastro");
                          setSimPrinter("Epson EcoTank L5290");
                          setSimContent("Documento de Microsoft Word (.docx) con 10 páginas de texto técnico en blanco y negro, sin logotipos ni gráficos a color.");
                        }}
                        className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 border border-cyan-800/40 transition-colors flex items-center justify-between"
                      >
                        <span>📄 Word de 10 hojas (Todo B/N)</span>
                        <span className="text-[10px] bg-cyan-900/80 px-1.5 py-0.5 rounded text-cyan-200">Tu caso</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSimFileName("Contrato_Legal_Mixto.pdf");
                          setSimFileType("PDF");
                          setSimWindowsUser("CORP\\mrodriguez");
                          setSimPrinter("Epson EcoTank L5290");
                          setSimContent("Documento PDF de 4 páginas con membrete y sello corporativo a color en portada y página final (2 a color, 2 B/N).");
                        }}
                        className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        <span>📑 PDF Mixto (2 Color / 2 B/N)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSimFileName("Presentacion_Ejecutiva_Q4.pptx");
                          setSimFileType("PPTX");
                          setSimWindowsUser("CORP\\agarcia");
                          setSimPrinter("Epson L3110");
                          setSimContent("Presentación con 8 diapositivas a todo color, gráficos de mercado e infografías.");
                        }}
                        className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/50 transition-colors"
                      >
                        <span>📊 PPTX Color Completo (8 Páginas)</span>
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleRunSimulation} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Nombre del Archivo</label>
                      <input
                        type="text"
                        value={simFileName}
                        onChange={(e) => setSimFileName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Tipo de Documento</label>
                      <select
                        value={simFileType}
                        onChange={(e) => setSimFileType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="PDF">PDF (Documento Portátil)</option>
                        <option value="DOCX">DOCX (Microsoft Word)</option>
                        <option value="XLSX">XLSX (Microsoft Excel)</option>
                        <option value="PPTX">PPTX (PowerPoint Color)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Usuario de Windows (Active Directory)</label>
                      <input
                        type="text"
                        value={simWindowsUser}
                        onChange={(e) => setSimWindowsUser(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Impresora Epson USB Destino</label>
                      <select
                        value={simPrinter}
                        onChange={(e) => setSimPrinter(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                      >
                        {printers.map((p) => (
                          <option key={p.id} value={p.name}>{p.name} ({p.port})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Contenido / Extracto para análisis Gemini AI</label>
                      <textarea
                        rows={3}
                        value={simContent}
                        onChange={(e) => setSimContent(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={simulating}
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {simulating ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Analizando con Gemini AI...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Enviar e Interceptar Impresión</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="font-bold text-lg text-white mb-4 flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-cyan-400" />
                      Resultado del Análisis en Tiempo Real
                    </h3>

                    {successMessage && (
                      <div className="mb-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center space-x-2">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        <span>{successMessage}</span>
                      </div>
                    )}

                    {simulationResult ? (
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-800">
                          <div>
                            <span className="text-xs text-slate-400">ID Trabajo</span>
                            <p className="font-mono text-cyan-400 font-semibold">{simulationResult.id}</p>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400">Usuario Windows</span>
                            <p className="font-medium text-white">{simulationResult.windowsUser}</p>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400">Páginas Totales</span>
                            <p className="font-bold text-white">{simulationResult.pages} pág</p>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400">Costo Calculado</span>
                            <p className="font-mono font-bold text-emerald-400">${simulationResult.cost.toFixed(2)} USD</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-800">
                          <div>
                            <span className="text-xs text-slate-400">Modo de Color</span>
                            <p className="font-medium text-white">{simulationResult.colorType}</p>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400">Páginas Color</span>
                            <p className="font-medium text-purple-400">{simulationResult.colorPages}</p>
                          </div>
                          <div>
                            <span className="text-xs text-slate-400">Páginas B/N</span>
                            <p className="font-medium text-slate-300">{simulationResult.bwPages}</p>
                          </div>
                        </div>

                        <div>
                          <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Resumen de Auditoría de IA (Gemini)</span>
                          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-sm text-slate-300">
                            {simulationResult.aiSummary}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-800 rounded-xl">
                        <Printer className="w-12 h-12 text-slate-600 mb-3" />
                        <h4 className="font-medium text-slate-400">Ninguna simulación activa</h4>
                        <p className="text-xs text-slate-500 max-w-sm mt-1">
                          Utiliza el formulario de la izquierda para enviar una simulación de impresión y verificar la captura del usuario de Windows y el análisis de Gemini.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: USERS & AUTH */}
            {activeTab === "users" && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h3 className="font-bold text-lg text-white">Autenticación y Control de Usuarios Windows</h3>
                      <p className="text-xs text-slate-400">Gestión de sesiones de Active Directory, roles y cuotas departamentales de impresión.</p>
                    </div>
                    <button
                      onClick={() => setShowNewUserModal(true)}
                      className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-cyan-500/20 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Registrar Nuevo Usuario</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {users.map((u) => (
                      <div key={u.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-mono text-xs text-cyan-400 font-semibold">{u.domain}\{u.username}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                              {u.role}
                            </span>
                          </div>
                          <h4 className="font-bold text-white">{u.fullName}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">Depto: {u.department}</p>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-800/80">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-400">Cuota Consumida:</span>
                            <span className="font-mono text-white">${u.quotaUsed.toFixed(2)} / ${u.quotaLimit.toFixed(2)}</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-cyan-500 h-full rounded-full"
                              style={{ width: `${Math.min(100, (u.quotaUsed / u.quotaLimit) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* New User Modal */}
                {showNewUserModal && (
                  <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
                      <h3 className="text-lg font-bold text-white mb-2">Registrar Usuario de Windows</h3>
                      <p className="text-xs text-slate-400 mb-4">Vincular cuenta de Active Directory para control de impresión.</p>

                      <form onSubmit={handleCreateUser} className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Nombre de Usuario (Login)</label>
                          <input
                            type="text"
                            placeholder="ej. mruiz"
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Nombre Completo</label>
                          <input
                            type="text"
                            placeholder="ej. Mario Ruiz"
                            value={newFullName}
                            onChange={(e) => setNewFullName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Departamento</label>
                          <select
                            value={newDepartment}
                            onChange={(e) => setNewDepartment(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                          >
                            <option value="Ingeniería">Ingeniería</option>
                            <option value="Finanzas">Finanzas</option>
                            <option value="Dirección">Dirección</option>
                            <option value="Operaciones">Operaciones</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Rol en el Sistema</label>
                          <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                          >
                            <option value="Administrador">Administrador</option>
                            <option value="Gerente">Gerente</option>
                            <option value="Operador">Operador</option>
                            <option value="Usuario">Usuario Estándar</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Límite de Cuota ($ USD)</label>
                          <input
                            type="number"
                            value={newQuota}
                            onChange={(e) => setNewQuota(Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                            required
                          />
                        </div>

                        <div className="flex justify-end space-x-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowNewUserModal(false)}
                            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl text-xs font-medium shadow-md shadow-cyan-500/20 transition-all"
                          >
                            Guardar Usuario
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: WINDOWS DEPLOYMENT GUIDE */}
            {activeTab === "windowsGuide" && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                        <Laptop className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Guía de Uso e Instalación en Windows 10/11</h2>
                        <p className="text-xs text-slate-400">Cómo compilar, ejecutar y conectar el Agente C# con tu impresora Epson USB física.</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          const csCode = `using System;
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

            string windowsUser = $"{Environment.UserDomainName}\\\\{Environment.UserName}";
            Console.WriteLine($"[INFO] Usuario Windows Detectado: {windowsUser}");
            Console.WriteLine($"[INFO] Conectando con servidor: {BackendApiUrl}");
            Console.WriteLine("[INFO] Iniciando monitoreo de colas de impresion Epson USB...\\n");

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
                        Console.WriteLine($"\\n[CAPTURA] Nuevo trabajo detectado:");
                        Console.WriteLine($"  - Impresora: {queue.Name} (Puerto: {queue.QueuePort.Name})");
                        Console.WriteLine($"  - Usuario Windows: {actualUser}");
                        Console.WriteLine($"  - Archivo: {docName}");
                        Console.WriteLine($"  - Paginas estimadas por Spooler: {pages}");
                        Console.ResetColor();

                        // Pausa breve para auditoria si se desea control previo
                        // job.Pause();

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
}`;
                          downloadFile("Program.cs", csCode);
                        }}
                        className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium border border-slate-700 transition-colors"
                      >
                        <Download className="w-4 h-4 text-cyan-400" />
                        <span>Descargar Program.cs</span>
                      </button>

                      <button
                        onClick={() => {
                          const csprojContent = `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="System.Printing" Version="8.0.0" />
    <PackageReference Include="UglyToad.PdfPig" Version="0.1.9" />
  </ItemGroup>

</Project>`;
                          downloadFile("EpsonPrintAgent.csproj", csprojContent);
                        }}
                        className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium border border-slate-700 transition-colors"
                      >
                        <Download className="w-4 h-4 text-emerald-400" />
                        <span>Descargar EpsonPrintAgent.csproj</span>
                      </button>

                      <button
                        onClick={() => {
                          const exeCreator = `@echo off
title Creador de EpsonPrintGuard.exe
color 0b
echo =================================================================
echo        GENERADOR DE ARCHIVO EJECUTABLE (.EXE) PARA WINDOWS
echo =================================================================
echo [INFO] Creando archivo EpsonPrintGuard.exe en esta misma carpeta...
echo.

set CSC=C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe
if not exist "%CSC%" set CSC=C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe

if not exist "%CSC%" (
    echo [ERROR] No se encontro el compilador nativo de Windows (csc.exe).
    echo Asegurate de estar ejecutando en Windows 10 u 11.
    pause
    exit /b
)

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
echo         string user = Environment.UserDomainName + "\\\\" + Environment.UserName;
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
echo                                 string json = string.Format^("{{\\"windowsUser\\":\\"{0}\\",\\"fileName\\":\\"{1}\\",\\"printerName\\":\\"{2}\\",\\"fileContent\\":\\"Documento de {3} paginas impreso por {0}\\"}}", u.Replace^("\\\\", "\\\\\\\\"^).Replace^("\\"", "\\\\\\""^), doc.Replace^("\\"", "\\\\\\""^), prn.Replace^("\\"", "\\\\\\""^), pages^);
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
) > "%TEMP%\\epson_temp.cs"

"%CSC%" /nologo /optimize /r:System.Management.dll /out:"%~dp0EpsonPrintGuard.exe" "%TEMP%\\epson_temp.cs"
del "%TEMP%\\epson_temp.cs" >nul 2>&1

if exist "%~dp0EpsonPrintGuard.exe" (
    echo.
    echo =================================================================
    echo   LISTO! Tu archivo .EXE ha sido generado con exito:
    echo   ==^> %~dp0EpsonPrintGuard.exe
    echo =================================================================
    echo.
    echo Iniciando EpsonPrintGuard.exe...
    start "" "%~dp0EpsonPrintGuard.exe"
) else (
    echo [ERROR] No se pudo generar el archivo .exe
    pause
)
`;
                          downloadFile("Crear_EpsonPrintGuard_EXE.bat", exeCreator);
                        }}
                        className="inline-flex items-center space-x-2 bg-purple-600 hover:bg-purple-500 text-white px-3 py-2 rounded-xl text-xs font-semibold shadow-md shadow-purple-500/20 transition-colors"
                      >
                        <Laptop className="w-4 h-4 text-purple-200" />
                        <span>Descargar Creador de .EXE (1 Clic)</span>
                      </button>

                      <button
                        onClick={() => {
                          const batScript = `@echo off
title Vigilante de Impresiones Epson USB
color 0b
echo ===================================================================
echo   VIGILANTE DE IMPRESION EPSON USB - WINDOWS NATIVO (SIN COMPILAR)
echo ===================================================================
echo [INFO] Este script no requiere instalar .NET, ni C#, ni compilar.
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
pause`;
                          downloadFile("VigilanteEpson.bat", batScript);
                        }}
                        className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3 py-2 rounded-xl text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all border border-emerald-400/30"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-200" />
                        <span>Descargar VigilanteEpson.bat (1 Clic - Sin Instalar Nada)</span>
                      </button>
                    </div>
                  </div>

                  {/* 1-Click Fast Method Banner */}
                  <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Método Más Rápido y Simple
                        </span>
                        <h4 className="font-bold text-white text-sm">¿Sin conocimientos de C# ni .csproj? Usa el archivo .BAT de 1 Clic</h4>
                      </div>
                      <p className="text-xs text-slate-300">
                        Solo descarga <strong className="text-emerald-300">VigilanteEpson.bat</strong> y haz doble clic sobre él en Windows. Windows 10/11 usa su PowerShell interno para capturar al usuario y las impresiones Epson sin que tengas que instalar ningún programa ni compilar nada.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const batScript = `@echo off
title Vigilante de Impresiones Epson USB
color 0b
echo ===================================================================
echo   VIGILANTE DE IMPRESION EPSON USB - WINDOWS NATIVO (SIN COMPILAR)
echo ===================================================================
echo [INFO] Este script no requiere instalar .NET, ni C#, ni compilar.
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
pause`;
                        downloadFile("VigilanteEpson.bat", batScript);
                      }}
                      className="whitespace-nowrap bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Descargar .BAT Listo</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                    <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1">Paso 1</span>
                      <h4 className="font-semibold text-white text-sm mb-1">Prerrequisitos Windows</h4>
                      <p className="text-xs text-slate-400">Windows 10/11 con .NET 8 SDK instalado y tu impresora Epson USB encendida con driver oficial.</p>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1">Paso 2</span>
                      <h4 className="font-semibold text-white text-sm mb-1">Crear Proyecto C#</h4>
                      <p className="text-xs text-slate-400">Crear consola con soporte de escritorio de Windows (`net8.0-windows`) y paquetes NuGet.</p>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1">Paso 3</span>
                      <h4 className="font-semibold text-white text-sm mb-1">Pegar Código Agente</h4>
                      <p className="text-xs text-slate-400">Reemplazar `Program.cs` y configurar la URL de tu servidor backend de auditoría.</p>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1">Paso 4</span>
                      <h4 className="font-semibold text-white text-sm mb-1">Ejecutar o Servicio</h4>
                      <p className="text-xs text-slate-400">Iniciar con `dotnet run` o registrarlo como Servicio nativo de Windows con `sc.exe`.</p>
                    </div>
                  </div>
                </div>

                {/* Step-by-step Terminal Commands */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* CLI Commands */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white text-base flex items-center">
                        <Terminal className="w-5 h-5 mr-2 text-cyan-400" />
                        Comandos PowerShell / CMD en Windows
                      </h3>
                      <button
                        onClick={() => copyToClipboard(`mkdir C:\\EpsonPrintAgent
cd C:\\EpsonPrintAgent
dotnet new console -f net8.0-windows
dotnet add package System.Printing
dotnet add package Newtonsoft.Json
dotnet add package UglyToad.PdfPig
dotnet run`, "cmd")}
                        className="text-xs text-slate-400 hover:text-cyan-400 flex items-center space-x-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedSnippet === "cmd" ? "¡Copiado!" : "Copiar Comandos"}</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-400">
                      Abre una ventana de PowerShell o Terminal en Windows y ejecuta:
                    </p>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2">
                      <p className="text-slate-500"># 1. Crear directorio del proyecto</p>
                      <p className="text-cyan-300">mkdir C:\EpsonPrintAgent</p>
                      <p className="text-cyan-300">cd C:\EpsonPrintAgent</p>
                      <p className="text-slate-500 pt-2"># 2. Inicializar proyecto C# con soporte Windows Desktop</p>
                      <p className="text-cyan-300">dotnet new console -f net8.0-windows</p>
                      <p className="text-slate-500 pt-2"># 3. Instalar dependencias NuGet requeridas</p>
                      <p className="text-cyan-300">dotnet add package System.Printing</p>
                      <p className="text-cyan-300">dotnet add package Newtonsoft.Json</p>
                      <p className="text-cyan-300">dotnet add package UglyToad.PdfPig</p>
                      <p className="text-slate-500 pt-2"># 4. Iniciar el agente en tiempo real</p>
                      <p className="text-emerald-400">dotnet run</p>
                    </div>

                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <strong className="text-slate-200">¿Cómo iniciarlo como Servicio de Windows permanente?</strong>
                      <p>Para que se ejecute solo al encender la PC sin abrir consola, usa:</p>
                      <code className="block bg-slate-900 p-2 rounded text-cyan-300 font-mono mt-1">
                        sc.exe create EpsonPrintGuard binPath= "C:\EpsonPrintAgent\bin\Release\net8.0-windows\EpsonPrintAgent.exe" start= auto
                      </code>
                    </div>
                  </div>

                  {/* Project File (EpsonPrintAgent.csproj) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white text-base flex items-center">
                        <Code className="w-5 h-5 mr-2 text-emerald-400" />
                        Archivo de Proyecto (`EpsonPrintAgent.csproj`)
                      </h3>
                      <button
                        onClick={() => copyToClipboard(`<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="System.Printing" Version="8.0.0" />
    <PackageReference Include="UglyToad.PdfPig" Version="0.1.9" />
  </ItemGroup>

</Project>`, "csproj")}
                        className="text-xs text-slate-400 hover:text-emerald-400 flex items-center space-x-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedSnippet === "csproj" ? "¡Copiado!" : "Copiar .csproj"}</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-400">
                      Asegura la directiva <code className="text-cyan-300">&lt;TargetFramework&gt;net8.0-windows&lt;/TargetFramework&gt;</code> para permitir el acceso a las APIs nativas de impresión de Windows.
                    </p>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
                      <pre>{`<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="System.Printing" Version="8.0.0" />
    <PackageReference Include="UglyToad.PdfPig" Version="0.1.9" />
  </ItemGroup>

</Project>`}</pre>
                    </div>

                    <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-xs text-emerald-300">
                      <strong>Compatibilidad Epson:</strong> Funciona con cualquier modelo USB de Epson (Epson EcoTank L3110, L3210, L3250, L5290, L4260, L6270, serie WorkForce y modelos matriciales LX/FX).
                    </div>

                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2">
                      <span className="font-bold text-cyan-400 block">💡 ¿Qué es el archivo .csproj en palabras simples?</span>
                      <p>
                        Piensa en el archivo <strong className="text-white">.csproj</strong> como la "receta" o "manual de instrucciones" de tu programa en C#. Le indica a Windows:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1">
                        <li>Qué versión de .NET usar (<code className="text-cyan-300">net8.0-windows</code>).</li>
                        <li>Qué librerías descargar de internet (<code className="text-cyan-300">System.Printing</code> para la impresora Epson).</li>
                      </ul>
                      <p className="pt-1 text-slate-400">
                        <strong>¿Cómo se usa?</strong> Solo descárgalo o guárdalo con el nombre <code className="text-white">EpsonPrintAgent.csproj</code> en la misma carpeta donde tengas <code className="text-white">Program.cs</code>. Puedes abrirlo o editarlo en cualquier momento con el <strong>Bloc de notas</strong> de Windows.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: CONFIGURATION */}
            {activeTab === "config" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <h3 className="font-bold text-lg text-white flex items-center">
                    <Printer className="w-5 h-5 mr-2 text-cyan-400" />
                    Impresoras Epson USB Registradas
                  </h3>
                  <p className="text-xs text-slate-400">
                    Configuración de puertos USB y tarifas base de impresión por página.
                  </p>

                  <div className="space-y-3">
                    {printers.map((p) => (
                      <div key={p.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-white">{p.name}</h4>
                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">{p.port}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">Driver: {p.driver}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block">B/N: ${p.defaultBwCost.toFixed(2)} | Color: ${p.defaultColorCost.toFixed(2)}</span>
                          <span className="inline-flex items-center text-xs text-emerald-400 mt-1">
                            <span className="w-1.5 h-1.5 mr-1 bg-emerald-400 rounded-full"></span>
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <h3 className="font-bold text-lg text-white flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-cyan-400" />
                    Parámetros de Auditoría Gemini AI
                  </h3>
                  <p className="text-xs text-slate-400">
                    Configuración del modelo neuronal para clasificación de color y conteo de páginas.
                  </p>

                  <div className="space-y-4 text-sm">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Modelo LLM Activo</label>
                      <input
                        type="text"
                        value="gemini-4-hydrogen (Servidor Backend)"
                        disabled
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Prompt del Sistema para Análisis</label>
                      <textarea
                        rows={4}
                        disabled
                        value="Analiza metadatos y contenido de impresión para determinar páginas exactas, tipo color (Color vs B/N), páginas color y resumen."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 cursor-not-allowed resize-none"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300">
                      <strong>Nota de Seguridad:</strong> La clave de API de Gemini está configurada de manera segura en el servidor mediante <code className="font-mono">process.env.GEMINI_API_KEY</code>, cumpliendo con los estándares de arquitectura enterprise.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          PrintGuard C# & Epson AI Audit Suite • Arquitectura de Software para Control de Impresiones en Windows & Gemini AI.
        </div>
      </footer>
    </div>
  );
}
