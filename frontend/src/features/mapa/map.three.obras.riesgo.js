// Gestión de riesgos e infraestructura hidráulica, modeladas según la ficha técnica de cada obra:
//  · Barreras dinámicas (D.U. 008-2026, ANA): red de anillos entre postes HEA, cables de soporte, anclajes aguas
//    arriba y laterales con elementos de frenado, sobre la quebrada en V que desemboca en el barrio.
//  · Río Rímac (29 intervenciones): enrocado en talud, gaviones escalonados, descolmatación con excavadora,
//    cargador y volquetes, junto a la línea del Ferrocarril Central y la Carretera Central.
//  · Canales Huachipa / Alto Huampaní / Monte Bajo-Ñaña: sección rectangular de concreto con juntas cada 3 m,
//    tomas laterales con compuerta y volante, pasarelas y alcantarilla bajo la vía; el de Ñaña con frente en obra.
//  · Bocatoma Carapongo: barraje fijo con colchón disipador, canal de limpia con compuertas y puente de maniobra,
//    ventana de captación con rejilla, desarenador con compuerta de purga y canal de derivación.
//  · Muros de contención: concreto armado con juntas, barbacanas, viga de coronación y baranda; escalonados en
//    terrazas con escaleras adosadas cuando la ficha lo indica.
import { addBox, addCyl, addAO, getSharedGeos } from './map.three.parts.js';
import { addSculptedExcavator } from './map.three.details.js';
import {
  kit, addPanel, addPrism, addRoad, addSidewalk, addStreetPole, addRoundTree, addEucalyptus,
  addHouseRow, addCrowd, addCypress
} from './map.three.kit.js';
import {
  V, rotOf, infra, addTube, addRing, addTerrain, addCurtain, addIBeam, addObraSign, addLabel, addWorker, addRailing,
  addCaseta, addOpenTank, driveAlong, addDumpTruck, addLoader, addMixer, addRock
} from './map.three.infra.kit.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Prisma de perfil (z, y) extruido a lo largo de x, centrado en cx. */
function addProfileX(g, mat, pts, len, cx = 0) {
  const m = addPrism(g, mat, pts.map(([z, y]) => [-z, y]), len);
  m.rotation.y = Math.PI / 2;
  m.position.x = cx;
  return m;
}

