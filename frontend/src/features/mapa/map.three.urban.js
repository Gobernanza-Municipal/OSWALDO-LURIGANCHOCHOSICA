// Maquetas 3D PBR de alta precisión para Estadio Municipal y Urbanismo Vial (Las Praderas).
import { addBox, addCyl, addTree, addLamp, addPerson, addAO } from './map.three.parts.js';
import { addSculptedVehicle, addDetailedHouse, addPalmTree } from './map.three.details.js';

export function buildEstadio(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (8 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 152, 114);
  // Plataforma perimetral + pista atlética de tartán terracota + césped sintético FIFA
  addBox(g, 138, 3.0, 102, P.concreteDark, 0, 1.5, 0);
  addBox(g, 114, 0.35, 76, P.track, 0, 3.18, 0);
  addBox(g, 96, 0.45, 62, P.pitch, 0, 3.45, 0);
  // Cerco perimétrico metálico detrás de ambos arcos
  [-58, 58].forEach((fx) => {
    addBox(g, 0.4, 6.2, 74, P.geomalla, fx, 6.2, 0);
    for (let z = -34; z <= 34; z += 17) addCyl(g, 0.22, 0.26, 6.4, P.steel, fx, 6.3, z, 6);
  });
  // Arcos reglamentarios 3D + red tensada + soportes traseros
  const netMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
  [-46.5, 46.5].forEach((gx) => {
    const dir = gx > 0 ? 1 : -1;
    addCyl(g, 0.24, 0.24, 4.6, P.white, gx, 5.95, -5.8, 8);
    addCyl(g, 0.24, 0.24, 4.6, P.white, gx, 5.95, 5.8, 8);
    addCyl(g, 0.24, 0.24, 12.0, P.white, gx, 8.25, 0, 8, Math.PI / 2);
    addCyl(g, 0.16, 0.16, 5.2, P.steel, gx + dir * 2.0, 5.9, -5.8, 6, 0, dir * 0.35);
    addCyl(g, 0.16, 0.16, 5.2, P.steel, gx + dir * 2.0, 5.9, 5.8, 6, 0, dir * 0.35);
    addBox(g, 2.3, 4.4, 11.6, netMat, gx + dir * 1.15, 5.95, 0);
  });
  // Banderines de córner y bancas techadas de suplentes con asientos interiores
  [[-47, -30], [47, -30], [-47, 30], [47, 30]].forEach(([fx, fz]) => {
    addCyl(g, 0.12, 0.12, 2.6, P.white, fx, 5.0, fz, 6);
    addBox(g, 1.0, 0.65, 0.1, P.steelLight, fx + 0.5, 5.9, fz);
  });
  [-18, 18].forEach((bx) => {
    addBox(g, 10.2, 2.5, 2.8, P.glass, bx, 4.9, -33.2);
    addBox(g, 9.4, 0.6, 1.2, P.gold, bx, 4.2, -33.4);
    addBox(g, 10.6, 0.38, 3.3, P.steelLight, bx, 6.25, -33.2);
  });
  // Balón y jugadores animados disputando partido en la cancha
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 12), P.white);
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
  // Tribunas escalonadas con pasillos amarillos, butacas, cerchas metálicas de techo y cabina de prensa
  for (let t = 0; t < 5; t += 1) {
    addBox(g, 96, 2.6 + t * 2.4, 2.8, t % 2 ? P.concrete : P.concreteDark, 0, 3.0 + (2.6 + t * 2.4) / 2, 34.5 + t * 2.8);
    addBox(g, 92, 0.7, 1.25, t % 2 ? P.gold : P.steelGreen, 0, 5.9 + t * 2.4, 34.5 + t * 2.8);
    [-28, 0, 28].forEach((ax) => addBox(g, 2.4, 0.78, 2.85, P.yellow, ax, 5.95 + t * 2.4, 34.5 + t * 2.8));
    addBox(g, 96, 2.2 + t * 2.0, 2.8, P.concrete, 0, 3.0 + (2.2 + t * 2.0) / 2, -36 - t * 2.8);
    addBox(g, 92, 0.65, 1.15, t % 2 ? P.steelLight : P.steelGreen, 0, 5.5 + t * 2.0, -36 - t * 2.8);
  }
  addBox(g, 100, 1.2, 19, P.steelGreen, 0, 22.0, 41.8, 0.14);
  for (let x = -44; x <= 44; x += 22) {
    addCyl(g, 0.55, 0.75, 19.0, P.steel, x, 12.5, 48.5, 8);
    addBox(g, 0.7, 0.7, 18.5, P.steelLight, x, 21.3, 41.8, 0.14);
  }
  addBox(g, 28, 4.6, 6.4, P.glass, 0, 24.6, 45.8);
  addBox(g, 29, 0.5, 6.8, P.steelLight, 0, 27.1, 45.8);
  // Marcador electrónico LED + 4 torres de iluminación con haces volumétricos
  [-6.5, 6.5].forEach((sz) => addCyl(g, 0.6, 0.8, 14.5, P.steel, 61, 10.2, sz, 8));
  addBox(g, 1.8, 8.2, 20, P.asphalt, 61, 19.5, 0);
  addBox(g, 0.45, 6.6, 18.2, P.scoreboard, 60.0, 19.5, 0);
  // Vallas perimetrales publicitarias + 4 torres reticuladas de iluminación con haces volumétricos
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
  g.rotation.y = (14 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 140, 94);
  // Calzada asfaltada de doble carril + sardineles blancos + veredas + bermas verdes
  addBox(g, 120, 1.8, 18.4, P.asphalt, 0, 0.9, 0);
  addBox(g, 120, 2.8, 5.2, P.concrete, 0, 1.4, 11.8);
  addBox(g, 120, 2.8, 5.2, P.concrete, 0, 1.4, -11.8);
  addBox(g, 120, 0.38, 0.55, P.white, 0, 2.95, 9.3);
  addBox(g, 120, 0.38, 0.55, P.white, 0, 2.95, -9.3);
  addBox(g, 120, 3.2, 7.2, P.grass, 0, 1.6, 18.0);
  addBox(g, 120, 3.2, 7.2, P.grass, 0, 1.6, -18.0);
  // Rompemuelles amarillo + cruceros peatonales cebra + líneas discontinuas + semáforos
  addBox(g, 2.4, 0.48, 17.6, P.yellow, 0, 2.0, 0);
  [-50, 50].forEach((cx) => {
    for (let z = -6.8; z <= 6.8; z += 2.6) addBox(g, 5.0, 0.15, 1.25, P.white, cx, 1.88, z);
    addCyl(g, 0.2, 0.25, 6.8, P.steel, cx, 6.2, 10.2, 8);
    addBox(g, 0.7, 1.9, 0.7, P.asphalt, cx, 9.2, 10.2);
    addBox(g, 0.8, 0.45, 0.45, cx > 0 ? P.greenLight : P.redLight, cx, 9.4, 10.2);
  });
  for (let x = -40; x <= 40; x += 14) addBox(g, 7.2, 0.14, 0.7, P.white, x, 1.86, 0);
  // Paradero vecinal techado + bancas de parque + pérgola/glorieta en área verde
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
  // Viviendas detalladas con balcones, marcos de ventana, tanques Rotoplas y paneles solares
  [[-36, 32, 20, 14, 14, 0xd97706, true], [-7, 32, 24, 19, 14, 0xf59e0b, false], [24, 32, 22, 16, 14, 0xe2e8f0, false], [-22, -32, 24, 14, 14, 0xcbd5e1, false], [15, -32, 24, 17, 14, 0xd97706, true]].forEach(([hx, hz, hw, hh, hd, col, brk]) => addDetailedHouse(g, P, hx, 0, hz, hw, hh, hd, col, brk));
  addPerson(g, P, -16, 2.8, 11.6, 0xef4444);
  addPerson(g, P, 10, 2.8, -11.4, 0x2563eb);
  addPerson(g, P, 2, 3.2, 16.5, 0x16a34a);
  const c1 = addSculptedVehicle(g, P, -24, 1.8, 4.3, false, 0xef4444, 1);
  const c2 = addSculptedVehicle(g, P, 22, 1.8, -4.3, true, 0x1f5216, -1);
  anims.push((t) => { c1.position.x = ((t * 8 + 20) % 98) - 49; c2.position.x = 49 - ((t * 6.5 + 45) % 98); });
  return g;
}
