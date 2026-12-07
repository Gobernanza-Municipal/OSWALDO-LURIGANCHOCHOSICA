// Infraestructura deportiva modelada según fotos y video oficiales:
//  · Campo Nicolás de Piérola: grass sintético a franjas, tribuna con gradas rojo/blanco/verde y techo,
//    muro perimétrico, mallas altas detrás de los arcos (fotos de inauguración y aérea).
//  · Coliseo Carmela Estrella: planta poligonal, muros crema con pilastras verde limón, ventanales corridos,
//    techo metálico con claraboyas e interior con butacas de colores (video oficial de reapertura).
import { addBox, addCyl, addAO, addPerson, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import { kit, addBeam, addPanel, addRoad, addSidewalk, addPlaque, addRoundTree, addStreetPole, addHouseRow, addCrowd } from './map.three.kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------------------------------------
// Cancha de grass sintético con tribuna (Nicolás de Piérola) y variante de complejo deportivo
// ---------------------------------------------------------------------------------------------
export function buildCancha(o, P, anims, opts = {}) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = opts.rot ?? (8 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 150, 110);
  const FL = 76; // largo de juego
  const FW = 46; // ancho de juego
  addBox(g, 130, 0.3, 96, K.dirt, 0, 0.15, 0);
  addBox(g, FL + 10, 0.5, FW + 10, P.concrete, 0, 0.25, 0);
  addBox(g, FL, 0.2, FW, P.pitch, 0, 0.6, 0);
  const pitchTop = 0.7;

  // Muro perimétrico blanco con franja roja
  const wallX = FL / 2 + 9;
  const wallZ = FW / 2 + 9;
  [[0, -wallZ, FL + 18, 0], [-wallX, 0, FW + 18, Math.PI / 2], [wallX, 0, FW + 18, Math.PI / 2]].forEach(([x, z, len, r]) => {
    const w = addBox(g, len, 3, 0.4, P.getWallMat(0xf8fafc), x, 1.8, z);
    w.rotation.y = r;
    const band = addBox(g, len, 0.6, 0.45, P.getColorMat(0xdc2626, 0.6), x, 2.6, z);
    band.rotation.y = r;
  });

  // Arcos con red y mallas altas detrás
  [-1, 1].forEach((s) => {
    const gx = s * FL / 2;
    [-3.66, 3.66].forEach((pz) => addCyl(g, 0.1, 0.1, 2.44, P.white, gx, pitchTop + 1.22, pz, 8));
    addCyl(g, 0.1, 0.1, 7.32, P.white, gx, pitchTop + 2.44, 0, 8, Math.PI / 2);
    addBox(g, 2, 2.4, 7.3, P.net, gx + s * 1, pitchTop + 1.2, 0);
    addBox(g, 0.3, 8, FW + 6, P.geomalla, s * (FL / 2 + 4), 4.4, 0);
    for (let z = -FW / 2 - 3; z <= FW / 2 + 3; z += 6.5) addCyl(g, 0.1, 0.12, 8.4, K.galvanized, s * (FL / 2 + 4), 4.6, z, 6);
  });

  // Tribuna: graderías con contrahuellas pintadas rojo/blanco/verde, cubierta metálica sobre columnas
  const tiers = 7;
  const tz0 = FW / 2 + 3;
  const stripe = [0xdc2626, 0xf8fafc, 0x16a34a];
  for (let t = 0; t < tiers; t += 1) {
    const h = 0.55 * (t + 1);
    addBox(g, FL * 0.8, h, 0.9, P.getColorMat(stripe[t % 3], 0.6), 0, 0.5 + h / 2, tz0 + t * 0.9);
  }
  const tribTop = 0.5 + 0.55 * tiers;
  addBox(g, FL * 0.8, tribTop, 0.5, P.concreteDark, 0, tribTop / 2, tz0 + tiers * 0.9);
  addBox(g, FL * 0.8, 1.1, 0.12, K.galvanized, 0, 0.6 + 1.1, tz0 - 0.5);
  if (opts.roof !== false) {
    for (let x = -FL * 0.38; x <= FL * 0.38 + 0.1; x += FL * 0.19) {
      addBox(g, 0.4, 9, 0.4, P.white, x, 4.5, tz0 + tiers * 0.9 + 0.2);
      addBeam(g, P.white, V(x, 9, tz0 + tiers * 0.9 + 0.2), V(x, 7.4, tz0 - 1), 0.3, 0.4);
    }
    const roof = addBox(g, FL * 0.82, 0.25, tiers * 0.9 + 2, P.getColorMat(0x15803d, 0.5), 0, 8.3, tz0 + tiers * 0.45);
    roof.rotation.x = -0.24;
  }
  // Graderías bajas en el lado opuesto
  for (let t = 0; t < 3; t += 1) addBox(g, FL * 0.6, 0.5 * (t + 1), 0.8, P.concrete, 0, 0.5 + 0.25 * (t + 1), -(FW / 2 + 3 + t * 0.8));

  // Torres de iluminación
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const x = sx * (FL / 2 + 2);
    const z = sz * (FW / 2 + 6.5);
    addCyl(g, 0.22, 0.32, 16, K.galvanized, x, 8, z, 8);
    addBox(g, 2.6, 1.4, 0.4, P.led, x, 16.4, z - sz * 0.3, sz * 0.4);
  });

  // Jugadores y pelota
  const ball = new THREE.Mesh(getSharedGeos().sphere, P.white);
  ball.scale.setScalar(0.35);
  g.add(ball);
  const players = [[-20, 6, 0x16a34a], [-10, -8, 0x16a34a], [-28, -2, 0x16a34a], [18, -6, 0xfacc15], [10, 9, 0xfacc15], [27, 2, 0xfacc15]]
    .map(([x, z, c]) => ({ p: addPerson(g, P, x, pitchTop, z, c), x, z }));
  anims.push((t) => {
    ball.position.set(Math.sin(t * 1.3) * 22, pitchTop + 0.35 + Math.abs(Math.sin(t * 3)) * 1.2, Math.cos(t * 0.9) * 10);
    players.forEach(({ p, x, z }, i) => {
      p.position.x = x + (ball.position.x - x) * 0.25 + Math.sin(t * 1.7 + i) * 1.5;
      p.position.z = z + (ball.position.z - z) * 0.2;
    });
  });
  addCrowd(g, P, 16, 0, tz0 + 2.5, FL * 0.32, 1.8, 0.5 + 0.55 * 4, 5);

  // Variante complejo deportivo (Las Torres de Huachipa): losa multiuso techada adicional
  if (opts.losa) {
    const lx = -wallX - 9;
    addBox(g, 16, 0.3, 28, K.losa, lx, 0.45, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => addBox(g, 0.4, 7, 0.4, K.galvanized, lx + sx * 8.4, 3.8, sz * 14.4)));
    addBox(g, 18, 0.2, 30, P.getColorMat(0x15803d, 0.5), lx, 7.4, 0);
  }

  // Entorno: calle de acceso, monolito de inauguración y viviendas en ladera
  addRoad(g, P, 130, 8, 0, -wallZ - 7, { y: 0.3, center: 'yellow' });
  addSidewalk(g, P, 130, 2.4, 0, -wallZ - 3, 1, { y: 0.3, h: 0.3 });
  addPlaque(g, P, -12, -wallZ - 1.5, 0.6, Math.PI);
  addHouseRow(g, P, -64, 64, -wallZ - 11.5, 1, 0.3, 120 + o.id, { maxFloors: 3, brickRatio: 0.55 });
  addHouseRow(g, P, -64, 64, wallZ + 2, -1, 0.3, 140 + o.id, { maxFloors: 2, brickRatio: 0.6 });
  [-50, -20, 20, 50].forEach((x) => addStreetPole(g, P, x, -wallZ - 2.2, 0.6, -1));
  const car = addSculptedVehicle(g, P, 0, 0.6, -wallZ - 9, false, 0x2563eb, -1);
  anims.push((t) => { car.position.x = 62 - ((t * 7) % 124); });
  return g;
}

