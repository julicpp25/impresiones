import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "10mb" }));

// Initialize GoogleGenAI client on server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// In-memory database storage for simulation and state
let printJobsStore = [
  {
    id: "job-1001",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    windowsUser: "CORP\\jcastro",
    userName: "Julio Castro",
    department: "Ingeniería",
    printerName: "Epson EcoTank L5290 (USB001)",
    fileName: "Contrato_Servicios_2026.docx",
    fileType: "DOCX",
    pages: 4,
    colorType: "Color",
    colorPages: 2,
    bwPages: 2,
    cost: 0.50,
    status: "Completado",
    aiSummary: "Contrato legal de 4 páginas con encabezados corporativos a color (2 páginas) y texto B/N (2 páginas)."
  },
  {
    id: "job-1002",
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    windowsUser: "CORP\\mrodriguez",
    userName: "Maria Rodriguez",
    department: "Finanzas",
    printerName: "Epson EcoTank L5290 (USB001)",
    fileName: "Reporte_Trimestral_Q3.pdf",
    fileType: "PDF",
    pages: 12,
    colorType: "Blanco y Negro",
    colorPages: 0,
    bwPages: 12,
    cost: 0.60,
    status: "Completado",
    aiSummary: "Reporte financiero operativo de 12 páginas, totalmente en escala de grises y texto puro."
  },
  {
    id: "job-1003",
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    windowsUser: "CORP\\agarcia",
    userName: "Alejandro García",
    department: "Dirección",
    printerName: "Epson L3110 (USB002)",
    fileName: "Presentacion_Directorio.pptx",
    fileType: "PPTX",
    pages: 8,
    colorType: "Color",
    colorPages: 8,
    bwPages: 0,
    cost: 1.20,
    status: "Completado",
    aiSummary: "Presentación ejecutiva de diapositivas 100% color con infografías y gráficos corporativos."
  }
];

let usersStore = [
  { id: "u-1", username: "jcastro", fullName: "Julio Castro", domain: "CORP", role: "Administrador", department: "Ingeniería", quotaLimit: 50.00, quotaUsed: 8.50 },
  { id: "u-2", username: "mrodriguez", fullName: "Maria Rodriguez", domain: "CORP", role: "Operador", department: "Finanzas", quotaLimit: 30.00, quotaUsed: 14.20 },
  { id: "u-3", username: "agarcia", fullName: "Alejandro García", domain: "CORP", role: "Gerente", department: "Dirección", quotaLimit: 100.00, quotaUsed: 24.60 },
  { id: "u-4", username: "operator1", fullName: "Carlos Soporte", domain: "CORP", role: "Soporte TI", department: "Sistemas", quotaLimit: 200.00, quotaUsed: 2.10 }
];

let printersStore = [
  { id: "p-1", name: "Epson EcoTank L5290", port: "USB001", status: "En línea", driver: "Epson ESC/P-R USB", defaultBwCost: 0.05, defaultColorCost: 0.15 },
  { id: "p-2", name: "Epson L3110", port: "USB002", status: "En línea", driver: "Epson ESC/P-R USB", defaultBwCost: 0.05, defaultColorCost: 0.15 },
  { id: "p-3", name: "Epson WorkForce Pro", port: "USB003", status: "En línea", driver: "Epson ESC/P-R PCL", defaultBwCost: 0.04, defaultColorCost: 0.12 }
];

// API Endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Get print jobs
app.get("/api/print-jobs", (req, res) => {
  res.json(printJobsStore);
});

// Get users
app.get("/api/users", (req, res) => {
  res.json(usersStore);
});

// Get printers
app.get("/api/printers", (req, res) => {
  res.json(printersStore);
});

