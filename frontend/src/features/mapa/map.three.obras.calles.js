// Obras viales y escaleras modeladas según las fotos y videos oficiales:
//  · Las Praderas (Cerro Camote): avenida con separador de adoquín, óvalo con jardinera, losa deportiva y laderas.
//  · Valle El Triunfo: eje amarillo, sardineles amarillos, bermas verdes, mural "Te ♥ Valle el Triunfo",
//    plazuela triangular con faroles de globo, monolito de inauguración y alameda con pérgolas.
//  · Escaleras Valle El Triunfo (Pasaje Huanta): escalinata pintada como teclado de piano.
//  · Flores del Ayllu / Yanacoto / pavimentación local: calle de barrio con veredas altas, eje amarillo y banderines.
//  · San Fernando Alto: óvalo con jardín, cruces peatonales, "PARE", setos y árboles.
import { addBox, addCyl, addAO, addPerson } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import {
  kit, addBeam, addPanel, addPrism, addRoad, addSidewalk, addBerm, addCrosswalk, addArrow, addManhole, addGlobeLamp,
  addStreetPole, addWire, addFestoon, addBench, addMetalPergola, addPlaque, addRoundTree, addEucalyptus, addHedge,
  addHouseRow, addCrowd, addMototaxi
} from './map.three.kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rotOf = (o, k) => (((o.id * k) % 180) * Math.PI) / 180;

/** Auto que recorre una pista a lo largo de x en el carril z. */
function driveX(g, P, anims, { y, z, half, isBus = false, color, dir = 1, speed = 8, phase = 0 }) {
  const car = addSculptedVehicle(g, P, 0, y, z, isBus, color, dir);
  anims.push((t) => {
    const d = ((t * speed + phase) % (half * 2)) - half;
    car.position.x = dir > 0 ? d : -d;
  });
  return car;
}

/** Pista recta entre dos puntos (x, z). */
function addRoadBetween(g, P, a, b, width, y) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const grp = new THREE.Group();
  grp.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  grp.rotation.y = Math.atan2(-dz, dx);
  g.add(grp);
  return addRoad(grp, P, Math.hypot(dx, dz), width, 0, 0, { center: 'yellow' });
}

/** Losa poligonal horizontal de espesor h sobre puntos (x, z). */
function addSlab(g, mat, pts, y, h) {
  const sh = new THREE.Shape();
  pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.y = y;
  g.add(m);
  return m;
}

const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Ladera de cerro escalonada (terrazas) detrás de una fila de casas. */
function addHillside(g, P, x, z, w, d, steps, stepH, face = 1, seed = 1) {
  const K = kit(P);
  for (let i = 0; i < steps; i += 1) {
    const zz = z + face * (i * d) / steps;
    const h = (i + 1) * stepH;
    addBox(g, w, h, d / steps + 0.2, i % 2 ? K.hill : K.dirt, x, h / 2, zz + face * d / steps / 2);
    if (i < steps - 1) addHouseRow(g, P, x - w / 2 + 2, x + w / 2 - 2, zz + face * (d / steps) * 0.1, -face, h, seed + i * 5, { depth: d / steps * 0.8, maxFloors: 2, brickRatio: 0.65 });
  }
}

