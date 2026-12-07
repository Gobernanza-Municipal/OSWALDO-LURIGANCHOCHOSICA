// Equipamiento urbano modelado según los componentes de cada ficha:
//  · Parques (Cajamarquilla, Parque de la Amistad, Los Aviadores + Mirador Santa María): cerco perimétrico,
//    caminerías, juegos infantiles e inclusivos (columpio nido, carrusel a nivel, rampa, panel sensorial),
//    piso de caucho, biosaludables, losa multiuso, pérgolas, bancas, faroles y mirador en el cerro.
//  · Colegios 1205, 0027, Sánchez Carrión y Semillitas: coberturas tensadas de malla raschel sobre la losa,
//    pabellones de dos pisos, bloque de SS.HH. con tanques, grass sintético de inicial y asta de bandera.
//  · Seguridad ciudadana: central de videovigilancia con muro de monitores, torre de radioenlace, cámaras PTZ en
//    los cruces y camionetas de serenazgo con circulina.
import { addBox, addCyl, addAO, addPerson, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import {
  kit, addPanel, addPrism, addRoad, addSidewalk, addCrosswalk, addStreetPole, addGlobeLamp, addBench, addMetalPergola,
  addPlaque, addRoundTree, addHedge, addHouseRow, addCrowd
} from './map.three.kit.js';
import {
  V, rotOf, infra, addTube, addRing, addObraSign, addLabel, addWorker, addRailing, addPerimeterWall, driveAlong
} from './map.three.infra.kit.js';

/** Cuadrilátero con cuatro esquinas a distinta altura (vela tensada). */
function addSail(g, mat, pts) {
  const [a, b, c, d] = pts;
  const pos = [...a, ...b, ...c, ...a, ...c, ...d];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  g.add(m);
  return m;
}

// ---------- Juegos infantiles e inclusivos ----------

function addSlideTower(g, P, x, z, y, rotY = 0) {
  const K = kit(P);
  const t = new THREE.Group();
  t.position.set(x, y, z);
  t.rotation.y = rotY;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(t, 0.15, 3.6, 0.15, P.getColorMat(0x2563eb, 0.4), sx * 0.9, 1.8, sz * 0.9));
  addBox(t, 2, 0.15, 2, P.getColorMat(0xfacc15, 0.5), 0, 1.6, 0);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.2, 4), P.getColorMat(0xef4444, 0.5));
  roof.position.set(0, 4.1, 0);
  roof.rotation.y = Math.PI / 4;
  t.add(roof);
  // Tobogán y escalera
  addBox(t, 3.6, 0.1, 0.8, P.getColorMat(0x22c55e, 0.35), 2.6, 0.9, 0, 0, 0, -0.45);
  [-0.42, 0.42].forEach((dz) => addBox(t, 3.6, 0.3, 0.06, P.getColorMat(0x22c55e, 0.35), 2.6, 1.05, dz, 0, 0, -0.45));
  for (let s = 0; s < 5; s += 1) addBox(t, 0.25, 0.05, 0.8, K.galvanized, -1.2 - s * 0.25, 0.3 + s * 0.3, 0);
  // Rampa accesible con baranda hacia la plataforma
  addBox(t, 1.2, 0.12, 5.5, P.getColorMat(0xf97316, 0.5), 0, 0.8, -3.7, 0.28, 0, 0);
  [-0.6, 0.6].forEach((dx) => addBox(t, 0.05, 0.05, 5.5, K.galvanized, dx, 1.7, -3.7, 0.28, 0, 0));
  addPanel(t, P.getColorMat(0x8b5cf6, 0.5), 1.8, 0.8, 0, 2.1, 0.92);
  g.add(t);
}

function addSwings(g, P, x, z, y, anims, nest = false) {
  const K = kit(P);
  const I = infra(P);
  const s = new THREE.Group();
  s.position.set(x, y, z);
  const W = 4.4;
  [-1, 1].forEach((sx) => {
    addBox(s, 0.12, 2.9, 0.12, P.getColorMat(0xef4444, 0.4), sx * W / 2, 1.4, -0.7, 0.24, 0, 0);
    addBox(s, 0.12, 2.9, 0.12, P.getColorMat(0xef4444, 0.4), sx * W / 2, 1.4, 0.7, -0.24, 0, 0);
  });
  addBox(s, W + 0.2, 0.14, 0.14, P.getColorMat(0xef4444, 0.4), 0, 2.8, 0);
  const seats = nest ? [0] : [-1.1, 1.1];
  seats.forEach((sx, k) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 2.8, 0);
    [-1, 1].forEach((d) => addBox(pivot, 0.03, 2.1, 0.03, K.blackMetal, d * (nest ? 0.5 : 0.25), -1.05, 0));
    if (nest) {
      addRing(pivot, P.getColorMat(0x2563eb, 0.5), 0.6, 0.08, 0, -2.15, 0, Math.PI / 2);
      addCyl(pivot, 0.55, 0.55, 0.05, I.raschel, 0, -2.15, 0, 12);
    } else addBox(pivot, 0.5, 0.06, 0.25, P.getColorMat(0x0f172a), 0, -2.15, 0);
    s.add(pivot);
    anims.push((t) => { pivot.rotation.x = Math.sin(t * 2.1 + k * 1.3) * (nest ? 0.35 : 0.5); });
  });
  g.add(s);
}

