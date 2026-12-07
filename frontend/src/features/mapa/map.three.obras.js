// Enrutador de maquetas 3D: elige el modelo de cada obra (los modelados según fotos/videos reales tienen
// prioridad), fusiona la geometría estática por material (pocas llamadas de dibujo aunque la maqueta tenga
// miles de piezas) y agrega el letrero flotante con el nombre de la obra.
import { buildEstadio } from './map.three.urban.js?v=20261202c';
import { buildBarreraDinamica, buildRimac, buildCanal, buildBocatoma, buildMuroContencion } from './map.three.obras.riesgo.js?v=20261207b';
import { buildPozoTubular, buildPozoSustituto, buildPTAP, buildRAE10, buildDesague } from './map.three.obras.agua.js?v=20261207b';
import { buildParqueBarrio, buildColegio, buildSeguridadCentral } from './map.three.obras.equip.js?v=20261207b';
import { buildCapitana, buildModularParker, buildModularWarren, buildBailey } from './map.three.obras.puentes.js?v=20261207a';
import { buildPraderas, buildTriunfo, buildEscaleraPiano, buildCalleBarrio, buildAyllu, buildYanacoto, buildSanFernando } from './map.three.obras.calles.js?v=20261207a';
import { buildCancha, buildCanchaComplejo, buildColiseo } from './map.three.obras.deporte.js?v=20261207a';

/**
 * Obras con maqueta propia, construida a partir de su material gráfico oficial (map.data.js → foto/galeria/video).
 * Cualquier obra puede forzar un modelo con el campo `modelo3d`.
 */
const MODELOS_POR_OBRA = {
  1: 'capitana', //        render oficial "¡Pronto! Nuevo puente definitivo La Capitana"
  2: 'modularParker', //   lámina "3 nuevos puentes modulares" — Puente Caracol (cordón superior curvo)
  3: 'modularWarren', //   misma lámina — Puente Vallecito
  4: 'modularWarren', //   misma lámina — Puente Santa Clara
  11: 'praderas', //       galería Las Praderas (aéreas + lámina "¿Qué cambió en Las Praderas?")
  12: 'cancha', //         galería Nicolás de Piérola (aérea de la cancha y tribuna)
  16: 'triunfo', //        galería y video Valle El Triunfo
  17: 'escaleraPiano', //  foto de la escalinata pintada (triunfo-5)
  21: 'canchaComplejo',
  30: 'bailey', //         fotos de montaje del Puente Bailey "Cadena"
  31: 'ayllu', //          galería y video Las Flores del Ayllu
  32: 'yanacoto', //       galería y video Pistas de Yanacoto
  33: 'sanFernando', //    galería San Fernando Alto (óvalo y cruces)
  48: 'coliseo', //        video de reapertura del Coliseo Carmela Estrella
  // Maquetas según los componentes que detalla la ficha técnica de cada obra
  5: 'barrera', 6: 'barrera', 7: 'barrera', 8: 'barrera', 9: 'barrera', // D.U. 008-2026 (8: dos barreras)
  10: 'rimac', //          29 intervenciones en el cauce: enrocado, gaviones, descolmatación
  18: 'muroSauce', 19: 'muroPequeno', 37: 'muroColinas', 38: 'muroRoca', 39: 'muroTerrazas',
  22: 'canalHuachipa', 27: 'canalHuampani', 28: 'canalNana',
  25: 'bocatoma',
  29: 'seguridad',
  43: 'pozoTubular', 44: 'pozoSustituto', 45: 'ptap', 46: 'rae10', 47: 'desague',
  49: 'parqueCajamarquilla', 50: 'parqueAmistad', 51: 'parqueAviadores',
  52: 'colegio'
};

