import { useState, useMemo, useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  FileText, 
  TrendingUp, 
  Download, 
  Plus, 
  Trash2, 
  Building2, 
  Users, 
  AlertCircle, 
  Sparkles, 
  MessageSquare, 
  Send, 
  Loader2, 
  BrainCircuit, 
  ShieldCheck, 
  FileDown, 
  FileCheck, 
  Users2, 
  Signature,
  FileBadge,
  FileSearch,
  Search,
  ChevronLeft,
  ChevronRight,
  Library,
  FolderUp,
  Zap,
  ClipboardCheck,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LabelList,
  ReferenceLine,
  PieChart,
  Pie
} from 'recharts';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { 
  getAceptabilidad, 
  getValoracion0312,
  ClaseRiesgo,
  Empresa,
  Estandar0312,
  EstadoCumplimiento,
  Hallazgo,
  ESTANDARES_BASE,
  getNumeroEstandares,
  getJustificacionTecnica,
  DocumentoSST,
  DOCUMENTOS_BASE,
  TareaPlanAnual
} from './types';

// --- SUB-COMPONENTES AUXILIARES ---
const NavItem = ({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all relative group ${active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'hover:bg-slate-800/80 text-slate-500 hover:text-white'}`}
  >
    <div className="flex-shrink-0">{icon}</div>
    <span className="hidden md:block font-bold text-sm tracking-tight">{label}</span>
  </button>
);

const StatCard = ({ icon, title, value, color, subtitle }: { icon: any, title: string, value: string | number, color: string, subtitle?: string }) => (
  <div className={`bg-white p-6 rounded-3xl shadow-sm border-l-8 ${color} hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}>
    <div className="flex justify-between items-start mb-3">
      <div className="p-3 bg-slate-50 rounded-2xl text-slate-600">{icon}</div>
    </div>
    <p className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">{value}</p>
    <div className="flex flex-col">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      {subtitle && <span className="text-[9px] text-slate-300 font-bold italic">{subtitle}</span>}
    </div>
  </div>
);