function addCarousel(g, P, x, z, y, anims) {
  const K = kit(P);
  const c = new THREE.Group();
  c.position.set(x, y, z);
  addCyl(g, 1.9, 1.9, 0.12, P.concrete, x, y + 0.06, z, 20);
  addCyl(c, 1.7, 1.7, 0.12, P.getColorMat(0xfacc15, 0.4), 0, 0.18, 0, 20);
  addCyl(c, 0.08, 0.08, 1.1, K.galvanized, 0, 0.75, 0, 6);
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2;
    addBox(c, 1.5, 0.05, 0.05, K.galvanized, Math.cos(a) * 0.75, 1.2, Math.sin(a) * 0.75, 0, -a, 0);
  }
  addRing(c, K.galvanized, 1.55, 0.04, 0, 0.9, 0, Math.PI / 2);
  g.add(c);
  anims.push((t) => { c.rotation.y = t * 0.8; });
}

function addSeesaw(g, P, x, z, y, anims, rotY = 0) {
  const s = new THREE.Group();
  s.position.set(x, y, z);
  s.rotation.y = rotY;
  addBox(s, 0.3, 0.6, 0.3, P.getColorMat(0x2563eb, 0.4), 0, 0.3, 0);
  const beam = new THREE.Group();
  beam.position.y = 0.6;
  addBox(beam, 3.4, 0.1, 0.3, P.getColorMat(0x22c55e, 0.4), 0, 0, 0);
  [-1.5, 1.5].forEach((bx) => addBox(beam, 0.08, 0.35, 0.4, kit(P).blackMetal, bx, 0.22, 0));
  s.add(beam);
  g.add(s);
  anims.push((t) => { beam.rotation.z = Math.sin(t * 1.6) * 0.22; });
}

function addSensoryPanel(g, P, x, z, y, rotY = 0) {
  const s = new THREE.Group();
  s.position.set(x, y, z);
  s.rotation.y = rotY;
  [-0.9, 0.9].forEach((dx) => addBox(s, 0.12, 1.5, 0.12, kit(P).galvanized, dx, 0.75, 0));
  addBox(s, 1.8, 0.9, 0.06, P.getColorMat(0xf8fafc, 0.5), 0, 0.95, 0);
  [[-0.5, 1.1, 0xef4444], [0, 0.8, 0x22c55e], [0.5, 1.1, 0x3b82f6], [-0.3, 0.7, 0xfacc15]].forEach(([dx, dy, c]) => addCyl(s, 0.16, 0.16, 0.06, P.getColorMat(c, 0.4), dx, dy, 0.05, 10, Math.PI / 2));
  g.add(s);
}

function addGymMachine(g, P, x, z, y, kind = 0) {
  const K = kit(P);
  const col = P.getColorMat([0x16a34a, 0xf59e0b, 0x2563eb][kind % 3], 0.4);
  addCyl(g, 0.08, 0.1, 1.7, col, x, y + 0.85, z, 6);
  if (kind % 3 === 0) {
    [-0.4, 0.4].forEach((dz) => addBox(g, 0.35, 0.05, 0.18, K.blackMetal, x + 0.2, y + 0.5, z + dz, 0, 0, 0.3));
    addBox(g, 0.06, 0.06, 1.2, col, x, y + 1.6, z);
  } else if (kind % 3 === 1) {
    addBox(g, 0.5, 0.08, 0.4, col, x + 0.3, y + 0.5, z);
    addBox(g, 0.06, 0.8, 0.06, col, x + 0.6, y + 0.9, z);
  } else {
    addRing(g, col, 0.35, 0.05, x, y + 1.4, z + 0.2, 0, 0);
    addRing(g, col, 0.35, 0.05, x, y + 1.4, z - 0.2, 0, 0);
  }
}

/** Losa deportiva multiuso con arcos de fulbito y tableros de básquet. */
function addLosa(g, P, x, z, y, w = 30, d = 17, rotY = 0) {
  const K = kit(P);
  const l = new THREE.Group();
  l.position.set(x, y, z);
  l.rotation.y = rotY;
  addBox(l, w + 2, 0.25, d + 2, P.concrete, 0, 0.12, 0);
  addBox(l, w, 0.05, d, K.losa, 0, 0.27, 0);
  [-1, 1].forEach((s) => {
    addBox(l, 0.1, 2, 0.1, P.white, s * (w / 2 - 0.1), 1.25, -1.5);
    addBox(l, 0.1, 2, 0.1, P.white, s * (w / 2 - 0.1), 1.25, 1.5);
    addBox(l, 0.1, 0.1, 3.1, P.white, s * (w / 2 - 0.1), 2.25, 0);
    addBox(l, 0.15, 3.2, 0.15, K.blackMetal, s * (w / 2 + 0.6), 1.85, 0);
    addBox(l, 0.08, 1.05, 1.8, P.white, s * (w / 2 + 0.3), 3.4, 0);
    addRing(l, P.getColorMat(0xf97316, 0.4), 0.23, 0.03, s * (w / 2 - 0.05), 3.05, 0, Math.PI / 2);
  });
  g.add(l);
  return l;
}

