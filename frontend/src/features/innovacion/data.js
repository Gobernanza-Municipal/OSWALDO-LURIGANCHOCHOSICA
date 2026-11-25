export const PILARES = [
  { icono: 'bar-chart', titulo: 'Gestión basada en datos', pregunta: '¿Qué decidir primero?', texto: 'Tableros de control, indicadores por eje y revisión periódica de resultados para priorizar la inversión con evidencia.', dato: ['12', 'indicadores clave monitoreados'] },
  { icono: 'layers', titulo: 'Georreferenciación', pregunta: '¿Dónde actuar?', texto: 'Inventario único de obras, riesgos y servicios sobre el territorio, con coordenadas y fichas técnicas actualizadas.', dato: ['100%', 'de obras con ubicación'] },
  { icono: 'smartphone', titulo: 'Servicios digitales', pregunta: '¿Cómo atender mejor?', texto: 'Trámites en línea, atención asistida y canales simples para reducir desplazamientos y tiempos de espera.', dato: ['24', 'trámites digitalizados'] },
  { icono: 'sparkles', titulo: 'IA responsable', pregunta: '¿Cómo innovar con cuidado?', texto: 'Pilotos acotados, con supervisión humana, protección de datos y evaluación de resultados antes de ampliarse.', dato: ['3', 'pilotos en evaluación'] }
];

export const YEARS = [2023, 2024, 2025, 2026];
export const SERIES = {
  tramites: { tab: 'Trámites en línea', titulo: 'Trámites realizados en línea', sub: 'Miles de trámites por año', vals: [3.2, 11.8, 24.5, 38.0], max: 40, step: 10, fmt: (v) => v.toLocaleString('es-PE', { maximumFractionDigits: 1 }) + ' mil', frase: (a, b) => `De ${a} a ${b} al año: los vecinos resuelven cada vez más trámites sin salir de casa.` },
  tiempo: { tab: 'Tiempo de atención', titulo: 'Tiempo promedio de atención', sub: 'Días hábiles por trámite', vals: [12, 9, 6, 4], max: 15, step: 5, fmt: (v) => v.toLocaleString('es-PE') + ' días', frase: (a, b) => `De ${a} a ${b}: una reducción sostenida del tiempo de espera.` },
  satisfaccion: { tab: 'Satisfacción', titulo: 'Satisfacción del vecino', sub: 'Porcentaje de vecinos satisfechos o muy satisfechos', vals: [61, 68, 76, 83], max: 100, step: 25, fmt: (v) => `${v}%`, frase: (a, b) => `De ${a} a ${b}: la percepción del servicio mejora año tras año.` }
};

export const CAPAS = [
  { id: 'obras', nombre: 'Obras', color: '#2D6A4F', info: 'Obras estratégicas ubicadas con coordenadas y ficha técnica.' },
  { id: 'riesgo', nombre: 'Zonas de riesgo', color: '#B91C1C', info: 'Zonas expuestas a huaicos o deslizamientos, para priorizar la prevención.' },
  { id: 'servicios', nombre: 'Servicios', color: '#1D4ED8', info: 'Centros de salud, colegios y locales municipales para medir cobertura.' },
  { id: 'poblacion', nombre: 'Densidad de población', color: '#D97706', info: 'Concentración de vecinos para dirigir la inversión donde más se necesita.' }
];

export const IA_USOS = [
  { nivel: 'En uso', titulo: 'Priorización de obras con análisis de datos', texto: 'Modelos simples que combinan riesgo, población y brechas para ordenar la cartera de inversión.' },
  { nivel: 'En uso', titulo: 'Resumen y redacción de documentos', texto: 'Apoyo al equipo administrativo para resumir expedientes, siempre con revisión humana.' },
  { nivel: 'Piloto', titulo: 'Asistente virtual de trámites', texto: 'Responde preguntas frecuentes sobre requisitos y plazos y orienta al vecino hacia el canal adecuado.' },
  { nivel: 'Piloto', titulo: 'Clasificación de reportes ciudadanos', texto: 'Agrupa y deriva reportes de alumbrado, limpieza o seguridad al área responsable.' },
  { nivel: 'Exploración', titulo: 'Alertas tempranas con datos combinados', texto: 'Estudio de datos de caudal y lluvias, en coordinación con las entidades técnicas competentes.' },
  { nivel: 'Exploración', titulo: 'Detección de puntos críticos de residuos', texto: 'Análisis de rutas y reportes para optimizar el recojo y la limpieza pública.' }
];
export const NIVEL_CLS = { 'En uso': 'bg-emerald-100 text-emerald-900', Piloto: 'bg-amber-100 text-amber-900', Exploración: 'bg-slate-200 text-slate-800' };

export const RUTA = [
  { id: 'consolidar', tab: 'Consolidar', plazo: '0 a 6 meses', items: [['Inventario único de obras', 'Publicar el catálogo de obras con coordenadas y fichas actualizadas.'], ['Tablero de gestión interno', 'Unificar indicadores de cada área en un mismo panel mensual.'], ['Guía de uso responsable de IA', 'Aprobar reglas internas y capacitar a los equipos.']] },
  { id: 'escalar', tab: 'Escalar', plazo: '6 a 18 meses', items: [['Más trámites en línea', 'Digitalizar los trámites de mayor demanda y simplificar requisitos.'], ['Datos abiertos', 'Liberar conjuntos de datos en formatos reutilizables.'], ['Atención asistida en barrios', 'Módulos itinerantes para quienes tienen menos acceso digital.']] },
  { id: 'transformar', tab: 'Transformar', plazo: '18 meses en adelante', items: [['Alerta temprana integrada', 'Integrar datos de monitoreo con protocolos comunitarios de respuesta.'], ['Planificación territorial con datos', 'Usar el análisis geográfico en cada nuevo plan de inversión.'], ['Gobierno abierto permanente', 'Rendición de cuentas continua con indicadores públicos en línea.']] }
];