// ---------------------------------------------------------------------------------------------
// Barrera dinámica en quebrada (Yanacoto, Quirio, La Ronda, Chacrasana, Señor de los Milagros)
// ---------------------------------------------------------------------------------------------
export function buildBarreraDinamica(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 37);
  addAO(g, P, 0, 0, 0, 150, 110);
  const count = Number((String(o.nombre).match(/(\d+)\s+Barreras?/i) || [])[1] || 1);

  // Quebrada en V que baja hacia +z y se abre en un abanico urbano (cota plana 3.5 m) donde cruza la vía.
  const FLAT = 3.5;
  const thalweg = (z) => (z < 30 ? 8 - z * 0.2 : 2);
  const fan = (z) => smooth(22, 36, z);
  const h = (x, z) => {
    const f = fan(z);
    const ax = Math.abs(x);
    const bank = Math.min(24, Math.pow(Math.max(0, ax - 5), 1.2) * 0.45) + Math.sin(x * 0.35 + z * 0.21) * 0.6 * clamp01(ax / 8);
    const canyon = thalweg(z) + bank;
    const plain = ax < 5.5 ? thalweg(z) : FLAT;
    return Math.max(0.2, canyon * (1 - f) + plain * f);
  };
  addTerrain(g, K.hill, 140, 100, 70, 50, h);
  // Cauce seco de la quebrada (activa solo en lluvias) con bolonería
  addTerrain(g, I.sediment, 4.5, 96, 2, 32, (x, z) => thalweg(z) + 0.1, 0, -2);
  for (let i = 0; i < 46; i += 1) {
    const z = -48 + i * 1.9;
    const x = Math.sin(i * 2.1) * 3.6;
    addRock(g, i % 3 ? P.rock : P.rockDark, x, thalweg(z) + 0.3, z, 0.5 + (i % 4) * 0.25, i);
  }

  // Barreras: posición y vano de cada red
  const zs = count > 1 ? [-24, 4] : [-8];
  zs.forEach((bz, bi) => {
    const H = bi === 0 ? 6 : 5;
    const posts = [-17, -8.5, 8.5, 17];
    const base = (x) => h(x, bz);
    const tops = posts.map((px) => V(px, base(px) + H, bz));
    // Pedestales y postes HEA con placa base
    posts.forEach((px, i) => {
      addBox(g, 1.3, 0.6, 1.3, P.concrete, px, base(px) + 0.1, bz);
      addBox(g, 0.7, 0.05, 0.7, I.hea, px, base(px) + 0.42, bz);
      addIBeam(g, I.hea, px, base(px) + 0.42, bz, H - 0.3, 0.3);
      addBox(g, 0.45, 0.1, 0.45, I.hea, px, tops[i].y + 0.1, bz);
    });
    // Red de anillos (paños entre postes) con cables de soporte superior e inferior
    for (let i = 0; i < posts.length - 1; i += 1) {
      addCurtain(g, I.rings, posts[i], posts[i + 1], (x) => base(x) + 0.15, tops[i].y, tops[i + 1].y, bz, 0.9, 14);
      addTube(g, I.rope, tops[i], tops[i + 1], 0.05, 5);
      for (let k = 0; k < 6; k += 1) {
        const xa = posts[i] + ((posts[i + 1] - posts[i]) * k) / 6;
        const xb = posts[i] + ((posts[i + 1] - posts[i]) * (k + 1)) / 6;
        addTube(g, I.rope, V(xa, base(xa) + 0.2, bz), V(xb, base(xb) + 0.2, bz), 0.05, 5);
      }
    }
    // Anclajes laterales en los taludes con elementos de frenado (anillos) cerca de cada anclaje
    [-1, 1].forEach((s) => {
      const end = tops[s < 0 ? 0 : tops.length - 1];
      const ax = s * 27;
      const anchor = V(ax, h(ax, bz - 3) + 0.4, bz - 3);
      addBox(g, 1.0, 0.8, 1.0, P.concrete, anchor.x, anchor.y - 0.2, anchor.z);
      [end, V(end.x, base(end.x) + 0.3, bz)].forEach((p) => {
        addTube(g, I.rope, p, anchor, 0.05, 5);
        const b = p.clone().lerp(anchor, 0.78);
        addRing(g, K.galvanized, 0.35, 0.04, b.x, b.y, b.z, 0, Math.atan2(anchor.x - p.x, anchor.z - p.z));
      });
    });
    // Cables de retención aguas arriba desde cada cabeza de poste
    tops.forEach((tp) => {
      const az = bz - 13;
      const anchor = V(tp.x * 1.1, h(tp.x * 1.1, az) + 0.4, az);
      addBox(g, 0.9, 0.7, 0.9, P.concrete, anchor.x, anchor.y - 0.2, anchor.z);
      addTube(g, I.rope, tp, anchor, 0.05, 5);
      const b = tp.clone().lerp(anchor, 0.7);
      addRing(g, K.galvanized, 0.32, 0.04, b.x, b.y, b.z, 0, Math.atan2(anchor.x - tp.x, anchor.z - tp.z));
    });
    // Material retenido detrás de la red (flujo detrítico ya contenido)
    for (let k = 0; k < 9; k += 1) {
      const x = -6 + k * 1.5;
      addRock(g, k % 2 ? P.rockDark : P.rock, x, base(x) + 0.6, bz - 1.2 - (k % 3) * 0.9, 0.7 + (k % 3) * 0.3, k + bi * 9);
    }
  });

  // Estación de alerta temprana (pluviómetro, panel solar, sirena y baliza)
  const sx = -24;
  const sz = zs[0] + 8;
  const sy = h(sx, sz);
  addBox(g, 1.6, 0.4, 1.6, P.concrete, sx, sy + 0.2, sz);
  addCyl(g, 0.1, 0.12, 6, K.galvanized, sx, sy + 3.2, sz, 6);
  addBox(g, 1.8, 0.08, 1.1, P.solar, sx + 0.3, sy + 5.4, sz, -0.5);
  addBox(g, 0.7, 0.9, 0.4, P.white, sx, sy + 2.2, sz + 0.25);
  addCyl(g, 0.3, 0.15, 0.4, K.blackMetal, sx, sy + 6.3, sz, 8, 0, Math.PI / 2);
  const beacon = new THREE.Mesh(getSharedGeos().sphere, P.beacon);
  beacon.scale.setScalar(0.28);
  beacon.position.set(sx, sy + 6.7, sz);
  g.add(beacon);
  anims.push((t) => { beacon.visible = Math.sin(t * 6) > -0.2; });

  // Topógrafo replanteando (obra prevista) con trípode y estacas
  const tx = 12;
  const tz = zs[0] + 6;
  const ty = h(tx, tz);
  addWorker(g, P, tx, ty, tz, -0.6);
  [[0.3, 0.2], [-0.2, 0.3], [0, -0.35]].forEach(([dx, dz]) => addTube(g, K.blackMetal, V(tx + 1.2, ty + 1.4, tz), V(tx + 1.2 + dx, ty, tz + dz), 0.03, 4));
  addBox(g, 0.25, 0.25, 0.35, K.windowDark, tx + 1.2, ty + 1.55, tz);
  for (let k = 0; k < 6; k += 1) addBox(g, 0.06, 0.8, 0.06, P.getColorMat(k % 2 ? 0xffffff : 0xdc2626), -15 + k * 6, h(-15 + k * 6, zs[0] - 2) + 0.4, zs[0] - 2);

  // Desembocadura encauzada, vía de acceso y viviendas del barrio
  [-1, 1].forEach((s) => addBox(g, 0.4, 2.2, 22, P.concrete, s * 5.4, 2.6, 44));
  const roadY = FLAT;
  const top = addRoad(g, P, 140, 8, 0, 42, { y: roadY, center: 'yellow' });
  [-1, 1].forEach((s) => addBox(g, 9, 1.2, 0.3, P.concrete, 0, roadY - 0.2, 42 + s * 4.15));
  [-1, 1].forEach((s) => {
    addSidewalk(g, P, 140, 2.2, 0, 42 + s * 4, s, { y: roadY, h: 0.3 });
  });
  addHouseRow(g, P, 8, 68, 37.8, 1, roadY, o.id * 3, { depth: 8, maxFloors: 2, brickRatio: 0.6 });
  addHouseRow(g, P, -68, -8, 37.8, 1, roadY, o.id * 3 + 1, { depth: 8, maxFloors: 2, brickRatio: 0.6 });
  addHouseRow(g, P, -68, 68, 46.2, -1, roadY, o.id * 3 + 2, { depth: 6, maxFloors: 3, brickRatio: 0.5 });
  driveAlong(g, P, anims, { y: top, z: 40, half: 68, color: 0xf8fafc, speed: 9, phase: o.id * 7 });
  driveAlong(g, P, anims, { y: top, z: 44, half: 68, color: 0x1d4ed8, isBus: true, dir: -1, speed: 7, phase: o.id * 3 });
  addObraSign(g, P, o, -16, 36, FLAT, 0, 0.9);
  addRoundTree(g, P, 22, 34, FLAT, 0.8, anims);
  addRoundTree(g, P, -30, 34, FLAT, 0.9, anims);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Cauce del río Rímac: 29 intervenciones de mitigación (enrocado, gaviones, descolmatación)
