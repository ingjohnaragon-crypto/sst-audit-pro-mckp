/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum NivelDeficiencia {
  MUY_ALTO = 10,
  ALTO = 6,
  MEDIO = 2,
  BAJO = 0
}

export enum NivelExposicion {
  CONTINUA = 4,
  FRECUENTE = 3,
  OCASIONAL = 2,
  ESPORADICA = 1
}

export enum NivelConsecuencia {
  MORTAL = 100,
  MUY_GRAVE = 60,
  GRAVE = 25,
  LEVE = 10
}

export interface ResultadoEvaluacion {
  np: number;
  nr: number;
  interpretacionP: string;
  nivelRiesgo: 'I' | 'II' | 'III' | 'IV';
  aceptabilidad: string;
  color: string;
  alerta: boolean;
}

export interface Hallazgo {
  peligro: string;
  nd: number;
  ne: number;
  nc: number;
}

export const getInterpretacionNP = (np: number): string => {
  if (np >= 24) return "Muy Alto (MA)";
  if (np >= 10) return "Alto (A)";
  if (np >= 6) return "Medio (M)";
  return "Bajo (B)";
};

export const getAceptabilidad = (nr: number): { nivel: 'I' | 'II' | 'III' | 'IV', texto: string, color: string, alerta: boolean } => {
  if (nr >= 600) {
    return {
      nivel: 'I',
      texto: "No Aceptable (Situación crítica, intervención inmediata)",
      color: "bg-red-500",
      alerta: true
    };
  }
  if (nr >= 150) {
    return {
      nivel: 'II',
      texto: "No Aceptable o Aceptable con control específico",
      color: "bg-orange-500",
      alerta: false
    };
  }
  if (nr >= 40) {
    return {
      nivel: 'III',
      texto: "Aceptable (Mejorable)",
      color: "bg-yellow-500",
      alerta: false
    };
  }
  return {
    nivel: 'IV',
    texto: "Aceptable",
    color: "bg-green-500",
    alerta: false
  };
};

export const getAccionSugerida = (nivel: 'I' | 'II' | 'III' | 'IV'): string[] => {
  switch (nivel) {
    case 'I':
      return [
        "Eliminación: Suprimir el peligro de raíz si es técnica y económicamente viable.",
        "Sustitución: Reemplazar procesos o sustancias peligrosas por unas de menor riesgo.",
        "Ingeniería: Implementar guardas, barreras o sistemas de ventilación.",
        "Administrativos: Señalización, advertencias y capacitación intensiva.",
        "EPP: Uso obligatorio de elementos de protección personal certificados."
      ];
    case 'II':
      return [
        "Sustitución: Evaluar alternativas menos riesgosas.",
        "Ingeniería: Reforzar resguardos y controles técnicos.",
        "Administrativos: Procedimientos de trabajo seguro y supervisión.",
        "EPP: Dotación completa y seguimiento al uso."
      ];
    case 'III':
      return [
        "Administrativos: Capacitación periódica y manuales de funciones.",
        "EPP: Mantenimiento de equipos de protección."
      ];
    case 'IV':
      return [
        "Seguimiento: Mantener las medidas de control actuales.",
        "Cultura: Fomentar el autocuidado."
      ];
  }
};

export enum ClaseRiesgo {
  I = 1,
  II = 2,
  III = 3,
  IV = 4,
  V = 5
}

export type EstadoCumplimiento = "CUMPLE" | "NO_CUMPLE" | "NO_APLICA";

export interface Estandar0312 {
  id: string;
  ciclo: string;
  estandar: string;
  item: string;
  valor: number;
  peso: number;
  estado: EstadoCumplimiento;
  perfil: 7 | 21 | 62;
}

export interface Empresa {
  nombre: string;
  trabajadores: number;
  riesgo: ClaseRiesgo;
  sector: string;
  nit: string;
}

export interface Hallazgo {
  id: number;
  categoria: string;
  peligro: string;
  nd: number;
  ne: number;
  nc: number;
  fecha: string;
  planAI: string | null;
  justificacion?: string;
}