// AI Print Analysis Endpoint (Calls Gemini API server-side)
app.post("/api/analyze-print", async (req, res) => {
  try {
    const { fileName, fileContent, windowsUser, printerName, fileType } = req.body;

    if (!fileName) {
      return res.status(400).json({ error: "Nombre de archivo requerido." });
    }

    const matchedUser = usersStore.find(u => `${u.domain}\\${u.username}`.toLowerCase() === (windowsUser || "").toLowerCase()) || usersStore[0];
    const matchedPrinter = printersStore.find(p => p.name === printerName) || printersStore[0];

    let aiResult = {
      pages: Math.floor(Math.random() * 8) + 1,
      colorType: Math.random() > 0.5 ? "Color" : "Blanco y Negro",
      colorPages: 0,
      bwPages: 0,
      aiSummary: "Documento analizado por heurística estándar."
    };

    if (process.env.GEMINI_API_KEY) {
      try {
        const prompt = `Analiza los siguientes metadatos y contenido de impresión para un documento enviado a una impresora Epson USB por un usuario de Windows.
        Archivo: ${fileName} (${fileType || 'Desconocido'})
        Usuario Windows: ${windowsUser || 'CORP\\usuario'}
        Contenido o extracto del documento: ${fileContent || 'Sin texto previo, análisis basado en nombre y tipo de archivo.'}

        Instrucciones:
        1. Determina el número total exacto de páginas (pages). Si el contenido o título especifica una cantidad de páginas u hojas (por ejemplo 10 hojas o páginas), usa exactamente esa cantidad.
        2. Determina si el documento se clasifica como "Color" o "Blanco y Negro" (colorType). Si no hay elementos gráficos o fotografías a color, clasifícalo como "Blanco y Negro".
        3. Determina el desglose: cuántas son colorPages y cuántas bwPages (la suma debe ser igual a pages).
        4. Provee una breve explicación técnica de auditoría en aiSummary explicando qué se detectó en el documento.

        Responde en formato JSON estricto con las claves: pages (entero), colorType ("Color" o "Blanco y Negro"), colorPages (entero), bwPages (entero), aiSummary (string).`;

        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                pages: { type: Type.INTEGER },
                colorType: { type: Type.STRING },
                colorPages: { type: Type.INTEGER },
                bwPages: { type: Type.INTEGER },
                aiSummary: { type: Type.STRING },
              },
              required: ["pages", "colorType", "colorPages", "bwPages", "aiSummary"]
            }
          }
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          aiResult = {
            pages: parsed.pages || 1,
            colorType: parsed.colorType || "Blanco y Negro",
            colorPages: parsed.colorPages || (parsed.colorType === "Color" ? parsed.pages : 0),
            bwPages: parsed.bwPages || (parsed.colorType === "Blanco y Negro" ? parsed.pages : 0),
            aiSummary: parsed.aiSummary || "Analizado por Gemini AI."
          };
        }
      } catch (geminiErr) {
        console.error("Gemini API error during print analysis:", geminiErr);
        const pageMatch = (fileContent || "").match(/(\d+)\s*(hojas|paginas|páginas|pages)/i);
        const detectedPages = pageMatch ? parseInt(pageMatch[1], 10) : 10;
        const isBw = (fileContent || "").toLowerCase().includes("blanco y negro") || (fileContent || "").toLowerCase().includes("b/n") || !fileName.toLowerCase().includes("color");
        aiResult.pages = detectedPages;
        aiResult.colorType = isBw ? "Blanco y Negro" : "Color";
        aiResult.colorPages = isBw ? 0 : aiResult.pages;
        aiResult.bwPages = isBw ? aiResult.pages : 0;
        aiResult.aiSummary = `Documento procesado: ${aiResult.pages} páginas detectadas en modo ${aiResult.colorType}.`;
      }
    } else {
      const pageMatch = (fileContent || "").match(/(\d+)\s*(hojas|paginas|páginas|pages)/i);
      const detectedPages = pageMatch ? parseInt(pageMatch[1], 10) : 10;
      const isBw = (fileContent || "").toLowerCase().includes("blanco y negro") || (fileContent || "").toLowerCase().includes("b/n") || !fileName.toLowerCase().includes("color");
      aiResult.pages = detectedPages;
      aiResult.colorType = isBw ? "Blanco y Negro" : "Color";
      aiResult.colorPages = isBw ? 0 : aiResult.pages;
      aiResult.bwPages = isBw ? aiResult.pages : 0;
      aiResult.aiSummary = `Auditoría completada: ${aiResult.pages} páginas en ${aiResult.colorType} (Costo B/N aplicado).`;
    }

    const costPerBw = matchedPrinter.defaultBwCost;
    const costPerColor = matchedPrinter.defaultColorCost;
    const totalCost = Number(((aiResult.bwPages * costPerBw) + (aiResult.colorPages * costPerColor)).toFixed(2));

    const newJob = {
      id: `job-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      windowsUser: windowsUser || "CORP\\jcastro",
      userName: matchedUser.fullName,
      department: matchedUser.department,
      printerName: matchedPrinter.name,
      fileName: fileName,
      fileType: fileType || fileName.split('.').pop()?.toUpperCase() || "PDF",
      pages: aiResult.pages,
      colorType: aiResult.colorType,
      colorPages: aiResult.colorPages,
      bwPages: aiResult.bwPages,
      cost: totalCost,
      status: "Completado",
      aiSummary: aiResult.aiSummary
    };

    printJobsStore.unshift(newJob);
    matchedUser.quotaUsed = Number((matchedUser.quotaUsed + totalCost).toFixed(2));

    res.json({ success: true, job: newJob });
  } catch (err: any) {
    console.error("Error in /api/analyze-print:", err);
    res.status(500).json({ error: err.message || "Error procesando análisis de impresión" });
  }
});

// Add user
app.post("/api/users", (req, res) => {
  const newUser = {
    id: `u-${Date.now()}`,
    ...req.body,
    quotaUsed: 0
  };
  usersStore.push(newUser);
  res.json({ success: true, user: newUser });
});

// Add printer
app.post("/api/printers", (req, res) => {
  const newPrinter = {
    id: `p-${Date.now()}`,
    ...req.body,
    status: "En línea"
  };
  printersStore.push(newPrinter);
  res.json({ success: true, printer: newPrinter });
});

// Vite middleware integration for development
const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "spa",
});

app.use(vite.middlewares);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PrintGuard C# & Epson AI Audit Suite running on http://localhost:${PORT}`);
});
