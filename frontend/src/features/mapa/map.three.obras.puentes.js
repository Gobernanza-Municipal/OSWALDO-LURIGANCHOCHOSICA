// Puentes modelados según las imágenes oficiales:
//  · La Capitana: render "¡Pronto! Nuevo puente definitivo" (losa de concreto de 50 m sobre la canalización del Huaycoloro).
//  · Modulares Caracol / Vallecito / Santa Clara: lámina "3 nuevos puentes modulares" (armaduras de acero gris sobre estribos).
//  · Bailey "Cadena": fotos de montaje (paneles Bailey galvanizados sobre canal rectangular de concreto).
import { addBox, addCyl, addAO, addBoulder, addPerson } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import { kit, addBeam, addPanel, addPrism, addRoad, addSidewalk, addCypress, addRoundTree, addStreetPole, addHouseRow, addCrosswalk } from './map.three.kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Tránsito animado sobre un eje x entre -half y half. */
function traffic(g, P, anims, y, lanes, half, kinds) {
  const cars = kinds.map(([isBus, color, lane, speed, phase]) => ({
    car: addSculptedVehicle(g, P, 0, y, lanes[lane], isBus, color, lane === 0 ? 1 : -1),
    lane, speed, phase
  }));
  anims.push((t) => {
    cars.forEach(({ car, lane, speed, phase }) => {
      const d = ((t * speed + phase) % (half * 2)) - half;
      car.position.x = lane === 0 ? d : -d;
    });
  });
}