const MODELOS = {
  capitana: buildCapitana,
  modularParker: buildModularParker,
  modularWarren: buildModularWarren,
  bailey: buildBailey,
  praderas: buildPraderas,
  triunfo: buildTriunfo,
  escaleraPiano: buildEscaleraPiano,
  ayllu: buildAyllu,
  yanacoto: buildYanacoto,
  sanFernando: buildSanFernando,
  cancha: buildCancha,
  canchaComplejo: buildCanchaComplejo,
  coliseo: buildColiseo,
  barrera: buildBarreraDinamica,
  rimac: buildRimac,
  canalHuachipa: (o, P, a) => buildCanal(o, P, a, { mode: 'urbano', label: 'CANAL HUACHIPA\n1,5 km' }),
  canalHuampani: (o, P, a) => buildCanal(o, P, a, { mode: 'ladera', amp: 4, label: 'CANAL ALTO\nHUAMPANÍ 1,9 km' }),
  canalNana: (o, P, a) => buildCanal(o, P, a, { mode: 'urbano', building: true, label: 'CANAL MONTE\nBAJO 1,5 km' }),
  bocatoma: buildBocatoma,
  muroSauce: (o, P, a) => buildMuroContencion(o, P, a, { tiers: [{ H: 5.5, D: 15, len: 96 }] }),
  muroPequeno: (o, P, a) => buildMuroContencion(o, P, a, { tiers: [{ H: 2.6, D: 11, len: 30 }] }),
  muroColinas: (o, P, a) => buildMuroContencion(o, P, a, { tiers: [{ H: 3.6, D: 12, len: 84 }, { H: 3.6, D: 12, len: 72 }], stairs: true }),
  muroRoca: (o, P, a) => buildMuroContencion(o, P, a, { tiers: [{ H: 6.5, D: 16, len: 78 }], rock: true }),
  muroTerrazas: (o, P, a) => buildMuroContencion(o, P, a, { tiers: [{ H: 3, D: 10, len: 90 }, { H: 3, D: 10, len: 74 }, { H: 3, D: 10, len: 58 }], stairs: true }),
  seguridad: buildSeguridadCentral,
  pozoTubular: buildPozoTubular,
  pozoSustituto: buildPozoSustituto,
  ptap: buildPTAP,
  rae10: buildRAE10,
  desague: buildDesague,
  parqueCajamarquilla: (o, P, a) => buildParqueBarrio(o, P, a, { alameda: true }),
  parqueAmistad: (o, P, a) => buildParqueBarrio(o, P, a, { losa: true }),
  parqueAviadores: (o, P, a) => buildParqueBarrio(o, P, a, { inclusive: true, mirador: true }),
  colegio: buildColegio
};

/** Modelos genéricos por tipo, para las obras sin material gráfico propio. */
const POR_TIPO = {
  puente: buildModularWarren,
  estadio: buildEstadio,
  barrera: buildBarreraDinamica,
  defensa: (o, P, anims) => buildCanal(o, P, anims, { mode: 'urbano' }),
  muro: buildMuroContencion,
  escalera: (o, P, anims) => buildEscaleraPiano(o, P, anims, { piano: false }),
  parque: (o, P, anims) => buildParqueBarrio(o, P, anims, { inclusive: true }),
  planta: buildPozoTubular,
  educacion: buildColegio,
  seguridad: buildSeguridadCentral,
  vial: (o, P, anims) => buildCalleBarrio(o, P, anims, { width: o.id === 13 ? 9 : 7, festoon: false, crowd: 4 })
};

export function getKind(o) {
  if (o.tipo3d) return o.tipo3d.startsWith('puente') ? 'puente' : o.tipo3d;
  const n = o.nombre.toLowerCase();
  if (n.includes('puente')) return 'puente';
  if (n.includes('campo deportivo') || n.includes('estadio') || n.includes('coliseo') || n.includes('complejo deportivo')) return 'estadio';
  if (n.includes('barrera')) return 'barrera';
  if (n.includes('defensa ribereña') || n.includes('rímac') || n.includes('bocatoma') || n.includes('canal ')) return 'defensa';
  if (n.includes('muro')) return 'muro';
  if (n.includes('escalera')) return 'escalera';
  if (n.includes('parque')) return 'parque';
  if (n.includes('agua') || n.includes('pozo') || n.includes('reservorio') || n.includes('desagüe') || n.includes('planta')) return 'planta';
  if (n.includes('i.e.') || n.includes('educativa') || n.includes('colegio')) return 'educacion';
  if (n.includes('videovigilancia') || n.includes('serenazgo') || n.includes('seguridad')) return 'seguridad';
  return 'vial';
}

