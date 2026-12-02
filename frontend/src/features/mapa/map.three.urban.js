// Maquetas 3D PBR de alta precisión: Estadio/Coliseo, Urbanismo Vial, Muros, Escaleras, Parques, Plantas de Agua, Colegios y Seguridad.
import { addBox, addCyl, addTree, addLamp, addPerson, addAO, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle, addDetailedHouse, addPalmTree } from './map.three.details.js';

export function buildEstadio(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (8 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 152, 114);
  addBox(g, 138, 3.0, 102, P.concreteDark, 0, 1.5, 0);
  addBox(g, 114, 0.35, 76, P.track, 0, 3.18, 0);
  addBox(g, 96, 0.45, 62, P.pitch, 0, 3.45, 0);
  [-58, 58].forEach((fx) => {
    addBox(g, 0.4, 6.2, 74, P.geomalla, fx, 6.2, 0);
    for (let z = -34; z <= 34; z += 17) addCyl(g, 0.22, 0.26, 6.4, P.steel, fx, 6.3, z, 6);
  });
  [-46.5, 46.5].forEach((gx) => {
    const dir = gx > 0 ? 1 : -1;
    addCyl(g, 0.24, 0.24, 4.6, P.white, gx, 5.95, -5.8, 8);
    addCyl(g, 0.24, 0.24, 4.6, P.white, gx, 5.95, 5.8, 8);
    addCyl(g, 0.24, 0.24, 12.0, P.white, gx, 8.25, 0, 8, Math.PI / 2);
    addCyl(g, 0.16, 0.16, 5.2, P.steel, gx + dir * 2.0, 5.9, -5.8, 6, 0, dir * 0.35);
    addCyl(g, 0.16, 0.16, 5.2, P.steel, gx + dir * 2.0, 5.9, 5.8, 6, 0, dir * 0.35);
    addBox(g, 2.3, 4.4, 11.6, P.net, gx + dir * 1.15, 5.95, 0);
  });
  [[-47, -30], [47, -30], [-47, 30], [47, 30]].forEach(([fx, fz]) => {
    addCyl(g, 0.12, 0.12, 2.6, P.white, fx, 5.0, fz, 6);
    addBox(g, 1.0, 0.65, 0.1, P.steelLight, fx + 0.5, 5.9, fz);
  });
  [-18, 18].forEach((bx) => {
    addBox(g, 10.2, 2.5, 2.8, P.glass, bx, 4.9, -33.2);
    addBox(g, 9.4, 0.6, 1.2, P.gold, bx, 4.2, -33.4);
    addBox(g, 10.6, 0.38, 3.3, P.steelLight, bx, 6.25, -33.2);
  });
  const ball = new THREE.Mesh(getSharedGeos().sphere, P.white);
  ball.scale.setScalar(0.68);
  ball.position.set(0, 4.35, 0); g.add(ball);
  const p1 = addPerson(g, P, -14, 3.68, 4, 0x16a34a);
  const p2 = addPerson(g, P, 14, 3.68, -4, 0xeab308);
  [[-38, 0, 0x16a34a], [-22, 14, 0x16a34a], [-8, -14, 0x16a34a], [38, 0, 0xeab308], [22, -13, 0xeab308], [9, 13, 0xeab308]].forEach(([px, pz, col]) => addPerson(g, P, px, 3.68, pz, col));
  if (anims) {
    anims.push((t) => {
      ball.position.x = Math.sin(t * 2.2) * 12;
      ball.position.z = Math.cos(t * 1.4) * 5;
      p1.position.x = -14 + Math.sin(t * 1.8) * 5;
      p2.position.x = 14 - Math.sin(t * 1.8) * 5;
    });
  }
  for (let t = 0; t < 5; t += 1) {
    addBox(g, 96, 2.6 + t * 2.4, 2.8, t % 2 ? P.concrete : P.concreteDark, 0, 3.0 + (2.6 + t * 2.4) / 2, 34.5 + t * 2.8);
    addBox(g, 92, 0.7, 1.25, t % 2 ? P.gold : P.steelGreen, 0, 5.9 + t * 2.4, 34.5 + t * 2.8);
    [-28, 0, 28].forEach((ax) => addBox(g, 2.4, 0.78, 2.85, P.yellow, ax, 5.95 + t * 2.4, 34.5 + t * 2.8));
    addBox(g, 96, 2.2 + t * 2.0, 2.8, P.concrete, 0, 3.0 + (2.2 + t * 2.0) / 2, -36 - t * 2.8);
    addBox(g, 92, 0.65, 1.15, t % 2 ? P.steelLight : P.steelGreen, 0, 5.5 + t * 2.0, -36 - t * 2.8);
  }
  // Si es Coliseo (Carmela Estrella), domo parabólico techado sobre la cancha
  if (o.nombre.toLowerCase().includes('coliseo')) {
    for (let i = -3; i <= 3; i += 1) {
      addBox(g, 102, 1.4, 14, i % 2 === 0 ? P.steelGreen : P.white, 0, 27.5 - Math.abs(i) * 1.6, i * 13.5, i * 0.08);
    }
  } else {
    addBox(g, 100, 1.2, 19, P.steelGreen, 0, 22.0, 41.8, 0.14);
  }
  for (let x = -44; x <= 44; x += 22) {
    addCyl(g, 0.55, 0.75, 19.0, P.steel, x, 12.5, 48.5, 8);
    addBox(g, 0.7, 0.7, 18.5, P.steelLight, x, 21.3, 41.8, 0.14);
  }
  addBox(g, 28, 4.6, 6.4, P.glass, 0, 24.6, 45.8);
  addBox(g, 29, 0.5, 6.8, P.steelLight, 0, 27.1, 45.8);
  [-6.5, 6.5].forEach((sz) => addCyl(g, 0.6, 0.8, 14.5, P.steel, 61, 10.2, sz, 8));
  addBox(g, 1.8, 8.2, 20, P.asphalt, 61, 19.5, 0);
  addBox(g, 0.45, 6.6, 18.2, P.scoreboard, 60.0, 19.5, 0);
  [-32, 0, 32].forEach((ax) => addBox(g, 24, 1.5, 0.35, P.bridgeSign, ax, 4.15, 32.0));
  [[-58, 37], [58, 37], [-58, -37], [58, -37]].forEach(([tx, tz]) => {
    [-0.7, 0.7].forEach((ox) => addCyl(g, 0.32, 0.45, 34, P.steel, tx + ox, 20.0, tz, 8));
    for (let y = 7; y <= 33; y += 6.5) addBox(g, 1.8, 0.3, 0.3, P.steelLight, tx, y, tz);
    addBox(g, 2.8, 4.6, 8.6, P.led, tx, 37.4, tz, tz > 0 ? 0.35 : -0.35);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(16.5, 37, 16, 1, true), P.beamMat);
    cone.position.set(tx * 0.72, 19.2, tz * 0.65);
    cone.rotation.z = tx > 0 ? -0.36 : 0.36;
    cone.rotation.x = tz > 0 ? 0.32 : -0.32;
    g.add(cone);
  });
  return g;
}