export const buildCanchaComplejo = (o, P, anims) => buildCancha(o, P, anims, { rot: (-12 * Math.PI) / 180, losa: true, roof: false });

// ---------------------------------------------------------------------------------------------
// Coliseo Municipal Carmela Estrella
// ---------------------------------------------------------------------------------------------
export function buildColiseo(o, P, anims) {
  const K = kit(P);
  const g = new THREE.Group();
  g.rotation.y = (20 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 140, 110);
  const N = 12;
  const R = 26;
  const H = 14;
  const apothem = R * Math.cos(Math.PI / N);
  const side = 2 * R * Math.sin(Math.PI / N);

  addBox(g, 130, 0.3, 100, P.concrete, 0, 0.15, 0);
  addCyl(g, R + 3, R + 3, 0.6, P.concreteDark, 0, 0.3, 0, N);

  // Interior visible bajo el techo: losa de madera con círculos rosados y butacas de colores
  addCyl(g, apothem - 0.6, apothem - 0.6, 0.2, P.getColorMat(0x10b981, 0.6), 0, 0.7, 0, N);
  addBox(g, 28, 0.06, 15, P.getColorMat(0xd6a461, 0.45), 0, 0.82, 0);
  const seatCols = [0x2563eb, 0xfacc15, 0xdc2626, 0x16a34a];
  for (let r = 0; r < 6; r += 1) {
    const rad = 15.5 + r * 1.55;
    for (let i = 0; i < N; i += 1) {
      const a = (i / N) * Math.PI * 2 + Math.PI / N;
      if (i === 3) continue; // ingreso principal
      const blk = addBox(g, 2 * rad * Math.sin(Math.PI / N) - 0.3, 0.7 + r * 0.9, 1.6, K.seat(seatCols[(i + r) % 4]), Math.cos(a) * rad, 0.8 + (0.7 + r * 0.9) / 2, Math.sin(a) * rad);
      blk.rotation.y = -a + Math.PI / 2;
    }
  }

  // Muros perimetrales: zócalo granate, paño crema, ventanal corrido y pilastras verde limón
  for (let i = 0; i < N; i += 1) {
    const a = (i / N) * Math.PI * 2 + Math.PI / N;
    const cx = Math.cos(a) * apothem;
    const cz = Math.sin(a) * apothem;
    const rot = -a + Math.PI / 2;
    const front = i === 3;
    const parts = front
      ? [[K.crimson, 0.9, 1.05], [K.cream, 2.8, 8.2], [P.glass, 3.6, 11.4], [K.cream, 1.5, 13.95]]
      : [[K.crimson, 0.9, 1.05], [K.cream, 5.2, 4.1], [P.glass, 2.6, 8.0], [K.cream, 0.9, 9.75], [P.glass, 2.2, 11.3], [K.cream, 1.5, 13.15 + 0.8]];
    parts.forEach(([mat, h, y]) => {
      const w = addBox(g, side, h, 0.6, mat, cx, y, cz);
      w.rotation.y = rot;
    });
    // Pilastra verde en cada vértice
    const va = (i / N) * Math.PI * 2;
    addBox(g, 1.1, H + 1.2, 1.1, K.limeGreen, Math.cos(va) * (R + 0.2), (H + 1.2) / 2 + 0.6, Math.sin(va) * (R + 0.2));
  }

  // Fachada de ingreso: pórtico con letrero y rejas
  const fa = (3 / N) * Math.PI * 2 + Math.PI / N;
  const fx = Math.cos(fa);
  const fz = Math.sin(fa);
  const portico = new THREE.Group();
  portico.position.set(fx * (apothem + 3), 0.6, fz * (apothem + 3));
  portico.rotation.y = -fa + Math.PI / 2;
  g.add(portico);
  addBox(portico, side + 4, 1.4, 6.5, K.cream, 0, 7.7, -0.5);
  addPanel(portico, K.coliseoSign, side + 3, 1.1, 0, 7.7, 2.76);
  [-1, 1].forEach((s) => addBox(portico, 1.2, 7, 1.2, K.limeGreen, s * (side / 2 + 1.4), 3.5, 2));
  addBox(portico, side, 4.6, 0.15, K.gateMetal, 0, 2.3, -2.6);
  addBox(portico, side + 6, 0.4, 7, P.concrete, 0, 0.2, 0);

  // Techo metálico poligonal con anillo de claraboyas (se deja abierto un sector para ver el interior)
  const roofY = H + 0.6;
  // Cono de N lados alineado con las pilastras; faltan los paños 8 y 9 (θ de 5π/6 a 7π/6)
  P._coliseoRoof ??= new THREE.MeshStandardMaterial({ color: 0xd5dbe2, roughness: 0.45, metalness: 0.5, side: THREE.DoubleSide });
  P._geos.coliseoRoof ??= new THREE.ConeGeometry(R + 0.6, 5.4, N, 1, true, (7 * Math.PI) / 6, (10 * Math.PI) / 6);
  const roof = new THREE.Mesh(P._geos.coliseoRoof, P._coliseoRoof);
  roof.position.y = roofY + 0.3 + 2.7;
  g.add(roof);
  for (let i = 0; i < N; i += 1) {
    const va = (i / N) * Math.PI * 2;
    addBeam(g, K.galvanized, V(Math.cos(va) * R, roofY + 0.3, Math.sin(va) * R), V(0, roofY + 5.4, 0), 0.35, 0.5);
  }
  addCyl(g, 4.2, 4.6, 1.6, P.glass, 0, roofY + 5.6, 0, N);
  addCyl(g, 4.8, 4.8, 0.3, K.roofSheet, 0, roofY + 6.5, 0, N);

  // Entorno: avenida, estacionamiento, árboles y cerro de Chosica al fondo
  const ry = 0.3;
  const top = addRoad(g, P, 130, 9, 0, 44, { y: ry, center: 'yellow' });
  addSidewalk(g, P, 130, 3, 0, 39.5, -1, { y: ry, h: 0.3 });
  for (let x = -40; x <= 40; x += 6) if (Math.abs(x) > 8) addBox(g, 0.15, 0.04, 5, K.lineWhite, x, ry + 0.04, -38);
  [[-30, 0xdc2626], [-18, 0xf8fafc], [24, 0x334155], [36, 0x2563eb]].forEach(([x, c]) => {
    const car = addSculptedVehicle(g, P, x + 3, ry, -38, false, c, 1);
    car.rotation.y = Math.PI / 2;
  });
  [-50, -36, 36, 50].forEach((x) => addRoundTree(g, P, x, 34, ry, 1.2, anims));
  [-56, 56].forEach((x) => [-20, 0, 20].forEach((z) => addRoundTree(g, P, x, z, ry, 1.1, anims)));
  [-44, 0, 44].forEach((x) => addStreetPole(g, P, x, 38.6, ry + 0.3, 1));
  addHouseRow(g, P, -64, 64, -46, 1, ry, 48, { maxFloors: 3, brickRatio: 0.3 });
  addCrowd(g, P, 10, fx * (apothem + 9), fz * (apothem + 9), 6, 3, 0.6, 4);
  const bus = addSculptedVehicle(g, P, 0, top, 46, true, 0x15803d, -1);
  const car = addSculptedVehicle(g, P, 0, top, 42, false, 0xf59e0b, 1);
  anims.push((t) => {
    bus.position.x = 60 - ((t * 6) % 120);
    car.position.x = ((t * 9 + 40) % 120) - 60;
  });
  return g;
}
