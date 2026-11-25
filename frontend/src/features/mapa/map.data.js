export const MAP_CENTRO = [-11.96, -76.80];

export const MAP_CATS = {
  infraestructura: { titulo: 'Infraestructura y Conectividad', color: '#265813', icono: 'road' },
  seguridad: { titulo: 'Seguridad Ciudadana', color: '#1D4ED8', icono: 'shield' },
  'desarrollo-humano': { titulo: 'Desarrollo Humano y Educación', color: '#D97706', icono: 'users' },
  riesgos: { titulo: 'Gestión de Riesgos y Sostenibilidad', color: '#B91C1C', icono: 'mountain' },
  modernizacion: { titulo: 'Modernización Digital', color: '#7E22CE', icono: 'cpu' },
  'espacios-publicos': { titulo: 'Espacios Públicos', color: '#649552', icono: 'tree' }
};

export const MAP_OBRAS = [
  {
    id: 1, nombre: 'Construcción del Nuevo Puente La Capitana', eje: 'infraestructura', anio: 2026, sector: 'Huachipa',
    lat: -11.9867, lng: -76.9245, inversion: 34.5, benef: '300,000+', estado: 'En ejecución',
    ubicacionExacta: 'Cruce Quebrada Huaycoloro, Av. La Capitana — conexión directa a Autopista Ramiro Prialé, Huachipa',
    fechaInauguracion: 'Inicio de obra y desvío: 31 de agosto de 2026 (entrega definitiva 2026)',
    razonObra: 'Reemplazar una estructura vulnerable y eliminar el cuello de botella vehicular hacia Ramiro Prialé mediante un puente definitivo de 50 m, aisladores sísmicos, 32 sumideros y pilotes de 18 m (EMAPE / MML).',
    foto: 'assets/canva_media/imagenes/img_08_1120x630.png',
    resumen: 'Puente definitivo de 50 m, 2 carriles, veredas de 1.80 m, aisladores sísmicos y 32 sumideros sobre quebrada Huaycoloro.'
  },
  {
    id: 2, nombre: 'Puente Modular Cantuta (Doble Vía)', eje: 'infraestructura', anio: 2026, sector: 'Chosica Cercado',
    lat: -11.9515, lng: -76.7020, inversion: 4.8, benef: '25,000', estado: 'En ejecución',
    ubicacionExacta: 'Altura del Puente Caracol, acceso principal a la UNE Enrique Guzmán y Valle (La Cantuta)',
    fechaInauguracion: 'Instalación programada: segundo semestre 2026 (convenio EMAPE)',
    razonObra: 'Agilizar el cruce diario de miles de estudiantes universitarios, docentes y vecinos de Chosica Cercado que sufrían congestión en horas punta.',
    foto: 'assets/canva_media/imagenes/img_09_1076x717.png',
    resumen: 'Puente modular de doble vía hacia la Universidad La Cantuta con apoyo técnico de EMAPE.'
  },
  {
    id: 3, nombre: 'Puente Modular Vallecito (Doble Vía)', eje: 'infraestructura', anio: 2026, sector: 'El Cuadro',
    lat: -11.9750, lng: -76.7620, inversion: 4.2, benef: '30,000', estado: 'En ejecución',
    ubicacionExacta: 'Sector El Cuadro, cerca del puente Morón / Girasoles — eje interdistrital Chosica–Chaclacayo',
    fechaInauguracion: 'Instalación programada: segundo semestre 2026 (convenio EMAPE)',
    razonObra: 'Crear una ruta alterna de doble vía que conecte Lurigancho-Chosica con Chaclacayo y reduzca los tiempos de traslado por la Carretera Central.',
    foto: 'assets/canva_media/imagenes/img_09_1076x717.png',
    resumen: 'Estructura modular de doble vía que interconecta Lurigancho-Chosica y Chaclacayo.'
  },
  {
    id: 4, nombre: 'Puente Modular Santa Clara / Santa Rosa (Doble Vía)', eje: 'infraestructura', anio: 2026, sector: 'Santa Clara',
    lat: -12.0120, lng: -76.8850, inversion: 4.5, benef: '45,000', estado: 'En ejecución',
    ubicacionExacta: 'Contiguo al puente Santa Clara / Santa Rosa — límite interdistrital Lurigancho-Chosica y Ate',
    fechaInauguracion: 'Instalación programada: segundo semestre 2026 (convenio EMAPE)',
    razonObra: 'Descongestionar uno de los puntos de mayor tránsito hacia Lima Este y brindar un cruce seguro de doble vía para transporte público y vecinos.',
    foto: 'assets/canva_media/imagenes/img_09_1076x717.png',
    resumen: 'Puente modular de doble vía para fortalecer la salida hacia Ate y Lima Este.'
  },
  {
    id: 5, nombre: 'Barrera Dinámica Quebrada Yanacoto (D.U. 008-2026)', eje: 'riesgos', anio: 2025, sector: 'Yanacoto',
    lat: -11.9440, lng: -76.7080, inversion: 2.1, benef: '8,500', estado: 'Entregado',
    ubicacionExacta: 'Cauce alto de la Quebrada Yanacoto, Km 31 Carretera Central, Lurigancho-Chosica',
    fechaInauguracion: 'Operativa desde temporada de lluvias 2025–2026 (D.U. N.° 008-2026)',
    razonObra: 'Rescatar las geomallas almacenadas por años en Santa Eulalia e instalarlas en roca para retener lodo y piedras ante lluvias intensas y el Fenómeno El Niño.',
    foto: 'assets/canva_media/imagenes/img_10_945x756.png',
    resumen: 'Geomalla de alta resistencia instalada junto a la ANA para retener detritos de huaicos.'
  },
  {
    id: 6, nombre: 'Barrera Dinámica Quebrada Quirio (D.U. 008-2026)', eje: 'riesgos', anio: 2025, sector: 'Quirio',
    lat: -11.9320, lng: -76.6980, inversion: 2.3, benef: '12,000', estado: 'Entregado',
    ubicacionExacta: 'Quebrada Quirio — zona de amortiguamiento superior, Lurigancho-Chosica',
    fechaInauguracion: 'Recuperada y operativa: temporada preventiva 2025–2026',
    razonObra: 'Proteger a las más de 12,000 personas que habitan en la quebrada Quirio, logrando 0 damnificados y 0 heridos durante las lluvias de 2025 y 2026.',
    foto: 'assets/canva_media/imagenes/img_10_945x756.png',
    resumen: 'Geomalla anclada en roca que blinda viviendas y vías frente a activación de quebrada.'
  },
  {
    id: 7, nombre: 'Barrera Dinámica Quebrada La Ronda (D.U. 008-2026)', eje: 'riesgos', anio: 2025, sector: 'La Ronda',
    lat: -11.9380, lng: -76.7150, inversion: 1.9, benef: '7,200', estado: 'Entregado',
    ubicacionExacta: 'Cuenca media de la Quebrada La Ronda, margen derecha del río Rímac',
    fechaInauguracion: 'Operativa desde campaña preventiva 2025–2026',
    razonObra: 'Mitigar el riesgo de inundaciones y desbordes en zonas de alta pendiente mediante retención escalonada de flujo aluvional.',
    foto: 'assets/canva_media/imagenes/img_10_945x756.png',
    resumen: 'Barrera dinámica ejecutada en articulación con la Autoridad Nacional del Agua (ANA).'
  },
  {
    id: 8, nombre: 'Barreras Dinámicas Quebrada Chacrasana (2 Unidades)', eje: 'riesgos', anio: 2025, sector: 'Chacrasana',
    lat: -11.9280, lng: -76.6890, inversion: 3.8, benef: '15,000', estado: 'Entregado',
    ubicacionExacta: 'Quebrada Chacrasana (tramo superior e intermedio), Lurigancho-Chosica',
    fechaInauguracion: 'Operativas desde campaña preventiva 2025–2026 (D.U. N.° 008-2026)',
    razonObra: 'Contener flujos de alta energía en una de las quebradas más críticas del distrito, salvaguardando viviendas y el tránsito de la Carretera Central.',
    foto: 'assets/canva_media/imagenes/img_10_945x756.png',
    resumen: 'Dos barreras dinámicas escalonadas de contención aluvional.'
  },
  {
    id: 9, nombre: 'Barrera Dinámica Quebrada Señor de los Milagros', eje: 'riesgos', anio: 2025, sector: 'Nicolás de Piérola',
    lat: -11.9480, lng: -76.7220, inversion: 2.0, benef: '6,800', estado: 'Entregado',
    ubicacionExacta: 'Quebrada Señor de los Milagros, sector Nicolás de Piérola, Chosica',
    fechaInauguracion: 'Operativa desde temporada de lluvias 2025–2026',
    razonObra: 'Reducir la vulnerabilidad de las familias en zona de ladera y consolidar el 90.91% de recuperación de barreras dinámicas reconocido por el Premio BPGP 2026.',
    foto: 'assets/canva_media/imagenes/img_10_945x756.png',
    resumen: 'Geomalla de protección vecinal con balance de cero damnificados.'
  },
  {
    id: 10, nombre: 'Defensa Ribereña y Descolmatación Río Rímac (29 puntos)', eje: 'riesgos', anio: 2024, sector: 'Chosica Cercado',
    lat: -11.9345, lng: -76.7068, inversion: 18.4, benef: '35,000', estado: 'Entregado',
    ubicacionExacta: '29 puntos críticos a lo largo del cauce del Río Rímac en Lurigancho-Chosica',
    fechaInauguracion: 'Ejecución continua 2024–2026 · Premio BPGP 2026 (CAD)',
    razonObra: 'Evitar desbordes del río Rímac durante crecidas estacionales, integrando las 53 intervenciones preventivas que obtuvieron el Premio a las Buenas Prácticas 2026.',
    foto: 'assets/canva_media/imagenes/img_15_1152x864.png',
    resumen: 'Enrocado, muros de contención y descolmatación preventiva en 29 puntos del río Rímac.'
  },
  {
    id: 11, nombre: 'Pistas, Veredas y Áreas Verdes — Las Praderas', eje: 'infraestructura', anio: 2026, sector: 'Jicamarca Anexo 22',
    lat: -11.9262, lng: -76.8815, inversion: 6.78, benef: '4,600+', estado: 'Entregado',
    ubicacionExacta: 'Asociación Las Praderas — Cerro Camote, Lurigancho-Chosica',
    fechaInauguracion: 'Entregada en 2026 (cofinanciada con Ministerio de Vivienda)',
    razonObra: 'Eliminar el polvo y el lodo en calles históricas de Cerro Camote, elevando la calidad de vida, salud respiratoria y valorización de viviendas de más de 4,600 vecinos.',
    foto: 'assets/canva_media/imagenes/img_17_1600x900.png',
    resumen: 'Pavimentación integral, veredas y áreas verdes con S/ 6.78 millones de inversión.'
  },
  {
    id: 12, nombre: 'Renovación de Campo Deportivo y Grass Sintético', eje: 'espacios-publicos', anio: 2025, sector: 'Nicolás de Piérola',
    lat: -11.9462, lng: -76.7185, inversion: 3.1, benef: '8,500', estado: 'Entregado',
    ubicacionExacta: 'Estadio AA.HH. Nicolás de Piérola — Lurigancho-Chosica',
    fechaInauguracion: 'Inaugurado en 2025 junto a dirigentes y vecinos del sector',
    razonObra: 'Recuperar un espacio emblemático para el deporte juvenil, escuelas de fútbol y torneos vecinales, fortaleciendo la cohesión social y la prevención en jóvenes.',
    foto: 'assets/canva_media/imagenes/img_04_1008x568.png',
    resumen: 'Grass sintético de alta calidad, tribunas pintadas y cerco perimétrico.'
  },
  {
    id: 13, nombre: 'Pavimentación Integral de Vías Locales', eje: 'infraestructura', anio: 2025, sector: 'Carapongo',
    lat: -11.9988, lng: -76.8655, inversion: 5.9, benef: '9,500', estado: 'Entregado',
    ubicacionExacta: 'Avenidas principales y vías colectoras de Carapongo, Lurigancho-Chosica',
    fechaInauguracion: 'Inaugurada en 2025 con señalización vial completa',
    razonObra: 'Mejorar la transitabilidad peatonal y vehicular, reducir accidentes y facilitar el ingreso de ambulancias, serenazgo y transporte público.',
    foto: 'assets/canva_media/imagenes/img_14_997x591.png',
    resumen: 'Asfaltado, señalización horizontal y veredas para miles de familias.'
  }
];
