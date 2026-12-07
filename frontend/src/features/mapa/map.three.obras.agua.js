// Agua potable y saneamiento, modelados con los componentes que detalla cada ficha:
//  · Pozo tubular Nicolás de Piérola – Quirio: cabezal del pozo, caseta de válvulas, subestación aérea biposte,
//    cámara de rebombeo, línea de impulsión al reservorio apoyado en el cerro y aducción hacia el barrio.
//  · Pozo sustituto: pozo antiguo clausurado, pozo nuevo, línea de impulsión bajo la calle con cajas de válvulas
//    de aire en los puntos altos y tramo expuesto sobre dados en la ladera.
//  · PTAP Quebrada Juan Carossio (1ra etapa, en ejecución): cámara rompe presión → cámara de distribución de
//    caudales → floculador vertical de pantallas → sedimentador de placas → caseta de válvulas, en terrazas.
//  · RAE 10 Mariscal Castilla: cisterna, caseta de bombeo, reservorio elevado (fuste y cuba), muro de contención.
//  · Desagüe Las Laderas de San Antonio: colector con buzones, conexiones domiciliarias y frente con zanja entibada.
import { addBox, addCyl, addAO, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import { kit, addPanel, addPrism, addRoad, addSidewalk, addStreetPole, addWire, addHouseRow, addCrowd } from './map.three.kit.js';
import {
  V, rotOf, infra, addTube, addPipeline, addRing, addTerrain, addObraSign, addLabel, addWorker, addRailing, addPerimeterWall,
  addCaseta, addOpenTank, addReservorioApoyado, addValveBox, addBuzon, addValve, driveAlong, addMixer, addRock
} from './map.three.infra.kit.js';

/** Cabezal de pozo tubular: losa, brocal, columna de descarga con válvulas, manómetro y caudalímetro. */
function addPozo(g, P, x, z, y, dir = 1) {
  const K = kit(P);
  const I = infra(P);
  addBox(g, 3.4, 0.3, 3.4, P.concrete, x, y + 0.15, z);
  addCyl(g, 0.45, 0.45, 0.7, I.concreteNew, x, y + 0.65, z, 12);
  addCyl(g, 0.38, 0.38, 0.12, K.gateMetal, x, y + 1.05, z, 12);
  addCyl(g, 0.14, 0.14, 1.1, I.steelBlue, x, y + 1.6, z, 8);
  const p0 = V(x, y + 2.1, z);
  const p1 = V(x + dir * 3.6, y + 2.1, z);
  const p2 = V(x + dir * 3.6, y + 0.4, z);
  addPipeline(g, I.steelBlue, [p0, p1, p2], 0.14);
  addValve(g, P, x + dir * 1.0, y + 2.1, z, 0.16);
  addValve(g, P, x + dir * 2.6, y + 2.1, z, 0.16);
  addCyl(g, 0.12, 0.12, 0.05, P.white, x + dir * 1.8, y + 2.45, z, 10, Math.PI / 2);
  addBox(g, 0.45, 0.35, 0.35, P.getColorMat(0x0f172a), x + dir * 1.8, y + 2.1, z);
  // Tablero eléctrico sobre pedestal
  addBox(g, 0.6, 1.4, 0.4, P.concrete, x - dir * 1.6, y + 1.0, z + 1.2);
  addBox(g, 0.8, 1.1, 0.35, P.getColorMat(0x9ca3af, 0.4), x - dir * 1.6, y + 1.85, z + 1.2);
}

/** Subestación aérea biposte con transformador, seccionadores y bajada al tablero. */
function addSubestacion(g, P, x, z, y) {
  const K = kit(P);
  [-1.2, 1.2].forEach((dx) => addCyl(g, 0.16, 0.24, 11, P.concrete, x + dx, y + 5.5, z, 8));
  addBox(g, 3.4, 0.2, 1.2, P.concrete, x, y + 6.0, z);
  addBox(g, 1.4, 1.3, 0.9, K.pole, x, y + 6.8, z);
  for (let k = -2; k <= 2; k += 1) addBox(g, 0.04, 1.1, 1.0, K.pole, x + k * 0.16, y + 6.8, z);
  addBox(g, 3.6, 0.12, 0.12, K.pole, x, y + 10, z);
  [-1.2, 0, 1.2].forEach((dx) => {
    addCyl(g, 0.06, 0.06, 0.35, P.white, x + dx, y + 10.25, z, 6);
    addBox(g, 0.08, 0.5, 0.08, K.blackMetal, x + dx * 0.6, y + 8.6, z);
  });
  addTube(g, K.blackMetal, V(x, y + 6.0, z), V(x, y + 0.5, z), 0.05, 5);
}

/** Línea de tubería expuesta sobre dados de concreto, siguiendo un perfil de terreno. */
function addExposedLine(g, P, mat, pts, r = 0.16, every = 4) {
  addPipeline(g, mat, pts, r);
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const n = Math.max(1, Math.floor(a.distanceTo(b) / every));
    for (let k = 0; k < n; k += 1) {
      const p = a.clone().lerp(b, k / n);
      addBox(g, 0.6, 0.5, 0.6, P.concrete, p.x, p.y - r - 0.2, p.z);
    }
  }
}