// ---------------------------------------------------------------------------------------------
// Las Praderas, Cerro Camote (CUI 2618179)
// ---------------------------------------------------------------------------------------------
export function buildPraderas(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (24 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  addBox(g, 140, 0.2, 100, K.dirt, 0, 0.1, 0);

  // Avenida principal (x): dos calzadas de 7 m con separador central de adoquín gris y sardineles amarillos
  const y0 = 0.2;
  [-1, 1].forEach((s) => {
    const top = addRoad(g, P, 120, 7, 10, s * 6, { y: y0, center: 'none' });
    for (let x = -40; x <= 60; x += 20) addArrow(g, P, x, s * 6, top, s > 0 ? 0 : Math.PI);
    addSidewalk(g, P, 120, 3, 10, s * 9.5, s, { y: y0 });
  });
  addBox(g, 120, 0.5, 5, K.paverGrid, 10, y0 + 0.25, 0);
  [-1, 1].forEach((s) => addBox(g, 120, 0.56, 0.22, K.curb, 10, y0 + 0.28, s * 2.4));
  for (let x = -40; x <= 60; x += 16) { addBox(g, 3, 0.7, 2, P.concrete, x, y0 + 0.6, 0); addBox(g, 2.6, 0.3, 1.6, K.berm, x, y0 + 1.0, 0); }

  // Óvalo con jardinera circular y calle transversal (z) en x = -52
  addCyl(g, 9.5, 9.5, 0.3, P.asphalt, -52, y0 + 0.15, 0, 24);
  addCyl(g, 4.2, 4.2, 0.6, K.curb, -52, y0 + 0.3, 0, 20);
  addCyl(g, 3.9, 3.9, 0.75, K.berm, -52, y0 + 0.38, 0, 20);
  addRoundTree(g, P, -52, 0, y0 + 0.7, 0.9, anims);
  const cross = new THREE.Group();
  cross.position.set(-52, y0, 0);
  cross.rotation.y = Math.PI / 2;
  g.add(cross);
  [-1, 1].forEach((s) => addRoad(cross, P, 36, 7, s * 27, 0, { center: 'yellow' }));
  [-1, 1].forEach((s) => addCrosswalk(g, P, 7, -38, s * 6, y0 + 0.3));

  // Losa deportiva al costado de la avenida (foto 2)
  addBox(g, 34, 0.3, 20, K.losa, 20, y0 + 0.15, 24);
  [-1, 1].forEach((s) => {
    addBox(g, 0.12, 2.2, 3, P.white, 20 + s * 16, y0 + 1.1, 24);
    addBox(g, 0.12, 0.12, 3, P.white, 20 + s * 16, y0 + 2.2, 24);
  });
  addCrowd(g, P, 6, 20, 24, 10, 6, y0 + 0.3, 3);

  // Viviendas en ladera (ladrillo y tarrajeo) y cerro de fondo
  addHouseRow(g, P, -40, 70, -12.5, 1, y0 + 0.45, 4, { maxFloors: 3, brickRatio: 0.6 });
  addHouseRow(g, P, -40, 0, 12.5, -1, y0 + 0.45, 6, { maxFloors: 3, brickRatio: 0.6 });
  addHillside(g, P, 10, -23, 120, 26, 3, 3.2, -1, 7);
  addPrism(g, K.hill, [[-75, 0], [-75, 20], [-68, 6], [-64, 0]], 100);

  // Postes de alumbrado, cableado y banderines de la inauguración
  for (let x = -36; x <= 60; x += 24) {
    addStreetPole(g, P, x, 10.6, y0 + 0.45, -1);
    addStreetPole(g, P, x + 12, -10.6, y0 + 0.45, 1);
    if (x + 24 <= 60) addWire(g, P, V(x, y0 + 8, 10.6), V(x + 24, y0 + 8, 10.6));
  }
  addFestoon(g, P, V(-36, 7.5, 10.6), V(-24, 7.5, -10.6), 1.2);
  addFestoon(g, P, V(12, 7.5, 10.6), V(24, 7.5, -10.6), 1.2);
  addCrowd(g, P, 10, -20, 0, 6, 8, y0 + 0.5, 1);

  const top = y0 + 0.3;
  driveX(g, P, anims, { y: top, z: 6, half: 60, color: 0xf8fafc, speed: 8, phase: 10 });
  driveX(g, P, anims, { y: top, z: -6, half: 60, color: 0xdc2626, dir: -1, speed: 7, phase: 50 });
  const moto = addMototaxi(g, P, 0, -7, top, 0x2563eb);
  moto.rotation.y = Math.PI;
  anims.push((t) => { moto.position.x = 60 - ((t * 5 + 30) % 110); });
  return g;
}

// ---------------------------------------------------------------------------------------------
// Pistas de Valle El Triunfo (CUI 2607851)
// ---------------------------------------------------------------------------------------------
export function buildTriunfo(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (-14 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  addBox(g, 140, 0.2, 100, K.dirt, 0, 0.1, 0);
  const y0 = 0.2;

  // Pista principal (x) con eje amarillo, bermas verdes y veredas con sardinel amarillo
  const top = addRoad(g, P, 140, 8, 0, 0, { y: y0, center: 'yellow' });
  [-1, 1].forEach((s) => {
    addBerm(g, P, 140, 2.2, 0, s * 5.1, y0);
    addSidewalk(g, P, 140, 2.4, 0, s * 6.2, s, { y: y0, h: 0.3 });
  });
  [-50, -10, 30].forEach((x) => { addArrow(g, P, x, -2, top, Math.PI); addArrow(g, P, x + 12, 2, top, 0); });
  [-30, 46].forEach((x) => addCrosswalk(g, P, 8, x, 0, top - 0.02));

  // Mural "Te ♥ Valle el Triunfo" sobre el muro perimétrico (lado sur)
  addBox(g, 42, 3.2, 0.5, P.getWallMat(0xf1f5f9), -40, y0 + 1.6, -9.2);
  addPanel(g, K.mural, 41, 3, -40, y0 + 1.6, -8.94);
  addHouseRow(g, P, -12, 70, -8.6, 1, y0, 16, { maxFloors: 3, brickRatio: 0.5 });

  // Muro y viviendas detrás del mural
  addHouseRow(g, P, -61, -19, -9.6, 1, y0, 18, { maxFloors: 2, brickRatio: 0.7 });

  // Plazuela triangular entre dos ramales que salen de la pista (foto aérea 3)
  const apex = [20, 11.5];
  const left = [9, 44];
  const right = [31, 44];
  addRoadBetween(g, P, [14, 8.4], [2.5, 46], 7, y0);
  addRoadBetween(g, P, [26, 8.4], [37.5, 46], 7, y0);
  addSlab(g, P.concrete, [apex, right, left], y0, 0.45);
  [[apex, right], [right, left], [left, apex]].forEach(([a, b]) => {
    const pa = V(a[0], y0 + 0.24, a[1]);
    const pb = V(b[0], y0 + 0.24, b[1]);
    addBeam(g, K.curb, pa, pb, 0.25, 0.5);
  });
  const c = [(apex[0] + left[0] + right[0]) / 3, (apex[1] + left[1] + right[1]) / 3];
  [apex, left, right].forEach((v) => {
    const pg = lerp2(c, v, 0.45);
    addBox(g, 4, 0.6, 3, K.berm, pg[0], y0 + 0.5, pg[1]);
    const pl = lerp2(c, v, 0.78);
    addGlobeLamp(g, P, pl[0], pl[1], y0 + 0.45, 4.2, 1);
  });
  [lerp2(left, right, 0.2), lerp2(left, right, 0.8)].forEach(([x, z]) => addGlobeLamp(g, P, x, z - 1, y0 + 0.45, 4.2, 1));
  addPlaque(g, P, apex[0], apex[1] + 5, y0 + 0.45, 0);
  addBench(g, P, c[0] - 3, c[1] + 4, y0 + 0.45, 0);
  addBench(g, P, c[0] + 3, c[1] + 4, y0 + 0.45, 0);

  // Alameda con adoquín rojo, pérgolas metálicas, bancas y faroles junto a la explanada (foto 13)
  addBox(g, 36, 0.4, 2, K.berm, 58, y0 + 0.2, 10.4);
  addBox(g, 36, 0.35, 5, K.paverRed, 58, y0 + 0.18, 13.9);
  [46, 64].forEach((x) => addMetalPergola(g, P, x, 14.2, 4.5, 3, 2.9, y0 + 0.35, 0));
  for (let x = 42; x <= 74; x += 8) addGlobeLamp(g, P, x, 11.7, y0 + 0.35, 4, 1);
  addBox(g, 36, 0.25, 24, K.dirtDark, 58, y0 + 0.12, 28.5);

  // Viviendas del lado norte, al oeste de la plazuela, y cerro de fondo
  addHouseRow(g, P, -70, 2, 8.6, -1, y0, 17, { maxFloors: 3, brickRatio: 0.55 });
  addHillside(g, P, -37, 19, 66, 30, 3, 3, 1, 21);

  // Postes y cableado
  for (let x = -60; x <= 60; x += 30) {
    addStreetPole(g, P, x, 7.8, y0 + 0.3, -1);
    addStreetPole(g, P, x + 15, -7.8, y0 + 0.3, 1);
  }
  addCrowd(g, P, 8, 20, 8, 5, 3, y0 + 0.45, 2);
  driveX(g, P, anims, { y: top, z: 2, half: 68, color: 0xdc2626, speed: 9, phase: 0 });
  driveX(g, P, anims, { y: top, z: -2, half: 68, color: 0x334155, dir: -1, speed: 7, phase: 40 });
  const moto = addMototaxi(g, P, 0, 2, top, 0x1d4ed8);
  anims.push((t) => { moto.position.x = ((t * 5 + 70) % 136) - 68; });
  return g;
}

// ---------------------------------------------------------------------------------------------
// Escalinata "piano" de Valle El Triunfo (CUI 2653314) — también usada como base para escaleras con color
// ---------------------------------------------------------------------------------------------
export function buildEscaleraPiano(o, P, anims, opts = {}) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? rotOf(o, 29);
  addAO(g, P, 0, 0, 0, 130, 110);
  const piano = opts.piano ?? true;
  const steps = 34;
  const rise = 0.75;
  const run = 1.7;
  const z0 = 14;
  const hillH = steps * rise;
  const sideColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x8b5cf6];

  // Calle al pie con berma y sardinel amarillo
  const top = addRoad(g, P, 130, 7, 0, 22, { y: 0, center: 'yellow' });
  addBerm(g, P, 130, 1.8, 0, 17.3, 0);
  addSidewalk(g, P, 130, 2.6, 0, 16.4, -1, { h: 0.35 });
  driveX(g, P, anims, { y: top, z: 20.3, half: 62, color: 0x16a34a, speed: 8 });
  driveX(g, P, anims, { y: top, z: 23.7, half: 62, color: 0xf59e0b, dir: -1, speed: 6, phase: 30 });

  // Cerro rocoso: perfil en (z, y) extruido a lo largo de x
  const hill = addPrism(g, K.hill, [[z0 + 0.5, 0], [z0 - steps * run, hillH + 0.6], [-62, hillH + 2.5], [-62, 0]], 130);
  hill.rotation.y = -Math.PI / 2;

  // Escalinata: huellas tipo teclado, contrahuellas y muretes laterales pintados en franjas de colores
  const w = 4.2;
  for (let i = 0; i < steps; i += 1) {
    const y = i * rise;
    const z = z0 - i * run;
    const landing = i % 9 === 8;
    addBox(g, w, rise, run + 0.02, P.concrete, 0, y + rise / 2 + 0.6, z - run / 2);
    if (piano && !landing) addPanel(g, K.piano, w, run, 0, y + rise + 0.62, z - run / 2, 0, -Math.PI / 2);
    else addBox(g, w, 0.04, run, P.getColorMat(sideColors[i % sideColors.length], 0.5), 0, y + rise + 0.62, z - run / 2);
    [-1, 1].forEach((s) => {
      addBox(g, 0.35, rise + 1.1, run + 0.02, P.getColorMat(sideColors[Math.floor(i / 3) % sideColors.length], 0.55), s * (w / 2 + 0.18), y + (rise + 1.1) / 2 + 0.6, z - run / 2);
    });
  }
  // Pasamanos continuos
  [-1, 1].forEach((s) => {
    const a = V(s * (w / 2 + 0.18), 0.6 + 2.0, z0);
    const b = V(s * (w / 2 + 0.18), 0.6 + hillH + 2.0, z0 - steps * run);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, a.distanceTo(b), 6), K.galvanized);
    rail.position.copy(a).add(b).multiplyScalar(0.5);
    rail.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    g.add(rail);
  });
  // Letreros de colores al inicio (foto 5) y faroles en los descansos
  [-1, 1].forEach((s, i) => addBox(g, 3, 1.2, 0.15, P.getColorMat(i ? 0x2563eb : 0xfacc15, 0.5), s * 4.2, 3.8, z0 - 2));
  for (let i = 8; i < steps; i += 9) addGlobeLamp(g, P, w / 2 + 1, z0 - i * run - run / 2, i * rise + 1.3, 3.6, 1);

  // Viviendas escalonadas a ambos lados, cada fila sobre su terraza con muro de pirca
  const zTop = z0 - steps * run;
  const hillAt = (z) => Math.max(0, Math.min(1, (z0 + 0.5 - z) / (z0 + 0.5 - zTop))) * (hillH + 0.6);
  [-1, 1].forEach((s) => {
    for (let k = 0; k < 4; k += 1) {
      const zz = z0 - 10 - k * 12;
      const yy = hillAt(zz - 9);
      const yFront = hillAt(zz) - 0.4;
      const x0 = s > 0 ? 6 : -42;
      addBox(g, 36, yy - yFront, 9.6, P.rockDark, x0 + 18, (yy + yFront) / 2, zz - 4.6);
      addHouseRow(g, P, x0, x0 + 36, zz, 1, yy, 40 + k * 3 + (s > 0 ? 1 : 0), { depth: 8.5, maxFloors: 2, brickRatio: 0.6 });
    }
  });
  addHouseRow(g, P, -64, -8, 13.8, 1, 0, 51, { depth: 8, maxFloors: 2 });
  addHouseRow(g, P, 8, 64, 13.8, 1, 0, 52, { depth: 8, maxFloors: 2 });

  // Vecinos subiendo
  const walkers = [0, 1, 2].map((k) => addPerson(g, P, k - 1, 0.6, z0, [0xef4444, 0x2563eb, 0x22c55e][k]));
  anims.push((t) => {
    walkers.forEach((p, k) => {
      const u = ((t * 0.9 + k * 11) % steps);
      p.position.z = z0 - u * run - run / 2;
      p.position.y = Math.floor(u) * rise + rise + 0.62;
    });
  });
  return g;
}