export function buildVial(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (((o.id * 23) % 180) * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 140, 94);
  addBox(g, 120, 1.8, 18.4, P.asphalt, 0, 0.9, 0);
  addBox(g, 120, 2.8, 5.2, P.concrete, 0, 1.4, 11.8);
  addBox(g, 120, 2.8, 5.2, P.concrete, 0, 1.4, -11.8);
  addBox(g, 120, 0.38, 0.55, P.white, 0, 2.95, 9.3);
  addBox(g, 120, 0.38, 0.55, P.white, 0, 2.95, -9.3);
  addBox(g, 120, 3.2, 7.2, P.grass, 0, 1.6, 18.0);
  addBox(g, 120, 3.2, 7.2, P.grass, 0, 1.6, -18.0);
  addBox(g, 2.4, 0.48, 17.6, P.yellow, 0, 2.0, 0);
  [-50, 50].forEach((cx) => {
    for (let z = -6.8; z <= 6.8; z += 2.6) addBox(g, 5.0, 0.15, 1.25, P.white, cx, 1.88, z);
    addCyl(g, 0.2, 0.25, 6.8, P.steel, cx, 6.2, 10.2, 8);
    addBox(g, 0.7, 1.9, 0.7, P.asphalt, cx, 9.2, 10.2);
    addBox(g, 0.8, 0.45, 0.45, cx > 0 ? P.greenLight : P.redLight, cx, 9.4, 10.2);
  });
  for (let x = -40; x <= 40; x += 14) addBox(g, 7.2, 0.14, 0.7, P.white, x, 1.86, 0);
  addBox(g, 8.6, 3.4, 0.25, P.glass, -16, 4.5, 13.6);
  addBox(g, 9.2, 0.35, 3.2, P.steelGreen, -16, 6.3, 12.4);
  addBox(g, 6.2, 0.65, 1.1, P.wood, -16, 3.2, 13.0);
  [-28, 18].forEach((bx) => {
    addBox(g, 4.4, 0.55, 1.2, P.wood, bx, 3.4, 16.2);
    addBox(g, 4.4, 0.9, 0.25, P.wood, bx, 4.0, 16.7);
  });
  [-38, 0, 38].forEach((x, i) => {
    addPalmTree(g, P, x, 3.2, 18.2, 1.0, anims);
    addTree(g, P, x + 12, 3.2, -18.2, 0.96, i === 0 ? 0xfacc15 : 0xef4444, anims);
    addLamp(g, P, x - 11, 2.8, 11.4, 1);
    addLamp(g, P, x + 9, 2.8, -11.4, -1);
  });
  [[-36, 32, 20, 14, 14, 0xd97706, true], [-7, 32, 24, 19, 14, 0xf59e0b, false], [24, 32, 22, 16, 14, 0xe2e8f0, false], [-22, -32, 24, 14, 14, 0xcbd5e1, false], [15, -32, 24, 17, 14, 0xd97706, true]].forEach(([hx, hz, hw, hh, hd, col, brk]) => addDetailedHouse(g, P, hx, 0, hz, hw, hh, hd, col, brk));
  addPerson(g, P, -16, 2.8, 11.6, 0xef4444);
  addPerson(g, P, 10, 2.8, -11.4, 0x2563eb);
  addPerson(g, P, 2, 3.2, 16.5, 0x16a34a);
  const c1 = addSculptedVehicle(g, P, -24, 1.8, 4.3, false, 0xef4444, 1);
  const c2 = addSculptedVehicle(g, P, 22, 1.8, -4.3, true, 0x1f5216, -1);
  anims.push((t) => { c1.position.x = ((t * 8 + 20) % 98) - 49; c2.position.x = 49 - ((t * 6.5 + 45) % 98); });
  return g;
}