export const ESTANDARES_BASE: Estandar0312[] = [
  // RECURSOS (10%)
  { id: "1.1.1", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Responsable del Sistema de Gestión de Seguridad y Salud en el Trabajo SG SST", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 7 },
  { id: "1.1.2", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Responsabilidades en el Sistema de Gestión de Seguridad y Salud en el Trabajo – SG SST", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 62 },
  { id: "1.1.3", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Asignación de recursos para el Sistema de Gestión en Seguridad y Salud en el Trabajo – SG SST", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 62 },
  { id: "1.1.4", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Afiliación al Sistema General de Riesgos Laborales", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 7 },
  { id: "1.1.5", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Pago de pensión trabajadores alto riesgo", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 62 },
  { id: "1.1.6", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Conformación COPASST", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 21 },
  { id: "1.1.7", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Capacitación COPASST", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 21 },
  { id: "1.1.8", ciclo: "RECURSOS", estandar: "Recursos financieros, técnicos, humanos", item: "Conformación Comité de Convivencia", valor: 0.5, peso: 4, estado: "CUMPLE", perfil: 21 },
  
  { id: "1.2.1", ciclo: "RECURSOS", estandar: "Capacitación en el SG-SST", item: "Programa Capacitación promoción y prevención PYP", valor: 2, peso: 6, estado: "CUMPLE", perfil: 7 },
  { id: "1.2.2", ciclo: "RECURSOS", estandar: "Capacitación en el SG-SST", item: "Capacitación, Inducción y Reinducción en SG-SST", valor: 2, peso: 6, estado: "CUMPLE", perfil: 62 },
  { id: "1.2.3", ciclo: "RECURSOS", estandar: "Capacitación en el SG-SST", item: "Responsables del SG-SST con curso virtual de 50 horas", valor: 2, peso: 6, estado: "CUMPLE", perfil: 62 },

  // I. PLANEAR (15%)
  { id: "2.1.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Política del SG-SST firmada, fechada y comunicada al COPASST", valor: 1, peso: 15, estado: "CUMPLE", perfil: 21 },
  { id: "2.2.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Objetivos definidos, claros, medibles, con metas, documentados", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.3.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Evaluación e identificación de prioridades", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.4.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Plan Anual que identifica objetivos, metas, responsabilidad, recursos", valor: 2, peso: 15, estado: "CUMPLE", perfil: 7 },
  { id: "2.5.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Archivo o retención documental del SG-SST", valor: 2, peso: 15, estado: "CUMPLE", perfil: 21 },
  { id: "2.6.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Rendición sobre el desempeño", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.7.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Matriz legal", valor: 2, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.8.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Mecanismos de comunicación, auto reporte en SG-SST", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.9.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Identificación, evaluación, para adquisición de productos y servicios", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.10.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Evaluación y selección de proveedores y contratistas", valor: 2, peso: 15, estado: "CUMPLE", perfil: 62 },
  { id: "2.11.1", ciclo: "I. PLANEAR", estandar: "Gestión Integral del SG-SST", item: "Evaluación del impacto de cambios internos y externos", valor: 1, peso: 15, estado: "CUMPLE", perfil: 62 },

  // II. HACER (60%)
  // GESTIÓN DE LA SALUD (20%)
  { id: "3.1.1", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Descripción sociodemográfica y diagnóstico de condiciones de salud", valor: 1, peso: 20, estado: "CUMPLE", perfil: 21 },
  { id: "3.1.2", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Actividades de Promoción y Prevención en Salud", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.1.3", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Información al médico de los perfiles de cargo", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.1.4", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Realización de los exámenes médicos ocupacionales", valor: 1, peso: 20, estado: "CUMPLE", perfil: 7 },
  { id: "3.1.5", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Custodia de Historias Clínicas", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.1.6", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Restricciones y recomendaciones médico laborales", valor: 1, peso: 20, estado: "CUMPLE", perfil: 21 },
  { id: "3.1.7", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Estilos de vida y entornos saludables", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.1.8", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Agua potable, servicios sanitarios y disposición de basuras", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.1.9", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Eliminación adecuada de residuos sólidos, líquidos o gaseosos", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  
  { id: "3.2.1", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Reporte de los accidentes de trabajo y enfermedad laboral", valor: 2, peso: 20, estado: "CUMPLE", perfil: 21 },
  { id: "3.2.2", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Investigación de Accidentes, Incidentes y Enfermedad Laboral", valor: 2, peso: 20, estado: "CUMPLE", perfil: 21 },
  { id: "3.2.3", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Registro y análisis estadístico de Incidentes, Accidentes y Enfermedad Laboral", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  
  { id: "3.3.1", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición de la frecuencia de la accidentalidad", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.3.2", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición de la severidad de la accidentalidad", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.3.3", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición de la mortalidad por Accidente de Trabajo", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.3.4", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición de la prevalencia de Enfermedad Laboral", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.3.5", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición de la incidencia de Enfermedad Laboral", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },
  { id: "3.3.6", ciclo: "II. HACER", estandar: "Gestión de la Salud", item: "Medición del ausentismo por causa médica", valor: 1, peso: 20, estado: "CUMPLE", perfil: 62 },

  // GESTIÓN DE PELIGROS Y RIESGOS (30%)
  { id: "4.1.1", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Metodología para la identificación de peligros, evaluación y valoración de los riesgos", valor: 4, peso: 30, estado: "CUMPLE", perfil: 7 },
  { id: "4.1.2", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Identificación de peligros con participación de todos los niveles de la empresa", valor: 4, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.1.3", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Identificación de sustancias catalogadas como carcinógenas o con toxicidad aguda", valor: 3, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.1.4", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Realización mediciones ambientales, químicos, físicos y biológicos", valor: 4, peso: 30, estado: "CUMPLE", perfil: 62 },
  
  { id: "4.2.1", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Implementación de medidas de prevención y control de peligros/riesgos identificados", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 7 },
  { id: "4.2.2", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Verificación de aplicación de medidas de prevención y control por parte de los trabajadores", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.2.3", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Elaboración de procedimientos, instructivos, fichas, protocolos", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.2.4", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Realización de inspecciones sistemáticas a las instalaciones, maquinaria o equipos con COPASST", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.2.5", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Mantenimiento periódico de instalaciones, equipos, máquinas, herramientas", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 62 },
  { id: "4.2.6", ciclo: "II. HACER", estandar: "Gestión de Peligros y Riesgos", item: "Entrega de Elementos de Protección Personal EPP, se verifica con contratistas", valor: 2.5, peso: 30, estado: "CUMPLE", perfil: 21 },

  // GESTIÓN DE AMENAZAS (10%)
  { id: "5.1.1", ciclo: "II. HACER", estandar: "Gestión de Amenazas", item: "Se cuenta con el Plan de Prevención y Preparación ante emergencias", valor: 5, peso: 10, estado: "CUMPLE", perfil: 21 },
  { id: "5.1.2", ciclo: "II. HACER", estandar: "Gestión de Amenazas", item: "Brigada de prevención conformada, capacitada y dotada", valor: 5, peso: 10, estado: "CUMPLE", perfil: 21 },

  // III. VERIFICAR (5%)
  { id: "6.1.1", ciclo: "III. VERIFICAR", estandar: "Verificación del SG-SST", item: "Definición de indicadores del SG-SST de acuerdo con las condiciones de la empresa", valor: 1.25, peso: 5, estado: "CUMPLE", perfil: 62 },
  { id: "6.1.2", ciclo: "III. VERIFICAR", estandar: "Verificación del SG-SST", item: "Las empresa adelanta auditoría por lo menos una vez al año", valor: 1.25, peso: 5, estado: "CUMPLE", perfil: 62 },
  { id: "6.1.3", ciclo: "III. VERIFICAR", estandar: "Verificación del SG-SST", item: "Revisión anual por la alta dirección, resultados y alcance de la auditoría", valor: 1.25, peso: 5, estado: "CUMPLE", perfil: 21 },
  { id: "6.1.4", ciclo: "III. VERIFICAR", estandar: "Verificación del SG-SST", item: "Planificar auditoría con el COPASST", valor: 1.25, peso: 5, estado: "CUMPLE", perfil: 62 },

  // IV. ACTUAR (10%)
  { id: "7.1.1", ciclo: "IV. ACTUAR", estandar: "Mejoramiento", item: "Definir acciones preventivas y correctivas con base en los resultados del SG-SST", valor: 2.5, peso: 10, estado: "CUMPLE", perfil: 62 },
  { id: "7.1.2", ciclo: "IV. ACTUAR", estandar: "Mejoramiento", item: "Acciones de mejora conforme a revisión de la alta dirección", valor: 2.5, peso: 10, estado: "CUMPLE", perfil: 62 },
  { id: "7.1.3", ciclo: "IV. ACTUAR", estandar: "Mejoramiento", item: "Acciones de mejora con base en investigaciones de accidentes de trabajo y enfermedades laborales", valor: 2.5, peso: 10, estado: "CUMPLE", perfil: 62 },
  { id: "7.1.4", ciclo: "IV. ACTUAR", estandar: "Mejoramiento", item: "Elaboración Plan de Mejoramiento e implementación de medidas y acciones correctivas solicitadas por autoridades y ARL", valor: 2.5, peso: 10, estado: "CUMPLE", perfil: 62 },
];

export interface PlanAccionEspecifico {
  norma: string;
  detalle: string;
  estandar0312: string;
  advertencia0312: string;
  controles: {
    eliminacion: string;
    ingenieria: string;
    administrativo: string;
    epp: string;
  };
}

export const getNumeroEstandares = (numTrabajadores: number, claseRiesgo: ClaseRiesgo): 7 | 21 | 62 => {
  if (claseRiesgo >= ClaseRiesgo.IV) return 62;
  if (numTrabajadores > 50) return 62;
  if (numTrabajadores >= 11) return 21;
  return 7;
};

export const getEstandar0312 = (numEstandares: number, tipoPeligro: string): string => {
  if (numEstandares === 7) {
    return "Ítem 5 (Identificación de peligros) e Ítem 6 (Medidas de prevención y control)";
  } else if (numEstandares === 21) {
    return "Ítem 14 (Identificación de peligros) e Ítem 15 (Mantenimiento y controles)";
  } else {
    return "Ítem 4.1.1 (Metodología ID Peligros) e Ítem 4.2.1 (Implementación de medidas de control)";
  }
};

export const getPlanAccionEspecifico = (tipoPeligro: string, numEstandares: number = 62): PlanAccionEspecifico => {
  const normasEspecificas: Record<string, { norma: string, detalle: string, controles: string[] }> = {
    "ELECTRICO": {
      "norma": "Reglamento Técnico de Instalaciones Eléctricas (RETIE)",
      "detalle": "Cumplir con distancias de seguridad, uso de materiales certificados y protocolos de enclavamiento/etiquetado (LOTO).",
      "controles": ["Aislamiento de partes activas", "Interrupción automática de alimentación", "Uso de EPP dieléctrico ASTM F1506"]
    },
    "ALTURAS": {
      "norma": "Resolución 4272 de 2021",
      "detalle": "Garantizar sistemas de protección contra caídas (pasivos y activos) y certificación de formación vigente.",
      "controles": ["Líneas de vida certificadas", "Uso de arnés de cuerpo completo", "Coordinador de alturas en sitio"]
    },
    "QUIMICO": {
      "norma": "Sistema Globalmente Armonizado (SGA) - Decreto 1496 de 2018",
      "detalle": "Etiquetado conforme al SGA y disponibilidad de Fichas de Datos de Seguridad (FDS) actualizadas.",
      "controles": ["Ventilación localizada", "Sustitución de sustancias cancerígenas", "Duchas de emergencia"]
    },
    "ESPACIOS CONFINADOS": {
      "norma": "Resolución 0491 de 2020",
      "detalle": "Monitoreo atmosférico previo al ingreso y vigía permanente.",
      "controles": ["Pruebas de explosividad", "Sistemas de ventilación forzada", "Plan de rescate específico"]
    },
    "RUIDO": {
      "norma": "Resolución 8321 de 1983",
      "detalle": "Protección y conservación de la audición de los trabajadores por emisión de ruido.",
      "controles": ["Encapsulamiento de fuentes", "Cabinas de aislamiento", "Protectores auditivos de inserción o copa"]
    },
    "ILUMINACION": {
      "norma": "Reglamento Técnico de Iluminación y Alumbrado Público (RETILAP)",
      "detalle": "Garantizar niveles de luxometría adecuados según la tarea visual.",
      "controles": ["Mantenimiento de luminarias", "Uso de luz natural", "Lámparas de tarea específicas"]
    }
  };

  const upperTipo = tipoPeligro.toUpperCase();
  const ref = Object.keys(normasEspecificas).find(k => upperTipo.includes(k)) 
    ? normasEspecificas[Object.keys(normasEspecificas).find(k => upperTipo.includes(k))!]
    : {
        "norma": "Decreto 1072 de 2015",
        "detalle": "Aplicar medidas de prevención y control de peligros según el Artículo 2.2.4.6.24.",
        "controles": ["Controles de ingeniería generales", "Señalización y advertencia", "EPP básico certificado"]
      };

  return {
    norma: ref.norma,
    detalle: ref.detalle,
    estandar0312: getEstandar0312(numEstandares, tipoPeligro),
    advertencia0312: "¡ALERTA! El incumplimiento de este estándar mínimo de la Res. 0312 de 2019 reducirá el puntaje de su autoevaluación anual ante el Ministerio del Trabajo, pudiendo generar sanciones y planes de mejora obligatorios.",
    controles: {
      eliminacion: "Evaluar según proceso operativo.",
      ingenieria: ref.controles[0],
      administrativo: "Capacitación específica y señalización.",
      epp: ref.controles[ref.controles.length - 1]
    }
  };
};

export const getCitaDecreto = (nivel: 'I' | 'II' | 'III' | 'IV'): string => {
  if (nivel === 'I') {
    return "Incumplimiento grave según Decreto 1072 de 2015, Artículo 2.2.4.6.15 (Identificación de peligros, evaluación y valoración de los riesgos) y Artículo 2.2.4.6.24 (Medidas de prevención y control). Se requiere acción inmediata para evitar sanciones administrativas y riesgos a la vida.";
  }
  return "Referencia: Decreto 1072 de 2015, Artículo 2.2.4.6.16 (Evaluación inicial del sistema de gestión de la seguridad y salud en el trabajo).";
};

export interface Valoracion0312 {
  puntaje: string;
  estado: string;
  accion: string;
  color: string;
  criterio: string;
}

export const getValoracion0312 = (puntaje: number): Valoracion0312 => {
  let estado = "";
  let accion = "";
  let color = "";

  if (puntaje < 60) {
    estado = "CRÍTICO";
    accion = "Enviar plan de mejoramiento a la ARL. Reportar a la Dirección Territorial del Ministerio.";
    color = "text-red-600";
  } else if (puntaje <= 85) {
    estado = "MODERADAMENTE ACEPTABLE";
    accion = "Realizar plan de mejoramiento y enviar reporte a la ARL.";
    color = "text-yellow-600";
  } else {
    estado = "ACEPTABLE";
    accion = "Mantener los estándares y continuar con el ciclo PHVA.";
    color = "text-green-600";
  }

  return {
    puntaje: `${puntaje}%`,
    estado,
    accion,
    color,
    criterio: "Resolución 0312 de 2019, Artículo 28"
  };
};

export const getJustificacionTecnica = (categoria: string, nd: number, ne: number, nc: number): string => {
  const np = nd * ne;
  const nr = np * nc;
  const aceptabilidad = getAceptabilidad(nr);
  
  const deficiencia = nd === 10 ? "Muy Alto" : nd === 6 ? "Alto" : nd === 2 ? "Medio" : "Bajo";
  const exposicion = ne === 4 ? "Continua" : ne === 3 ? "Frecuente" : ne === 2 ? "Ocasional" : "Esporádica";
  const consecuencia = nc === 100 ? "Mortal" : nc === 60 ? "Muy Grave" : nc === 25 ? "Grave" : "Leve";

  return `Evaluación técnica bajo GTC 45: El peligro de tipo ${categoria} presenta una deficiencia ${deficiencia} (${nd}) con exposición ${exposicion} (${ne}). El impacto potencial se valora como ${consecuencia} (${nc}), resultando en un Nivel de Riesgo ${aceptabilidad.nivel} (${aceptabilidad.texto}). Según el Decreto 1072 de 2015, Artículos 2.2.4.6.15 y 2.2.4.6.24, es imperativo aplicar controles de ingeniería y administrativos para mitigar esta condición y asegurar el cumplimiento del SG-SST.`;
};

export interface DocumentoSST {
  id: string;
  nombre: string;
  fase: "PLANEAR" | "HACER" | "VERIFICAR" | "ACTUAR";
  obligatorio: boolean;
  descripcion: string;
  estado: "PENDIENTE" | "CARGADO" | "REVISADO";
  fechaCarga?: string;
  url?: string;
}

export const DOCUMENTOS_BASE: DocumentoSST[] = [
  { id: "DOC-001", nombre: "Política de SST", fase: "PLANEAR", obligatorio: true, descripcion: "Documento firmado por el representante legal.", estado: "PENDIENTE" },
  { id: "DOC-002", nombre: "Matriz de Riesgos (GTC 45)", fase: "PLANEAR", obligatorio: true, descripcion: "Identificación de peligros y valoración de riesgos.", estado: "PENDIENTE" },
  { id: "DOC-003", nombre: "Plan de Trabajo Anual", fase: "PLANEAR", obligatorio: true, descripcion: "Cronograma de actividades del SG-SST.", estado: "PENDIENTE" },
  { id: "DOC-004", nombre: "Programa de Capacitación", fase: "PLANEAR", obligatorio: true, descripcion: "Temas, fechas y responsables de formación.", estado: "PENDIENTE" },
  { id: "DOC-005", nombre: "Registros de Entrega de EPP", fase: "HACER", obligatorio: true, descripcion: "Evidencia de entrega de elementos de protección.", estado: "PENDIENTE" },
  { id: "DOC-006", nombre: "Actas de COPASST / Vigía", fase: "HACER", obligatorio: true, descripcion: "Reuniones mensuales y seguimiento.", estado: "PENDIENTE" },
  { id: "DOC-007", nombre: "Reportes de Accidentes (FURAT)", fase: "HACER", obligatorio: true, descripcion: "Investigación y reporte de eventos.", estado: "PENDIENTE" },
  { id: "DOC-008", nombre: "Indicadores de Gestión", fase: "VERIFICAR", obligatorio: true, descripcion: "Frecuencia, severidad y mortalidad.", estado: "PENDIENTE" },
  { id: "DOC-009", nombre: "Informe de Auditoría Interna", fase: "VERIFICAR", obligatorio: true, descripcion: "Verificación anual del sistema.", estado: "PENDIENTE" },
  { id: "DOC-010", nombre: "Plan de Mejora", fase: "ACTUAR", obligatorio: true, descripcion: "Acciones correctivas y preventivas.", estado: "PENDIENTE" },
];

export interface TareaPlanAnual {
  id: string;
  actividad: string;
  meses: number[]; // 1-12
  responsable: string;
}