/** Cerro que sube hacia +x a partir de x0 y se aplana en la cumbre (cota top). */
function hillUpX(x0, slope, top, noise = 0.6) {
  return (x, z) => {
    const base = Math.min(top, Math.max(0, (x - x0) * slope));
    return 0.2 + base + (base > 0.5 && base < top - 0.2 ? Math.sin(x * 0.4 + z * 0.3) * noise : 0);
  };
}

// ---------------------------------------------------------------------------------------------
// Pozo tubular, caseta de válvulas, rebombeo, impulsión y aducción (Nicolás de Piérola – Quirio)
// ---------------------------------------------------------------------------------------------
export function buildPozoTubular(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 31);
  addAO(g, P, 0, 0, 0, 150, 110);
  const h = hillUpX(14, 0.42, 16);
  addTerrain(g, K.hill, 140, 100, 56, 20, h);
  // Recinto del pozo con muro perimétrico y portón
  const Y = 0.2;
  addBox(g, 30, 0.1, 22, P.concrete, -10, Y + 0.05, 0);
  addPerimeterWall(g, P, 30, -10, Y, -11, 2.6);
  addPerimeterWall(g, P, 22, -25, Y, 0, 2.6, Math.PI / 2);
  addPerimeterWall(g, P, 22, 5, Y, 0, 2.6, Math.PI / 2);
  addPerimeterWall(g, P, 20, -15, Y, 11, 2.6);
  addBox(g, 5.6, 2.4, 0.1, K.gateMetal, 2, Y + 1.2, 11);
  addPozo(g, P, -16, -3, Y + 0.1, 1);
  addCaseta(g, P, -8, -4, 6, 4.4, 3, Y + 0.1, 0, { label: 'CASETA DE\nVÁLVULAS' });
  // Cámara de rebombeo (cisterna con tapas) y caseta de bombeo
  addBox(g, 8, 1.2, 5, I.concreteNew, -12, Y + 0.6, 6);
  [[-14.5, 6], [-9.5, 6]].forEach(([tx, tz]) => addBox(g, 0.9, 0.08, 0.9, K.gateMetal, tx, Y + 1.24, tz));
  [-12].forEach((vx) => { addCyl(g, 0.07, 0.07, 0.9, K.galvanized, vx, Y + 1.65, 6, 6); addCyl(g, 0.07, 0.07, 0.4, K.galvanized, vx + 0.17, Y + 2.1, 6, 6, 0, Math.PI / 2); });
  addLabel(g, P, 'CÁMARA DE\nREBOMBEO', -12, Y + 0.6, 8.53, 0, 2.6);
  addSubestacion(g, P, -21, 7, Y);
  addWire(g, P, V(-22.2, Y + 10, 7), V(-40, 9, 12), 0.6);
  // Línea de impulsión expuesta sobre dados, subiendo al reservorio apoyado de la cumbre
  const line = [V(-4.6, Y + 0.6, -3)];
  for (let x = 6; x <= 52; x += 4) line.push(V(x, h(x, -6) + 0.55, -6 + Math.sin(x * 0.08) * 2));
  addExposedLine(g, P, I.steelBlue, line, 0.16, 4);
  [22, 38].forEach((x) => addValveBox(g, P, x, -4.2 + Math.sin(x * 0.08) * 2, h(x, -4.2)));
  addReservorioApoyado(g, P, 58, -6, 6, 4.2, h(58, -6), 'RESERVORIO\nREBOMBEO');
  addLabel(g, P, 'LÍNEA DE IMPULSIÓN', 30, h(30, -9) + 2.4, -9, 0, 3.4);
  addBox(g, 0.1, 2.2, 0.1, K.blackMetal, 30, h(30, -9) + 1.1, -9.05);
  // Aducción hacia el barrio (calle en la parte baja)
  const road = new THREE.Group();
  road.position.set(-36, 0, 0);
  road.rotation.y = Math.PI / 2;
  g.add(road);
  const rt = addRoad(road, P, 100, 7, 0, 0, { y: Y, center: 'yellow' });
  addSidewalk(road, P, 100, 2.4, 0, 3.5, 1, { y: Y, h: 0.35 });
  addSidewalk(road, P, 100, 2.4, 0, -3.5, -1, { y: Y, h: 0.35 });
  addHouseRow(road, P, -50, 50, -5.9, 1, Y + 0.35, 170, { depth: 9, maxFloors: 2, brickRatio: 0.5 });
  driveAlong(road, P, anims, { y: rt, z: 1.6, half: 50, color: 0x2563eb, speed: 7, phase: 12 });
  // Aducción enterrada: franja de reposición y cajas de válvulas en la vereda
  addBox(g, 6, 0.04, 0.9, P.concreteDark, -28.2, Y + 0.02, 3);
  addBox(g, 0.9, 0.04, 46, P.concreteDark, -31.3, Y + 0.37, 26);
  [12, 28, 44].forEach((z) => addValveBox(g, P, -31.3, z, Y + 0.35, 0.7));
  addWorker(g, P, -13, Y + 0.1, -0.5, 0.6);
  addWorker(g, P, 50, h(50, -2), -2, -1);
  addObraSign(g, P, o, 0, 14, Y, 0, 0.85);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Pozo sustituto y línea de impulsión con cajas de válvulas de aire