export function buildMuro(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (((o.id * 17) % 180) * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 132, 92);
  // Ladera rocosa escalonada + muro de contención de concreto armado con contrafuertes y baranda superior
  // Avenida frontal con vereda, sardinel, señalización vial y tránsito ordenado en dos carriles
  addBox(g, 116, 1.8, 20, P.asphalt, 0, 0.9, 19);
  addBox(g, 116, 2.6, 5.2, P.concrete, 0, 1.3, 6.4);
  addBox(g, 116, 0.35, 0.45, P.white, 0, 2.7, 8.9);
  for (let x = -44; x <= 44; x += 14) addBox(g, 6.6, 0.14, 0.6, P.yellow, x, 1.86, 19);
  addBox(g, 116, 16.5, 36, P.rock, 0, 8.25, -18);
  addBox(g, 116, 17.5, 4.8, P.concrete, 0, 8.75, 1.6);
  addBox(g, 116, 1.4, 1.2, P.steelGreen, 0, 18.2, 3.2);
  addBox(g, 116, 0.45, 0.45, P.gold, 0, 19.3, 3.2);
  for (let x = -48; x <= 48; x += 12) {
    addBox(g, 2.6, 16.2, 4.6, P.concreteDark, x, 8.1, 4.8);
    addCyl(g, 0.35, 0.35, 1.2, P.steel, x + 6, 5.5, 4.1, 8, Math.PI / 2);
    addCyl(g, 0.35, 0.35, 1.2, P.steel, x + 6, 11.0, 4.1, 8, Math.PI / 2);
  }
  [[-34, -18, 20, 13, 14, 0xd97706, true], [0, -18, 22, 15, 14, 0xf59e0b, false], [34, -18, 20, 14, 14, 0xe2e8f0, true]].forEach(([hx, hz, hw, hh, hd, col, brk]) => addDetailedHouse(g, P, hx, 16.5, hz, hw, hh, hd, col, brk));
  [-36, 0, 36].forEach((x) => {
    addTree(g, P, x - 12, 16.5, -4, 0.92, 0xfacc15, anims);
    addLamp(g, P, x, 2.6, 7.2, 1);
  });
  addPerson(g, P, -14, 2.6, 7.5, 0x1f5216, true);
  addPerson(g, P, 18, 17.5, 1.2, 0xe09f3e);
  const c1 = addSculptedVehicle(g, P, -20, 1.8, 14.5, false, 0x2563eb, 1);
  const c2 = addSculptedVehicle(g, P, 22, 1.8, 23.5, false, 0xe09f3e, -1);
  anims.push((t) => {
    c1.position.x = ((t * 7.5 + 15) % 94) - 47;
    c2.position.x = 47 - ((t * 8.5 + 50) % 94);
  });
  return g;
}