export default function App() {
  // --- ESTADO GLOBAL ---
  const [empresa, setEmpresa] = useState<Empresa>({
    nombre: "Mi Empresa S.A.S",
    trabajadores: 50,
    riesgo: ClaseRiesgo.III, 
    sector: "Construcción",
    nit: "900.123.456-7"
  });

  const [hallazgos, setHallazgos] = useState<Hallazgo[]>([
    { id: 1, categoria: "ALTURAS", peligro: "Trabajo en Alturas - Andamios sin nivelar", nd: 10, ne: 4, nc: 100, fecha: "2024-03-01", planAI: null, justificacion: "Riesgo crítico por caída de altura con andamios inestables." },
    { id: 2, categoria: "RUIDO", peligro: "Ruido excesivo en zona de máquinas", nd: 6, ne: 3, nc: 25, fecha: "2024-03-05", planAI: null, justificacion: "Exposición frecuente a niveles de presión sonora elevados." }
  ]);

  const [estandares, setEstandares] = useState<Estandar0312[]>(ESTANDARES_BASE);
  const [documentos, setDocumentos] = useState<DocumentoSST[]>(DOCUMENTOS_BASE);
  const [planAnualTareas, setPlanAnualTareas] = useState<TareaPlanAnual[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeWarning, setActiveWarning] = useState<{title: string, message: string} | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: '¡Hola! Soy tu asistente experto en SST. ¿En qué parte del Decreto 1072 o la Res. 0312 necesitas ayuda hoy?' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [auditDetails, setAuditDetails] = useState({
    inspector: "",
    fechaAuditoria: new Date().toISOString().split('T')[0],
    objetivo: "Evaluación de cumplimiento normativo GTC 45 y Res. 0312"
  });

  const [nuevoHallazgo, setNuevoHallazgo] = useState({ peligro: "", nd: 6, ne: 3, nc: 25 });
  const [justificacionAI, setJustificacionAI] = useState("");
  const [categoriaPeligro, setCategoriaPeligro] = useState("OTRO");
  const [showSuccess, setShowSuccess] = useState(false);

  // --- EFECTO DE ANÁLISIS AUTOMÁTICO (DEBOUNCE) ---
  useEffect(() => {
    const timer = setTimeout(() => {
      if (nuevoHallazgo.peligro.length > 15 && !loadingAI) {
        handleSmartAnalysis(nuevoHallazgo.peligro, categoriaPeligro).then(res => {
          if (res) {
            setNuevoHallazgo(prev => ({ ...prev, nd: res.nd, ne: res.ne, nc: res.nc }));
            setJustificacionAI(res.justificacion || "");
          }
        });
      }
    }, 1500); // 1.5 segundos de pausa para disparar el análisis

    return () => clearTimeout(timer);
  }, [nuevoHallazgo.peligro, categoriaPeligro]);

  // --- CÁLCULO DE PERFIL 0312 ---
  const config0312 = useMemo(() => {
    const total = getNumeroEstandares(empresa.trabajadores, empresa.riesgo);
    let nombre = "Microempresa";
    if (total === 21) nombre = "Pequeña Empresa";
    if (total === 62) nombre = "Gran Empresa / Riesgo IV-V";
    return { total, nombre };
  }, [empresa]);

  // --- FUNCIONES INTERACTIVAS 0312 ---
  const setEstadoEstandar = (id: string, estado: EstadoCumplimiento) => {
    const estandar = estandares.find(e => e.id === id);
    if (estandar && estandar.perfil > config0312.total) {
      setActiveWarning({
        title: "Estándar No Aplicable",
        message: `El estándar "${estandar.item}" no pertenece al perfil de ${config0312.nombre}. Modificarlo podría invalidar la integridad legal de su autoevaluación.`
      });
    }
    setEstandares(prev => prev.map(est => est.id === id ? { ...est, estado } : est));
  };

  const resetNoAplicables = () => {
    setEstandares(prev => prev.map(est => 
      est.perfil > config0312.total ? { ...est, estado: "CUMPLE" as EstadoCumplimiento } : est
    ));
    setActiveWarning(null);
  };

  const addTareaPlan = (actividad: string = "Nueva Actividad") => {
    const nuevaTarea: TareaPlanAnual = {
      id: Math.random().toString(36).substr(2, 9),
      actividad,
      meses: [new Date().getMonth() + 1],
      responsable: "Responsable SST"
    };
    setPlanAnualTareas(prev => [...prev, nuevaTarea]);
  };

  const removeTareaPlan = (id: string) => {
    setPlanAnualTareas(prev => prev.filter(t => t.id !== id));
  };

  const toggleMesTarea = (id: string, mes: number) => {
    setPlanAnualTareas(prev => prev.map(t => {
      if (t.id === id) {
        const meses = t.meses.includes(mes) 
          ? t.meses.filter(m => m !== mes)
          : [...t.meses, mes].sort((a, b) => a - b);
        return { ...t, meses };
      }
      return t;
    }));
  };

  const updateTareaPlan = (id: string, updates: Partial<TareaPlanAnual>) => {
    setPlanAnualTareas(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const calcularCumplimiento0312 = () => {
    const aplicables = estandares.filter(est => est.perfil <= config0312.total);
    const noAplicables = estandares.filter(est => est.perfil > config0312.total);
    const marcadosEnNoAplicables = noAplicables.filter(est => est.estado !== "CUMPLE"); // Default is CUMPLE in base
    
    // Según Res 0312: Cumple = Valor, No Cumple = 0, No Aplica = Valor
    const puntajeMaximo = aplicables.reduce((acc, curr) => acc + curr.valor, 0);
    const puntajeObtenido = aplicables.reduce((acc, curr) => 
      (curr.estado === "CUMPLE" || curr.estado === "NO_APLICA") ? acc + curr.valor : acc, 0);
    
    const porcentajeCalculado = puntajeMaximo === 0 ? 0 : (puntajeObtenido / puntajeMaximo) * 100;
    const porcentaje = Number(porcentajeCalculado.toFixed(1));
    const valoracion = getValoracion0312(Math.round(porcentaje));
    
    const validation = {
      isValid: marcadosEnNoAplicables.length === 0,
      message: marcadosEnNoAplicables.length === 0 
        ? `Perfil validado: ${config0312.nombre}. Evaluando ${aplicables.length} estándares aplicables.`
        : `¡Advertencia de Integridad!`,
      details: marcadosEnNoAplicables.length === 0
        ? `Puntaje normalizado: ${porcentaje}%. (Puntos obtenidos: ${puntajeObtenido.toFixed(1)} de ${puntajeMaximo.toFixed(1)} posibles).`
        : `Se han detectado ${marcadosEnNoAplicables.length} estándares marcados que NO pertenecen al perfil de ${config0312.nombre}. Esto puede distorsionar el cumplimiento legal real.`
    };

    const phva: Record<string, { ob: number, max: number }> = { 
      "PLANEAR": { ob: 0, max: 0 }, 
      "HACER": { ob: 0, max: 0 }, 
      "VERIFICAR": { ob: 0, max: 0 }, 
      "ACTUAR": { ob: 0, max: 0 } 
    };

    // Mapping cycles to PHVA
    const cycleMap: Record<string, string> = {
      "RECURSOS": "PLANEAR",
      "I. PLANEAR": "PLANEAR",
      "II. HACER": "HACER",
      "III. VERIFICAR": "VERIFICAR",
      "IV. ACTUAR": "ACTUAR"
    };

    aplicables.forEach(est => {
      const fase = cycleMap[est.ciclo] || "PLANEAR";
      phva[fase].max += est.valor;
      if (est.estado === "CUMPLE" || est.estado === "NO_APLICA") {
        phva[fase].ob += est.valor;
      }
    });

    const fasesPHVA = Object.keys(phva).map(fase => ({
      nombre: fase,
      porcentaje: phva[fase].max === 0 ? 0 : (phva[fase].ob / phva[fase].max) * 100,
      obtenido: phva[fase].ob,
      maximo: phva[fase].max
    }));

    return { porcentaje: porcentaje.toFixed(1), valoracion, validation, aplicables, noAplicables, fasesPHVA };
  };

  // --- LÓGICA DE API GEMINI ---
  const callGemini = async (prompt: string, systemInstruction = "", isJson = false, useSearch = false) => {
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          systemInstruction,
          isJson,
          useSearch,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.text;
    } catch (error) {
      console.error("Gemini Error:", error);
      return null;
    }
  };

  // --- LÓGICA DE CÁLCULO GTC 45 ---
  const calcularRiesgo = (nd: number, ne: number, nc: number) => {
    const np = nd * ne;
    const nr = np * nc;
    const interp = getAceptabilidad(nr);
    let colorHex = "#10b981";
    if (interp.nivel === 'I') colorHex = "#dc2626";
    else if (interp.nivel === 'II') colorHex = "#f97316";
    else if (interp.nivel === 'III') colorHex = "#eab308";

    return { np, nr, nivel: interp.nivel, color: interp.color, colorHex, accion: interp.texto };
  };

  const calcularMultaPotencial = (nivel: string) => {
    const smmlv = 1300000;
    const multas: Record<string, number> = { "I": 500, "II": 200, "III": 50, "IV": 0 };
    return (multas[nivel] || 0) * smmlv;
  };

  // --- MOTOR DE EXPORTACIÓN A PDF ---
  const exportarAPDF = (htmlContent: string, filename: string) => {
    const wrappedContent = `
      <div style="width: 700px; background-color: white; padding: 20px; font-family: 'Helvetica', 'Arial', sans-serif; box-sizing: border-box; color: #000;">
        <style>
          * { box-sizing: border-box; }
          table { page-break-inside: avoid; width: 100%; border-collapse: collapse; }
          tr { page-break-inside: avoid; page-break-after: auto; }
          h1, h2, h3 { page-break-after: avoid; }
          img { max-width: 100%; height: auto; }
        </style>
        ${htmlContent}
      </div>
    `;

    const opt = {
      margin:       10,
      filename:     filename,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        logging: false,
        windowWidth: 700
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak:    { mode: ['css' as const, 'legacy' as const] }
    };

    html2pdf().set(opt).from(wrappedContent).save();
  };

  const handleDownloadPlan = (hallazgo: Hallazgo) => {
    const riskData = calcularRiesgo(hallazgo.nd, hallazgo.ne, hallazgo.nc);
    const htmlContent = `
      <div style="color: #333;">
        <h1 style="color: #4f46e5; text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 10px;">Plan de Acción Preventivo ✨</h1>
        <div style="background: #f8fafc; padding: 15px; border-radius: 10px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <p><strong>Hallazgo:</strong> ${hallazgo.peligro}</p>
          <p><strong>Nivel de Riesgo:</strong> <span style="color: ${riskData.colorHex}; font-weight: bold;">${riskData.nivel} - ${riskData.accion}</span></p>
          <p><strong>Empresa:</strong> ${empresa.nombre}</p>
          <p><strong>Fecha:</strong> ${hallazgo.fecha}</p>
        </div>
        <h3 style="color: #1e293b; border-left: 4px solid #4f46e5; padding-left: 10px;">Estrategia de Intervención</h3>
        <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.6; text-align: justify;">${hallazgo.planAI}</div>
      </div>
    `;
    exportarAPDF(htmlContent, `Plan_Accion_SST_${hallazgo.id}.pdf`);
  };

  const handleGlobalExport = () => {
    const resumen = hallazgos.map((h: Hallazgo) => ({
      ...h,
      riesgo: calcularRiesgo(h.nd, h.ne, h.nc)
    }));

    const chartData = [
      { name: 'Nivel I', value: resumen.filter((r: any) => r.riesgo.nivel === 'I').length, color: '#ef4444' },
      { name: 'Nivel II', value: resumen.filter((r: any) => r.riesgo.nivel === 'II').length, color: '#f97316' },
      { name: 'Nivel III', value: resumen.filter((r: any) => r.riesgo.nivel === 'III').length, color: '#eab308' },
      { name: 'Nivel IV', value: resumen.filter((r: any) => r.riesgo.nivel === 'IV').length, color: '#10b981' },
    ];

    const maxVal = Math.max(...chartData.map(d => d.value), 1);

    const htmlContent = `
      <div style="color: #1e293b; font-family: Arial, sans-serif;">
        <div style="text-align: center; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 22pt; color: #1e293b;">REPORTE EJECUTIVO DE GESTIÓN SST</h1>
          <p style="color: #64748b; font-size: 11pt; margin-top: 5px;">${empresa.nombre} | NIT: ${empresa.nit}</p>
          <p style="color: #94a3b8; font-size: 9pt;">Generado el: ${new Date().toLocaleDateString()}</p>
        </div>

        <div style="margin-bottom: 30px; display: flex; gap: 20px;">
          <div style="flex: 1; padding: 15px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
            <h3 style="margin-top: 0; color: #4f46e5; font-size: 10pt; text-transform: uppercase; letter-spacing: 1px;">Información General</h3>
            <p style="margin: 6px 0; font-size: 9pt;"><strong>Inspector:</strong> ${auditDetails.inspector || 'No especificado'}</p>
            <p style="margin: 6px 0; font-size: 9pt;"><strong>Fecha:</strong> ${auditDetails.fechaAuditoria}</p>
            <p style="margin: 6px 0; font-size: 9pt;"><strong>Objetivo:</strong> ${auditDetails.objetivo}</p>
          </div>
          <div style="flex: 1; padding: 15px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
             <h3 style="margin-top: 0; color: #4f46e5; font-size: 10pt; text-transform: uppercase; letter-spacing: 1px;">Resumen de Cumplimiento</h3>
             <p style="margin: 6px 0; font-size: 9pt;"><strong>Puntaje 0312:</strong> ${calcularCumplimiento0312().porcentaje}%</p>
             <p style="margin: 6px 0; font-size: 9pt;"><strong>Estado:</strong> ${calcularCumplimiento0312().valoracion.estado}</p>
             <p style="margin: 6px 0; font-size: 9pt;"><strong>Riesgos Críticos:</strong> ${resumen.filter((r: any) => r.riesgo.nivel === 'I').length}</p>
          </div>
        </div>

        <div style="margin-bottom: 40px;">
          <h2 style="font-size: 13pt; color: #1e293b; border-left: 4px solid #4f46e5; padding-left: 10px; margin-bottom: 15px;">DISTRIBUCIÓN DE RIESGOS (GTC 45)</h2>
          <div style="display: flex; align-items: flex-end; height: 160px; gap: 15px; padding: 20px; background: #fff; border: 1px solid #f1f5f9; border-radius: 12px;">
            ${chartData.map(d => `
              <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%;">
                <div style="width: 100%; background: ${d.color}; height: ${(d.value / maxVal) * 100}%; border-radius: 6px 6px 0 0; min-height: 4px; position: relative;">
                  <span style="position: absolute; top: -18px; width: 100%; text-align: center; font-size: 8pt; font-weight: bold; color: ${d.color};">${d.value}</span>
                </div>
                <span style="margin-top: 8px; font-size: 7pt; font-weight: bold; color: #64748b; text-transform: uppercase;">${d.name}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <h2 style="font-size: 13pt; color: #1e293b; border-left: 4px solid #4f46e5; padding-left: 10px; margin-bottom: 15px;">MATRIZ DETALLADA DE HALLAZGOS</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 8pt;">
          <thead>
            <tr style="background: #4f46e5; color: white;">
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: left;">PELIGRO / CATEGORÍA</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">ND</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">NE</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">NC</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">NP</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">NR</th>
              <th style="border: 1px solid #4f46e5; padding: 8px; text-align: center;">NIVEL</th>
            </tr>
          </thead>
          <tbody>
            ${resumen.map(h => `
              <tr style="page-break-inside: avoid; border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px; border-left: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0;">
                  <div style="font-weight: bold; color: #4f46e5; font-size: 7pt; text-transform: uppercase;">${h.categoria}</div>
                  <div style="margin-top: 2px; color: #1e293b;">${h.peligro}</div>
                </td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0;">${h.nd}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0;">${h.ne}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0;">${h.nc}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0;">${h.riesgo.np}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0; font-weight: bold;">${h.riesgo.nr}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0; font-weight: bold; background: ${h.riesgo.colorHex}15; color: ${h.riesgo.colorHex};">
                  ${h.riesgo.nivel}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="margin-top: 40px; font-size: 7pt; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 15px;">
          Este documento es un reporte técnico generado por SST-Audit Pro. 
          Basado en la Guía Técnica Colombiana GTC 45 y la Resolución 0312 de 2019.
        </div>
      </div>
    `;
    exportarAPDF(htmlContent, `Reporte_Global_SST_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
  };

  const handleDownloadPolicy = async () => {
    setLoadingAI(true);
    const prompt = `Redacta una Política de Seguridad y Salud en el Trabajo (SST) formal y profesional para la empresa "${empresa.nombre}" del sector "${empresa.sector}". Debe incluir: compromiso de la gerencia, cumplimiento legal, mejora continua, protección de todos los trabajadores y contratistas. Cita el Decreto 1072 de 2015.`;
    try {
      const policyText = await callGemini(prompt, "Eres un experto en normatividad SST colombiana.");
      if (policyText) {
        const htmlContent = `
          <div style="font-family: 'Times New Roman', Times, serif; color: #000; line-height: 1.6; text-align: justify;">
            <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 30px;">
              <h1 style="margin: 0; font-size: 18pt; font-weight: bold;">POLÍTICA DE SEGURIDAD Y SALUD EN EL TRABAJO</h1>
              <h2 style="margin: 5px 0; font-size: 14pt;">${empresa.nombre}</h2>
            </div>
            <div style="white-space: pre-wrap; font-size: 12pt;">${policyText}</div>
            <div style="margin-top: 80px; width: 250px; border-top: 1px solid #000; text-align: center;">
              <p style="margin: 5px 0;"><strong>REPRESENTANTE LEGAL</strong></p>
              <p style="margin: 0; font-size: 10pt;">${empresa.nombre}</p>
            </div>
          </div>
        `;
        exportarAPDF(htmlContent, `POLITICA_SST_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
      }
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDownloadImprovementPlan = async () => {
    setLoadingAI(true);
    const { aplicables } = calcularCumplimiento0312();
    const incumplimientos = aplicables.filter((e: any) => e.estado === "NO_CUMPLE");
    
    if (incumplimientos.length === 0) {
      alert("No se detectaron incumplimientos para generar un plan de mejora.");
      setLoadingAI(false);
      return;
    }

    const prompt = `Genera un Plan de Mejoramiento SST detallado para la empresa "${empresa.nombre}" basado en los siguientes incumplimientos de la Resolución 0312:
    ${incumplimientos.map((e: any) => `- ${e.item}: ${e.estandar}`).join('\n')}
    
    Para cada ítem, define:
    1. Acción correctiva/preventiva.
    2. Responsable (cargo sugerido).
    3. Recursos necesarios.
    4. Fecha de ejecución sugerida (meses 1-6).
    5. Indicador de cumplimiento.
    
    Usa un formato profesional y técnico.`;

    try {
      const planText = await callGemini(prompt, "Eres un experto en auditoría y consultoría SST en Colombia.");
      if (planText) {
        const htmlContent = `
          <div style="font-family: Arial, sans-serif; color: #1e293b; line-height: 1.5;">
            <div style="text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 15px; margin-bottom: 25px;">
              <h1 style="margin: 0; font-size: 18pt; color: #4f46e5;">PLAN DE MEJORAMIENTO SST</h1>
              <p style="margin: 5px 0; font-size: 10pt;">${empresa.nombre} | NIT: ${empresa.nit}</p>
              <p style="margin: 0; font-size: 9pt; color: #64748b;">Basado en Autoevaluación de Estándares Mínimos (Res. 0312)</p>
            </div>
            <div style="white-space: pre-wrap; font-size: 10pt; text-align: justify;">${planText}</div>
            <div style="margin-top: 50px; display: flex; justify-content: space-between;">
              <div style="width: 200px; border-top: 1px solid #000; text-align: center; padding-top: 5px;">
                <p style="margin: 0; font-size: 9pt; font-weight: bold;">Responsable del SG-SST</p>
              </div>
              <div style="width: 200px; border-top: 1px solid #000; text-align: center; padding-top: 5px;">
                <p style="margin: 0; font-size: 9pt; font-weight: bold;">Representante Legal</p>
              </div>
            </div>
          </div>
        `;
        exportarAPDF(htmlContent, `Plan_Mejoramiento_SST_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
      }
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDownloadAnnualPlan = async () => {
    setLoadingAI(true);
    const prompt = `Diseña un Plan de Trabajo Anual SST para la empresa "${empresa.nombre}" del sector "${empresa.sector}" con ${empresa.trabajadores} trabajadores. 
    
    IMPORTANTE: Responde ÚNICAMENTE con un objeto JSON que tenga la siguiente estructura:
    {
      "objetivos": "texto de los objetivos",
      "recursos": "texto de los recursos",
      "tareas": [
        { "actividad": "Nombre de la actividad", "meses": [1, 2, 3], "responsable": "Cargo" }
      ]
    }
    
    Incluye al menos 10 actividades clave (Capacitaciones, Inspecciones, Exámenes, Auditorías, etc.) distribuidas en el año.`;

    try {
      const response = await callGemini(prompt, "Eres un Director de Seguridad y Salud en el Trabajo. Responde siempre en formato JSON puro.");
      if (response) {
        try {
          // Limpiar posible formato markdown del JSON
          const jsonStr = response.replace(/```json|```/g, '').trim();
          const data = JSON.parse(jsonStr);
          
          if (data.tareas && Array.isArray(data.tareas)) {
            const nuevasTareas = data.tareas.map((t: any) => ({
              ...t,
              id: Math.random().toString(36).substr(2, 9)
            }));
            setPlanAnualTareas(nuevasTareas);
            alert("Plan de trabajo generado exitosamente. Ahora puedes editarlo visualmente.");
          }
        } catch (e) {
          console.error("Error parseando JSON de IA:", e);
          alert("Hubo un error al procesar la sugerencia de la IA. Inténtalo de nuevo.");
        }
      }
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDownloadInitialEvaluation = () => {
    const { aplicables, porcentaje, valoracion } = calcularCumplimiento0312();
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #1e293b;">
        <div style="text-align: center; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="margin: 0; font-size: 20pt;">EVALUACIÓN INICIAL SG-SST</h1>
          <p style="margin: 5px 0; font-size: 12pt;">${empresa.nombre} | NIT: ${empresa.nit}</p>
          <p style="margin: 0; font-size: 10pt; color: #64748b;">Autoevaluación de Estándares Mínimos - Resolución 0312</p>
        </div>

        <div style="background: #f8fafc; padding: 20px; border-radius: 15px; margin-bottom: 30px; border: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <p style="margin: 0; font-size: 10pt; font-weight: bold; color: #64748b;">PUNTAJE OBTENIDO</p>
              <h2 style="margin: 0; font-size: 36pt; color: #4f46e5;">${porcentaje}%</h2>
            </div>
            <div style="text-align: right;">
              <p style="margin: 0; font-size: 10pt; font-weight: bold; color: #64748b;">VALORACIÓN</p>
              <h3 style="margin: 0; font-size: 18pt; color: ${valoracion.color.replace('text-', '')}">${valoracion.estado}</h3>
            </div>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 9pt;">
          <thead>
            <tr style="background: #4f46e5; color: white;">
              <th style="padding: 10px; border: 1px solid #4f46e5; text-align: left;">ESTÁNDAR</th>
              <th style="padding: 10px; border: 1px solid #4f46e5; text-align: center;">VALOR</th>
              <th style="padding: 10px; border: 1px solid #4f46e5; text-align: center;">ESTADO</th>
            </tr>
          </thead>
          <tbody>
            ${aplicables.map((e: any) => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 8px; border-left: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0;">
                  <div style="font-weight: bold; font-size: 8pt;">${e.item}</div>
                  <div style="color: #64748b;">${e.estandar}</div>
                </td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0;">${e.valor}</td>
                <td style="padding: 8px; text-align: center; border-right: 1px solid #e2e8f0; font-weight: bold; color: ${e.estado === 'CUMPLE' ? '#10b981' : '#ef4444'};">
                  ${e.estado}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="margin-top: 50px; text-align: center; font-size: 8pt; color: #94a3b8;">
          Reporte generado por SST-Audit Pro conforme a la Resolución 0312 de 2019.
        </div>
      </div>
    `;
    exportarAPDF(htmlContent, `Evaluacion_Inicial_0312_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
  };

  const handleDownloadCopasstAct = () => {
    const fecha = new Date();
    const dia = fecha.getDate();
    const mesNombres = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const mes = mesNombres[fecha.getMonth()];
    const anio = fecha.getFullYear();

    const htmlContent = `
      <div style="font-family: 'Times New Roman', Times, serif; color: #000; line-height: 1.4; text-align: justify;">
        <div style="text-align: center; border-bottom: 4px double #000; padding-bottom: 10px; margin-bottom: 25px;">
          <h1 style="margin: 0; font-size: 16pt; text-transform: uppercase; font-weight: bold;">SISTEMA DE GESTIÓN DE LA SEGURIDAD Y SALUD EN EL TRABAJO (SG-SST)</h1>
          <h2 style="margin: 5px 0; font-size: 14pt; font-weight: bold;">${empresa.nombre}</h2>
          <p style="margin: 0; font-size: 10pt;">NIT: ${empresa.nit} | SECTOR: ${empresa.sector}</p>
        </div>
        <div style="text-align: center; margin-bottom: 25px;">
          <h2 style="text-decoration: underline; font-size: 13pt; font-weight: bold; text-transform: uppercase;">ACTA DE CONSTITUCIÓN DEL COMITÉ PARITARIO DE SEGURIDAD Y SALUD EN EL TRABAJO (COPASST)</h2>
          <p style="font-weight: bold; margin-top: 5px;">ACTA No. 001 - VIGENCIA ${anio} - ${anio + 2}</p>
        </div>
        <p>Siendo las _____ horas del día <strong>${dia}</strong> del mes de <strong>${mes}</strong> de <strong>${anio}</strong>, en las instalaciones de la empresa <strong>${empresa.nombre}</strong>, se procedió a la conformación del Comité Paritario de Seguridad y Salud en el Trabajo (COPASST), dando estricto cumplimiento a lo establecido en la Ley 9 de 1979, la Resolución 2013 de 1986, el Decreto 1295 de 1994 y el Decreto 1072 de 2015.</p>
        <div style="margin: 20px 0; background: #f9f9f9; padding: 10px; border: 1px solid #000;">
          <p style="font-weight: bold; margin: 0 0 5px 0; text-transform: uppercase;">Orden del Día:</p>
          <ol style="margin: 0; font-size: 11pt;">
            <li>Verificación del Quórum.</li>
            <li>Designación de los representantes por parte del empleador.</li>
            <li>Elección de los representantes de los trabajadores.</li>
            <li>Designación del Presidente y Secretario del Comité.</li>
            <li>Cronograma de reuniones y compromisos.</li>
          </ol>
        </div>
        <h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; margin-top: 20px; page-break-after: avoid;">1. REPRESENTACIÓN DEL EMPLEADOR</h3>
        <p>El Representante Legal de la empresa, en uso de sus facultades legales, designa a los siguientes trabajadores como sus delegados:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 10px 0; page-break-inside: avoid;">
          <thead>
            <tr style="background: #eee;">
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">CALIDAD</th>
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">NOMBRES Y APELLIDOS</th>
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">DOCUMENTO</th>
            </tr>
          </thead>
          <tbody>
            <tr style="page-break-inside: avoid;"><td style="border: 1px solid #000; padding: 6px;">PRINCIPAL</td><td style="border: 1px solid #000; padding: 6px;">________________________________________</td><td style="border: 1px solid #000; padding: 6px;">________________</td></tr>
            <tr style="page-break-inside: avoid;"><td style="border: 1px solid #000; padding: 6px;">SUPLENTE</td><td style="border: 1px solid #000; padding: 6px;">________________________________________</td><td style="border: 1px solid #000; padding: 6px;">________________</td></tr>
          </tbody>
        </table>
        <h3 style="font-size: 11pt; font-weight: bold; text-transform: uppercase; margin-top: 20px; page-break-after: avoid;">2. REPRESENTACIÓN DE LOS TRABAJADORES</h3>
        <p>En consecuencia, se eligen como representantes de los trabajadores:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 10px 0; page-break-inside: avoid;">
          <thead>
            <tr style="background: #eee;">
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">CALIDAD</th>
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">NOMBRES Y APELLIDOS</th>
              <th style="border: 1px solid #000; padding: 6px; font-size: 10pt;">DOCUMENTO</th>
            </tr>
          </thead>
          <tbody>
            <tr style="page-break-inside: avoid;"><td style="border: 1px solid #000; padding: 6px;">PRINCIPAL</td><td style="border: 1px solid #000; padding: 6px;">________________________________________</td><td style="border: 1px solid #000; padding: 6px;">________________</td></tr>
            <tr style="page-break-inside: avoid;"><td style="border: 1px solid #000; padding: 6px;">SUPLENTE</td><td style="border: 1px solid #000; padding: 6px;">________________________________________</td><td style="border: 1px solid #000; padding: 6px;">________________</td></tr>
          </tbody>
        </table>
        <div style="margin-top: 50px; display: flex; justify-content: space-between;">
          <div style="text-align: center; border-top: 1px solid #000; padding-top: 5px; width: 45%;">
            <strong>REPRESENTANTE LEGAL</strong>
          </div>
          <div style="text-align: center; border-top: 1px solid #000; padding-top: 5px; width: 45%;">
            <strong>PRESIDENTE COPASST</strong>
          </div>
        </div>
      </div>
    `;
    exportarAPDF(htmlContent, `ACTA_CONSTITUCION_COPASST_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
  };

  // --- FUNCIONES AI ---
  const handleSmartAnalysis = async (descripcion: string, categoria: string) => {
    if (!descripcion || descripcion.length < 10) return;
    setLoadingAI(true);
    const systemPrompt = `Eres un experto senior en Seguridad y Salud en el Trabajo (SST) en Colombia, con dominio absoluto de la GTC 45 (Guía Técnica Colombiana) y el Decreto 1072 de 2015. 
    Analiza el hallazgo en la categoría "${categoria}" y sugiere los niveles de riesgo exactos según la metodología GTC 45.
    
    REQUISITOS DE RESPUESTA:
    1. Devuelve UNICAMENTE un objeto JSON válido.
    2. "nd": Nivel de Deficiencia (Valores permitidos: 0, 2, 6, 10).
    3. "ne": Nivel de Exposición (Valores permitidos: 1, 2, 3, 4).
    4. "nc": Nivel de Consecuencia (Valores permitidos: 10, 25, 60, 100).
    5. "justificacion": Una justificación técnica DETALLADA de al menos 3 párrafos cortos que:
       - Explique por qué se asignaron esos valores de ND, NE y NC basándose en la GTC 45.
       - Cite explícitamente el Decreto 1072 de 2015 (especialmente artículos sobre identificación de peligros y evaluación de riesgos).
       - Mencione la aceptabilidad del riesgo resultante.`;
    try {
      const result = await callGemini(`Hallazgo: ${descripcion}`, systemPrompt, true);
      if (result) {
        // Limpiar posible formato markdown de la respuesta
        const cleanJson = result.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleanJson);
        setLoadingAI(false);
        return parsed;
      }
    } catch (e) {
      console.error("Error parsing AI response:", e);
    }
    setLoadingAI(false);
    return null;
  };

  const handleGeneratePlan = async (hallazgoId: number) => {
    const hallazgo = hallazgos.find(h => h.id === hallazgoId);
    if (!hallazgo) return;
    setLoadingAI(true);
    const riskData = calcularRiesgo(hallazgo.nd, hallazgo.ne, hallazgo.nc);
    
    const prompt = `
      Genera un plan de acción técnico y detallado para el siguiente hallazgo de seguridad:
      CATEGORÍA: ${hallazgo.categoria}
      HALLAZGO: "${hallazgo.peligro}"
      NIVEL DE RIESGO (GTC 45): ${riskData.nivel} (${riskData.accion})
      JUSTIFICACIÓN INICIAL: ${hallazgo.justificacion || "N/A"}
      
      REQUISITOS DEL PLAN:
      1. Cita normatividad específica colombiana, incluyendo obligatoriamente el Decreto 1072 de 2015 y, si aplica (alturas), la Resolución 4272 de 2021.
      2. Propón medidas de control siguiendo estrictamente la JERARQUÍA DE CONTROLES:
         - Eliminación
         - Sustitución
         - Controles de Ingeniería
         - Controles Administrativos (Señalización, advertencias)
         - Equipos de Protección Personal (EPP)
      3. Define responsables sugeridos y tiempos estimados de ejecución.
      4. El tono debe ser profesional y técnico.
    `;

    try {
      const plan = await callGemini(prompt, "Eres un consultor senior experto en Seguridad y Salud en el Trabajo (SST) en Colombia, especializado en normatividad legal y gestión de riesgos.");
      if (plan) setHallazgos(prev => prev.map(h => h.id === hallazgoId ? { ...h, planAI: plan } : h));
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;
    const newMsg = { role: 'user', text: userInput };
    setChatMessages(prev => [...prev, newMsg]);
    setUserInput('');
    setLoadingAI(true);
    
    // Construir contexto para la IA
    const { porcentaje, valoracion } = calcularCumplimiento0312();
    const criticos = hallazgos.filter(h => calcularRiesgo(h.nd, h.ne, h.nc).nivel === "I").map(h => h.peligro).join(", ");
    
    const contextPrompt = `
      Contexto de la Empresa Actual:
      - Nombre: ${empresa.nombre}
      - Perfil 0312: ${config0312.nombre}
      - Puntaje Actual 0312: ${porcentaje}% (${valoracion.estado})
      - Riesgos Críticos Detectados: ${criticos || "Ninguno"}
      
      Pregunta del Usuario: ${userInput}
    `;

    try {
      const systemInstruction = `Eres un consultor legal y técnico senior experto en SST (Seguridad y Salud en el Trabajo) en Colombia. 
      Tu misión es asesorar a la empresa "${empresa.nombre}" basándote estrictamente en la normativa vigente.
      
      REQUISITOS CRÍTICOS:
      1. Utiliza la herramienta de búsqueda de Google (googleSearch) para encontrar y verificar artículos específicos del DECRETO 1072 DE 2015 y la RESOLUCIÓN 0312 DE 2019.
      2. CITA SIEMPRE el número de artículo, capítulo o estándar específico. Por ejemplo: "Según el Artículo 2.2.4.6.8 del Decreto 1072..." o "De acuerdo al Estándar 1.1.1 de la Res. 0312...".
      3. Si el usuario pregunta por un proceso (ej. COPASST, Matriz de Riesgos, Auditoría), busca el fundamento legal exacto en estas normas.
      4. Si la información no está en el Decreto 1072 o Res. 0312, indícalo, pero prioriza siempre estas dos normas.
      5. Mantén un tono profesional, técnico y preventivo.
      6. Si detectas que la empresa tiene un puntaje bajo (${porcentaje}%), enfatiza las sanciones legales descritas en la Res. 0312.`;

      const response = await callGemini(contextPrompt, systemInstruction, false, true);
      if (response) setChatMessages(prev => [...prev, { role: 'assistant', text: response }]);
    } finally {
      setLoadingAI(false);
    }
  };

  // --- VISTAS ESPECÍFICAS ---

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100">
      <nav className="fixed left-0 top-0 h-full w-20 md:w-64 bg-slate-900 text-slate-400 p-4 z-50 transition-all border-r border-slate-800 shadow-2xl flex flex-col">
        <div className="flex items-center gap-3 mb-12 px-2 mt-4">
          <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl">
            <ShieldAlert size={28} />
          </div>
          <span className="hidden md:block font-black text-white text-xl uppercase">SST-Audit <span className="text-indigo-500">Pro</span></span>
        </div>
        <div className="space-y-4 flex-1">
          <NavItem icon={<TrendingUp size={20}/>} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<FileText size={20}/>} label="Auditoría GTC 45" active={activeTab === 'auditor'} onClick={() => setActiveTab('auditor')} />
          <NavItem icon={<Library size={20}/>} label="Gestor Documental" active={activeTab === 'documentos'} onClick={() => setActiveTab('documentos')} />
          <NavItem icon={<CheckCircle size={20}/>} label="Estándares 0312" active={activeTab === 'estandares'} onClick={() => setActiveTab('estandares')} />
          <NavItem icon={<Zap size={20}/>} label="Plan de Mejora" active={activeTab === 'mejora'} onClick={() => setActiveTab('mejora')} />
          <NavItem icon={<MessageSquare size={20}/>} label="Asistente AI" active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} />
        </div>
      </nav>

      <main className="pl-20 md:pl-64 p-6 md:p-12 max-w-7xl mx-auto min-h-screen">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8 border-b border-slate-200 pb-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">
              <Building2 size={14} /> {empresa.sector} • {config0312.nombre}
            </div>
            <h1 className="text-6xl font-black text-slate-900 uppercase tracking-tighter leading-none">
              {activeTab === 'dashboard' && 'Control Central'}
              {activeTab === 'auditor' && 'Evaluación GTC'}
              {activeTab === 'documentos' && 'Gestión PHVA'}
              {activeTab === 'estandares' && 'Cumplimiento'}
              {activeTab === 'mejora' && 'Plan de Mejora'}
              {activeTab === 'chat' && 'Centro Legal'}
            </h1>
            <p className="text-slate-400 font-medium text-xl">SST Digital • {empresa.nombre}</p>
          </div>
          <div className="flex gap-4">
            <button onClick={handleGlobalExport} className="flex items-center gap-2 bg-white border border-slate-200 px-8 py-4 rounded-2xl text-sm font-black shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95 group">
              <Download size={20} className="text-slate-400 group-hover:text-indigo-600 transition-colors" /> Reporte Global PDF
            </button>
          </div>
        </header>

        <div className="pb-24">
          {activeTab === 'dashboard' && (
            <DashboardView 
              hallazgos={hallazgos}
              estandares={estandares}
              calcularRiesgo={calcularRiesgo}
              calcularMultaPotencial={calcularMultaPotencial}
              calcularCumplimiento0312={calcularCumplimiento0312}
              empresa={empresa}
              loadingAI={loadingAI}
              handleGeneratePlan={handleGeneratePlan}
              handleDownloadPlan={handleDownloadPlan}
            />
          )}
          {activeTab === 'auditor' && (
            <AuditorView 
              empresa={empresa}
              setEmpresa={setEmpresa}
              auditDetails={auditDetails}
              setAuditDetails={setAuditDetails}
              hallazgos={hallazgos}
              setHallazgos={setHallazgos}
              loadingAI={loadingAI}
              handleSmartAnalysis={handleSmartAnalysis}
              calcularRiesgo={calcularRiesgo}
              config0312={config0312}
              nuevo={nuevoHallazgo}
              setNuevo={setNuevoHallazgo}
              justificacion={justificacionAI}
              setJustificacion={setJustificacionAI}
              categoria={categoriaPeligro}
              setCategoria={setCategoriaPeligro}
              showSuccess={showSuccess}
              setShowSuccess={setShowSuccess}
              handleDownloadPlan={handleDownloadPlan}
            />
          )}
          {activeTab === 'documentos' && (
            <DocumentView 
              empresa={empresa}
              handleDownloadCopasstAct={handleDownloadCopasstAct}
              handleDownloadPolicy={handleDownloadPolicy}
              loadingAI={loadingAI}
              documentos={documentos}
              setDocumentos={setDocumentos}
            />
          )}
          {activeTab === 'estandares' && (
            <StandardsView 
              calcularCumplimiento0312={calcularCumplimiento0312}
              config0312={config0312}
              setEstadoEstandar={setEstadoEstandar}
              resetNoAplicables={resetNoAplicables}
            />
          )}
          {activeTab === 'mejora' && (
            <ImprovementPlanView 
              empresa={empresa}
              calcularCumplimiento0312={calcularCumplimiento0312}
              handleDownloadImprovementPlan={handleDownloadImprovementPlan}
              handleDownloadAnnualPlan={handleDownloadAnnualPlan}
              handleDownloadInitialEvaluation={handleDownloadInitialEvaluation}
              loadingAI={loadingAI}
              planAnualTareas={planAnualTareas}
              addTareaPlan={addTareaPlan}
              removeTareaPlan={removeTareaPlan}
              toggleMesTarea={toggleMesTarea}
              updateTareaPlan={updateTareaPlan}
              exportarAPDF={exportarAPDF}
            />
          )}
          {activeTab === 'chat' && (
            <ChatView 
              chatMessages={chatMessages}
              userInput={userInput}
              setUserInput={setUserInput}
              handleSendMessage={handleSendMessage}
              loadingAI={loadingAI}
            />
          )}
        </div>
      </main>

      <AnimatePresence>
        {activeWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-slate-100"
            >
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 mb-6">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">{activeWarning.title}</h3>
              <p className="text-slate-500 leading-relaxed mb-8 text-sm">
                {activeWarning.message}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => setActiveWarning(null)}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- VISTAS COMPONENTIZADAS FUERA DE APP ---

const DashboardView = ({ 
  hallazgos, estandares, calcularRiesgo, calcularMultaPotencial, 
  calcularCumplimiento0312, empresa, loadingAI, 
  handleGeneratePlan, handleDownloadPlan 
}: any) => {
  const resumen = hallazgos.map((h: Hallazgo) => calcularRiesgo(h.nd, h.ne, h.nc));
  const criticos = resumen.filter((r: any) => r.nivel === "I").length;
  const multaTotal = resumen.reduce((acc: number, r: any) => acc + calcularMultaPotencial(r.nivel), 0);
  const { porcentaje, fasesPHVA, valoracion } = calcularCumplimiento0312();

  // --- RECORDATORIOS CRÍTICOS (Responsable y Afiliación) ---
  const estandaresCriticosFaltantes = useMemo(() => {
    return estandares.filter((est: any) => (est.id === "1.1.1" || est.id === "1.1.4") && est.estado === "NO_CUMPLE");
  }, [estandares]);

  const chartData = [
    { name: 'Nivel I', value: resumen.filter((r: any) => r.nivel === 'I').length, color: '#ef4444' },
    { name: 'Nivel II', value: resumen.filter((r: any) => r.nivel === 'II').length, color: '#f97316' },
    { name: 'Nivel III', value: resumen.filter((r: any) => r.nivel === 'III').length, color: '#eab308' },
    { name: 'Nivel IV', value: resumen.filter((r: any) => r.nivel === 'IV').length, color: '#10b981' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Recordatorio Prominente de Estándares Críticos */}
      <AnimatePresence>
        {estandaresCriticosFaltantes.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-red-600 text-white p-6 rounded-[2rem] shadow-2xl shadow-red-600/30 flex flex-col md:flex-row items-center gap-6 border-4 border-white/20"
          >
            <div className="bg-white/20 p-4 rounded-2xl animate-pulse">
              <AlertTriangle size={40} className="text-white" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h4 className="text-xl font-black uppercase tracking-tight mb-1">¡Acción Prioritaria Requerida!</h4>
              <p className="text-red-100 text-sm font-medium leading-relaxed">
                Se han detectado incumplimientos en estándares <span className="font-black text-white underline decoration-white/30 underline-offset-4">legales obligatorios e irrenunciables</span>:
                <span className="block mt-2 font-black text-white text-base">
                  {estandaresCriticosFaltantes.map((e: any) => `• ${e.item}`).join(' ')}
                </span>
                <span className="block mt-2 text-[11px] opacity-90">
                  La ausencia de estos requisitos invalida legalmente su SG-SST y expone a la empresa a sanciones severas y responsabilidad civil/penal inmediata.
                </span>
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-center">
                Prioridad: Inmediata
              </div>
              <p className="text-[9px] text-red-200 italic text-center">Referencia: Decreto 1072 de 2015</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={<ShieldAlert className="text-red-600" />} title="Riesgos Críticos" value={criticos} color="border-red-600" />
        <StatCard icon={<TrendingUp className="text-blue-600" />} title="Puntaje 0312" value={`${porcentaje}%`} color="border-blue-600" subtitle={valoracion.estado} />
        <StatCard icon={<AlertCircle className="text-orange-600" />} title="Multa Potencial" value={`$${(multaTotal/1e6).toFixed(1)}M`} color="border-orange-600" subtitle="COP estimado" />
        <StatCard icon={<Users className="text-emerald-600" />} title="Trabajadores" value={empresa.trabajadores} color="border-emerald-600" />
      </div>

      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-50 rounded-xl">
            <FileText size={18} className="text-indigo-600" />
          </div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Resumen Ejecutivo del Ciclo PHVA</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {fasesPHVA.map((fase: any) => {
            const status = fase.porcentaje >= 85 ? "Óptimo" : fase.porcentaje >= 60 ? "Mejorable" : "Crítico";
            const color = fase.porcentaje >= 85 ? "text-emerald-600" : fase.porcentaje >= 60 ? "text-amber-600" : "text-red-600";
            return (
              <div key={fase.nombre} className="relative pl-4 border-l-2 border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{fase.nombre}</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  La fase de {fase.nombre.toLowerCase()} registra un <span className="font-bold">{fase.porcentaje.toFixed(1)}%</span> de cumplimiento, situándose en un nivel <span className={`font-bold ${color}`}>{status}</span>.
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-600" /> Ciclo PHVA
          </h3>
          <div className="space-y-5 mt-4">
            {fasesPHVA.map((fase: any) => (
              <div key={fase.nombre}>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="uppercase tracking-widest text-slate-500">{fase.nombre}</span>
                  <span className={fase.porcentaje >= 80 ? 'text-emerald-600' : fase.porcentaje >= 50 ? 'text-amber-500' : 'text-red-500'}>
                    {fase.porcentaje.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${fase.porcentaje >= 80 ? 'bg-emerald-500' : fase.porcentaje >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
                    style={{ width: `${fase.porcentaje}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-50">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Resumen de Gestión</p>
            <div className="grid grid-cols-2 gap-3">
              {fasesPHVA.map((fase: any) => {
                const status = fase.porcentaje >= 85 ? { label: 'Óptimo', bg: 'bg-emerald-50', text: 'text-emerald-700' } : 
                               fase.porcentaje >= 60 ? { label: 'Mejorable', bg: 'bg-amber-50', text: 'text-amber-700' } : 
                               { label: 'Crítico', bg: 'bg-red-50', text: 'text-red-700' };
                return (
                  <div key={fase.nombre} className={`p-3 rounded-xl ${status.bg} border border-black/5`}>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">{fase.nombre}</p>
                    <p className={`text-[11px] font-bold ${status.text}`}>{status.label}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[10px] text-slate-400 leading-relaxed italic">
              * El estado se calcula según el cumplimiento de estándares mínimos aplicables a su perfil.
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <ShieldAlert size={20} className="text-indigo-600" /> Distribución de Riesgos
          </h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold mb-4 flex justify-between items-center">
            <span>Intervención ✨</span>
            {loadingAI && <Loader2 className="animate-spin text-indigo-500" size={18} />}
          </h3>
          <div className="space-y-3 overflow-y-auto flex-1 pr-2">
            {hallazgos.filter((h: Hallazgo) => {
              const r = calcularRiesgo(h.nd, h.ne, h.nc);
              return r.nivel === "I" || r.nivel === "II";
            }).map((h: Hallazgo) => (
              <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 group">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-slate-800 text-sm leading-tight mb-1">{h.peligro}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nivel {calcularRiesgo(h.nd, h.ne, h.nc).nivel}</p>
                  </div>
                  <div className="flex gap-2">
                    {!h.planAI ? (
                      <button onClick={() => handleGeneratePlan(h.id)} className="bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                        <Sparkles size={12} /> Plan ✨
                      </button>
                    ) : (
                      <button onClick={() => handleDownloadPlan(h)} className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1 hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                        <FileDown size={12} /> PDF
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const PHVADocumentManager = ({ documentos, setDocumentos }: any) => {
  const [activeFase, setActiveFase] = useState<"PLANEAR" | "HACER" | "VERIFICAR" | "ACTUAR">("PLANEAR");

  const handleUpload = (id: string) => {
    setDocumentos((prev: DocumentoSST[]) => prev.map(doc => 
      doc.id === id ? { ...doc, estado: "CARGADO", fechaCarga: new Date().toISOString().split('T')[0] } : doc
    ));
  };

  const filteredDocs = documentos.filter((d: DocumentoSST) => d.fase === activeFase);
  const totalDocs = documentos.length;
  const uploadedDocs = documentos.filter((d: DocumentoSST) => d.estado !== "PENDIENTE").length;
  const progress = totalDocs === 0 ? 0 : (uploadedDocs / totalDocs) * 100;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-2xl font-black mb-1 tracking-tight">Progreso Documental</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Cumplimiento del Ciclo PHVA</p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-black text-indigo-500 leading-none">{progress.toFixed(0)}%</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">{uploadedDocs} de {totalDocs} archivos</p>
            </div>
          </div>
          <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]"
            />
          </div>
        </div>
        <Library className="absolute right-0 bottom-0 opacity-5 -mr-10 -mb-10" size={200} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {["PLANEAR", "HACER", "VERIFICAR", "ACTUAR"].map((fase) => (
          <button
            key={fase}
            onClick={() => setActiveFase(fase as any)}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeFase === fase 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
            }`}
          >
            {fase}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredDocs.map((doc: DocumentoSST) => (
          <div key={doc.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 hover:border-indigo-200 transition-all group shadow-sm hover:shadow-md">
            <div className="flex justify-between items-start gap-4">
              <div className="flex gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  doc.estado === 'PENDIENTE' ? 'bg-slate-50 text-slate-300 group-hover:bg-slate-100' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {doc.estado === 'PENDIENTE' ? <FileText size={28} /> : <FileCheck size={28} />}
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-base tracking-tight">{doc.nombre}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-md">{doc.descripcion}</p>
                  {doc.obligatorio && <span className="text-[8px] font-black text-red-400 uppercase tracking-widest">Requerido Legalmente</span>}
                </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                  doc.estado === 'PENDIENTE' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {doc.estado}
                </span>
                {doc.estado === 'PENDIENTE' ? (
                  <button 
                    onClick={() => handleUpload(doc.id)}
                    className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:bg-indigo-600 hover:text-white px-4 py-2 rounded-xl transition-all border border-indigo-100 shadow-sm"
                  >
                    <FolderUp size={14} /> Cargar Archivo
                  </button>
                ) : (
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-bold">Cargado el: {doc.fechaCarga}</p>
                    <button className="text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-600 mt-1">Ver Documento</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DocumentView = ({ 
  empresa, handleDownloadCopasstAct, 
  handleDownloadPolicy, loadingAI,
  documentos, setDocumentos
}: any) => (
  <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
    <div className="bg-gradient-to-br from-indigo-700 to-indigo-900 p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
      <div className="relative z-10">
        <div className="bg-white/10 w-fit p-3 rounded-2xl backdrop-blur-md mb-6">
          <FileBadge size={32} className="text-indigo-300" />
        </div>
        <h2 className="text-4xl font-black mb-4 tracking-tighter uppercase">Gestor Documental <br/><span className="text-indigo-300">Ciclo PHVA</span></h2>
        <p className="text-indigo-100 text-lg max-w-xl opacity-80 leading-relaxed font-medium">
          Centraliza y gestiona toda la documentación técnica de tu SG-SST. Genera formatos legales y realiza seguimiento al cumplimiento documental por fases.
        </p>
      </div>
      <Building2 className="absolute right-0 bottom-0 opacity-10 -mr-16 -mb-16" size={320} />
    </div>

    <div className="space-y-6">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Herramientas de Generación</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col group">
          <div className="bg-orange-50 w-16 h-16 rounded-2xl flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform">
            <Users2 size={32} />
          </div>
          <h3 className="font-bold text-2xl mb-2 text-slate-800 tracking-tight">Acta de COPASST ✨</h3>
          <p className="text-slate-500 text-sm mb-10 leading-relaxed">
            Documento de conformación del Comité Paritario. Incluye orden del día, designación, elección y compromisos legales según <strong>Res. 2013/86</strong>.
          </p>
          <div className="mt-auto pt-8 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-full">Norma Vigente</span>
            <button 
              onClick={handleDownloadCopasstAct}
              className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-indigo-600 transition-all shadow-lg active:scale-95"
            >
              <FileDown size={18} /> Descargar Acta PDF
            </button>
          </div>
        </div>

        <div 
          onClick={handleDownloadPolicy}
          className={`bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group ${loadingAI ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
            {loadingAI ? <Loader2 size={32} className="animate-spin" /> : <Signature size={32} />}
          </div>
          <h3 className="font-bold text-2xl mb-2 text-slate-800">Política de SST</h3>
          <p className="text-slate-500 text-sm mb-10 leading-relaxed">
            Generación automatizada de política de SST personalizada según objetivos de riesgo y sector económico.
          </p>
          <div className="mt-auto pt-8 border-t border-slate-100 flex justify-between items-center">
             <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Generar con AI ✨</p>
             <Download size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
          </div>
        </div>
      </div>
    </div>

    <div className="space-y-6">
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Seguimiento por Fases</h3>
      <PHVADocumentManager documentos={documentos} setDocumentos={setDocumentos} />
    </div>
  </div>
);

const ImprovementPlanView = ({ 
  empresa, calcularCumplimiento0312, 
  handleDownloadImprovementPlan, handleDownloadAnnualPlan,
  handleDownloadInitialEvaluation,
  loadingAI,
  planAnualTareas,
  addTareaPlan,
  removeTareaPlan,
  toggleMesTarea,
  updateTareaPlan,
  exportarAPDF
}: any) => {
  const { porcentaje, fasesPHVA, aplicables } = calcularCumplimiento0312();
  const incumplimientos = aplicables.filter((e: any) => e.estado === "NO_CUMPLE");
  const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Zap size={24} className="text-indigo-600" />
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Módulo de Mejora Continua</span>
            </div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tight leading-tight mb-4">
              Plan de Mejora & <br/><span className="text-indigo-600">Plan Anual</span>
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed max-w-xl">
              Transforma los hallazgos de tu autoevaluación en acciones concretas. Diseña el plan de trabajo anual para garantizar la mejora continua de tu SG-SST.
            </p>
          </div>
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white min-w-[280px] text-center shadow-2xl">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Puntaje Actual</p>
            <p className="text-6xl font-black mb-2">{porcentaje}%</p>
            <div className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block ${
              porcentaje >= 85 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {porcentaje >= 85 ? 'Aceptable' : 'Acción Requerida'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600">
              <FileCheck size={28} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-800">Evaluación Inicial</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Res. 0312</p>
            </div>
          </div>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Descarga el reporte formal de la autoevaluación de estándares mínimos realizada.
          </p>
          <button 
            onClick={handleDownloadInitialEvaluation}
            className="w-full bg-white border border-slate-200 text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={18} />
            Descargar Evaluación
          </button>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
              <ClipboardCheck size={28} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-800">Plan de Mejora</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Acciones Correctivas</p>
            </div>
          </div>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Genera un plan de acción para cerrar las brechas identificadas en los {incumplimientos.length} estándares que no cumplen.
          </p>
          <button 
            onClick={handleDownloadImprovementPlan}
            disabled={loadingAI || incumplimientos.length === 0}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-600 transition-all disabled:opacity-50"
          >
            {loadingAI ? <Loader2 className="animate-spin" size={18} /> : <FileDown size={18} />}
            Generar Plan de Mejora
          </button>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <Calendar size={28} />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-800">Diseño Plan Anual</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Vigencia {new Date().getFullYear()}</p>
            </div>
          </div>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Estructura el cronograma de actividades, recursos y metas para el próximo año fiscal.
          </p>
          <button 
            onClick={handleDownloadAnnualPlan}
            disabled={loadingAI}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-200"
          >
            {loadingAI ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            Sugerir con IA
          </button>
        </div>
      </div>

      {/* Visual Schedule Section */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Cronograma Plan de Trabajo Anual</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Gestión Visual de Actividades</p>
          </div>
          <button 
            onClick={() => addTareaPlan()}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-600 transition-all"
          >
            <Plus size={16} /> Agregar Actividad
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-1/4">Actividad / Responsable</th>
                {meses.map((mes, idx) => (
                  <th key={mes} className="py-4 px-2 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center min-w-[40px]">
                    {mes}
                  </th>
                ))}
                <th className="py-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {planAnualTareas.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-slate-300">
                      <Calendar size={48} strokeWidth={1} />
                      <p className="text-sm font-bold">No hay actividades programadas. Usa la IA para generar sugerencias.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                planAnualTareas.map((tarea: any) => (
                  <tr key={tarea.id} className="border-b border-slate-50 group hover:bg-slate-50/50 transition-all">
                    <td className="py-6 px-4">
                      <input 
                        type="text" 
                        value={tarea.actividad} 
                        onChange={(e) => updateTareaPlan(tarea.id, { actividad: e.target.value })}
                        className="w-full bg-transparent font-bold text-slate-700 focus:outline-none focus:text-indigo-600 focus:bg-slate-100 px-2 py-1 rounded-lg transition-all text-sm mb-1 hover:bg-slate-100/50 cursor-text"
                        placeholder="Nombre de la actividad"
                      />
                      <input 
                        type="text" 
                        value={tarea.responsable} 
                        onChange={(e) => updateTareaPlan(tarea.id, { responsable: e.target.value })}
                        className="w-full bg-transparent text-[10px] text-slate-400 font-black uppercase tracking-widest focus:outline-none focus:text-indigo-500 focus:bg-slate-100 px-2 py-0.5 rounded-lg transition-all hover:bg-slate-100/50 cursor-text"
                        placeholder="Responsable"
                      />
                    </td>
                    {Array.from({ length: 12 }).map((_, idx) => {
                      const mesNum = idx + 1;
                      const isSelected = tarea.meses.includes(mesNum);
                      return (
                        <td key={idx} className="py-6 px-1 text-center">
                          <button 
                            onClick={() => toggleMesTarea(tarea.id, mesNum)}
                            className={`w-8 h-8 rounded-lg transition-all border-2 ${
                              isSelected 
                                ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-100' 
                                : 'bg-white border-slate-100 hover:border-indigo-200'
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="py-6 px-4 text-center">
                      <button 
                        onClick={() => removeTareaPlan(tarea.id)}
                        className="p-2 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {planAnualTareas.length > 0 && (
          <div className="mt-10 flex justify-end">
             <button 
              className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
              onClick={() => {
                const htmlContent = `
                  <div style="font-family: Arial, sans-serif; color: #1e293b;">
                    <h1 style="text-align: center; color: #4f46e5;">Plan de Trabajo Anual SST - ${new Date().getFullYear()}</h1>
                    <p style="text-align: center;">${empresa.nombre}</p>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                      <thead>
                        <tr style="background: #f1f5f9;">
                          <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Actividad</th>
                          <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: left;">Responsable</th>
                          <th style="border: 1px solid #e2e8f0; padding: 10px; text-align: center;">Meses</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${planAnualTareas.map((t: any) => `
                          <tr>
                            <td style="border: 1px solid #e2e8f0; padding: 10px;">${t.actividad}</td>
                            <td style="border: 1px solid #e2e8f0; padding: 10px;">${t.responsable}</td>
                            <td style="border: 1px solid #e2e8f0; padding: 10px; text-align: center;">${t.meses.join(', ')}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                `;
                exportarAPDF(htmlContent, `Cronograma_Anual_SST_${empresa.nombre.replace(/\s+/g, '_')}.pdf`);
              }}
            >
              <Download size={18} /> Exportar Cronograma PDF
            </button>
          </div>
        )}
      </div>

      {/* Summary Section */}
      <div className="bg-slate-900 p-10 rounded-[3rem] text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
            <ShieldCheck className="text-indigo-400" /> Evaluación Inicial (Resumen)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {fasesPHVA.map((f: any) => (
              <div key={f.nombre} className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2">{f.nombre}</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black">{f.porcentaje.toFixed(0)}%</span>
                  <span className="text-[10px] text-white/40 mb-1 font-bold">Cumplimiento</span>
                </div>
                <div className="mt-4 w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${f.porcentaje >= 80 ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    style={{ width: `${f.porcentaje}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <BrainCircuit className="absolute right-0 bottom-0 opacity-5 -mr-20 -mb-20" size={300} />
      </div>
    </div>
  );
};

const StandardsView = ({ 
  calcularCumplimiento0312, config0312, setEstadoEstandar, resetNoAplicables 
}: any) => {
  const { porcentaje, fasesPHVA, valoracion, aplicables, noAplicables, validation } = calcularCumplimiento0312();

  return (
    <div className="max-w-4xl mx-auto bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Estándares Mínimos <br/><span className="text-indigo-600">Resolución 0312</span></h2>
          <div className="flex items-center gap-2 mt-3">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
              Perfil Activo: <span className="text-slate-700">{config0312.nombre}</span>
            </p>
            <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
            <span className="bg-indigo-50 text-indigo-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border border-indigo-100">
              {config0312.total} Ítems Aplicables
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2 mb-1">
            <ShieldCheck size={16} className={`transition-colors ${validation.isValid ? 'text-emerald-500' : 'text-amber-500'}`} />
            <span className={`text-[9px] font-black uppercase tracking-widest ${validation.isValid ? 'text-emerald-600' : 'text-amber-600'}`}>
              {validation.isValid ? 'Puntaje Validado' : 'Revisión Necesaria'}
            </span>
          </div>
          <p className="text-6xl font-black text-indigo-600 tracking-tighter leading-none">{porcentaje}%</p>
          <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mt-3 inline-block border ${valoracion.estado === "ACEPTABLE" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : valoracion.estado === "CRÍTICO" ? "bg-red-50 text-red-600 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
            {valoracion.estado}
          </div>
        </div>
      </div>

      {validation && (
        <div className={`mb-8 p-4 rounded-2xl border flex items-start gap-3 transition-colors ${validation.isValid ? 'bg-slate-50 border-slate-100' : 'bg-amber-50 border-amber-200 shadow-lg shadow-amber-100 animate-pulse'}`}>
          <div className="bg-white p-2 rounded-xl shadow-sm">
            {validation.isValid ? <FileCheck size={18} className="text-indigo-600" /> : <AlertCircle size={18} className="text-amber-600" />}
          </div>
          <div>
            <p className={`text-[11px] font-bold ${validation.isValid ? 'text-slate-700' : 'text-amber-900'}`}>{validation.message}</p>
            <p className={`text-[10px] mt-0.5 ${validation.isValid ? 'text-slate-400' : 'text-amber-700'}`}>{validation.details}</p>
            {!validation.isValid && (
              <button 
                onClick={resetNoAplicables}
                className="mt-3 text-[9px] font-black uppercase tracking-widest bg-amber-600 text-white px-3 py-1.5 rounded-lg hover:bg-amber-700 transition-colors flex items-center gap-2"
              >
                <Trash2 size={12} /> Corregir Automáticamente
              </button>
            )}
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className={`p-4 rounded-2xl border-2 transition-all ${config0312.total === 7 ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 opacity-50'}`}>
          <p className="font-black text-xs uppercase tracking-widest mb-1">Microempresa</p>
          <p className="text-[10px] text-slate-500">≤ 10 trabajadores<br/>Riesgo I, II, III</p>
          <p className="mt-2 font-bold text-indigo-600">7 Estándares</p>
        </div>
        <div className={`p-4 rounded-2xl border-2 transition-all ${config0312.total === 21 ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 opacity-50'}`}>
          <p className="font-black text-xs uppercase tracking-widest mb-1">Pequeña Empresa</p>
          <p className="text-[10px] text-slate-500">11 - 50 trabajadores<br/>Riesgo I, II, III</p>
          <p className="mt-2 font-bold text-indigo-600">21 Estándares</p>
        </div>
        <div className={`p-4 rounded-2xl border-2 transition-all ${config0312.total === 62 ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 opacity-50'}`}>
          <p className="font-black text-xs uppercase tracking-widest mb-1">Gran Empresa / IV-V</p>
          <p className="text-[10px] text-slate-500">&gt; 50 trabajadores o<br/>Riesgo IV, V</p>
          <p className="mt-2 font-bold text-indigo-600">62 Estándares</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        {fasesPHVA.map((fase: any) => {
          const radius = 36;
          const circumference = 2 * Math.PI * radius;
          const offset = circumference - (fase.porcentaje / 100) * circumference;
          const color = fase.porcentaje >= 80 ? '#10b981' : fase.porcentaje >= 50 ? '#f59e0b' : '#ef4444';
          
          return (
            <div key={fase.nombre} className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col items-center text-center shadow-sm hover:shadow-xl transition-all duration-300 group">
              <div className="relative w-24 h-24 mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke={color}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 1s ease-in-out' }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-black tracking-tighter text-slate-800">
                    {fase.porcentaje.toFixed(0)}%
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{fase.nombre}</span>
              <p className="text-[11px] font-bold text-slate-600">
                {fase.obtenido.toFixed(1)} <span className="text-slate-300">/</span> {fase.maximo.toFixed(1)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mb-12 bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest text-center md:text-left">Cumplimiento por Fase PHVA</h3>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Óptimo</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Mejorable</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Crítico</span>
            </div>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fasesPHVA} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="nombre" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }} 
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                labelStyle={{ fontSize: '10px', fontWeight: 'black', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px', color: '#64748b' }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, 'Cumplimiento']}
              />
              <ReferenceLine y={80} stroke="#94a3b8" strokeDasharray="3 3" label={{ position: 'right', value: 'Meta 80%', fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
              <Bar 
                dataKey="porcentaje" 
                radius={[10, 10, 0, 0]} 
                barSize={60}
              >
                <LabelList 
                  dataKey="porcentaje" 
                  position="top" 
                  formatter={(val: number) => `${val.toFixed(0)}%`}
                  style={{ fill: '#64748b', fontSize: 11, fontWeight: 'bold' }}
                />
                {fasesPHVA.map((entry: any, index: number) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.porcentaje >= 80 ? '#10b981' : entry.porcentaje >= 50 ? '#f59e0b' : '#ef4444'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Análisis de Brechas</h4>
            <div className="space-y-3">
              {fasesPHVA.map((f: any) => (
                <div key={f.nombre} className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-600">{f.nombre}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400 font-mono">Faltan {(f.maximo - f.obtenido).toFixed(1)} pts</span>
                    <div className={`w-2 h-2 rounded-full ${f.porcentaje >= 80 ? 'bg-emerald-500' : f.porcentaje >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-200 relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-2">Recomendación Estratégica</h4>
              {(() => {
                const faseBaja = [...fasesPHVA].sort((a, b) => a.porcentaje - b.porcentaje)[0];
                return (
                  <div>
                    <p className="text-xs font-bold mb-1">Priorizar Fase: {faseBaja.nombre}</p>
                    <p className="text-[10px] text-indigo-100 leading-relaxed opacity-90">
                      Su nivel de cumplimiento en {faseBaja.nombre.toLowerCase()} es del {faseBaja.porcentaje.toFixed(1)}%. 
                      Se recomienda revisar los estándares marcados como "No Cumple" en esta fase para mejorar el puntaje global.
                    </p>
                  </div>
                );
              })()}
            </div>
            <Sparkles className="absolute right-0 bottom-0 opacity-20 -mr-4 -mb-4" size={80} />
          </div>
        </div>
      </div>

      <div className="space-y-10">
        {fasesPHVA.filter((f: any) => f.maximo > 0).map((faseInfo: any) => (
          <div key={faseInfo.nombre} className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">{faseInfo.nombre}</h3>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>

            {aplicables.filter((e: any) => {
              const cycleMap: Record<string, string> = {
                "RECURSOS": "PLANEAR",
                "I. PLANEAR": "PLANEAR",
                "II. HACER": "HACER",
                "III. VERIFICAR": "VERIFICAR",
                "IV. ACTUAR": "ACTUAR"
              };
              return (cycleMap[e.ciclo] || "PLANEAR") === faseInfo.nombre;
            }).map((e: any) => (
              <div 
                key={e.id} 
                className={`flex flex-col p-6 border-2 rounded-[2rem] transition-all select-none group ${
                  e.estado === 'CUMPLE' ? 'border-emerald-100 bg-emerald-50/30' : 
                  e.estado === 'NO_APLICA' ? 'border-blue-100 bg-blue-50/30' : 
                  'border-slate-100 bg-white'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 transition-colors duration-300 ${
                      e.estado === 'CUMPLE' ? 'bg-emerald-500 text-white' : 
                      e.estado === 'NO_APLICA' ? 'bg-blue-500 text-white' : 
                      'bg-slate-100 text-slate-400'
                    }`}>
                      {e.estado === 'CUMPLE' ? <CheckCircle size={20} /> : e.estado === 'NO_APLICA' ? <ShieldCheck size={20} /> : <AlertTriangle size={20} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{e.id}</span>
                        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">{e.ciclo}</span>
                      </div>
                      <h4 className={`font-bold text-base leading-tight transition-colors ${e.estado === 'CUMPLE' ? 'text-slate-800' : 'text-slate-600'}`}>
                        {e.item}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">{e.estandar}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-black text-slate-800 leading-none">{e.valor.toFixed(1)}%</p>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Valor Ítem</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <button 
                    onClick={() => setEstadoEstandar(e.id, 'CUMPLE')}
                    className={`flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      e.estado === 'CUMPLE' 
                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-200' 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-emerald-200 hover:text-emerald-600'
                    }`}
                  >
                    Cumple
                  </button>
                  <button 
                    onClick={() => setEstadoEstandar(e.id, 'NO_CUMPLE')}
                    className={`flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      e.estado === 'NO_CUMPLE' 
                        ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-200' 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-red-200 hover:text-red-600'
                    }`}
                  >
                    No Cumple
                  </button>
                  <button 
                    onClick={() => setEstadoEstandar(e.id, 'NO_APLICA')}
                    className={`flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      e.estado === 'NO_APLICA' 
                        ? 'bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-200' 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-blue-200 hover:text-blue-600'
                    }`}
                  >
                    No Aplica
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

        {noAplicables.length > 0 && (
          <div className="mt-16 pt-10 border-t border-dashed border-slate-200">
            <div className="flex items-center gap-4 mb-8">
              <h3 className="text-lg font-black text-slate-400 uppercase tracking-widest">Estándares No Aplicables (Perfil {config0312.nombre})</h3>
              <div className="h-px bg-slate-100 flex-1"></div>
            </div>
            
            <div className="grid grid-cols-1 gap-4 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
              {noAplicables.map((e: any) => (
                <div 
                  key={e.id} 
                  onClick={() => setEstadoEstandar(e.id, e.estado === 'CUMPLE' ? 'NO_CUMPLE' : 'CUMPLE')}
                  className={`flex items-center justify-between p-4 border rounded-2xl transition-all cursor-pointer select-none ${e.estado !== 'CUMPLE' ? 'border-amber-200 bg-amber-50/20' : 'border-slate-100 bg-slate-50/50'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${e.estado !== 'CUMPLE' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                      {e.estado !== 'CUMPLE' ? <AlertCircle size={16} /> : <ShieldAlert size={16} />}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-500 block">{e.item}</span>
                      <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">No requerido para su perfil</span>
                    </div>
                  </div>
                  {e.estado !== 'CUMPLE' && (
                    <span className="text-[9px] font-black text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                      {e.estado} (Ignorado)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      <div className="mt-12 p-6 bg-indigo-50 rounded-3xl border border-indigo-100">
        <div className="flex gap-4">
          <BrainCircuit className="text-indigo-600 shrink-0" size={24} />
          <div>
            <h4 className="font-bold text-indigo-900 text-sm mb-1">Análisis del Sistema basado en PHVA</h4>
            <p className="text-xs text-indigo-700 leading-relaxed">
              El modelo Planear-Hacer-Verificar-Actuar garantiza la mejora continua del SG-SST. Según la Resolución 0312 de 2019, si la calificación global es <strong>{valoracion.estado} ({porcentaje}%)</strong>, la empresa debe seguir las acciones: <strong>{valoracion.accion}</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatView = ({ 
  chatMessages, userInput, setUserInput, 
  handleSendMessage, loadingAI 
}: any) => {
  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), [chatMessages]);

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col h-[70vh] max-w-4xl mx-auto overflow-hidden animate-in fade-in duration-500">
      <div className="p-6 bg-slate-900 text-white flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-indigo-500/30 shadow-lg">
            <BrainCircuit size={32} />
          </div>
          <div>
            <p className="font-bold text-xl tracking-tight leading-none">Asistente Consultivo SST ✨</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-indigo-300 uppercase font-black tracking-[0.15em]">Marco Legal Vigente</span>
              </div>
              <div className="h-3 w-px bg-slate-700"></div>
              <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                <FileBadge size={12} className="text-indigo-400" />
                Buscando en: D. 1072 / R. 0312
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/20">
        {chatMessages.map((msg: any, i: number) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] p-5 rounded-3xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-xl shadow-indigo-200' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loadingAI && <Loader2 className="animate-spin text-indigo-600 mx-auto" />}
        <div ref={chatEndRef} />
      </div>
      <div className="p-5 bg-white border-t space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            "¿Qué dice el Decreto 1072 sobre COPASST?",
            "Estándares mínimos para Pymes (Res. 0312)",
            "Obligaciones del empleador en SST",
            "Sanciones por incumplimiento"
          ].map((q) => (
            <button 
              key={q}
              onClick={() => {
                setUserInput(q);
                // Opcional: enviar automáticamente
              }}
              className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-200"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex gap-3 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
              placeholder="Pregunta sobre normativa o procesos..."
              className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm"
            />
          </div>
          <button onClick={handleSendMessage} className="bg-indigo-600 text-white p-4 rounded-2xl shadow-lg active:scale-90 hover:bg-indigo-700 transition-all">
            <Send size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

const AuditorView = ({ 
  empresa, setEmpresa, 
  auditDetails, setAuditDetails, 
  hallazgos, setHallazgos, 
  loadingAI, handleSmartAnalysis, 
  calcularRiesgo, config0312,
  nuevo, setNuevo,
  justificacion, setJustificacion,
  categoria, setCategoria,
  showSuccess, setShowSuccess,
  handleDownloadPlan
}: any) => {

  const [filterDate, setFilterDate] = useState("");
  const [filterCategory, setFilterCategory] = useState("TODOS");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const handleAIAssist = async () => {
    const res = await handleSmartAnalysis(nuevo.peligro, categoria);
    if (res) {
      setNuevo((prev: any) => ({ ...prev, nd: res.nd, ne: res.ne, nc: res.nc }));
      setJustificacion(res.justificacion || "");
    }
  };

  const handleAdd = () => {
    if (!nuevo.peligro) return;
    const nuevoHallazgo = { 
      ...nuevo, 
      categoria, 
      justificacion, 
      id: Date.now(), 
      fecha: new Date().toISOString().split('T')[0], 
      planAI: null 
    };
    setHallazgos((prev: Hallazgo[]) => [nuevoHallazgo, ...prev]);
    setNuevo({ peligro: "", nd: 6, ne: 3, nc: 25 });
    setJustificacion("");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const filteredHallazgos = hallazgos.filter((h: any) => {
    const matchesDate = filterDate ? h.fecha === filterDate : true;
    const matchesCategory = filterCategory !== "TODOS" ? h.categoria === filterCategory : true;
    const matchesSearch = searchQuery 
      ? h.peligro.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (h.justificacion && h.justificacion.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
    return matchesDate && matchesCategory && matchesSearch;
  });

  const totalPages = Math.ceil(filteredHallazgos.length / itemsPerPage);
  const paginatedHallazgos = filteredHallazgos.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filterDate, filterCategory, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Información General de la Auditoría */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <FileSearch className="text-indigo-600" size={20} /> Información General de Auditoría
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase">Empresa</label>
            <input 
              type="text" 
              value={empresa.nombre}
              onChange={e => setEmpresa({...empresa, nombre: e.target.value})}
              className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Nombre de la empresa"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase">Inspector / Auditor</label>
            <input 
              type="text" 
              value={auditDetails.inspector}
              onChange={e => setAuditDetails({...auditDetails, inspector: e.target.value})}
              className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Nombre del auditor"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase">Fecha de Auditoría</label>
            <input 
              type="date" 
              value={auditDetails.fechaAuditoria}
              onChange={e => setAuditDetails({...auditDetails, fechaAuditoria: e.target.value})}
              className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Objetivo</label>
            <input 
              type="text" 
              value={auditDetails.objetivo}
              onChange={e => setAuditDetails({...auditDetails, objetivo: e.target.value})}
              className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Objetivo de la auditoría"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Trabajadores</label>
              <input 
                type="number" 
                value={empresa.trabajadores}
                onChange={e => setEmpresa({...empresa, trabajadores: Number(e.target.value)})}
                className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Riesgo</label>
              <select 
                value={empresa.riesgo}
                onChange={e => setEmpresa({...empresa, riesgo: Number(e.target.value)})}
                className="w-full mt-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              >
                <option value={ClaseRiesgo.I}>I</option>
                <option value={ClaseRiesgo.II}>II</option>
                <option value={ClaseRiesgo.III}>III</option>
                <option value={ClaseRiesgo.IV}>IV</option>
                <option value={ClaseRiesgo.V}>V</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Sparkles className="text-indigo-600" size={20} /> Análisis Inteligente GTC 45
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase">Categoría</label>
              <select 
                value={categoria}
                onChange={e => setCategoria(e.target.value)}
                className="w-full mt-1 p-3 border rounded-xl outline-none"
              >
                <option value="ELECTRICO">Eléctrico</option>
                <option value="ALTURAS">Alturas</option>
                <option value="QUIMICO">Químico</option>
                <option value="ESPACIOS CONFINADOS">Espacios Confinados</option>
                <option value="RUIDO">Ruido</option>
                <option value="ILUMINACION">Iluminación</option>
                <option value="OTRO">Otro / General</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="text-xs font-bold text-slate-500 uppercase flex justify-between items-center">
                <span>Descripción del Hallazgo</span>
                {loadingAI && (
                  <motion.span 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="text-[10px] text-indigo-600 font-black animate-pulse flex items-center gap-1"
                  >
                    <BrainCircuit size={12} /> Sugiriendo niveles GTC 45...
                  </motion.span>
                )}
              </label>
              <div className="flex gap-2 mt-1">
                <input 
                  type="text" 
                  value={nuevo.peligro}
                  onChange={e => setNuevo({...nuevo, peligro: e.target.value})}
                  placeholder="Ej: Personal en bodega manipulando cargas sin faja o técnica..."
                  className="flex-1 p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                <button 
                  onClick={handleAIAssist}
                  disabled={loadingAI || !nuevo.peligro}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20"
                >
                  {loadingAI ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />} Analizar ✨
                </button>
              </div>
            </div>
          </div>
          
          {justificacion && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-xs text-indigo-900 leading-relaxed relative group"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-black uppercase tracking-widest text-[10px] text-indigo-600 flex items-center gap-1">
                  <ShieldCheck size={14} /> Justificación Técnica Legal
                </span>
                <button 
                  onClick={() => setJustificacion(getJustificacionTecnica(categoria, nuevo.nd, nuevo.ne, nuevo.nc))}
                  className="text-[10px] font-black uppercase text-indigo-400 hover:text-indigo-600 transition-colors"
                >
                  Regenerar
                </button>
              </div>
              <div className="whitespace-pre-line italic">
                {justificacion}
              </div>
            </motion.div>
          )}

          <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 transition-opacity ${loadingAI ? 'opacity-50' : 'opacity-100'}`}>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 relative">
              {loadingAI && <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px] rounded-xl z-10 flex items-center justify-center"><Loader2 size={16} className="animate-spin text-indigo-600" /></div>}
              <label className="text-[10px] font-bold text-slate-400 uppercase">Deficiencia (ND)</label>
              <select value={nuevo.nd} onChange={e => setNuevo({...nuevo, nd: Number(e.target.value)})} className="w-full bg-transparent font-bold mt-1 outline-none cursor-pointer">
                <option value={10}>10 - Muy Alto</option>
                <option value={6}>6 - Alto</option>
                <option value={2}>2 - Medio</option>
                <option value={0}>0 - Bajo</option>
              </select>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 relative">
              {loadingAI && <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px] rounded-xl z-10 flex items-center justify-center"><Loader2 size={16} className="animate-spin text-indigo-600" /></div>}
              <label className="text-[10px] font-bold text-slate-400 uppercase">Exposición (NE)</label>
              <select value={nuevo.ne} onChange={e => setNuevo({...nuevo, ne: Number(e.target.value)})} className="w-full bg-transparent font-bold mt-1 outline-none cursor-pointer">
                <option value={4}>4 - Continua</option>
                <option value={3}>3 - Frecuente</option>
                <option value={2}>2 - Ocasional</option>
                <option value={1}>1 - Esporádica</option>
              </select>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 relative">
              {loadingAI && <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px] rounded-xl z-10 flex items-center justify-center"><Loader2 size={16} className="animate-spin text-indigo-600" /></div>}
              <label className="text-[10px] font-bold text-slate-400 uppercase">Consecuencia (NC)</label>
              <select value={nuevo.nc} onChange={e => setNuevo({...nuevo, nc: Number(e.target.value)})} className="w-full bg-transparent font-bold mt-1 outline-none cursor-pointer">
                <option value={100}>100 - Mortal</option>
                <option value={60}>60 - Muy Grave</option>
                <option value={25}>25 - Grave</option>
                <option value={10}>10 - Leve</option>
              </select>
            </div>
            <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 flex flex-col justify-center">
              <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-2 text-center">Cálculo GTC 45 Estimado</label>
              {(() => {
                const r = calcularRiesgo(nuevo.nd, nuevo.ne, nuevo.nc);
                return (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center bg-white/50 px-2 py-1 rounded-lg">
                      <span className="text-[8px] font-bold text-slate-400 uppercase">NP (Probabilidad)</span>
                      <span className="text-[10px] font-black text-indigo-600">{r.np}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white/50 px-2 py-1 rounded-lg">
                      <span className="text-[8px] font-bold text-slate-400 uppercase">NR (Riesgo)</span>
                      <span className="text-[10px] font-black text-indigo-600">{r.nr}</span>
                    </div>
                    <div className={`mt-1 text-center py-1 rounded-lg ${r.color} text-white text-[10px] font-black uppercase tracking-widest shadow-sm`}>
                      Nivel {r.nivel}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          <button 
            onClick={handleAdd} 
            disabled={loadingAI || !nuevo.peligro}
            className="w-full bg-slate-900 text-white p-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50 relative overflow-hidden"
          >
            {showSuccess ? (
              <motion.div 
                initial={{ y: 20 }} 
                animate={{ y: 0 }} 
                className="flex items-center gap-2 text-emerald-400"
              >
                <CheckCircle size={20} /> ¡Agregado con éxito!
              </motion.div>
            ) : (
              <>
                <Plus size={20} /> Registrar en Matriz de Riesgos
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <FileText className="text-indigo-600" size={20} /> Historial de Hallazgos
            </h3>
            <div className="relative w-full md:w-64">
              <FileSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text"
                placeholder="Buscar en hallazgos..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Hallazgos</p>
              <p className="text-xl font-black text-slate-800">{hallazgos.length}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-2xl border border-red-100">
              <p className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-1">Críticos (I)</p>
              <p className="text-xl font-black text-red-600">{hallazgos.filter((h: any) => calcularRiesgo(h.nd, h.ne, h.nc).nivel === 'I').length}</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-2xl border border-orange-100">
              <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-1">Alto Riesgo (II)</p>
              <p className="text-xl font-black text-orange-600">{hallazgos.filter((h: any) => calcularRiesgo(h.nd, h.ne, h.nc).nivel === 'II').length}</p>
            </div>
            <div className="bg-indigo-50 p-3 rounded-2xl border border-indigo-100">
              <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Filtrados</p>
              <p className="text-xl font-black text-indigo-600">{filteredHallazgos.length}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 w-full">
            <div className="flex-1 md:flex-none min-w-[150px]">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Filtrar por Fecha</label>
              <input 
                type="date" 
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="w-full p-2 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex-1 md:flex-none min-w-[150px]">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Filtrar por Categoría</label>
              <select 
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="w-full p-2 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="TODOS">Todas las Categorías</option>
                <option value="ELECTRICO">Eléctrico</option>
                <option value="ALTURAS">Alturas</option>
                <option value="QUIMICO">Químico</option>
                <option value="ESPACIOS CONFINADOS">Espacios Confinados</option>
                <option value="RUIDO">Ruido</option>
                <option value="ILUMINACION">Iluminación</option>
                <option value="OTRO">Otro / General</option>
              </select>
            </div>
            {(filterDate || filterCategory !== "TODOS" || searchQuery) && (
              <button 
                onClick={() => { setFilterDate(""); setFilterCategory("TODOS"); setSearchQuery(""); }}
                className="mt-auto p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                title="Limpiar filtros"
              >
                <Trash2 size={16} /> Limpiar
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto hidden md:block">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Fecha / Categoría</th>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Peligro / Justificación</th>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Resultado (NR)</th>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Nivel Riesgo</th>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Interpretación</th>
                <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedHallazgos.length > 0 ? paginatedHallazgos.map((h: Hallazgo) => {
                const res = calcularRiesgo(h.nd, h.ne, h.nc);
                return (
                  <tr key={h.id} className="border-b hover:bg-slate-50/50 transition-colors group">
                    <td className="p-4 align-top">
                      <div className="flex flex-col gap-1">
                        <span className="bg-white border border-slate-200 text-slate-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest w-fit shadow-sm">{h.categoria}</span>
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <TrendingUp size={10} /> {h.fecha}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 max-w-xs align-top">
                      <p className="font-bold text-slate-900 text-sm mb-1 leading-tight">{h.peligro}</p>
                      {h.justificacion && <p className="text-[10px] text-slate-400 italic leading-snug line-clamp-2 group-hover:line-clamp-none transition-all">{h.justificacion}</p>}
                    </td>
                    <td className="p-4 align-top">
                      <div className="flex flex-col">
                        <span className="font-mono font-black text-slate-700 text-sm">NR: {res.nr}</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase">ND:{h.nd} NE:{h.ne} NC:{h.nc}</span>
                      </div>
                    </td>
                    <td className={`p-4 text-center align-top transition-colors ${
                      res.nivel === 'I' ? 'bg-red-50/50' :
                      res.nivel === 'II' ? 'bg-orange-50/50' :
                      res.nivel === 'III' ? 'bg-amber-50/50' :
                      'bg-emerald-50/50'
                    }`}>
                      <div className="flex flex-col items-center gap-1">
                        <div className={`${res.color} text-white p-2 rounded-2xl shadow-lg shadow-slate-200 flex flex-col items-center min-w-[60px]`}>
                          <span className="text-[8px] font-black uppercase tracking-tighter opacity-80">Nivel</span>
                          <span className="text-lg font-black leading-none">{res.nivel}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center align-top">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border ${
                        res.nivel === 'I' ? 'border-red-200 text-red-600 bg-red-50' :
                        res.nivel === 'II' ? 'border-orange-200 text-orange-600 bg-orange-50' :
                        res.nivel === 'III' ? 'border-amber-200 text-amber-600 bg-amber-50' :
                        'border-emerald-200 text-emerald-600 bg-emerald-50'
                      }`}>
                        {res.aceptabilidad}
                      </span>
                    </td>
                    <td className="p-4 text-center align-top">
                      <button 
                        onClick={() => setHallazgos(hallazgos.filter((x: Hallazgo) => x.id !== h.id))} 
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <FileSearch size={48} className="opacity-20" />
                      <p className="font-bold text-sm">No se encontraron hallazgos con los filtros seleccionados</p>
                      <button 
                        onClick={() => { setFilterDate(""); setFilterCategory("TODOS"); }}
                        className="text-xs text-indigo-600 font-black uppercase tracking-widest hover:underline"
                      >
                        Limpiar Filtros
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Vista de Tarjetas para Móvil */}
        <div className="md:hidden divide-y divide-slate-100">
          {paginatedHallazgos.length > 0 ? paginatedHallazgos.map((h: Hallazgo) => {
            const res = calcularRiesgo(h.nd, h.ne, h.nc);
            return (
              <div key={h.id} className="p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="bg-slate-100 text-slate-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest w-fit">{h.categoria}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{h.fecha}</span>
                  </div>
                  <div className={`${res.color} text-white px-3 py-1 rounded-xl shadow-md flex items-center gap-2`}>
                    <span className="text-[8px] font-black uppercase">Nivel</span>
                    <span className="text-sm font-black">{res.nivel}</span>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm leading-tight mb-1">{h.peligro}</p>
                  {h.justificacion && <p className="text-[10px] text-slate-400 italic line-clamp-3">{h.justificacion}</p>}
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase">Resultado NR</span>
                    <span className="font-mono font-black text-slate-700 text-sm">{res.nr}</span>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border ${
                    res.nivel === 'I' ? 'border-red-200 text-red-600 bg-red-50' :
                    res.nivel === 'II' ? 'border-orange-200 text-orange-600 bg-orange-50' :
                    res.nivel === 'III' ? 'border-amber-200 text-amber-600 bg-amber-50' :
                    'border-emerald-200 text-emerald-600 bg-emerald-50'
                  }`}>
                    {res.aceptabilidad}
                  </span>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={() => setHallazgos(hallazgos.filter((x: Hallazgo) => x.id !== h.id))} 
                    className="flex items-center gap-2 text-red-500 text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl hover:bg-red-50 transition-all"
                  >
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>
            );
          }) : (
            <div className="p-12 text-center text-slate-400">
              <FileSearch size={32} className="mx-auto mb-2 opacity-20" />
              <p className="text-xs font-bold">Sin resultados</p>
            </div>
          )}
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center sm:text-left">
              Mostrando {paginatedHallazgos.length} de {filteredHallazgos.length} hallazgos
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-all"
              >
                <ChevronLeft size={14} />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                    currentPage === i + 1 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-all"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Panel de Planes de Acción Críticos */}
        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
              <ShieldAlert className="text-red-500" size={24} /> Planes de Acción Críticos (I & II)
            </h3>
            <span className="bg-red-100 text-red-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-red-200">
              Prioridad Alta
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hallazgos
              .filter((h: Hallazgo) => {
                const res = calcularRiesgo(h.nd, h.ne, h.nc);
                return (res.nivel === 'I' || res.nivel === 'II') && h.planAI;
              })
              .map((h: Hallazgo) => {
                const res = calcularRiesgo(h.nd, h.ne, h.nc);
                return (
                  <div key={h.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex flex-col gap-1">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest w-fit border ${
                          res.nivel === 'I' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                        }`}>
                          Nivel {res.nivel}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm leading-tight line-clamp-1">{h.peligro}</h4>
                      </div>
                      <button 
                        onClick={() => handleDownloadPlan(h)}
                        className="p-2 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                        title="Descargar Plan de Acción"
                      >
                        <FileDown size={18} />
                      </button>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3 italic">
                        "{h.planAI}"
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Generado por AI ✨</span>
                      <span className="text-[9px] text-slate-400 font-bold">{h.fecha}</span>
                    </div>
                  </div>
                );
              })}
            {hallazgos.filter((h: Hallazgo) => {
              const res = calcularRiesgo(h.nd, h.ne, h.nc);
              return (res.nivel === 'I' || res.nivel === 'II') && h.planAI;
            }).length === 0 && (
              <div className="md:col-span-2 bg-slate-50 p-12 rounded-[2rem] border border-dashed border-slate-200 text-center">
                <BrainCircuit className="mx-auto mb-4 text-slate-300" size={48} />
                <p className="text-slate-400 font-bold text-sm">No hay planes de acción generados para hallazgos críticos.</p>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Usa el Dashboard para generar planes con AI</p>
              </div>
            )}
          </div>
        </div>
    </div>
  </div>
);
};