// ---------------------------------------------------------------------------------------------
export function buildPozoSustituto(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 43);
  addAO(g, P, 0, 0, 0, 150, 110);
  const h = hillUpX(30, 0.45, 18);
  addTerrain(g, K.hill, 140, 100, 56, 20, h);
  const Y = 0.2;
  // Recinto: pozo antiguo clausurado (tapa sellada) y pozo sustituto con su caseta
  addBox(g, 22, 0.1, 14, P.concrete, -48, Y + 0.05, -24);
  addChainFenceRect(g, P, -48, -24, 22, 14, Y);
  addBox(g, 2.4, 0.6, 2.4, I.concreteOld, -55, Y + 0.3, -27);
  addLabel(g, P, 'POZO ANTIGUO\nCLAUSURADO', -55, Y + 1.4, -25.78, 0, 2.2, '#57534e');
  addPozo(g, P, -50, -21, Y + 0.1, 1);
  addCaseta(g, P, -42, -27, 5.5, 4, 2.8, Y + 0.1, 0, { label: 'POZO\nSUSTITUTO' });
  addSubestacion(g, P, -57, -19.5, Y);
  addBox(g, 0.9, 0.04, 11, P.concreteDark, -40, Y + 0.02, -11.8);
  // Calle: la impulsión va bajo la vereda (franja de reposición) con cajas de válvulas de aire en los puntos altos
  const top = addRoad(g, P, 100, 7, -20, 0, { y: Y, center: 'yellow' });
  addSidewalk(g, P, 100, 3, -20, -3.5, -1, { y: Y, h: 0.35 });
  addSidewalk(g, P, 100, 2.4, -20, 3.5, 1, { y: Y, h: 0.35 });
  addBox(g, 82, 0.04, 0.9, P.concreteDark, -14, Y + 0.37, -5.6);
  for (let x = -40; x <= 24; x += 16) {
    addValveBox(g, P, x, -5.6, Y + 0.05, 0.8);
    addCyl(g, 0.12, 0.12, 0.3, I.valveRed, x, Y + 0.75, -5.6, 8);
    addLabel(g, P, 'V.A.', x, Y + 1.7, -5.0, 0, 0.9, '#b91c1c');
  }
  addHouseRow(g, P, -34, 28, -12.5, 1, Y + 0.35, 180, { depth: 7, maxFloors: 2, brickRatio: 0.5 });
  addHouseRow(g, P, -68, 28, 4.7, -1, Y + 0.35, 181, { depth: 9, maxFloors: 3, brickRatio: 0.45 });
  for (let x = -60; x <= 20; x += 26) addStreetPole(g, P, x, 4.3, Y + 0.35, -1, 8.5);
  driveAlong(g, P, anims, { y: top, z: -1.6, half: 50, color: 0xf8fafc, speed: 7, phase: 3, node: null });
  // Tramo expuesto en la ladera sobre dados, cajas de válvulas de aire y purga, y reservorio existente
  const line = [V(28, Y + 0.5, -5.6)];
  for (let x = 32; x <= 60; x += 4) line.push(V(x, h(x, -5.6) + 0.55, -5.6));
  addExposedLine(g, P, I.hdpe, line, 0.15, 4);
  [40, 52].forEach((x) => addValveBox(g, P, x, -3.8, h(x, -3.8)));
  addReservorioApoyado(g, P, 60, 8, 5, 3.6, h(60, 8), null);
  addPipeline(g, I.hdpe, [V(60, h(60, -5.6) + 0.55, -5.6), V(60, h(60, 2) + 0.6, 2)], 0.15);
  addWorker(g, P, 36, h(36, -7), -7, 1);
  addObraSign(g, P, o, -32, -10.4, Y + 0.35, 0, 0.8);
  return g;
}