export function buildEscalera(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (((o.id * 29) % 180) * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 118, 108);
  // Ladera andina con escalinata central de concreto, descansos, barandas metálicas verde/oro y luminarias solares
  addBox(g, 98, 22, 76, P.rock, 0, 11, -12);
  addBox(g, 98, 2.4, 3.8, P.concrete, 0, 1.2, 26.2);
  addBox(g, 98, 1.8, 16, P.asphalt, 0, 0.9, 36.0);
  addBox(g, 98, 2.4, 3.2, P.concrete, 0, 1.2, 45.6);
  for (let x = -36; x <= 36; x += 14) addBox(g, 6.2, 0.14, 0.55, P.white, x, 1.86, 36.0);
  for (let z = 30.5; z <= 41.5; z += 2.75) addBox(g, 5.2, 0.15, 1.2, P.white, 0, 1.88, z);
  for (let s = 0; s < 14; s += 1) {
    const y = 1.8 + s * 1.55;
    const z = 23 - s * 3.8;
    addBox(g, 14.5, 1.7, 4.2, s % 4 === 0 ? P.concreteDark : P.concrete, 0, y, z);
    [-6.8, 6.8].forEach((rx) => {
      addBox(g, 0.45, 2.2, 4.2, P.steelGreen, rx, y + 1.4, z);
      addBox(g, 0.5, 0.35, 4.4, P.gold, rx, y + 2.6, z);
    });
  }
  [-12, 12].forEach((lx) => {
    [16, -4, -24].forEach((lz, idx) => addLamp(g, P, lx, 4.5 + idx * 7.2, lz, lx > 0 ? 1 : -1));
  });
  [[-30, 8, 18, 12, 14, 0xd97706, true], [30, 8, 18, 13, 14, 0xf59e0b, false], [-30, -18, 18, 14, 14, 0xe2e8f0, false], [30, -18, 18, 12, 14, 0xd97706, true]].forEach(([hx, hz, hw, hh, hd, col, brk]) => {
    addDetailedHouse(g, P, hx, hz > 0 ? 9 : 19, hz, hw, hh, hd, col, brk);
  });
  addPerson(g, P, -2.5, 8.2, 7.5, 0xef4444);
  addPerson(g, P, 2.2, 16.0, -11.5, 0x16a34a);
  const ec1 = addSculptedVehicle(g, P, -24, 1.8, 32.2, false, 0xdc2626, 1);
  const ec2 = addSculptedVehicle(g, P, 20, 1.8, 39.8, false, 0xf59e0b, -1);
  if (anims) {
    anims.push((t) => {
      ec1.position.x = ((t * 7.2 + 12) % 82) - 41;
      ec2.position.x = 41 - ((t * 8.4 + 48) % 82);
    });
  }
  return g;
}