// ---------------------------------------------------------------------------------------------
export function buildRimac(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = (12 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  const L = 140;
  // Lecho de arena y canto rodado, islotes de sedimento y espejo de agua con corriente
  addBox(g, L, 0.3, 40, I.sand, 0, 0.15, 0);
  addBox(g, L, 0.2, 22, I.river, 0, 0.45, 2);
  anims.push((t) => { I.riverTex.offset.x = -(t * 0.08) % 1; });
  [[-30, -6, 9, 3], [18, 8, 12, 4], [44, -5, 7, 2.5]].forEach(([x, z, rx, rz], i) => {
    const isle = new THREE.Mesh(getSharedGeos().sphere, I.sediment);
    isle.scale.set(rx, 1.2, rz);
    isle.position.set(x, 0.2, z);
    g.add(isle);
    for (let k = 0; k < 8; k += 1) addRock(g, P.rock, x + (k - 4) * rx * 0.2, 0.9, z + Math.sin(k * 1.7) * rz * 0.5, 0.35 + (k % 3) * 0.15, k + i * 8);
  });

  // Margen izquierda (z < 0): enrocado en talud 1.5:1 con roca de 1 m sobre la uña
  const BANK = 6;
  addProfileX(g, P.rockDark, [[-14, 0], [-23, BANK], [-26, BANK], [-26, 0]], L);
  for (let x = -L / 2 + 1; x < L / 2; x += 2.1) {
    for (let r = 0; r < 4; r += 1) {
      const zz = -14.6 - r * 2.2;
      const yy = 0.3 + r * 1.45;
      addRock(g, (r + Math.round(x)) % 3 ? P.rock : P.rockDark, x + (r % 2) * 1.0, yy, zz, 0.95, Math.round(x * 3) + r);
    }
  }
  // Margen derecha (z > 0): gaviones escalonados de 1 m (cajas de 4 m) y cerro
  for (let tier = 0; tier < 4; tier += 1) {
    const zz = 15 + tier * 1.0;
    for (let x = -L / 2 + 2; x < L / 2; x += 4) addBox(g, 3.96, 1, 2, I.gabion, x, 0.3 + tier + 0.5, zz + 1);
  }
  addProfileX(g, K.hill, [[18, 0], [18, 4.3], [24, 4.3], [40, 22], [50, 30], [50, 0]], L);
  addHouseRow(g, P, -60, 20, 30, -1, 4.3, 101, { depth: 5.5, maxFloors: 2, brickRatio: 0.7 });
  for (let x = -60; x < 60; x += 11) addEucalyptus(g, P, x + 3, 24 + (x % 3), 4.3 + 1.0, 0.8);

  // Coronación de la margen izquierda: camino de servicio, Ferrocarril Central, Carretera Central y barrio
  addBox(g, L, BANK, 24, K.dirt, 0, BANK / 2, -38);
  addBox(g, L, 0.12, 5, K.dirtDark, 0, BANK + 0.06, -28.5);
  addRailing(g, P, L, 0, BANK, -26.2, 1.0, 2.5);
  addBox(g, L, 0.5, 4, I.ballast, 0, BANK + 0.25, -33.5);
  for (let x = -L / 2 + 0.4; x < L / 2; x += 0.7) addBox(g, 0.22, 0.14, 2.6, I.sleeper, x, BANK + 0.55, -33.5);
  [-0.72, 0.72].forEach((dz) => addBox(g, L, 0.16, 0.1, I.rail, 0, BANK + 0.7, -33.5 + dz));
  const top = addRoad(g, P, L, 10, 0, -42, { y: BANK, center: 'double' });
  addSidewalk(g, P, L, 2.4, 0, -47, -1, { y: BANK, h: 0.3 });
  addBox(g, L, BANK, 6, K.dirt, 0, BANK / 2, -53);
  addHouseRow(g, P, -68, 68, -48.6, 1, BANK + 0.3, 103, { depth: 6, maxFloors: 3, brickRatio: 0.4 });
  for (let x = -60; x <= 60; x += 30) addStreetPole(g, P, x, -47, BANK + 0.3, 1, 9);
  driveAlong(g, P, anims, { y: top, z: -44.5, half: 68, isBus: true, color: 0xf59e0b, speed: 8, phase: 10 });
  driveAlong(g, P, anims, { y: top, z: -39.5, half: 68, color: 0x0ea5e9, dir: -1, speed: 10, phase: 40 });
  driveAlong(g, P, anims, { y: top, z: -44.5, half: 68, color: 0xffffff, speed: 11, phase: 70 });

  // Descolmatación: excavadora en el cauce, pila de material, cargador y volquetes en el camino de servicio
  addSculptedExcavator(g, P, -4, 0.3, -6, anims);
  const pile = new THREE.Mesh(new THREE.ConeGeometry(4.5, 3.2, 9), I.sediment);
  pile.position.set(8, 1.9, -9);
  g.add(pile);
  const loader = addLoader(g, P, 15, 0.3, -6, anims);
  loader.rotation.y = Math.PI * 0.9;
  // Rampa de acceso al cauce
  const ramp = addBox(g, 16, 0.4, 4.6, K.dirtDark, 30, 3.0, -20, 0, 0, 0);
  ramp.rotation.set(0, 0, -0.38);
  [0, 1].forEach((k) => {
    const truck = addDumpTruck(g, P, 0, BANK + 0.1, -28.5, [0xdc2626, 0x1d4ed8][k]);
    anims.push((t) => {
      const d = ((t * 6 + k * 70) % 140) - 70;
      truck.position.x = k ? -d : d;
      truck.rotation.y = k ? Math.PI : 0;
    });
  });
  addWorker(g, P, 2, 0.3, -12, 0.5);
  addWorker(g, P, 22, BANK, -27, -1.2);
  addLabel(g, P, '29 INTERVENCIONES\nEN EL CAUCE', -34, BANK + 2.4, -26.4, Math.PI, 4.6);
  addObraSign(g, P, o, -46, -28.5, BANK, Math.PI, 0.9);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Canales de riego revestidos (Huachipa 1,5 km · Alto Huampaní 1,9 km · Monte Bajo-Ñaña 1,5 km)
// ---------------------------------------------------------------------------------------------
export function buildCanal(o, P, anims, opts = {}) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? rotOf(o, 41);
  addAO(g, P, 0, 0, 0, 150, 110);
  const G0 = 1.5; // cota de terreno: el canal (1,6 × 1,2 m) queda hundido por debajo
  const B = 1.6;
  const T = 0.15;
  const amp = opts.amp ?? 6;
  const zc = (x) => Math.sin(x * 0.045 + 0.6) * amp;
  const SEG = 3;
  const xBuilt = opts.building ? 18 : Infinity; // a partir de aquí, frente en obra
  for (let x = -70; x < 70; x += SEG) {
    const a = [x, zc(x)];
    const b = [x + SEG, zc(x + SEG)];
    const seg = new THREE.Group();
    seg.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
    seg.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.add(seg);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05;
    const done = x + SEG / 2 < xBuilt;
    // Terreno a ambos lados (franjas que siguen el trazo)
    [-1, 1].forEach((s) => addBox(seg, len + 0.3, G0, 40, K.dirt, 0, G0 / 2, s * (B / 2 + T + 20)));
    addBox(seg, len, 0.3, B + 2 * T, P.concrete, 0, 0.15, 0);
    [-1, 1].forEach((s) => addBox(seg, len - 0.03, G0 + 0.15 - 0.3, T, done ? I.concreteNew : I.concreteOld, 0, 0.3 + (G0 - 0.15) / 2, s * (B / 2 + T / 2)));
    if (done) {
      addPanel(seg, I.flow, len, B, 0, 0.95, 0, 0, -Math.PI / 2);
      // Junta de dilatación (sello asfáltico) al final de cada paño
      [-1, 1].forEach((s) => addBox(seg, 0.04, 0.02, T + 0.02, K.blackMetal, len / 2 - 0.02, G0 + 0.16, s * (B / 2 + T / 2)));
      // Camino de vigilancia de tierra compactada sobre el bordo
      addBox(seg, len, 0.06, 2.4, K.dirtDark, 0, G0 + 0.03, -(B / 2 + T + 1.3));
    } else {
      // Frente en obra: encofrado de madera, acero de refuerzo en espera y fondo sin agua
      [-1, 1].forEach((s) => {
        addBox(seg, len - 0.1, 1.1, 0.05, P.wood, 0, G0 + 0.55, s * (B / 2 + T + 0.03));
        for (let k = -1; k <= 1; k += 1) addBox(seg, 0.03, 1.0, 0.03, K.rebar, k * 0.9, G0 + 0.55, s * (B / 2 + T / 2));
      });
      addBox(seg, len, 0.05, B, K.dirtDark, 0, 0.33, 0);
    }
  }
  anims.push((t) => { I.flowTex.offset.x = -(t * 0.4) % 1; });

  const downhill = 1; // +z: chacras / zona baja
  // Tomas laterales con compuerta de izaje y volante, acequia de tierra hacia la parcela
  [-48, -12, 30].filter((x) => x < xBuilt).forEach((x) => {
    const z = zc(x) + downhill * (B / 2 + T + 0.6);
    addBox(g, 1.6, 0.9, 1.2, P.concrete, x, G0 + 0.05, z);
    addBox(g, 0.9, 1.4, 0.06, K.gateMetal, x, G0 + 0.55, z - 0.3);
    addCyl(g, 0.04, 0.04, 1.2, K.galvanized, x, G0 + 1.5, z - 0.3, 4);
    addRing(g, I.valveRed, 0.28, 0.03, x, G0 + 2.1, z - 0.3, Math.PI / 2);
    addBox(g, 0.8, 0.1, 8, K.dirtDark, x, G0 + 0.02, z + 4.6);
    addPanel(g, I.flow, 0.6, 7.6, x, G0 + 0.05, z + 4.6, Math.PI / 2, -Math.PI / 2);
  });
  // Pasarelas peatonales con baranda
  [-30, 6].filter((x) => x < xBuilt).forEach((x) => {
    const z = zc(x);
    addBox(g, 1.4, 0.18, B + 2 * T + 1.2, P.concrete, x, G0 + 0.1, z);
    [-0.65, 0.65].forEach((dx) => addRailing(g, P, B + 2 * T + 1.2, x + dx, G0 + 0.2, z, 0.95, 0.9, Math.PI / 2));
  });
  // Vía que cruza en alcantarilla (losa sobre el canal) con cabezales
  const xr = opts.roadX ?? 52;
  const road = new THREE.Group();
  road.position.set(xr, G0, zc(xr));
  road.rotation.y = Math.PI / 2;
  g.add(road);
  const rTop = addRoad(road, P, 100, 6.5, 0, 0, { y: 0, center: 'yellow' });
  [-1, 1].forEach((s) => addBox(g, 7.2, 0.7, 0.3, P.concrete, xr, G0 + 0.35, zc(xr) + s * 1.3));
  driveAlong(road, P, anims, { y: rTop, z: -1.6, half: 50, color: 0x16a34a, speed: 7, phase: o.id });

  // Zona baja: parcelas de cultivo con bordos y árboles de lindero
  const fieldZ0 = (opts.fieldsFrom ?? 8);
  for (let fx = -66; fx < 62; fx += 22) {
    if (Math.abs(fx + 11 - xr) < 14) continue;
    addBox(g, 20, 0.15, 20, I.crop, fx + 11, G0 + 0.07, fieldZ0 + 12 + amp);
    addBox(g, 20, 0.35, 0.6, K.berm, fx + 11, G0 + 0.17, fieldZ0 + 1.8 + amp);
  }
  for (let x = -64; x < 64; x += 9) addRoundTree(g, P, x, fieldZ0 + amp - 0.5, G0, 0.6 + ((x * 3) % 4) * 0.08, null);

  // Zona alta según el tipo de canal
  if (opts.mode === 'ladera') {
    addProfileX(g, K.hill, [[-6 - amp, G0], [-14 - amp, G0 + 8], [-30, G0 + 20], [-50, G0 + 26], [-50, G0]], 140);
    addHouseRow(g, P, -60, 10, -22, 1, G0 + 13.6, 120 + o.id, { depth: 6, maxFloors: 2, brickRatio: 0.7 });
  } else {
    addHouseRow(g, P, -68, 40, -12 - amp, 1, G0, 130 + o.id, { depth: 9, maxFloors: 3, brickRatio: 0.5 });
    for (let x = -60; x <= 40; x += 25) addStreetPole(g, P, x, -10 - amp, G0, 1, 8.5);
  }
  if (opts.building) {
    addMixer(g, P, xBuilt + 12, G0, zc(xBuilt + 12) - 5, anims);
    [[xBuilt + 4, 1.6], [xBuilt + 9, -1.8], [xBuilt + 22, 1.7]].forEach(([wx, dz], k) => addWorker(g, P, wx, G0, zc(wx) + dz, k));
    for (let k = 0; k < 6; k += 1) addBox(g, 0.5, 0.9, 0.5, P.getColorMat(0xf97316), xBuilt + 1 + k * 1.6, G0 + 0.45, zc(xBuilt) - 2.2);
    addLabel(g, P, 'AVANCE\n61,62 %', xBuilt - 2, G0 + 2.8, zc(xBuilt) - 4, 0, 3.2, '#b45309');
  }
  const label = opts.label ?? 'CANAL REVESTIDO';
  addLabel(g, P, label, -58, G0 + 2.6, zc(-58) - 3.4, 0, 4.4);
  addBox(g, 0.12, 2.2, 0.12, K.blackMetal, -58, G0 + 1.1, zc(-58) - 3.45);
  addObraSign(g, P, o, -40, zc(-40) - 6, G0, 0, 0.85);
  addCrowd(g, P, 3, -20, zc(-20) - 2.2, 3, 0.4, G0, o.id);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Bocatoma Carapongo
// ---------------------------------------------------------------------------------------------
export function buildBocatoma(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = (-18 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  const RIM = 4.6; // cota de las márgenes
  // Lecho, embalse aguas arriba del barraje y río aguas abajo
  addBox(g, 140, 0.3, 38, I.sand, 0, 0.15, 0);
  addBox(g, 68, 2.4, 34, I.river, -36, 1.3, 1);
  addBox(g, 62, 0.5, 34, I.river, 39, 0.5, 1);
  anims.push((t) => { I.riverTex.offset.x = -(t * 0.08) % 1; });
  // Barraje fijo tipo Creager con colchón disipador, dados y enrocado de protección
  const weir = addPrism(g, I.concreteNew, [[-3, 0.3], [-1, 3.0], [0.8, 3.0], [3.4, 1.0], [12, 0.8], [12, 0.3]], 30, 0);
  weir.position.z = 4;
  addBox(g, 3, 0.08, 30, P.foam, 1.8, 2.3, 4, 0, 0, -0.62);
  const foams = [0, 1, 2].map((k) => addBox(g, 2.2, 0.25, 28, P.foam, 5 + k * 3, 1.0, 4));
  anims.push((t) => { foams.forEach((f, k) => { f.position.x = 4.5 + ((t * 3 + k * 3) % 9); f.scale.y = 0.6 + Math.sin(t * 5 + k) * 0.4; }); });
  for (let z = -9; z <= 17; z += 3) [6, 8.5].forEach((x, k) => addBox(g, 0.8, 0.7, 0.8, I.concreteNew, x, 1.15, z + k * 1.5));
  for (let z = -10; z <= 18; z += 1.6) for (let k = 0; k < 3; k += 1) addRock(g, P.rockDark, 13.5 + k * 1.6, 0.8, z + k * 0.5, 0.7, Math.round(z * 5) + k);

  // Canal de limpia (margen izquierda) con dos compuertas y puente de maniobra con husillos y volantes
  const zPiers = [-18.6, -15, -11.4];
  zPiers.forEach((z) => addBox(g, 6, 7.2, 1.0, I.concreteNew, 0, 3.6, z));
  addBox(g, 6.4, 0.4, 8.6, P.concrete, 0, 7.4, -15);
  addRailing(g, P, 6, 0, 7.6, -19.1, 1.0, 1.5);
  addRailing(g, P, 6, 0, 7.6, -10.9, 1.0, 1.5);
  [-16.8, -13.2].forEach((z, k) => {
    const gate = new THREE.Group();
    gate.position.set(-1.2, 0, z);
    addBox(gate, 0.2, 3.2, 2.5, I.steelBlue, 0, 1.9, 0);
    for (let r = 0.8; r < 3.4; r += 0.6) addBox(gate, 0.26, 0.08, 2.5, K.gateMetal, 0, r, 0);
    g.add(gate);
    addCyl(g, 0.06, 0.06, 4.2, K.galvanized, -1.2, 6.4 + 0.3, z, 6);
    addBox(g, 0.7, 0.6, 0.7, K.gateMetal, -1.2, 7.9, z);
    addRing(g, I.valveRed, 0.45, 0.04, -1.2, 8.4, z, Math.PI / 2);
    anims.push((t) => { gate.position.y = k ? Math.max(0, Math.sin(t * 0.35)) * 2.2 : 0; });
  });
  // Muros de encauzamiento en ambas márgenes
  [-19.4, 19.4].forEach((z) => addBox(g, 60, RIM + 0.4, 0.8, I.concreteNew, -8, (RIM + 0.4) / 2, z));
  addBox(g, 140, RIM, 40, K.dirt, 0, RIM / 2, -39.8);
  addBox(g, 140, RIM, 40, K.dirt, 0, RIM / 2, 39.8);

  // Ventana de captación con rejilla en el muro izquierdo, aguas arriba del barraje
  addBox(g, 7, 2.2, 0.85, K.windowDark, -12, 2.6, -19.4);
  addPanel(g, I.grille, 7, 2.2, -12, 2.6, -18.95);
  // Desarenador (dos naves) con compuerta de purga hacia el río y canal de derivación a lo largo de la margen
  const DZ = -28;
  addOpenTank(g, I.concreteNew, 16, 1.5, 9, -10, RIM, DZ, 0.3, I.flow, 0.3);
  addBox(g, 16, 1.5, 0.3, I.concreteNew, -10, RIM + 0.75, DZ);
  addBox(g, 1.6, 1.5, 5.6, I.concreteNew, -12, RIM + 0.75, -22.5);
  addBox(g, 0.15, 1.6, 3.6, I.steelBlue, -2.2, RIM + 1.5, DZ - 2);
  addCyl(g, 0.05, 0.05, 1.6, K.galvanized, -2.2, RIM + 2.9, DZ - 2, 4);
  addRing(g, I.valveRed, 0.3, 0.03, -2.2, RIM + 3.7, DZ - 2, Math.PI / 2);
  addLabel(g, P, 'DESARENADOR', -10, RIM + 2.6, DZ - 4.7, Math.PI, 3.4);
  // Canal de derivación (rectangular, sobreelevado sobre la plataforma)
  addOpenTank(g, I.concreteNew, 68, 1.2, 2.4, 32, RIM, DZ + 2, 0.2, I.flow, 0.3);
  addLabel(g, P, 'CANAL DE\nDERIVACIÓN', 60, RIM + 2.3, DZ + 0.2, Math.PI, 3.2);
  addBox(g, 0.12, 1.8, 0.12, K.blackMetal, 60, RIM + 0.9, DZ + 0.15);
  // Caseta del operador, acceso al puente de maniobra y cerco
  addCaseta(g, P, 6, -26, 5, 4, 2.8, RIM, Math.PI, { label: 'OPERADOR' });
  for (let s = 0; s < 8; s += 1) addBox(g, 1.2, 0.35, 0.6, P.concrete, 3.6, RIM + 0.17 + s * 0.35, -20.5 - s * 0.6 + 4.8);
  addWorker(g, P, 0.8, 7.6, -15, 1.4);
  addWorker(g, P, -8, RIM, -22.8, 0);
  // Margen derecha: chacras del valle; margen izquierda: camino y viviendas
  for (let fx = -60; fx < 60; fx += 24) addBox(g, 22, 0.15, 26, I.crop, fx + 12, RIM + 0.07, 38);
  for (let x = -64; x < 64; x += 8) addRoundTree(g, P, x, 22.5, RIM, 0.7, anims);
  addBox(g, 140, 0.08, 4, K.dirtDark, 0, RIM + 0.04, -35);
  addHouseRow(g, P, -68, 68, -44, 1, RIM, 140, { depth: 7, maxFloors: 2, brickRatio: 0.55 });
  addObraSign(g, P, o, -40, -33, RIM, Math.PI, 0.9);
  addLabel(g, P, 'BOCATOMA\nCARAPONGO', 3.6, 6.4, -10.85, 0, 2.6);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Muros de contención en ladera (Sauce Grande, Las Colinas, La Roca de Ore, Vista Hermosa…)
// ---------------------------------------------------------------------------------------------
/**
 * opts.tiers: [{ H, D, len }] de abajo hacia arriba. opts.stairs: escaleras adosadas por nivel. opts.rock: afloramiento.
 */
export function buildMuroContencion(o, P, anims, opts = {}) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? rotOf(o, 17);
  addAO(g, P, 0, 0, 0, 150, 110);
  const tiers = opts.tiers ?? [{ H: 5, D: 14, len: 90 }];

  // Calle al pie del muro
  addBox(g, 140, 0.2, 30, K.dirt, 0, 0.1, 32);
  const top = addRoad(g, P, 140, 7, 0, 24, { y: 0.2, center: 'yellow' });
  addSidewalk(g, P, 140, 2.4, 0, 20.5, -1, { y: 0.2, h: 0.4 });
  addSidewalk(g, P, 140, 2.4, 0, 27.5, 1, { y: 0.2, h: 0.4 });
  addHouseRow(g, P, -68, 68, 29.9, -1, 0.6, 150 + o.id, { depth: 8, maxFloors: 1, brickRatio: 0.4 });
  driveAlong(g, P, anims, { y: top, z: 22.3, half: 68, color: 0xf8fafc, speed: 7, phase: o.id * 5 });
  driveAlong(g, P, anims, { y: top, z: 25.7, half: 68, color: 0xdc2626, dir: -1, speed: 5.5, phase: o.id * 11 });
  for (let x = -60; x <= 60; x += 30) addStreetPole(g, P, x, 28.4, 0.6, -1, 8.5);

  let y = 0.6; // pie del muro (vereda)
  let zf = 19.2; // cara del muro
  tiers.forEach((tr, i) => {
    const { H, D } = tr;
    const len = tr.len ?? 90;
    // Relleno y terraza, ladera natural fuera del tramo intervenido
    addBox(g, len, H, D, K.dirt, 0, y + H / 2, zf - 0.4 - D / 2);
    [-1, 1].forEach((s) => {
      const wx = (140 - len) / 2;
      if (wx < 1) return;
      const slope = addProfileX(g, K.hill, [[zf + 1.5, y], [zf - D * 0.6, y + H], [zf - D, y + H], [zf - D, y]], wx);
      slope.position.x = s * (len / 2 + wx / 2);
    });
    // Zapata (puntera visible), pantalla en paños de 6 m con junta, viga de coronación pintada y baranda
    addBox(g, len, 0.3, 1.2, P.concrete, 0, y + 0.15, zf + 0.5);
    const panels = Math.round(len / 6);
    const pw = len / panels;
    for (let k = 0; k < panels; k += 1) {
      const px = -len / 2 + pw * (k + 0.5);
      addBox(g, pw - 0.03, H, 0.4, I.muroFace, px, y + H / 2, zf - 0.2);
      // Barbacanas de PVC Ø 4" cada 1,5 m en tresbolillo
      for (let r = 0; r * 1.4 + 0.7 < H - 0.6; r += 1) {
        for (let bx = -pw / 2 + 0.75 + (r % 2) * 0.75; bx < pw / 2 - 0.3; bx += 1.5) {
          addCyl(g, 0.06, 0.06, 0.3, I.pvcGrey, px + bx, y + 0.7 + r * 1.4, zf + 0.08, 6, Math.PI / 2);
        }
      }
    }
    addBox(g, len + 0.1, 0.35, 0.55, P.getWallMat(0x1f5216), 0, y + H + 0.17, zf - 0.25);
    addRailing(g, P, len, 0, y + H + 0.35, zf - 0.3, 1.0, 2);
    // Cuneta al pie para el agua de las barbacanas
    addBox(g, len, 0.12, 0.5, P.concreteDark, 0, y + 0.06, zf + 1.35);
    // Escalera adosada al muro (de este nivel al siguiente)
    if (opts.stairs) {
      const dir = i % 2 ? -1 : 1;
      const run = 0.3;
      const rise = 0.18;
      const n = Math.ceil(H / rise);
      const x0 = dir * (len / 2 - 4) - dir * n * run;
      for (let s = 0; s < n; s += 1) addBox(g, run + 0.02, rise * (s + 1), 1.5, P.concrete, x0 + dir * s * run, y + (rise * (s + 1)) / 2, zf + 0.75);
      const a = V(x0, y + 1.0, zf + 1.5);
      const b = V(x0 + dir * n * run, y + H + 1.0, zf + 1.5);
      addTube(g, K.galvanized, a, b, 0.04, 6);
      addBox(g, 1.6, 0.18, 1.6, P.concrete, x0 + dir * (n * run + 0.6), y + H - 0.09, zf + 0.75);
    }
    // Viviendas sobre la terraza (retiradas del borde)
    addHouseRow(g, P, -len / 2 + 2, len / 2 - 2, zf - 2.4, 1, y + H, 160 + o.id * 3 + i, { depth: Math.min(8, D - 3), maxFloors: 2, brickRatio: 0.6 });
    addCrowd(g, P, 2, 0, zf - 1.2, len * 0.3, 0.3, y + H, i + o.id);
    y += H;
    zf -= D;
  });
  // Cerro de fondo y afloramiento rocoso (La Roca de Ore)
  addProfileX(g, K.hill, [[zf + 0.5, 0], [zf + 0.5, y], [zf - 6, y + 6], [-52, y + 12], [-52, 0]], 140);
  if (opts.rock) {
    [[-10, 3.8], [-3, 5], [6, 4.2], [14, 3]].forEach(([rx, r], k) => addRock(g, k % 2 ? P.rockDark : P.rock, rx, y + 3.4 + r * 0.4, zf - 6, r, k + 3));
  }
  addTree(g, P, 46, zf - 9, y + 6);
  addWorker(g, P, -24, 0.6, 18.4, 0.4);
  addObraSign(g, P, o, 30, 18.6, 0.6, 0, 0.75);
  return g;
}

function addTree(g, P, x, z, y) {
  addRoundTree(g, P, x, z, y, 0.9, null);
  addCypress(g, P, x + 6, z + 1, y, 1);
}