// ---------------------------------------------------------------------------------------------
// Parques
// ---------------------------------------------------------------------------------------------
/**
 * opts: { inclusive, mirador, losa, alameda, gym, rot }
 */
export function buildParqueBarrio(o, P, anims, opts = {}) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? rotOf(o, 19);
  addAO(g, P, 0, 0, 0, 150, 110);
  addBox(g, 140, 0.2, 100, K.dirt, 0, 0.1, 0);
  const W = 64;
  const D = 44;
  const Y = 0.2;
  const PY = Y + 0.35; // cota del parque (sobre sardinel)

  // Calles perimetrales con veredas, cruces peatonales y viviendas frente al parque
  const top = addRoad(g, P, 140, 7, 0, D / 2 + 6, { y: Y, center: 'yellow' });
  addSidewalk(g, P, 140, 2.4, 0, D / 2 + 9.5, 1, { y: Y, h: 0.35 });
  addHouseRow(g, P, -68, 68, D / 2 + 11.9, -1, Y + 0.35, 210 + o.id, { depth: 9, maxFloors: 3, brickRatio: 0.4 });
  const side = new THREE.Group();
  side.position.set(W / 2 + 6, 0, 0);
  side.rotation.y = Math.PI / 2;
  g.add(side);
  const st = addRoad(side, P, 74, 7, -13, 0, { y: Y, center: 'yellow' });
  addSidewalk(side, P, 74, 2.4, -13, -3.5, -1, { y: Y, h: 0.35 });
  addHouseRow(side, P, -50, 24, -5.9, 1, Y + 0.35, 220 + o.id, { depth: 9, maxFloors: 2, brickRatio: 0.5 });
  addCrosswalk(g, P, 7, -8, D / 2 + 6, Y + 0.3, 0);
  driveAlong(g, P, anims, { y: top, z: D / 2 + 4.3, half: 68, color: 0x16a34a, speed: 7, phase: o.id * 2 });
  driveAlong(side, P, anims, { y: st, z: 1.7, half: 24, color: 0xf8fafc, dir: -1, speed: 6, phase: o.id });

  // Plataforma del parque: sardinel, cerco perimétrico (murete + reja) y grass
  addBox(g, W + 1, 0.35, D + 1, P.concrete, 0, Y + 0.17, 0);
  addBox(g, W, 0.06, D, P.grass, 0, PY + 0.03, 0);
  const fence = (len, x, z, ry) => {
    const f = new THREE.Group();
    f.position.set(x, PY, z);
    f.rotation.y = ry;
    addBox(f, len, 0.5, 0.25, P.getWallMat(0x1f5216), 0, 0.25, 0);
    addBox(f, len, 0.05, 0.05, K.blackMetal, 0, 1.4, 0);
    for (let px = -len / 2; px <= len / 2; px += 0.25) addBox(f, 0.03, 0.9, 0.03, K.blackMetal, px, 0.95, 0);
    for (let px = -len / 2; px <= len / 2 + 0.01; px += 3) addBox(f, 0.3, 1.6, 0.3, P.getWallMat(0xf8fafc), px, 0.8, 0);
    g.add(f);
  };
  // Cerco con accesos libres en el centro de cada lado
  [-1, 1].forEach((s) => {
    fence(W / 2 - 3, s * (W / 4 + 1.5), D / 2, 0);
    fence(W / 2 - 3, s * (W / 4 + 1.5), -D / 2, 0);
    fence(D / 2 - 3, W / 2, s * (D / 4 + 1.5), Math.PI / 2);
    fence(D / 2 - 3, -W / 2, s * (D / 4 + 1.5), Math.PI / 2);
  });
  // Caminerías en cruz y diagonales, plaza central con pileta
  addBox(g, W, 0.08, 3, P.concrete, 0, PY + 0.06, 0);
  addBox(g, 3, 0.08, D, P.concrete, 0, PY + 0.065, 0);
  addCyl(g, 6, 6, 0.1, I.concreteNew, 0, PY + 0.07, 0, 24);
  addCyl(g, 2.4, 2.6, 0.7, P.concrete, 0, PY + 0.4, 0, 20);
  addCyl(g, 2.2, 2.2, 0.08, P.water, 0, PY + 0.72, 0, 20);
  const jet = addCyl(g, 0.15, 0.4, 1.8, P.foam, 0, PY + 1.6, 0, 8);
  anims.push((t) => { jet.scale.y = 1.6 + Math.sin(t * 4) * 0.25; });

  // Cuadrante de juegos (−x, +z): piso de caucho EPDM y juegos
  const jx = -W / 4 - 1;
  const jz = D / 4 + 1;
  addBox(g, 24, 0.12, 15, I.epdm, jx, PY + 0.06, jz);
  addBox(g, 24.4, 0.3, 0.2, P.concrete, jx, PY + 0.15, jz - 7.6);
  addSlideTower(g, P, jx - 6, jz + 2, PY + 0.12, 0);
  addSwings(g, P, jx + 5, jz + 3.5, PY + 0.12, anims, false);
  if (opts.inclusive) {
    addSwings(g, P, jx + 5, jz - 3, PY + 0.12, anims, true);
    addCarousel(g, P, jx - 1, jz - 3.5, PY + 0.12, anims);
    addSensoryPanel(g, P, jx - 9, jz - 4, PY + 0.12, Math.PI / 2);
    addLabel(g, P, 'JUEGOS\nINCLUSIVOS', jx, PY + 2.6, jz - 7.4, Math.PI, 3.2, '#2563eb');
    addBox(g, 0.1, 2.6, 0.1, K.blackMetal, jx, PY + 1.3, jz - 7.45);
  } else {
    addSeesaw(g, P, jx - 1, jz - 3.5, PY + 0.12, anims);
    addSeesaw(g, P, jx + 5, jz - 3.5, PY + 0.12, anims, 0.4);
  }
  addCrowd(g, P, 7, jx, jz, 9, 5, PY + 0.12, o.id + 2);

  // Cuadrante (+x, +z): losa multiuso o biosaludables
  if (opts.losa) {
    addLosa(g, P, W / 4 + 1, D / 4 + 1, PY, 24, 14);
    addCrowd(g, P, 8, W / 4 + 1, D / 4 + 1, 10, 5, PY + 0.3, o.id + 5);
  } else {
    for (let k = 0; k < 6; k += 1) addGymMachine(g, P, W / 4 - 6 + (k % 3) * 5, D / 4 - 2 + Math.floor(k / 3) * 6, PY, k);
    addBox(g, 18, 0.06, 13, I.concreteNew, W / 4, PY + 0.03, D / 4 + 1);
  }
  // Cuadrantes del fondo: pérgolas, bancas, jardines y árboles
  addMetalPergola(g, P, -W / 4, -D / 4, 6, 4, 2.9, PY, 0);
  addMetalPergola(g, P, W / 4, -D / 4, 6, 4, 2.9, PY, 0);
  [[-W / 4 - 9, -D / 4 - 6], [-W / 4 + 9, -D / 4 + 5], [W / 4 - 9, -D / 4 + 6], [W / 4 + 9, -D / 4 - 5], [-3, 18], [12, -14], [-24, -3], [24, 3]].forEach(([tx, tz], k) => addRoundTree(g, P, tx, tz, PY, 0.85 + (k % 3) * 0.12, anims));
  [-20, -10, 10, 20].forEach((bx) => { addBench(g, P, bx, 2.6, PY, Math.PI); addBench(g, P, bx, -2.6, PY, 0); });
  [-W / 2 + 4, W / 2 - 4].forEach((hx) => addHedge(g, P, 14, hx, -D / 4, PY, Math.PI / 2));
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2 + 0.4;
    addGlobeLamp(g, P, Math.cos(a) * 7.4, Math.sin(a) * 7.4, PY, 4, 1);
  }
  [[-W / 2 + 2, -D / 2 + 2], [W / 2 - 2, -D / 2 + 2], [-W / 2 + 2, D / 2 - 2], [W / 2 - 2, D / 2 - 2]].forEach(([lx, lz]) => addGlobeLamp(g, P, lx, lz, PY, 4.2, 3));
  addPlaque(g, P, 4, D / 2 - 2.5, PY, 0);

  // Alameda central en la avenida (Cajamarquilla)
  if (opts.alameda) {
    addBox(g, 140, 0.4, 3.4, K.berm, 0, Y + 0.2, D / 2 + 6);
    addBox(g, 140, 0.05, 1.4, K.paverRed, 0, Y + 0.42, D / 2 + 6);
    for (let x = -60; x <= 60; x += 12) {
      addRoundTree(g, P, x, D / 2 + 6, Y + 0.4, 0.6, null);
      addGlobeLamp(g, P, x + 6, D / 2 + 6, Y + 0.4, 3.6, 1);
    }
  }
  // Mirador en el cerro (Santa María): escalinata en zigzag, plataforma con baranda y pérgola
  if (opts.mirador) {
    const MZ = -D / 2 - 6;
    const MH = 16;
    const hill = addPrism(g, K.hill, [[MZ + 2, 0], [MZ - 16, MH], [-50, MH + 4], [-50, 0]].map(([z, y]) => [-z, y]), 140);
    hill.rotation.y = Math.PI / 2;
    addBox(g, 18, 0.4, 6, I.concreteNew, 22, MH + 0.2, MZ - 19);
    addRailing(g, P, 18, 22, MH + 0.4, MZ - 16.2, 1.1, 1.5);
    addMetalPergola(g, P, 22, MZ - 20, 7, 3, 2.9, MH + 0.4, 0);
    addLabel(g, P, 'MIRADOR\nSANTA MARÍA', 22, MH + 3.6, MZ - 16.1, 0, 3.6);
    addBox(g, 0.12, 3.6, 0.12, K.blackMetal, 22, MH + 1.8, MZ - 16.15);
    const steps = 40;
    for (let s = 0; s < steps; s += 1) {
      const u = s / steps;
      const zz = MZ + 2 - u * 18;
      const yy = u * MH;
      addBox(g, 2.4, 0.45, 0.55, P.concrete, 12, yy + 0.2, zz);
    }
    addTube(g, K.galvanized, V(13.3, 1.1, MZ + 2), V(13.3, MH + 1.1, MZ - 16), 0.04, 6);
    addCrowd(g, P, 4, 22, MZ - 17.5, 6, 0.8, MH + 0.4, o.id + 9);
  } else {
    addHouseRow(g, P, -68, 68, -D / 2 - 4, 1, Y, 230 + o.id, { depth: 10, maxFloors: 3, brickRatio: 0.45 });
  }
  addObraSign(g, P, o, -W / 2 - 3, D / 2 + 1.5, Y, 0, 0.75);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Colegio: coberturas de malla raschel, SS.HH., losa y grass sintético