export function buildParque(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (((o.id * 19) % 180) * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 136, 106);
  addBox(g, 104, 0.8, 74, P.grass, 0, 0.4, 0);
  // Caminerías en cruz + glorieta / pérgola central + juegos infantiles inclusivos (sin losa blanca externa)
  addBox(g, 106, 0.9, 10, P.concreteDark, 0, 0.45, 0);
  addBox(g, 10, 0.9, 76, P.concreteDark, 0, 0.45, 0);
  addCyl(g, 12, 12, 1.0, P.concreteDark, 0, 0.5, 0, 16);
  for (let a = 0; a < 6; a += 1) {
    const rad = (a / 6) * Math.PI * 2;
    addCyl(g, 0.45, 0.5, 7.5, P.wood, Math.cos(rad) * 8.5, 6.2, Math.sin(rad) * 8.5, 8);
  }
  addCyl(g, 0.8, 10.5, 3.6, P.steelGreen, 0, 11.4, 0, 12);
  // Zona de juegos infantiles inclusivos (carrusel, resbaladera y columpios)
  addCyl(g, 5.5, 5.5, 0.45, P.yellow, -26, 2.8, 18, 14);
  addBox(g, 8.5, 4.5, 4.5, P.gold, -26, 4.8, -18);
  addBox(g, 9.5, 0.45, 0.45, P.redLight, 26, 7.5, 18);
  [-30, -22].forEach((sx) => addCyl(g, 0.25, 0.25, 5.2, P.steel, sx + 52, 5.0, 18, 6));
  [[-38, -26], [38, -26], [-38, 26], [38, 26], [-18, 28], [18, -28]].forEach(([tx, tz], i) => {
    if (i % 2 === 0) addPalmTree(g, P, tx, 2.6, tz, 1.05, anims);
    else addTree(g, P, tx, 2.6, tz, 1.0, 0xfacc15, anims);
    addLamp(g, P, tx * 0.7, 2.6, tz * 0.7, 1);
  });
  addPerson(g, P, -8, 2.7, 3, 0x16a34a);
  addPerson(g, P, 12, 2.7, -4, 0xe09f3e);
  addPerson(g, P, -24, 2.8, 16, 0x38bdf8);
  // Calle frontal asfaltada con cruce peatonal hacia el parque
  addBox(g, 118, 1.8, 14, P.asphalt, 0, 0.9, 51.0);
  addBox(g, 118, 2.2, 3.2, P.concrete, 0, 1.1, 59.6);
  for (let x = -44; x <= 44; x += 14) addBox(g, 6.2, 0.14, 0.55, P.white, x, 1.86, 51.0);
  const pc1 = addSculptedVehicle(g, P, -26, 1.8, 47.8, false, 0x38bdf8, 1);
  const pc2 = addSculptedVehicle(g, P, 28, 1.8, 54.2, false, 0x16a34a, -1);
  if (anims) {
    anims.push((t) => {
      pc1.position.x = ((t * 7.8 + 18) % 98) - 49;
      pc2.position.x = 49 - ((t * 6.8 + 52) % 98);
    });
  }
  return g;
}

export function buildPlanta(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (((o.id * 31) % 180) * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 134, 98);
  // Reservorio elevado cilíndrico RAE + decantadores/sedimentadores + caseta de bombeo directos sobre el mapa
  addCyl(g, 11.5, 12.2, 22, P.concreteDark, -28, 11.0, -10, 18);
  addCyl(g, 12.6, 12.6, 2.2, P.steelGreen, -28, 22.8, -10, 18);
  [12, 34].forEach((bx) => {
    addBox(g, 18, 5.4, 28, P.concreteDark, bx, 5.1, -10);
    addBox(g, 15.6, 0.5, 25.6, P.water, bx, 7.6, -10);
  });
  // Caseta de válvulas e impulsión + tuberías azules de acero
  addBox(g, 24, 9.5, 16, P.white, -12, 7.1, 20);
  addBox(g, 25.2, 1.2, 17.2, P.steelGreen, -12, 12.2, 20);
  addCyl(g, 1.1, 1.1, 42, P.water, -8, 6.2, 4, 10, 0, Math.PI / 2);
  addCyl(g, 0.9, 0.9, 28, P.gold, 22, 5.8, 14, 10, Math.PI / 2);
  [-54, 54].forEach((fx) => addBox(g, 0.5, 5.5, 78, P.geomalla, fx, 5.1, 0));
  addPerson(g, P, -4, 2.5, 10, 0x1f5216, true);
  addPerson(g, P, 16, 2.5, 16, 0xe09f3e, true);
  return g;
}