function addStructureNameplate(g, o) {
  if (typeof document === 'undefined') return;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 112;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15, 42, 31, 0.94)';
  ctx.strokeStyle = '#97D13F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(7, 7, 498, 98, 18);
  else ctx.rect(7, 7, 498, 98);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#97D13F';
  ctx.font = '800 15px Poppins, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`OBRA #${o.id} · ${(o.sector || '').toUpperCase()} · S/ ${Number(o.inversion || 0).toFixed(2)}M`, 256, 37);
  ctx.fillStyle = '#FFFFFF';
  const title = String(o.nombre || '');
  ctx.font = title.length > 48 ? '800 16px Poppins, Arial, sans-serif' : '800 19px Poppins, Arial, sans-serif';
  ctx.fillText(title.length > 54 ? title.slice(0, 52) + '…' : title, 256, 74);

  const tex = new THREE.CanvasTexture(c);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.name = 'obra-nameplate';
  sp.position.set(0, 39, 0);
  sp.scale.set(64, 14, 1);
  sp.renderOrder = 999;
  g.add(sp);
}

// ---------- Fusión de geometría estática ----------

const snap = (o) => [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z, o.visible ? 1 : 0];

/** Detecta los nodos que mueven las animaciones: se ejecutan en varios instantes y se comparan transformaciones. */
function findDynamic(root, anims) {
  const nodes = [];
  root.traverse((n) => nodes.push(n));
  const base = nodes.map(snap);
  const dyn = new Set();
  [0.37, 1.9, 4.3].forEach((t) => {
    anims.forEach((fn) => fn(t));
    nodes.forEach((n, i) => {
      const cur = snap(n);
      if (cur.some((v, k) => Math.abs(v - base[i][k]) > 1e-6)) dyn.add(n);
    });
  });
  return dyn;
}

/** Une geometrías no indexadas con los mismos atributos. */
function mergeGeos(geos) {
  const out = new THREE.BufferGeometry();
  Object.keys(geos[0].attributes).forEach((name) => {
    const itemSize = geos[0].attributes[name].itemSize;
    let len = 0;
    geos.forEach((g) => { len += g.attributes[name].array.length; });
    const arr = new Float32Array(len);
    let off = 0;
    geos.forEach((g) => { arr.set(g.attributes[name].array, off); off += g.attributes[name].array.length; });
    out.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
  });
  return out;
}

/**
 * Fusiona por material todas las mallas que no se animan (las que cuelgan de un nodo dinámico quedan intactas).
 * Reduce cientos de mallas a unas pocas decenas por obra.
 */
function bakeStatic(root, anims) {
  const dyn = findDynamic(root, anims);
  const underDyn = (n) => { for (let p = n; p && p !== root; p = p.parent) if (dyn.has(p)) return true; return false; };
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const victims = [];
  root.traverse((n) => {
    if (!n.isMesh || underDyn(n) || Array.isArray(n.material)) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld);
    // Las escalas negativas invierten el orden de los triángulos: se dejan sin fusionar.
    if (m.determinant() < 0) return;
    const geo = n.geometry;
    const attrs = Object.keys(geo.attributes).sort().join(',');
    const key = `${n.material.uuid}|${attrs}|${n.renderOrder}`;
    const g2 = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    if (!buckets.has(key)) buckets.set(key, { mat: n.material, order: n.renderOrder, geos: [] });
    buckets.get(key).geos.push(g2);
    victims.push(n);
  });
  victims.forEach((n) => n.parent.remove(n));
  buckets.forEach(({ mat, order, geos }) => {
    const merged = geos.length === 1 ? geos[0] : mergeGeos(geos);
    if (merged !== geos[0]) geos.forEach((g2) => g2.dispose());
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.renderOrder = order;
    mesh.name = 'baked';
    root.add(mesh);
  });
}

export function buildThreeObra(o, P, anims) {
  const kind = getKind(o);
  const modelo = o.modelo3d || MODELOS_POR_OBRA[o.id];
  const builder = MODELOS[modelo] || POR_TIPO[kind] || POR_TIPO.vial;
  const localAnims = [];
  const g = builder(o, P, localAnims);
  bakeStatic(g, localAnims);
  localAnims.forEach((fn) => anims.push(fn));
  addStructureNameplate(g, o);
  return g;
}

/** Libera las geometrías propias de una maqueta (las fusionadas no se comparten entre obras). */
export function disposeThreeObra(group) {
  group.traverse((n) => { if (n.isMesh && n.name === 'baked') n.geometry.dispose(); });
}