// ---------------------------------------------------------------------------------------------
// Calle de barrio (Flores del Ayllu, Yanacoto y pavimentaciones locales)
// ---------------------------------------------------------------------------------------------
export function buildCalleBarrio(o, P, anims, opts = {}) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? rotOf(o, 23);
  addAO(g, P, 0, 0, 0, 150, 100);
  const seed = opts.seed ?? o.id;
  const width = opts.width ?? 7;
  const slope = opts.slope ?? 0;
  const len = 130;

  // La calle sube con pendiente suave (Yanacoto) mediante un grupo inclinado
  const street = new THREE.Group();
  street.rotation.z = slope;
  g.add(street);
  const top = addRoad(street, P, len, width, 0, 0, { y: 0.2, center: 'yellow' });
  addBox(street, len, 0.2, 60, K.dirt, 0, 0.1, 0);
  for (let x = -50; x <= 50; x += 25) addManhole(street, P, x, -1.2, top);
  [-40, 10].forEach((x) => { addArrow(street, P, x, -width / 4, top, Math.PI); addArrow(street, P, x + 14, width / 4, top, 0); });

  const half = width / 2;
  if (opts.eucalyptus) {
    // Un lado con berma de tierra, cerco de madera y eucaliptos (foto Yanacoto)
    addBox(street, len, 0.35, 4, K.dirtDark, 0, 0.3, -(half + 2));
    addBox(street, len, 0.42, 0.22, K.curb, 0, 0.3, -(half + 0.1));
    for (let x = -60; x <= 60; x += 9) addEucalyptus(street, P, x + (x % 2), -(half + 2.6), 0.4, 0.95 + ((x * 7) % 3) * 0.1);
    addBox(street, len * 0.6, 2, 0.12, P.wood, -20, 1.4, -(half + 4.6));
    addHouseRow(street, P, -64, 64, half + 2.4, -1, 0.65, seed, { maxFloors: 2, colors: opts.colors });
    addSidewalk(street, P, len, 2.2, 0, half, 1, { y: 0.2, h: 0.45 });
  } else {
    // Veredas altas con gradas hacia las puertas, muros blancos y casas de colores (foto Ayllu)
    [-1, 1].forEach((s) => {
      addSidewalk(street, P, len, 2.4, 0, s * half, s, { y: 0.2, h: 0.55 });
      addHouseRow(street, P, -64, 64, s * (half + 2.4), -s, 0.75, seed + (s > 0 ? 1 : 0), { maxFloors: opts.maxFloors ?? 2, colors: opts.colors, brickRatio: opts.brickRatio ?? 0.35 });
    });
  }

  // Postes, cableado y banderines de inauguración
  for (let x = -54; x <= 54; x += 27) {
    addStreetPole(street, P, x, half + 1.9, 0.75, -1, 8.5);
    if (x + 27 <= 54) addWire(street, P, V(x, 8.3, half + 1.9), V(x + 27, 8.3, half + 1.9), 0.5);
  }
  if (opts.festoon !== false) {
    for (let x = -45; x <= 45; x += 15) addFestoon(street, P, V(x, 6.2, half + 1.6), V(x + 7, 6.2, -(half + 1.6)), 0.8, 10);
  }
  addCrowd(street, P, opts.crowd ?? 9, -8, half - 0.6, 7, 0.5, top, seed);
  driveX(street, P, anims, { y: top, z: -width / 4, half: 62, color: [0x334155, 0xdc2626, 0xf8fafc][seed % 3], dir: -1, speed: 6, phase: seed * 9 });
  if (width >= 7) {
    const moto = addMototaxi(street, P, 0, width / 4, top, 0x16a34a);
    anims.push((t) => { moto.position.x = ((t * 4.5 + seed * 13) % 124) - 62; });
  }
  return g;
}

