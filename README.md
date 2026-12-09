# PrintGuard C# & Epson AI Audit Suite 🖨️🤖

Sistema integral de arquitectura de software para el control, auditoría y tarificación de impresiones en **Windows** conectadas a impresoras **Epson por cable USB**, utilizando **Google Gemini AI** para el análisis inteligente de documentos (Color vs Blanco y Negro, conteo de páginas y auditoría).

---

## 🚀 Características Principales

- **Captura de Usuario Windows (SSO / Active Directory):** Detecta automáticamente el usuario de Windows que envía el documento (`Environment.UserName`).
- **Monitoreo USB Epson en C#:** Intercepta colas de impresión locales usando `System.Printing` nativo de Windows.
- **Análisis con Google Gemini:** Inspecciona el documento para determinar con precisión matemática:
  - Total de páginas reales.
  - Distribución de color (páginas a color vs. páginas en blanco y negro).
  - Resumen de auditoría para evitar gastos innecesarios de tinta.
- **Cálculo Automático de Costos:** Aplica tarifas diferenciadas para B/N ($0.05) y Color ($0.15).
- **Gestión de Cuotas y Departamentos:** Control de saldos y presupuestos por usuario y centro de costos.
- **Dashboard en Tiempo Real:** Interfaz web completa con simulador interactivo, métricas y panel de administración.

---

## 📂 Estructura del Repositorio

```text
├── server.ts                # Backend Express con integración a Google Gemini SDK
├── src/                     # Frontend React + Tailwind CSS (Dashboard & Simulador)
│   ├── App.tsx              # Componente principal con interfaz de gestión
│   └── main.tsx             # Punto de entrada de la aplicación web
├── EpsonPrintAgent/         # Agente C# (.NET 8) para Windows
│   ├── Program.cs           # Servicio de captura del Spooler de Windows y llamadas API
│   └── EpsonPrintAgent.csproj # Configuración y paquetes NuGet requeridos
├── package.json             # Dependencias del servidor web y cliente
└── README.md                # Documentación del proyecto
```

---

## 🛠️ Requisitos Previos

1. **Node.js** 20+ y **npm** (para el servidor y panel web).
2. **.NET 8 SDK** en Windows (para el agente en C#).
3. **Impresora Epson USB** (series EcoTank L3110, L3250, L5290, WorkForce, etc.) con sus drivers oficiales de Windows.
4. Clave de API de **Google Gemini** (`GEMINI_API_KEY`).

---

## ⚙️ Instalación y Puesta en Marcha

### 1. Iniciar el Servidor Web & Panel de Auditoría

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno (crear archivo .env)
# GEMINI_API_KEY=tu_api_key_de_gemini

# Iniciar servidor en modo desarrollo
npm run dev
```
La aplicación web estará disponible en `http://localhost:3000`.

---

### 2. Iniciar el Agente C# en Windows

Abre una consola de Windows (PowerShell o CMD) como Administrador:

```powershell
cd EpsonPrintAgent

# Restaurar paquetes NuGet
dotnet restore

# Compilar y ejecutar
dotnet run
```

Al imprimir desde Microsoft Word, Excel o Acrobat Reader a la impresora Epson USB, el agente C# interceptará el trabajo, llamará a la API de Gemini y registrará el consumo en la base de datos.

---

## 🛡️ Licencia
Distribuido bajo la Licencia Apache 2.0.