// ---------------------------------------------------------------------------------------------
// La Capitana: puente de losa y vigas de concreto, 2 carriles, veredas de 1.80 m y aisladores sísmicos
// ---------------------------------------------------------------------------------------------
export function buildCapitana(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (-18 * Math.PI) / 180;
  const bank = 7; // cota del terreno a ambos lados de la canalización
  addAO(g, P, 0, 0, 0, 150, 110);

  // Canalización trapezoidal del Huaycoloro (fluye a lo largo de z)
  addPrism(g, P.concrete, [[-70, 0], [-9, 0], [-9, 0.6], [-17, bank], [-70, bank]], 100);
  addPrism(g, P.concrete, [[70, 0], [9, 0], [9, 0.6], [17, bank], [70, bank]], 100);
  addBox(g, 18, 0.6, 100, K.dirt, 0, 0.3, 0);
  [-1, 1].forEach((s) => addBox(g, 53, 0.08, 100, K.dirt, s * 43.5, bank + 0.04, 0));
  addBox(g, 7, 0.25, 100, K.waterCalm, 0, 0.72, 0);
  // Juntas de dilatación del revestimiento
  for (let z = -45; z <= 45; z += 9) [-1, 1].forEach((s) => addBox(g, 0.12, 0.1, 9.6, P.concreteDark, s * 13, bank * 0.5, z, 0, 0, s * 0.68));

  // Márgenes: vía auxiliar, berma con cipreses y vereda (a lo largo de z)
  [-1, 1].forEach((s) => {
    [-1, 1].forEach((h) => addBox(g, 3.5, 0.35, 44, K.berm, s * 19.5, bank + 0.17, h * 28));
    addBox(g, 4, 0.3, 7.4, P.asphalt, s * 19.5, bank + 0.15, 0);
    for (let z = -44; z <= 44; z += 8) if (Math.abs(z) > 9) addCypress(g, P, s * 19.5, z, bank + 0.3, 1);
    addBox(g, 9, 0.3, 100, P.asphalt, s * 26, bank + 0.15, 0);
    addBox(g, 0.15, 0.04, 100, K.lineYellow, s * 26, bank + 0.32, 0);
    addBox(g, 3, 0.45, 100, K.sidewalk, s * 32, bank + 0.22, 0);
    addBox(g, 0.2, 0.5, 100, K.curb, s * 30.6, bank + 0.25, 0);
    [-40, -20, 20, 40].forEach((z) => addRoundTree(g, P, s * 35, z, bank, 1.1, anims));
  });

  // Estribos con aisladores sísmicos y vigas longitudinales
  [-1, 1].forEach((s) => {
    addBox(g, 3, bank, 13, P.concreteDark, s * 16, bank / 2, 0);
    [-4.5, -1.5, 1.5, 4.5].forEach((vz) => addCyl(g, 0.45, 0.45, 0.35, P.getColorMat(0x1f2937), s * 15.6, bank - 0.15, vz, 10));
  });
  [-4.5, -1.5, 1.5, 4.5].forEach((vz) => addBox(g, 33, 1.5, 0.7, P.concrete, 0, bank - 0.9, vz));
  // Tablero: losa, veredas laterales de 1.80 m y barandas blancas
  addBox(g, 34, 0.5, 12.2, P.concrete, 0, bank + 0.05, 0);
  const deckTop = addRoad(g, P, 34, 7.4, 0, 0, { y: bank, center: 'double' });
  [-1, 1].forEach((s) => {
    addBox(g, 34, 0.5, 1.9, K.sidewalk, 0, bank + 0.45, s * 4.95);
    addBox(g, 34, 0.12, 0.12, P.white, 0, bank + 1.65, s * 5.95);
    addBox(g, 34, 0.08, 0.08, P.white, 0, bank + 1.15, s * 5.95);
    for (let x = -16; x <= 16; x += 2) addBox(g, 0.1, 1.1, 0.1, P.white, x, bank + 1.15, s * 5.95);
    // 32 sumideros: rejillas junto al sardinel
    for (let x = -15; x <= 15; x += 5) addBox(g, 0.6, 0.03, 0.35, K.gateMetal, x, deckTop + 0.02, s * 3.5);
  });
  // Avenida La Capitana a ambos lados del puente (a lo largo de x)
  [-1, 1].forEach((s) => {
    addRoad(g, P, 40, 7.4, s * 50, 0, { y: bank + 0.02, center: 'double' });
    addCrosswalk(g, P, 7.4, s * 26, 0, bank + 0.32);
    [-1, 1].forEach((side) => addSidewalk(g, P, 40, 2.2, s * 50, side * 3.7, side, { y: bank }));
    addStreetPole(g, P, s * 40, 5.6, bank + 0.4, -1);
    addStreetPole(g, P, s * 58, -5.6, bank + 0.4, 1);
  });
  [-11, 11].forEach((x) => { addStreetPole(g, P, x, 5.6, bank + 0.7, -1, 8); addStreetPole(g, P, -x, -5.6, bank + 0.7, 1, 8); });
  addHouseRow(g, P, -68, -38, 16, -1, bank, 11, { maxFloors: 3 });
  addHouseRow(g, P, 38, 68, -16, 1, bank, 12, { maxFloors: 3 });

  addPerson(g, P, -6, bank + 0.7, 4.9, 0xe09f3e);
  addPerson(g, P, 7, bank + 0.7, -5.0, 0x38bdf8);
  traffic(g, P, anims, deckTop, [-1.85, 1.85], 64, [[true, 0xf8fafc, 0, 7, 10], [false, 0xdc2626, 0, 10, 70], [false, 0x334155, 1, 9, 30]]);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Armadura metálica de paso inferior (Warren; Parker con cordón superior poligonal)
// ---------------------------------------------------------------------------------------------
function addTruss(g, mat, L, H, z, n, parker, y0 = 0) {
  const p = L / n;
  const bottom = [];
  for (let i = 0; i <= n; i += 1) bottom.push(V(-L / 2 + i * p, y0, z));
  const top = [];
  for (let i = 0; i < n; i += 1) {
    const x = -L / 2 + (i + 0.5) * p;
    const h = parker ? H * (0.62 + 0.38 * (1 - (x / (L / 2)) ** 2)) : H;
    top.push(V(x, y0 + h, z));
  }
  for (let i = 0; i < n; i += 1) {
    addBeam(g, mat, bottom[i], bottom[i + 1], 0.55, 0.7);
    addBeam(g, mat, bottom[i], top[i], 0.38, 0.38);
    addBeam(g, mat, top[i], bottom[i + 1], 0.38, 0.38);
    if (i < n - 1) addBeam(g, mat, top[i], top[i + 1], 0.6, 0.55);
  }
  return top;
}

function buildModularBase(o, P, anims, { L = 48, parker = false, rot = 22, seed = 1 } = {}) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (rot * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 140, 100);
  const deckY = 8;
  const bankTop = deckY + 0.1;
  const half = L / 2;

  // Río Rímac con cantos rodados y márgenes de tierra
  addBox(g, L - 6, 0.8, 100, P.water, 0, 0.4, 0);
  const foam = addBox(g, 3, 0.2, 14, P.foam, -6, 0.85, 0);
  anims.push((t) => { foam.position.z = ((t * 8) % 90) - 45; });
  [[-12, 20, 2.2], [9, -18, 2.6], [-4, -34, 1.8], [14, 30, 2], [2, 6, 1.4]].forEach(([x, z, r]) => addBoulder(g, P, x, 0.4, z, r, x > 0));
  [-1, 1].forEach((s) => {
    addPrism(g, K.dirt, [[s * (half - 4), 0], [s * (half + 4), bankTop], [s * 72, bankTop], [s * 72, 0]], 100);
    // Enrocado de protección al pie del estribo
    for (let z = -40; z <= 40; z += 10) addBoulder(g, P, s * (half - 3), 0.6, z, 1.8, z % 20 === 0);
    // Estribo de concreto con aletas
    addBox(g, 5, bankTop, 13, P.concrete, s * (half + 1.5), bankTop / 2, 0);
    [-1, 1].forEach((w) => addBox(g, 8, bankTop, 1, P.concrete, s * (half + 5), bankTop / 2, w * 6.8, 0, s * w * 0.3, 0));
  });

  // Tablero sobre vigas transversales
  for (let x = -half; x <= half + 0.01; x += L / 8) addBox(g, 0.5, 0.7, 10.6, K.trussGrey, x, deckY - 0.35, 0);
  addBox(g, L + 2, 0.3, 9.6, P.concreteDark, 0, deckY - 0.05, 0);
  const top = addRoad(g, P, L + 2, 7.2, 0, 0, { y: deckY + 0.1, center: 'yellow' });
  [-1, 1].forEach((s) => addBox(g, L + 2, 0.35, 1.1, K.sidewalk, 0, top + 0.17, s * 4.3));

  // Armaduras laterales + arriostramiento superior y portales
  const H = parker ? 7.5 : 5.6;
  const n = parker ? 10 : 8;
  const tops = [-5.1, 5.1].map((z) => addTruss(g, K.trussGrey, L, H, z, n, parker, deckY));
  for (let i = 0; i < n; i += 1) {
    const a = tops[0][i];
    const b = tops[1][i];
    addBeam(g, K.trussGrey, a, b, 0.3, 0.3);
    if (i < n - 1 && i % 2 === 0) {
      addBeam(g, K.trussGrey, a, tops[1][i + 1], 0.16, 0.16);
      addBeam(g, K.trussGrey, b, tops[0][i + 1], 0.16, 0.16);
    }
  }
  // Barandas peatonales
  [-1, 1].forEach((s) => addBox(g, L, 0.1, 0.1, P.white, 0, deckY + 1.6, s * 4.8));

  // Accesos, casas de las márgenes y árboles
  [-1, 1].forEach((s) => {
    addRoad(g, P, 26, 7.2, s * (half + 14), 0, { y: bankTop, center: 'yellow' });
    addStreetPole(g, P, s * (half + 8), 5, bankTop, -1);
    addRoundTree(g, P, s * (half + 10), -s * 12, bankTop, 1.2, anims);
    addRoundTree(g, P, s * (half + 22), -s * 18, bankTop, 1.0, anims);
    addHouseRow(g, P, s > 0 ? half + 6 : -72, s > 0 ? 72 : -half - 6, s * 10, -s, bankTop, seed + (s > 0 ? 3 : 0), { maxFloors: 2 });
  });
  addPerson(g, P, -8, top + 0.35, 4.3, 0x16a34a);
  addPerson(g, P, 10, top + 0.35, -4.3, 0xf59e0b);
  traffic(g, P, anims, top, [-1.8, 1.8], half + 24, [[false, 0xf8fafc, 0, 9, 0], [true, 0x1f5216, 1, 6, 40], [false, 0xdc2626, 0, 8, 55]]);
  return g;
}

