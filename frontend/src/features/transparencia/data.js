export const SECTORES = [
  { id: 'infraestructura', nombre: 'Infraestructura y Obras', color: '#2E9E5B' },
  { id: 'seguridad', nombre: 'Seguridad Ciudadana', color: '#1D4ED8' },
  { id: 'desarrollo-humano', nombre: 'Desarrollo Humano y Educación', color: '#D97706' },
  { id: 'riesgos', nombre: 'Gestión de Riesgos y Sostenibilidad', color: '#B91C1C' },
  { id: 'modernizacion', nombre: 'Modernización Digital', color: '#7E22CE' },
  { id: 'espacios-publicos', nombre: 'Espacios Públicos', color: '#0E9AA7' }
];

export const ANIOS = ['2023', '2024', '2025', '2026*'];

export const MONTO = {
  infraestructura: [14, 24, 27, 18.3],
  seguridad: [5, 10, 11, 8.3],
  'desarrollo-humano': [4, 8, 10, 7.4],
  riesgos: [8, 14, 17, 10],
  modernizacion: [2, 5, 7, 5.6],
  'espacios-publicos': [5, 10, 10, 4.4]
};

export const PCT = {
  infraestructura: [82, 88, 92, 90],
  seguridad: [86, 90, 94, 93],
  'desarrollo-humano': [88, 91, 95, 94],
  riesgos: [80, 87, 92, 91],
  modernizacion: [90, 93, 96, 95],
  'espacios-publicos': [85, 89, 93, 92]
};

export const DOCS = [
  { id: 'cierre', tipo: 'Informe de cierre', titulo: 'Informe de cierre de gestión 2023–2026', anio: 2026, paginas: null, tamano: null, estado: 'En elaboración', href: 'assets/docs/informe-cierre-2023-2026.pdf', destacado: true, resumen: 'Balance integral de la gestión: obras, inversión, resultados por eje y lecciones aprendidas. Se publicará al término del periodo.' },
  { id: 'm2025', tipo: 'Memoria anual', titulo: 'Memoria anual de gestión 2025', anio: 2025, paginas: 96, tamano: '6.1 MB', estado: 'Disponible', href: 'assets/docs/memoria-2025.pdf' },
  { id: 'm2024', tipo: 'Memoria anual', titulo: 'Memoria anual de gestión 2024', anio: 2024, paginas: 88, tamano: '5.4 MB', estado: 'Disponible', href: 'assets/docs/memoria-2024.pdf' },
  { id: 'm2023', tipo: 'Memoria anual', titulo: 'Memoria anual de gestión 2023', anio: 2023, paginas: 74, tamano: '4.8 MB', estado: 'Disponible', href: 'assets/docs/memoria-2023.pdf' },
  { id: 'm2026', tipo: 'Memoria anual', titulo: 'Memoria anual de gestión 2026', anio: 2026, paginas: null, tamano: null, estado: 'En elaboración', href: 'assets/docs/memoria-2026.pdf' },
  { id: 'r2025', tipo: 'Rendición de cuentas', titulo: 'Informe de rendición de cuentas a la ciudadanía 2025', anio: 2025, paginas: 42, tamano: '3.2 MB', estado: 'Disponible', href: 'assets/docs/rendicion-cuentas-2025.pdf' },
  { id: 'r2024', tipo: 'Rendición de cuentas', titulo: 'Informe de rendición de cuentas a la ciudadanía 2024', anio: 2024, paginas: 38, tamano: '2.9 MB', estado: 'Disponible', href: 'assets/docs/rendicion-cuentas-2024.pdf' },
  { id: 'r2023', tipo: 'Rendición de cuentas', titulo: 'Informe de rendición de cuentas a la ciudadanía 2023', anio: 2023, paginas: 34, tamano: '2.6 MB', estado: 'Disponible', href: 'assets/docs/rendicion-cuentas-2023.pdf' },
  { id: 'p2325', tipo: 'Presupuesto', titulo: 'Reporte de ejecución presupuestal por sector 2023–2025', anio: 2025, paginas: 28, tamano: '1.8 MB', estado: 'Disponible', href: 'assets/docs/ejecucion-presupuestal-2023-2025.pdf' }
];

export const FUENTES = [
  { nombre: 'Consulta Amigable (MEF)', texto: 'Seguimiento de la ejecución presupuestal de cada entidad pública: presupuesto asignado, devengado y avance.', url: 'https://apps5.mineco.gob.pe/', cta: 'Abrir Consulta Amigable' },
  { nombre: 'Portal de Transparencia Estándar', texto: 'Información sobre el uso de recursos públicos y la gestión institucional de las entidades del Estado.', url: 'https://www.gob.pe/7379-consultar-informacion-de-transparencia', cta: 'Ver en gob.pe' },
  { nombre: 'Infobras (Contraloría)', texto: 'Estado y nivel de avance de las obras públicas en todo el país, con fichas por obra.', url: 'https://infobras.contraloria.gob.pe/', cta: 'Abrir Infobras' },
  { nombre: 'Invierte.pe', texto: 'Sistema de seguimiento y consulta de inversiones públicas: proyectos registrados y su ejecución.', url: '', cta: '' }
];

export const GLOSARIO = [
  ['PIA — Presupuesto Institucional de Apertura', 'Es el presupuesto con el que la entidad inicia el año, aprobado antes de que comience el ejercicio.'],
  ['PIM — Presupuesto Institucional Modificado', 'Es el presupuesto vigente después de las modificaciones del año (transferencias, créditos suplementarios, etc.). Es la base para medir la ejecución.'],
  ['Devengado', 'Es el momento en que se reconoce la obligación de pago, una vez verificado que el bien, servicio u obra fue recibido o avanzó conforme a lo contratado.'],
  ['Ejecución (%)', 'Se calcula dividiendo el gasto devengado entre el PIM. Un 90 % significa que de cada 100 soles asignados, 90 ya se ejecutaron.']
];