function addChainFenceRect(g, P, cx, cz, w, d, y) {
  const K = kit(P);
  const I = infra(P);
  [[0, -d / 2, w, 0], [0, d / 2, w, 0], [-w / 2, 0, d, Math.PI / 2], [w / 2, 0, d, Math.PI / 2]].forEach(([dx, dz, len, ry]) => {
    const p = addPanel(g, I.chain, len, 2.2, cx + dx, y + 1.1, cz + dz, ry);
    const geo = p.geometry.clone();
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * len / 0.9, uv.getY(i) * 2.2 / 0.9);
    p.geometry = geo;
    for (let k = 0; k <= len; k += 3) {
      const t = k / len - 0.5;
      addCyl(g, 0.05, 0.05, 2.4, K.galvanized, cx + dx + (ry ? 0 : t * len), y + 1.2, cz + dz + (ry ? t * len : 0), 6);
    }
  });
}

// ---------------------------------------------------------------------------------------------
// PTAP Quebrada Juan Carossio (1ra etapa, en ejecución)
// ---------------------------------------------------------------------------------------------
export function buildPTAP(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 47);
  addAO(g, P, 0, 0, 0, 150, 110);
  // Quebrada: el terreno baja hacia +x; plataformas escalonadas para cada unidad del tren de tratamiento
  const ground = (x, z) => {
    const fall = Math.max(0, 22 - (x + 70) * 0.24);
    const side = Math.max(0, Math.abs(z) - 24) * 0.55;
    return 0.45 + fall + side + Math.sin(x * 0.3 + z * 0.2) * 0.25;
  };
  addTerrain(g, K.hill, 140, 100, 56, 40, ground);
  const terraces = [
    { x: -54, w: 10, d: 10, y: 0 },
    { x: -36, w: 12, d: 12, y: 0 },
    { x: -14, w: 20, d: 18, y: 0 },
    { x: 12, w: 24, d: 20, y: 0 },
    { x: 38, w: 16, d: 14, y: 0 }
  ];
  terraces.forEach((t) => {
    t.y = ground(t.x, 0) + 0.4;
    addBox(g, t.w, t.y, t.d, P.concrete, t.x, t.y / 2, 0);
  });
  const [tCRP, tDist, tFloc, tSed, tCas] = terraces;

  // Cámara rompe presión
  addBox(g, 3, 2, 3, I.concreteNew, tCRP.x, tCRP.y + 1, 0);
  addBox(g, 0.9, 0.08, 0.9, K.gateMetal, tCRP.x, tCRP.y + 2.04, 0);
  addCyl(g, 0.07, 0.07, 0.8, K.galvanized, tCRP.x + 1, tCRP.y + 2.4, 0.8, 6);
  addLabel(g, P, 'CÁMARA ROMPE\nPRESIÓN', tCRP.x, tCRP.y + 3.4, 1.6, 0, 2.6);
  // Cámara de distribución de caudales: abierta, con vertederos
  addOpenTank(g, I.concreteNew, 5, 1.6, 4, tDist.x, tDist.y, 0, 0.2, I.flow, 0.25);
  [-1, 0, 1].forEach((k) => addBox(g, 0.12, 0.5, 3.4, P.concrete, tDist.x + k * 1.2, tDist.y + 1.4, 0));
  addLabel(g, P, 'DISTRIBUCIÓN\nDE CAUDALES', tDist.x, tDist.y + 3.0, 2.2, 0, 2.6);
  // Floculador vertical: pantallas alternadas (flujo arriba-abajo)
  const fw = 14;
  const fd = 7;
  addOpenTank(g, I.concreteNew, fw, 2.6, fd, tFloc.x, tFloc.y, 0, 0.25, I.flow, 0.3);
  for (let k = 0; k < 16; k += 1) {
    const x = tFloc.x - fw / 2 + 0.6 + k * ((fw - 1.2) / 15);
    addBox(g, 0.08, 0.6, fd - 0.6, P.white, x, tFloc.y + 2.3 + (k % 2 ? 0.15 : -0.05), 0);
  }
  addRailing(g, P, fw, tFloc.x, tFloc.y + 2.6, -fd / 2, 1.0, 1.75);
  addLabel(g, P, 'FLOCULADOR\nVERTICAL', tFloc.x, tFloc.y + 4.4, -fd / 2 - 0.05, Math.PI, 3.2);
  // Sedimentador de placas con canaletas de recolección (en ejecución: andamios y encofrado en un muro)
  const sw = 18;
  const sd = 9;
  addOpenTank(g, I.concreteNew, sw, 3, sd, tSed.x, tSed.y, 0, 0.25, I.flow, 0.45);
  for (let k = 0; k < 26; k += 1) addBox(g, 0.05, 1.0, sd - 1.2, P.getColorMat(0xe2e8f0), tSed.x - sw / 2 + 1.2 + k * 0.6, tSed.y + 2.3, 0, 0, 0, 0.9);
  [-2.5, 0, 2.5].forEach((dz) => addBox(g, sw - 1, 0.25, 0.35, I.steelBlue, tSed.x, tSed.y + 2.75, dz));
  addLabel(g, P, 'SEDIMENTADOR', tSed.x, tSed.y + 4.5, -sd / 2 - 0.05, Math.PI, 3.2);
  // Andamio de obra en la cara frontal del sedimentador
  for (let k = 0; k <= 6; k += 1) {
    const x = tSed.x - 6 + k * 2;
    [sd / 2 + 0.6, sd / 2 + 1.6].forEach((z) => addBox(g, 0.05, 4.6, 0.05, K.galvanized, x, tSed.y + 2.3, z));
  }
  [1.6, 3.4].forEach((yy) => addBox(g, 12.2, 0.08, 1.2, P.wood, tSed.x, tSed.y + yy, sd / 2 + 1.1));
  addWorker(g, P, tSed.x - 2, tSed.y + 3.45, sd / 2 + 1.1, Math.PI);
  addWorker(g, P, tSed.x + 3, tSed.y + 1.65, sd / 2 + 1.1, Math.PI);
  // Caseta de válvulas y tubería que conecta toda la planta
  addCaseta(g, P, tCas.x, 0, 7, 5, 3, tCas.y, Math.PI / 2, { label: 'CASETA DE\nVÁLVULAS' });
  const py = (t) => t.y + 0.5;
  addPipeline(g, I.steelBlue, [V(-70, ground(-70, 0) + 0.5, 0), V(tCRP.x - 1.6, py(tCRP), 0)], 0.15);
  addPipeline(g, I.steelBlue, [V(tCRP.x + 1.6, py(tCRP), 0), V(tDist.x - 2.6, py(tDist), 0)], 0.15);
  addPipeline(g, I.steelBlue, [V(tDist.x + 2.6, py(tDist), 0), V(tFloc.x - fw / 2 - 0.1, py(tFloc), 0)], 0.15);
  addPipeline(g, I.steelBlue, [V(tFloc.x + fw / 2 + 0.1, py(tFloc), 0), V(tSed.x - sw / 2 - 0.1, py(tSed), 0)], 0.18);
  addPipeline(g, I.steelBlue, [V(tSed.x + sw / 2 + 0.1, py(tSed), 0), V(tCas.x - 2.6, py(tCas), 0)], 0.18);
  addValve(g, P, tFloc.x + fw / 2 + 2, py(tFloc), 0, 0.18);
  // Acceso de obra, mixer y mezcladora
  addTerrain(g, K.dirtDark, 140, 5, 56, 1, (x, z) => ground(x, z) + 0.08, 0, 16);
  addMixer(g, P, 24, ground(24, 16), 16, anims);
  addCyl(g, 0.6, 0.5, 0.9, I.yellowMachine, tSed.x + 11, tSed.y + 0.8, 7, 8, 0, 0.6);
  for (let k = 0; k < 5; k += 1) addBox(g, 0.6, 0.3, 0.4, P.getColorMat(0xe7e5e4), tSed.x + 12 + (k % 3) * 0.7, tSed.y + 0.15 + Math.floor(k / 3) * 0.3, 8.6);
  addWorker(g, P, tSed.x + 10, tSed.y, 6.6, 0.3);
  addLabel(g, P, 'EN EJECUCIÓN\n1RA ETAPA', -10, ground(-10, 20) + 2.6, 20, 0, 3.2, '#b45309');
  addBox(g, 0.12, 2.2, 0.12, K.blackMetal, -10, ground(-10, 20) + 1.1, 19.95);
  addObraSign(g, P, o, 4, 20, ground(4, 20), 0, 0.85);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Sistema de bombeo, cisterna y reservorio elevado RAE 10 (Mariscal Castilla)