/** Puente Caracol hacia La Cantuta: armadura con cordón superior curvo (lámina oficial). */
export const buildModularParker = (o, P, anims) => buildModularBase(o, P, anims, { L: 52, parker: true, rot: 22, seed: 2 });
/** Vallecito y Santa Clara / Santa Rosa: armadura Warren recta. */
export const buildModularWarren = (o, P, anims) => buildModularBase(o, P, anims, { L: 44, parker: false, rot: o.id * 11, seed: o.id });

// ---------------------------------------------------------------------------------------------
// Puente Bailey "Cadena": paneles Bailey dobles sobre canalización rectangular del Huaycoloro
// ---------------------------------------------------------------------------------------------
export function buildBailey(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (12 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 140, 100);
  const top = 6;
  const W = 22; // ancho libre del canal
  const L = W + 8;

  // Canal rectangular de muros verticales de concreto (a lo largo de z) y terreno arenoso
  addBox(g, W, 0.5, 100, P.concrete, 0, 0.25, 0);
  addBox(g, 5, 0.15, 100, K.waterCalm, 0, 0.55, 0);
  [-1, 1].forEach((s) => {
    addBox(g, 0.8, top, 100, P.concrete, s * (W / 2 + 0.4), top / 2, 0);
    addBox(g, 55, top - 0.2, 100, K.dirt, s * (W / 2 + 28.3), (top - 0.2) / 2, 0);
    for (let z = -45; z <= 45; z += 7.5) addBox(g, 0.1, top - 0.6, 0.12, P.concreteDark, s * (W / 2 - 0.02), top / 2, z);
  });
  // Estribos con cabezal y tablero de tablones metálicos
  [-1, 1].forEach((s) => addBox(g, 3, 1.2, 8, P.concreteDark, s * (W / 2 + 2.3), top + 0.6, 0));
  for (let x = -L / 2; x <= L / 2 + 0.01; x += 1.525) addBox(g, 0.25, 0.45, 6.4, K.galvanized, x, top + 1.1, 0);
  addBox(g, L, 0.18, 4.2, K.gateMetal, 0, top + 1.42, 0);
  [-1, 1].forEach((s) => addBox(g, L, 0.25, 0.3, P.yellow, 0, top + 1.65, s * 2.0));

  // Paneles Bailey (3.05 × 1.45 m), doble fila por lado, con cordones de refuerzo
  const panelH = 2.4;
  [-1, 1].forEach((s) => {
    [2.6, 3.1].forEach((zz) => {
      for (let x = -L / 2 + 1.525; x < L / 2; x += 3.05) {
        addPanel(g, K.bailey, 3.05, panelH, x, top + 1.4 + panelH / 2, s * zz);
      }
      addBox(g, L, 0.18, 0.14, K.galvanized, 0, top + 1.4, s * zz);
      addBox(g, L, 0.18, 0.14, K.galvanized, 0, top + 1.4 + panelH, s * zz);
    });
    // Postes de cierre (end posts)
    [-1, 1].forEach((e) => addBox(g, 0.3, panelH + 0.3, 0.7, K.galvanized, e * L / 2, top + 1.4 + panelH / 2, s * 2.85));
  });
  // Arriostramiento contra viento bajo el tablero
  for (let x = -L / 2; x < L / 2 - 1; x += 6.1) {
    addBeam(g, K.galvanized, V(x, top + 0.95, -2.8), V(x + 6.1, top + 0.95, 2.8), 0.1, 0.1);
    addBeam(g, K.galvanized, V(x, top + 0.95, 2.8), V(x + 6.1, top + 0.95, -2.8), 0.1, 0.1);
  }

  // Rampas de acceso en tierra afirmada con barandas rojas de seguridad
  const deckTop = top + 1.51;
  [-1, 1].forEach((s) => {
    addPrism(g, K.dirtDark, [[s * (L / 2), top - 0.2], [s * (L / 2), deckTop], [s * (L / 2 + 12), top - 0.2]], 4.6);
    addBox(g, 12.2, 0.9, 0.2, P.getColorMat(0xdc2626, 0.6), s * (L / 2 + 6), top + 1.0, 2.5, 0, 0, -s * 0.11);
  });
  // Av. Ramiro Prialé paralela a la canalización (lado este)
  const av = new THREE.Group();
  av.position.set(36, top - 0.2, 0);
  av.rotation.y = -Math.PI / 2;
  g.add(av);
  const avTop = addRoad(av, P, 100, 12, 0, 0, { center: 'double' });
  addHouseRow(g, P, -70, -20, 40, -1, top - 0.2, 30, { maxFloors: 2, brickRatio: 0.7, colors: [0xe7d3b1, 0xd6c2a0, 0xf8fafc] });
  addHouseRow(g, P, -70, -20, -40, 1, top - 0.2, 31, { maxFloors: 2, brickRatio: 0.7, colors: [0xe7d3b1, 0xd6c2a0, 0xf8fafc] });
  addHouseRow(g, P, 46, 70, -30, 1, top - 0.2, 32, { maxFloors: 2, brickRatio: 0.7, colors: [0xe7d3b1, 0xd6c2a0, 0xf8fafc] });
  addPerson(g, P, -3, deckTop, 0.8, 0xf97316, true);
  addPerson(g, P, 4, deckTop, -0.6, 0xf97316, true);

  const truck = addSculptedVehicle(av, P, 0, avTop, -3, true, 0xf59e0b, 1);
  const car = addSculptedVehicle(av, P, 0, avTop, 3, false, 0x334155, -1);
  const cross = addSculptedVehicle(g, P, 0, deckTop, 0, false, 0x16a34a, 1);
  cross.scale.set(0.8, 1, 0.8);
  const rampY = (ax) => (ax <= L / 2 ? deckTop : deckTop - (ax - L / 2) * ((deckTop - top + 0.2) / 12));
  anims.push((t) => {
    truck.position.x = ((t * 7) % 100) - 50;
    car.position.x = 50 - ((t * 9 + 20) % 100);
    const span = L + 20;
    cross.position.x = ((t * 4) % span) - span / 2;
    cross.position.y = rampY(Math.abs(cross.position.x));
  });
  return g;
}