export const buildAyllu = (o, P, anims) => buildCalleBarrio(o, P, anims, { rot: (8 * Math.PI) / 180, colors: [0xf472b6, 0x22d3ee, 0xf8fafc, 0xe2e8f0, 0xfde68a], brickRatio: 0.45 });
export const buildYanacoto = (o, P, anims) => buildCalleBarrio(o, P, anims, { rot: (-30 * Math.PI) / 180, slope: 0.06, eucalyptus: true, colors: [0x60a5fa, 0xfde68a, 0xf8fafc, 0x5eead4] });

// ---------------------------------------------------------------------------------------------
// Óvalo de San Fernando Alto, Florida y Primavera (CUI 2549055)
// ---------------------------------------------------------------------------------------------
export function buildSanFernando(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (35 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 120);
  addBox(g, 140, 0.2, 110, K.dirt, 0, 0.1, 0);
  const y0 = 0.2;

  // Óvalo central con jardín, sardinel amarillo y árbol
  addCyl(g, 13, 13, 0.3, P.asphalt, 0, y0 + 0.15, 0, 28);
  addCyl(g, 6.2, 6.2, 0.55, K.curb, 0, y0 + 0.28, 0, 24);
  addCyl(g, 5.9, 5.9, 0.7, K.berm, 0, y0 + 0.35, 0, 24);
  addRoundTree(g, P, 0, 0, y0 + 0.7, 1.3, anims);
  [[-2.5, 2], [2.4, -2.2]].forEach(([x, z]) => addHedge(g, P, 2.2, x, z, y0 + 0.7, 0.6));

  // Cuatro brazos de pista con cebras, "PARE", bermas con setos y veredas
  const arms = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  arms.forEach((a, i) => {
    const arm = new THREE.Group();
    arm.rotation.y = a;
    g.add(arm);
    const L = 58;
    const top = addRoad(arm, P, L, 7.5, 12 + L / 2, 0, { y: y0, center: 'yellow' });
    addCrosswalk(arm, P, 7.5, 16.5, 0, top - 0.02);
    addBox(arm, 0.5, 0.04, 3.4, K.lineWhite, 19.2, top + 0.02, -1.9);
    [-1, 1].forEach((s) => {
      addBerm(arm, P, L - 6, 1.6, 15 + L / 2, s * 4.6, y0);
      for (let x = 22; x < 12 + L; x += 9) {
        if ((x + i) % 2) addHedge(arm, P, 3, x, s * 4.6, y0 + 0.4);
        else addRoundTree(arm, P, x, s * 4.6, y0 + 0.4, 0.85);
      }
      addSidewalk(arm, P, L - 6, 2.2, 15 + L / 2, s * 5.4, s, { y: y0, h: 0.3 });
    });
  });
  // Bloques de vivienda de material noble (2-4 pisos) en las cuatro esquinas
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], k) => {
    addHouseRow(g, P, sx > 0 ? 18 : -70, sx > 0 ? 70 : -18, sz * 8.2, -sz, y0 + 0.3, 60 + k, { maxFloors: 4, brickRatio: 0.3, colors: [0xf8fafc, 0xfde68a, 0xfecaca, 0xe2e8f0, 0x93c5fd] });
    const corner = new THREE.Group();
    corner.rotation.y = Math.PI / 2;
    g.add(corner);
    addHouseRow(corner, P, sz > 0 ? -70 : 18, sz > 0 ? -18 : 70, sx * 8.2, -sx, y0 + 0.3, 70 + k, { maxFloors: 3, brickRatio: 0.3, colors: [0xf8fafc, 0xfde68a, 0xe2e8f0] });
  });
  // Monolito de inauguración junto al óvalo
  addPlaque(g, P, 9.5, 9.5, y0 + 0.3, Math.PI * 1.25);

  // Autos girando en el óvalo
  const ring = [0xdc2626, 0x2563eb, 0xf8fafc].map((c, k) => {
    const car = addSculptedVehicle(g, P, 0, y0 + 0.3, 0, false, c, 1);
    car.scale.setScalar(0.85);
    return { car, k };
  });
  anims.push((t) => {
    ring.forEach(({ car, k }) => {
      const a = t * 0.45 + (k * Math.PI * 2) / 3;
      car.position.set(Math.cos(a) * 9.4, y0 + 0.3, -Math.sin(a) * 9.4);
      car.rotation.y = a + Math.PI / 2;
    });
  });
  addCrowd(g, P, 5, 9, 9, 2, 2, y0 + 0.3, 6);
  return g;
}