// ---------------------------------------------------------------------------------------------
export function buildRAE10(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 53);
  addAO(g, P, 0, 0, 0, 150, 110);
  // Plataforma en ladera sostenida por muro de contención; el cerro sube hacia -z
  const PLAT = 4;
  addProfileZ(g, K.hill, [[-14, 0], [-14, PLAT], [-24, PLAT + 6], [-50, PLAT + 16], [-50, 0]], 140);
  addBox(g, 50, PLAT, 26, K.dirt, -6, PLAT / 2, -1);
  addBox(g, 50, PLAT, 0.5, I.muroFace, -6, PLAT / 2, 12.2);
  for (let x = -29; x <= 17; x += 1.6) addCyl(g, 0.06, 0.06, 0.3, I.pvcGrey, x, 1.2 + (Math.round(x) % 2) * 1.3, 12.5, 6, Math.PI / 2);
  addBox(g, 50.2, 0.35, 0.6, P.getWallMat(0x1f5216), -6, PLAT + 0.17, 12.2);
  addPerimeterWall(g, P, 50, -6, PLAT, 12.1, 2.2);
  addPerimeterWall(g, P, 26, -31, PLAT, -1, 2.2, Math.PI / 2);
  addPerimeterWall(g, P, 26, 19, PLAT, -1, 2.2, Math.PI / 2);
  addBox(g, 50, 0.1, 26, P.concrete, -6, PLAT + 0.05, -1);
  // Cisterna semienterrada con tapas sanitarias y ventilaciones
  addBox(g, 12, 1.3, 8, I.concreteNew, -20, PLAT + 0.65, -6);
  [[-23, -6], [-17, -6]].forEach(([tx, tz]) => addBox(g, 1, 0.1, 1, K.gateMetal, tx, PLAT + 1.35, tz));
  [-24, -16].forEach((vx) => { addCyl(g, 0.08, 0.08, 1, K.galvanized, vx, PLAT + 1.8, -8.5, 6); addCyl(g, 0.08, 0.08, 0.4, K.galvanized, vx + 0.2, PLAT + 2.3, -8.5, 6, 0, Math.PI / 2); });
  addLabel(g, P, 'CISTERNA', -20, PLAT + 0.65, -1.97, 0, 2.2);
  // Caseta de bombeo con múltiple de descarga exterior (2 bombas) e impulsión hacia el fuste
  addCaseta(g, P, -9, -6, 7, 6, 3.4, PLAT, 0, { label: 'CASETA DE\nBOMBEO' });
  [-10.5, -8].forEach((bx) => {
    addPipeline(g, I.steelBlue, [V(bx, PLAT + 1, -2.6), V(bx, PLAT + 1, -1.2), V(bx, PLAT + 1.8, -1.2)], 0.12);
    addValve(g, P, bx, PLAT + 1.8, -1.2, 0.12);
  });
  addPipeline(g, I.steelBlue, [V(-11, PLAT + 2.2, -1.2), V(-5.6, PLAT + 2.2, -1.2), V(4.6, PLAT + 2.2, -1.2), V(4.6, PLAT + 2.2, -3)], 0.15);
  // Reservorio elevado: fuste cilíndrico, chimenea de acceso, balcón, cuba Intze, linterna, pararrayos y balizaje
  const RX = 8;
  const RZ = -5;
  const FH = 18;
  addCyl(g, 4.2, 4.2, 0.6, P.concrete, RX, PLAT + 0.3, RZ, 20);
  addCyl(g, 2.6, 2.8, FH, I.concreteNew, RX, PLAT + FH / 2, RZ, 20);
  for (let k = 0; k < 4; k += 1) addBox(g, 0.5, 0.8, 0.05, K.windowDark, RX, PLAT + 4 + k * 4, RZ + 2.75);
  addBox(g, 1.1, 2.2, 0.06, K.gateMetal, RX, PLAT + 1.4, RZ + 2.8);
  addPipeline(g, I.steelBlue, [V(4.6, PLAT + 2.2, -3), V(RX - 3.1, PLAT + 2.2, RZ), V(RX - 3.1, PLAT + FH + 0.1, RZ)], 0.15);
  const CY = PLAT + FH;
  addCyl(g, 4.4, 4.4, 0.3, P.concrete, RX, CY + 0.15, RZ, 20);
  for (let a = 0; a < 16; a += 1) {
    const an = (a / 16) * Math.PI * 2;
    addBox(g, 0.05, 1, 0.05, K.galvanized, RX + Math.cos(an) * 4.3, CY + 0.8, RZ + Math.sin(an) * 4.3);
  }
  addRing(g, K.galvanized, 4.3, 0.04, RX, CY + 1.3, RZ, Math.PI / 2);
  addCyl(g, 6.2, 3.0, 2.4, I.concreteNew, RX, CY + 1.5, RZ, 24);
  addCyl(g, 6.1, 6.1, 4.6, I.concreteNew, RX, CY + 5.0, RZ, 24);
  addCyl(g, 6.3, 6.3, 0.4, P.getWallMat(0x1f5216), RX, CY + 7.4, RZ, 24);
  addCyl(g, 1.6, 6.2, 1.4, I.concreteNew, RX, CY + 8.3, RZ, 24);
  addCyl(g, 1.3, 1.3, 1.2, I.concreteNew, RX, CY + 9.6, RZ, 12);
  addCyl(g, 1.6, 1.6, 0.2, P.concrete, RX, CY + 10.3, RZ, 12);
  addCyl(g, 0.04, 0.04, 2.6, K.galvanized, RX, CY + 11.6, RZ, 4);
  addLabel(g, P, 'RAE 10', RX, CY + 5.0, RZ + 6.15, 0, 4.2, '#0369a1');
  const lights = [0, 1, 2].map((k) => {
    const an = (k / 3) * Math.PI * 2 + 0.5;
    const m = new THREE.Mesh(getSharedGeos().sphere, I.lightRed);
    m.scale.setScalar(0.22);
    m.position.set(RX + Math.cos(an) * 6.35, CY + 7.6, RZ + Math.sin(an) * 6.35);
    g.add(m);
    return m;
  });
  anims.push((t) => { const on = Math.sin(t * 3) > 0; lights.forEach((m) => { m.visible = on; }); });
  addWorker(g, P, -14, PLAT, 2, 0.4);
  // Barrio Mariscal Castilla al pie
  const top = addRoad(g, P, 140, 7, 0, 18, { y: 0.2, center: 'yellow' });
  addSidewalk(g, P, 140, 2.2, 0, 14.5, -1, { y: 0.2, h: 0.35 });
  addSidewalk(g, P, 140, 2.2, 0, 21.5, 1, { y: 0.2, h: 0.35 });
  addHouseRow(g, P, -68, 68, 23.7, -1, 0.55, 190, { depth: 9, maxFloors: 3, brickRatio: 0.5 });
  addHouseRow(g, P, 22, 68, 13.4, 1, 0.55, 191, { depth: 10, maxFloors: 2, brickRatio: 0.6 });
  addHouseRow(g, P, -68, -33, 13.4, 1, 0.55, 192, { depth: 10, maxFloors: 2, brickRatio: 0.6 });
  addHouseRow(g, P, -60, 60, -30, 1, PLAT + 9.5, 193, { depth: 7, maxFloors: 2, brickRatio: 0.7 });
  driveAlong(g, P, anims, { y: top, z: 16.3, half: 68, color: 0xfacc15, speed: 7, phase: 4 });
  for (let x = -60; x <= 60; x += 30) addStreetPole(g, P, x, 21.9, 0.55, -1, 8.5);
  addObraSign(g, P, o, 30, 14.8, 0.55, 0, 0.8);
  return g;
}