// ---------------------------------------------------------------------------------------------
export function buildColegio(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = (12 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  addBox(g, 140, 0.2, 100, K.dirt, 0, 0.1, 0);
  const Y = 0.2;
  const SY = Y + 0.25;
  // Calle escolar con cebra amarilla y señal de zona escolar
  const top = addRoad(g, P, 140, 7, 0, 40, { y: Y, center: 'yellow' });
  addSidewalk(g, P, 140, 2.6, 0, 36.5, -1, { y: Y, h: 0.35 });
  addSidewalk(g, P, 140, 2.4, 0, 43.5, 1, { y: Y, h: 0.35 });
  addHouseRow(g, P, -68, 68, 45.9, -1, Y + 0.35, 240, { depth: 8, maxFloors: 3, brickRatio: 0.45 });
  const zebra = addCrosswalk(g, P, 7, 0, 40, Y + 0.3, 0);
  zebra.children.forEach((m) => { m.material = K.curb; });
  driveAlong(g, P, anims, { y: top, z: 38.3, half: 68, color: 0xfacc15, isBus: true, speed: 5, phase: 30 });
  driveAlong(g, P, anims, { y: top, z: 41.7, half: 68, color: 0x334155, dir: -1, speed: 7, phase: 5 });

  // Recinto: muro perimétrico, portada con nombre y losa general de concreto
  addBox(g, 100, 0.25, 68, P.concrete, 0, Y + 0.12, 0);
  addPerimeterWall(g, P, 44, -28, Y, 34, 2.8, 0, 0xfde68a);
  addPerimeterWall(g, P, 44, 28, Y, 34, 2.8, 0, 0xfde68a);
  addPerimeterWall(g, P, 100, 0, Y, -34, 2.8, 0, 0xfde68a);
  addPerimeterWall(g, P, 68, -50, Y, 0, 2.8, Math.PI / 2, 0xfde68a);
  addPerimeterWall(g, P, 68, 50, Y, 0, 2.8, Math.PI / 2, 0xfde68a);
  [-6, 6].forEach((px) => addBox(g, 1.2, 5, 1.2, P.getWallMat(0x1f5216), px, Y + 2.5, 34));
  addBox(g, 13.2, 1.4, 1.2, P.getWallMat(0x1f5216), 0, Y + 5.6, 34);
  addLabel(g, P, 'INSTITUCIÓN\nEDUCATIVA', 0, Y + 5.6, 34.62, 0, 2.6);
  addBox(g, 10.6, 2.6, 0.08, K.gateMetal, 0, Y + 1.3, 34);

  // Pabellones de aulas de dos pisos (en L) con corredor y baranda
  const pab = (x, z, len, rotY) => {
    const p = new THREE.Group();
    p.position.set(x, SY, z);
    p.rotation.y = rotY;
    addBox(p, len, 7, 8, P.getWallMat(0xfef3c7), 0, 3.5, 0);
    addBox(p, len + 0.4, 0.35, 11, P.concrete, 0, 7.15, 1.5);
    addBox(p, len, 0.3, 3, P.concrete, 0, 3.5, 5.5);
    for (let px = -len / 2; px <= len / 2 + 0.01; px += 4) addBox(p, 0.35, 7, 0.35, P.getWallMat(0x1f5216), px, 3.5, 6.8);
    addRailing(p, P, len, 0, 3.65, 6.9, 1.0, 1);
    const rooms = Math.floor(len / 8);
    for (let r = 0; r < rooms; r += 1) {
      const rx = -len / 2 + 4 + r * 8;
      [0, 3.5].forEach((fy) => {
        addBox(p, 1.0, 2.2, 0.08, K.door, rx - 2.6, fy + 1.1, 4.04);
        addBox(p, 4, 1.3, 0.08, K.windowDark, rx + 1, fy + 2.0, 4.04);
      });
    }
    addBox(p, 2.6, 7, 3, P.concrete, len / 2 + 1.3, 3.5, 5.5);
    for (let s = 0; s < 12; s += 1) addBox(p, 2.4, 0.3 * (s + 1), 0.28, P.concrete, len / 2 + 1.3, 0.15 * (s + 1), 3.6 + s * 0.28);
    g.add(p);
  };
  pab(-6, -26, 64, 0);
  pab(-42, 4, 40, Math.PI / 2);
  // Bloque de SS.HH. con tanques elevados
  const ss = new THREE.Group();
  ss.position.set(38, SY, -22);
  addBox(ss, 10, 3.2, 6, P.getWallMat(0xbae6fd), 0, 1.6, 0);
  addBox(ss, 10.4, 0.25, 6.4, P.concrete, 0, 3.32, 0);
  for (let k = -2; k <= 2; k += 1) addBox(ss, 1.2, 0.4, 0.06, K.windowDark, k * 2, 2.7, 3.03);
  [-2.5, 2.5].forEach((dx) => addBox(ss, 1.1, 2.2, 0.06, K.door, dx, 1.1, 3.03));
  addLabel(ss, P, 'SS.HH.', 0, 2.0, 3.06, 0, 1.6, '#0369a1');
  [-2, 2].forEach((dx) => addCyl(ss, 0.6, 0.65, 1.4, K.tank, dx, 4.15, 0, 10));
  g.add(ss);

  // Patio: losa deportiva bajo cobertura de malla raschel tensada (columnas metálicas y velas a dos alturas)
  addLosa(g, P, 8, 6, SY - 0.1, 26, 15);
  const cols = [];
  for (let i = -2; i <= 2; i += 1) [-1, 1].forEach((s) => {
    const cx = 8 + i * 7.5;
    const cz = 6 + s * 10.5;
    const h = (i + 2 + (s > 0 ? 1 : 0)) % 2 === 0 ? 8 : 6.5;
    addCyl(g, 0.16, 0.2, h, K.galvanized, cx, SY + h / 2, cz, 8);
    addBox(g, 0.8, 0.3, 0.8, P.concrete, cx, SY + 0.15, cz);
    cols.push({ i, s, top: V(cx, SY + h, cz) });
  });
  const at = (i, s) => cols.find((c) => c.i === i && c.s === s).top;
  for (let i = -2; i < 2; i += 1) {
    addSail(g, I.raschel, [at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)].map((p, k) => [p.x + (k === 0 || k === 3 ? 0.3 : -0.3), p.y - 0.2, p.z + (k < 2 ? 0.3 : -0.3)]));
    addTube(g, I.rope, at(i, -1), at(i + 1, 1), 0.03, 4);
  }
  // Grass sintético de inicial con juegos y biohuerto
  addBox(g, 18, 0.08, 14, I.turf, 37, SY, 21);
  addSlideTower(g, P, 31, 24, SY + 0.08, Math.PI);
  addSwings(g, P, 41, 25, SY + 0.08, anims, false);
  addBox(g, 10, 0.4, 4, K.dirtDark, 30, SY + 0.2, -10);
  for (let k = 0; k < 5; k += 1) addBox(g, 9, 0.25, 0.3, K.foliage, 30, SY + 0.5, -11.5 + k * 0.75);
  // Asta con bandera y estrado
  addBox(g, 5, 0.6, 3, P.concrete, -24, SY + 0.3, 22);
  addCyl(g, 0.06, 0.08, 9, K.galvanized, -24, SY + 5, 23, 6);
  const flag = new THREE.Group();
  flag.position.set(-24, SY + 8.2, 23);
  [0, 1, 2].forEach((k) => addBox(flag, 0.6, 1.2, 0.03, P.getColorMat(k === 1 ? 0xffffff : 0xdc2626, 0.6), 0.3 + k * 0.6, 0, 0));
  g.add(flag);
  anims.push((t) => { flag.rotation.y = Math.sin(t * 2.4) * 0.25; });
  addCrowd(g, P, 16, 8, 6, 11, 6, SY + 0.2, 4);
  addCrowd(g, P, 8, 37, 19, 6, 4, SY + 0.1, 9);
  [-30, -12, 22].forEach((tx) => addRoundTree(g, P, tx, 30, SY, 0.8, anims));
  addObraSign(g, P, o, 16, 36.2, Y + 0.35, 0, 0.8);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Seguridad ciudadana: central de videovigilancia y patrullaje
// ---------------------------------------------------------------------------------------------
function addPTZPole(g, P, anims, x, z, y, phase = 0) {
  const K = kit(P);
  addBox(g, 0.7, 0.4, 0.7, P.concrete, x, y + 0.2, z);
  addCyl(g, 0.12, 0.16, 9, K.galvanized, x, y + 4.7, z, 8);
  addBox(g, 0.5, 0.7, 0.3, P.getColorMat(0xe5e7eb, 0.4), x, y + 2.6, z + 0.2);
  addBox(g, 1.4, 0.08, 0.08, K.galvanized, x + 0.6, y + 8.8, z);
  const head = new THREE.Group();
  head.position.set(x + 1.2, y + 8.6, z);
  addCyl(head, 0.22, 0.22, 0.2, P.white, 0, 0, 0, 10);
  const dome = new THREE.Mesh(getSharedGeos().sphere, K.windowDark);
  dome.scale.set(0.2, 0.17, 0.2);
  dome.position.y = -0.12;
  head.add(dome);
  addBox(head, 0.12, 0.08, 0.08, infra(P).lightRed, 0.16, 0.02, 0);
  g.add(head);
  anims.push((t) => { head.rotation.y = Math.sin(t * 0.5 + phase) * 1.6; });
  // Cámara fija tipo bala apuntando a la vía
  addBox(g, 0.45, 0.16, 0.16, P.white, x - 0.3, y + 7.6, z + 0.25);
}

function addSerenazgoPickup(parent, P, anims, phase = 0) {
  const I = infra(P);
  const K = kit(P);
  const g = new THREE.Group();
  addAO(g, P, 0, 0, 0, 7, 3.4);
  addBox(g, 5.4, 0.9, 2.1, I.serenazgo, 0, 1.0, 0);
  addBox(g, 2.4, 0.9, 2.0, I.serenazgo, 0.6, 1.9, 0);
  addBox(g, 2.3, 0.6, 2.04, P.windshield, 0.6, 2.0, 0);
  addBox(g, 5.42, 0.25, 2.12, P.getColorMat(0x1d4ed8, 0.4), 0, 1.1, 0);
  addBox(g, 2.4, 0.08, 2.0, K.blackMetal, -1.6, 1.5, 0);
  [-1.7, 1.7].forEach((wx) => [-0.95, 0.95].forEach((wz) => addCyl(g, 0.4, 0.4, 0.3, P.asphalt, wx, 0.4, wz, 10, Math.PI / 2)));
  const red = addBox(g, 0.5, 0.18, 0.5, I.lightRed, 0.6, 2.45, -0.35);
  const blue = addBox(g, 0.5, 0.18, 0.5, I.lightBlue, 0.6, 2.45, 0.35);
  addBox(g, 0.6, 0.06, 1.3, K.blackMetal, 0.6, 2.36, 0);
  parent.add(g);
  anims.push((t) => { const on = Math.sin(t * 9 + phase) > 0; red.visible = on; blue.visible = !on; });
  return g;
}

export function buildSeguridadCentral(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = (-10 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  addBox(g, 140, 0.2, 100, K.dirt, 0, 0.1, 0);
  const Y = 0.2;
  // Cruce de avenidas con cebras y cámaras en cada esquina
  const t1 = addRoad(g, P, 140, 9, 0, 14, { y: Y, center: 'double' });
  const cross = new THREE.Group();
  cross.position.set(22, 0, 0);
  cross.rotation.y = Math.PI / 2;
  g.add(cross);
  const t2 = addRoad(cross, P, 100, 8, 0, 0, { y: Y, center: 'yellow' });
  [-1, 1].forEach((s) => {
    addSidewalk(g, P, 88, 3, -26, 14 + s * 4.5, s, { y: Y, h: 0.35 });
    addSidewalk(g, P, 44, 3, 48, 14 + s * 4.5, s, { y: Y, h: 0.35 });
    addSidewalk(cross, P, 59.5, 2.6, 20.25, s * 4, s, { y: Y, h: 0.35 });
    addSidewalk(cross, P, 31.5, 2.6, -34.25, s * 4, s, { y: Y, h: 0.35 });
  });
  addBox(g, 40, 0.35, 26, P.concrete, -18, Y + 0.17, -7);
  addCrosswalk(g, P, 9, 13, 14, Y + 0.3, 0);
  addCrosswalk(g, P, 9, 31, 14, Y + 0.3, 0);
  [[17, 9], [27, 9], [17, 19], [27, 19]].forEach(([cx, cz], k) => addPTZPole(g, P, anims, cx, cz, Y + 0.35, k));
  [[-40, 19.5], [52, 8.5]].forEach(([cx, cz], k) => addPTZPole(g, P, anims, cx, cz, Y + 0.35, k + 5));

  // Central de videovigilancia: dos pisos, fachada vidriada con muro de monitores, letrero y torre de radioenlace
  const C = new THREE.Group();
  C.position.set(-18, Y + 0.35, -12);
  addBox(C, 30, 9, 16, P.getWallMat(0xf8fafc), 0, 4.5, 0);
  addBox(C, 30.4, 0.5, 16.4, P.getWallMat(0x1f5216), 0, 9.2, 0);
  addBox(C, 30.4, 0.4, 16.4, P.getWallMat(0x1f5216), 0, 4.5, 0);
  addPanel(C, I.screens, 16, 3.2, -4, 6.6, 8.02);
  addBox(C, 17, 3.8, 0.1, P.windshield, -4, 6.6, 8.1);
  for (let k = 0; k < 3; k += 1) addBox(C, 4, 2.6, 0.08, K.windowDark, -12 + k * 8, 2.0, 8.04);
  addBox(C, 3, 2.8, 0.1, P.windshield, 10, 1.4, 8.05);
  addLabel(C, P, 'CENTRAL DE\nVIDEOVIGILANCIA', 10, 6.6, 8.06, 0, 6, '#1f5216');
  addBox(C, 8, 0.3, 4, P.concrete, 10, 3.2, 10);
  [7, 13].forEach((px) => addBox(C, 0.25, 3.2, 0.25, K.galvanized, px, 1.6, 11.8));
  // Torre ventada de radioenlace con antenas
  const TH = 22;
  [[-0.7, -0.7], [0.7, -0.7], [0, 0.7]].forEach(([dx, dz]) => addBox(C, 0.08, TH, 0.08, P.getColorMat(0xef4444, 0.4), 8 + dx, 9.4 + TH / 2, -3 + dz));
  for (let yy = 10; yy < 9.4 + TH; yy += 2.2) addRing(C, K.galvanized, 0.8, 0.03, 8, yy, -3, Math.PI / 2);
  [[1.3, 0], [-0.6, 1.2]].forEach(([dx, dz], k) => addCyl(C, 0.5, 0.5, 0.25, P.white, 8 + dx, 9.4 + TH - 3 - k * 2.5, -3 + dz, 12, Math.PI / 2, 0));
  const beacon = new THREE.Mesh(getSharedGeos().sphere, I.lightRed);
  beacon.scale.setScalar(0.3);
  beacon.position.set(8, 9.4 + TH + 0.3, -3);
  C.add(beacon);
  anims.push((t) => { beacon.visible = Math.sin(t * 3.5) > 0; });
  addBox(C, 4, 1.6, 2, P.getColorMat(0xe5e7eb), -10, 10.2, -4);
  g.add(C);

  // Estacionamiento y flota: camionetas de serenazgo patrullando y estacionadas, motos lineales
  addBox(g, 30, 0.08, 8, P.asphalt, -18, Y + 0.38, 1.2);
  for (let x = -30; x <= -6; x += 4) addBox(g, 0.12, 0.02, 4.4, K.lineWhite, x, Y + 0.43, 2.4);
  [-28, -24, -20].forEach((px, k) => {
    const pk = addSerenazgoPickup(g, P, anims, k);
    pk.position.set(px, Y + 0.4, 0.6);
    pk.rotation.y = Math.PI / 2;
  });
  [0, 1].forEach((k) => {
    const pk = addSerenazgoPickup(g, P, anims, k + 4);
    driveAlong(g, P, anims, { node: pk, y: t1, z: k ? 16.8 : 13.3, half: 68, dir: k ? -1 : 1, speed: 9, phase: k * 60 });
  });
  const pk3 = addSerenazgoPickup(cross, P, anims, 7);
  driveAlong(cross, P, anims, { node: pk3, y: t2, z: -2, half: 50, speed: 8, phase: 20 });
  [-14, -11.5, -9].forEach((mx) => {
    const m = new THREE.Group();
    m.position.set(mx, Y + 0.4, 3.6);
    addBox(m, 0.25, 0.7, 1.9, I.serenazgo, 0, 0.75, 0);
    [-0.7, 0.7].forEach((wz) => addCyl(m, 0.33, 0.33, 0.12, P.asphalt, 0, 0.33, wz, 10, 0, Math.PI / 2));
    g.add(m);
  });
  // Caseta modular de serenazgo en la esquina y personal
  const cas = new THREE.Group();
  cas.position.set(34, Y + 0.35, 22);
  addBox(cas, 3, 2.8, 3, P.getWallMat(0x1f5216), 0, 1.4, 0);
  addBox(cas, 2.4, 1, 0.06, P.windshield, 0, 1.8, 1.53);
  addBox(cas, 3.4, 0.2, 3.4, P.white, 0, 2.9, 0);
  addLabel(cas, P, 'SERENAZGO', 0, 2.5, 1.56, 0, 2.4);
  g.add(cas);
  [[-6, 9.5], [-8, 10], [30, 20.5]].forEach(([px, pz], k) => addPerson(g, P, px, Y + 0.35, pz, k === 2 ? 0x1d4ed8 : 0x1f5216));
  addWorker(g, P, -4, Y + 0.35, 6.8, 0.4);
  addHouseRow(g, P, -68, 15, 22, -1, Y + 0.35, 250, { depth: 10, maxFloors: 3, brickRatio: 0.4 });
  addHouseRow(g, P, 38, 68, 22, -1, Y + 0.35, 251, { depth: 10, maxFloors: 3, brickRatio: 0.4 });
  addHouseRow(g, P, 29, 68, 6.4, 1, Y + 0.35, 252, { depth: 12, maxFloors: 2, brickRatio: 0.5 });
  for (let x = -60; x <= 60; x += 30) addStreetPole(g, P, x, 19.6, Y + 0.35, -1, 9);
  addObraSign(g, P, o, -44, 8.5, Y + 0.35, 0, 0.8);
  const bus = addSculptedVehicle(g, P, 0, t1, 10.8, true, 0xf59e0b, 1);
  anims.push((t) => { bus.position.x = ((t * 6 + 40) % 136) - 68; });
  return g;
}