export function buildEducacion(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (12 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 138, 102);
  // Pabellones escolares de 2 niveles + patio deportivo con grass/losa y cobertura solar directos sobre el mapa
  [-36, 36].forEach((px) => {
    addBox(g, 18, 13.5, 62, P.white, px, 6.75, 0);
    addBox(g, 19, 1.4, 64, P.steelGreen, px, 14.0, 0);
    addBox(g, 18.6, 3.2, 56, P.windshield, px, 9.2, 0);
    addBox(g, 18.6, 3.2, 56, P.windshield, px, 3.5, 0);
  });
  addBox(g, 42, 0.45, 56, P.pitch, 0, 0.25, 0);
  for (let i = -2; i <= 2; i += 1) {
    addBox(g, 46, 0.65, 11.5, P.steelLight, 0, 18.5 - Math.abs(i) * 1.1, i * 11.2);
  }
  [-21, 21].forEach((cx) => [-24, 0, 24].forEach((cz) => addCyl(g, 0.45, 0.5, 16.5, P.steel, cx, 10.2, cz, 8)));
  addPerson(g, P, -6, 2.5, 4, 0x2563eb);
  addPerson(g, P, 7, 2.5, -5, 0xf59e0b);
  // Vía escolar frontal con crucero cebra amarillo y vereda de acceso seguro
  addBox(g, 120, 1.8, 14, P.asphalt, 0, 0.9, 50.0);
  addBox(g, 120, 2.2, 3.2, P.concrete, 0, 1.1, 58.6);
  for (let z = 45.2; z <= 54.8; z += 2.4) addBox(g, 5.4, 0.15, 1.1, P.yellow, 0, 1.88, z);
  const sc1 = addSculptedVehicle(g, P, -28, 1.8, 46.8, true, 0xf59e0b, 1);
  const sc2 = addSculptedVehicle(g, P, 24, 1.8, 53.2, false, 0x2563eb, -1);
  if (anims) {
    anims.push((t) => {
      sc1.position.x = ((t * 6.5 + 10) % 98) - 49;
      sc2.position.x = 49 - ((t * 8.2 + 40) % 98);
    });
  }
  return g;
}

export function buildSeguridad(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (-10 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 136, 98);
  addBox(g, 118, 1.8, 82, P.asphalt, 0, 0.9, 0);
  // Edificio Central de Videovigilancia + torre antena TETRA/GPS + caseta táctica + flota de patrulleros
  addBox(g, 44, 18, 26, P.white, 0, 10.8, -14);
  addBox(g, 42, 11, 27, P.glass, 0, 11.5, -14);
  addBox(g, 46, 1.8, 28, P.steelGreen, 0, 20.5, -14);
  addCyl(g, 0.6, 1.1, 22, P.steel, 14, 31.5, -14, 8);
  const beacon = new THREE.Mesh(getSharedGeos().sphere, P.redLight);
  beacon.scale.setScalar(1.2);
  beacon.position.set(14, 43.0, -14); g.add(beacon);
  // Caseta de seguridad en explanada + vereda separadora + avenida frontal de patrullaje sin colisiones
  addBox(g, 12, 7.5, 12, P.white, -38, 5.5, 12);
  addBox(g, 13.5, 1.2, 13.5, P.steelGreen, -38, 9.6, 12);
  addBox(g, 118, 2.4, 4.2, P.concrete, 0, 1.2, 22.0);
  addBox(g, 118, 1.8, 16.0, P.asphalt, 0, 0.9, 32.0);
  addBox(g, 118, 2.4, 3.4, P.concrete, 0, 1.2, 41.6);
  for (let x = -46; x <= 46; x += 14) addBox(g, 6.4, 0.14, 0.55, P.yellow, x, 1.86, 32.0);
  const p1 = addSculptedVehicle(g, P, -14, 1.8, 28.4, false, 0x1d4ed8, 1);
  const p2 = addSculptedVehicle(g, P, 18, 1.8, 35.6, false, 0x1f5216, -1);
  anims.push((t) => {
    p1.position.x = ((t * 9 + 10) % 96) - 48;
    p2.position.x = 48 - ((t * 8 + 40) % 96);
  });
  return g;
}