/** Prisma de perfil (z, y) extruido a lo largo de x. */
function addProfileZ(g, mat, pts, len) {
  const m = addPrism(g, mat, pts.map(([z, y]) => [-z, y]), len);
  m.rotation.y = Math.PI / 2;
  return m;
}

// ---------------------------------------------------------------------------------------------
// Desagüe Las Laderas de San Antonio — Siglo XXI y Colector 28 de Julio
// ---------------------------------------------------------------------------------------------
export function buildDesague(o, P, anims) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.rotation.y = rotOf(o, 59);
  addAO(g, P, 0, 0, 0, 150, 110);
  // Calle sobre una plataforma de 1,8 m para poder mostrar la zanja; cerro detrás de las casas (-z)
  const PL = 1.8;
  const street = new THREE.Group();
  street.position.y = PL;
  g.add(street);
  const X0 = -70;
  const X1 = 50;
  const TX = 0; // de X0 a TX la zanja sigue abierta; de TX a X1 la pista ya está repuesta
  const tw = 1.4;
  const lw = TX - X0;
  const lx = X0 + lw / 2;
  addBox(street, X1 - TX, PL, 60, K.dirt, (TX + X1) / 2, -PL / 2, 0);
  [-1, 1].forEach((s) => addBox(street, lw, PL, 30 - tw / 2, K.dirt, lx, -PL / 2, s * (tw / 2 + (30 - tw / 2) / 2)));
  addBox(street, lw, 0.2, tw, K.dirtDark, lx, -PL + 0.1, 0);
  const top = addRoad(street, P, X1 - TX, 7, (TX + X1) / 2, 0, { y: 0, center: 'yellow' });
  // Tramo en obra: calzada sin pavimento, cama de arena, tubería PVC Ø 200 mm y entibado de madera
  [-1, 1].forEach((s) => addBox(street, lw, 0.3, (7 - tw) / 2, K.dirtDark, lx, 0.15, s * (tw / 2 + (7 - tw) / 4)));
  addBox(street, lw, 0.12, tw - 0.1, I.sand, lx, -PL + 0.26, 0);
  addTube(street, I.pvcOrange, V(X0, -PL + 0.45, 0), V(TX, -PL + 0.45, 0), 0.12, 10);
  for (let x = X0 + 2; x < TX - 1; x += 2.4) {
    [-1, 1].forEach((s) => addBox(street, 2.2, PL - 0.3, 0.06, P.wood, x + 1.1, -PL / 2 + 0.15, s * (tw / 2 - 0.04)));
    addBox(street, 0.1, 0.1, tw - 0.1, P.wood, x + 1.1, -0.5, 0);
  }
  for (let x = X0 + 4; x < TX - 4; x += 5) addRock(street, I.sediment, x, 0.5, 2.4, 0.8, Math.round(x));
  [-50, -22].forEach((wx) => addWorker(street, P, wx, -PL + 0.32, 0, 0.3));
  addWorker(street, P, -36, 0.3, -2.4, 1.2);
  addLabel(street, P, 'FRENTE EN OBRA:\nZANJA ENTIBADA', -30, 2.8, -2.6, 0, 3.6, '#b45309');
  addBox(street, 0.1, 2.4, 0.1, K.blackMetal, -30, 1.2, -2.65);
  const mixer = addMixer(street, P, -12, 0.3, -2.4, anims);
  mixer.rotation.y = Math.PI;
  // Buzones cada 20 m: con cuerpo visible dentro de la zanja, tapa a nivel en la pista terminada
  for (let x = -60; x <= 40; x += 20) {
    if (x < TX) addBuzon(street, P, x, 0, 0, PL - 0.05);
    else addBuzon(street, P, x, 0, 0.3, 0);
  }
  // Veredas, viviendas y conexiones domiciliarias (caja de registro por lote en el tramo terminado)
  [-1, 1].forEach((s) => {
    addSidewalk(street, P, X1 - X0, 2.4, (X0 + X1) / 2, s * 3.5, s, { y: 0, h: 0.4 });
    addHouseRow(street, P, X0 + 2, X1 - 2, s * 5.9, -s, 0.4, 200 + (s > 0 ? 1 : 0), { depth: 9, maxFloors: 2, brickRatio: 0.55 });
    for (let x = TX + 3; x < X1 - 2; x += 7) {
      addBox(street, 0.6, 0.06, 0.6, P.concrete, x, 0.43, s * 4.6);
      addBox(street, 0.4, 0.02, 0.4, K.gateMetal, x, 0.47, s * 4.6);
    }
  });
  addProfileZ(street, K.hill, [[-15, 0.4], [-28, 12], [-30, 12], [-30, 0.4]], X1 - X0).position.x = (X0 + X1) / 2;
  for (let x = -60; x <= 40; x += 25) {
    addStreetPole(street, P, x, 4.5, 0.4, -1, 8.5);
    if (x + 25 <= 40) addWire(street, P, V(x, 8.3, 4.5), V(x + 25, 8.3, 4.5), 0.5);
  }
  const car = addSculptedVehicle(street, P, 0, top, -1.7, false, 0xf8fafc, 1);
  anims.push((t) => { car.position.x = TX + 4 + ((t * 5) % (X1 - TX - 8)); });
  addCrowd(street, P, 5, 25, 3, 10, 0.5, 0.4, o.id);
  addObraSign(street, P, o, 20, 3.4, 0.4, 0, 0.8);
  // Colector (Puente Papelera – 28 de Julio): tubería de concreto Ø 0,6 m sobre dados y buzones grandes
  addBox(g, 20, 0.2, 100, K.dirt, 60, 0.1, 0);
  addTube(g, P.concreteDark, V(60, 0.85, -48), V(60, 0.85, 48), 0.32, 12);
  for (let z = -44; z <= 44; z += 6) addBox(g, 1.2, 0.5, 0.5, P.concrete, 60, 0.45, z);
  [-30, 0, 30].forEach((z) => { addCyl(g, 1.1, 1.1, 1.8, P.concrete, 60, 1.1, z, 16); addCyl(g, 0.4, 0.4, 0.06, K.gateMetal, 60, 2.02, z, 12); });
  addTube(g, I.pvcOrange, V(X1, PL - 1.2, 0), V(58.9, 1.2, 0), 0.14, 10);
  addLabel(g, P, 'COLECTOR\n28 DE JULIO', 57, 3.4, 8, Math.PI / 2, 3);
  addBox(g, 0.1, 2.4, 0.1, K.blackMetal, 57.05, 1.6, 8);
  return g;
}
