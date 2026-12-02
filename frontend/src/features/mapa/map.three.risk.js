// Maquetas Three.js PBR de Gestión de Riesgos: Barreras Dinámicas Geobrugg/ANA y Defensa Ribereña.
import { addBox, addCyl, addTree, addLamp, addBoulder, addPerson, addAO, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle, addSculptedExcavator, addPalmTree } from './map.three.details.js';

export function buildBarrera(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (-28 * Math.PI) / 180;
  addAO(g, P, 0, 0, 10, 126, 98);
  // Terreno de quebrada en V esculpido orgánicamente con vértices 3D + diques disipadores
  const canyonGeo = new THREE.PlaneGeometry(118, 78, 16, 10);
  canyonGeo.rotateX(-Math.PI / 2);
  const pos = canyonGeo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const bank = Math.max(0, Math.abs(vx) - 24);
    const h = bank * 0.72 + Math.sin(vx * 0.18 + vz * 0.14) * 1.4;
    pos.setY(i, Math.max(0.5, h));
  }
  canyonGeo.computeVertexNormals();
  const canyon = new THREE.Mesh(canyonGeo, P.rock);
  canyon.position.set(0, 0.2, 8); canyon.receiveShadow = true; canyon.castShadow = true;
  g.add(canyon);
  [-12, 12, 34].forEach((dz) => addBox(g, 64, 2.2, 2.6, P.concreteDark, 0, 1.6, dz));
  addBox(g, 12, 0.45, 72, P.water, 0, 1.45, 8);
  // Muertos de anclaje de concreto en ambos taludes de la quebrada
  [-40, 40].forEach((sx) => {
    [0, 24].forEach((az) => addBox(g, 7.5, 6.5, 7.5, P.concrete, sx, 16.5, az));
  });
  // 2 niveles de barreras dinámicas con cables tensores, anillos disipadores dorados y tirantes de anclaje
  [[0, 21], [24, 16.5]].forEach(([bz, bh]) => {
    addBox(g, 66, bh, 0.65, P.geomalla, 0, 1.5 + bh / 2, bz);
    addCyl(g, 0.55, 0.55, 68, P.gold, 0, 1.5 + bh, bz, 10, 0, Math.PI / 2);
    addCyl(g, 0.42, 0.42, 68, P.steelLight, 0, 1.5 + bh * 0.52, bz, 8, 0, Math.PI / 2);
    [-28, -14, 0, 14, 28].forEach((px) => {
      addCyl(g, 0.68, 0.82, bh + 2.8, P.steel, px, 1.5 + (bh + 2.8) / 2, bz, 8);
      addCyl(g, 0.22, 0.22, 16.5, P.white, px, bh * 0.62, bz + 7.2, 6, 0.68);
      addCyl(g, 0.20, 0.20, 14.5, P.white, px, bh * 0.58, bz - 6.5, 6, -0.62);
      addCyl(g, 1.1, 1.1, 0.45, P.gold, px, 1.5 + bh, bz, 10, Math.PI / 2);
    });
  });
  // Rocas y bolones retenidos tras cada malla + brigadistas de inspección con casco
  [[-18, 7, 3.4], [-6, 9, 4.3], [7, 8, 3.2], [18, 6, 3.6], [-11, 30, 3.5], [12, 31, 3.9], [0, 32, 2.9]].forEach(([rx, rz, r]) => addBoulder(g, P, rx, 1.5, rz, r, rx < 0));
  addPerson(g, P, -18, 1.5, -14, 0xe09f3e, true);
  addPerson(g, P, 14, 1.5, -13, 0x1f5216, true);
  // Estación solar telemétrica ANA/COEN con panel fotovoltaico, antena radar y baliza LED parpadeante
  addCyl(g, 0.38, 0.50, 12, P.steel, -36, 21.0, -8, 8);
  addBox(g, 4.2, 0.28, 2.8, P.solar, -36, 26.8, -8, 0.35);
  addBox(g, 1.8, 0.9, 1.2, P.white, -36, 24.2, -7.2);
  const beacon = new THREE.Mesh(getSharedGeos().sphere, P.beacon);
  beacon.scale.setScalar(0.9);
  beacon.position.set(-36, 28.0, -8);
  g.add(beacon);
  return g;
}

export function buildDefensa(o, P, anims) {
  const g = new THREE.Group();
  g.rotation.y = (10 * Math.PI) / 180;
  addAO(g, P, 0, 0, 0, 152, 100);
  // Cauce del río Rímac + espigones deflectores de roca + espuma rápida animada
  addBox(g, 128, 1.3, 30, P.water, 0, 0.65, 0);
  [-36, 0, 36].forEach((gx) => {
    addBox(g, 5.2, 2.8, 7.5, P.rockDark, gx, 1.6, 11.5);
    addBox(g, 5.2, 2.8, 7.5, P.rockDark, gx + 12, 1.6, -11.5);
  });
  const rf1 = addBox(g, 19, 0.32, 3.4, P.foam, -24, 1.4, 3.2);
  const rf2 = addBox(g, 21, 0.32, 3.4, P.foam, 22, 1.4, -3.2);
  anims.push((t) => {
    rf1.position.x = ((t * 11 + 20) % 104) - 52;
    rf2.position.x = ((t * 9 + 70) % 104) - 52;
  });
  // Muros de gaviones escalonados + muro de contención de concreto + baranda verde en ambas márgenes
  [-1, 1].forEach((s) => {
    addBox(g, 128, 4.8, 8.5, P.rock, 0, 2.4, s * 17.5);
    addBox(g, 128, 8.2, 5.5, P.rockDark, 0, 4.1, s * 21.0);
    addBox(g, 128, 11.6, 4.2, P.concrete, 0, 5.8, s * 25.0);
    addBox(g, 128, 1.4, 4.8, P.steelGreen, 0, 12.3, s * 25.0);
  });
  // Malecón peatonal ribereño + enrocado pesado de protección al pie del talud
  addBox(g, 128, 2.8, 9.2, P.concrete, 0, 1.4, 32.5);
  for (let x = -52; x <= 52; x += 13) {
    addBoulder(g, P, x, 1.0, 14.8, 2.5, true);
    addBoulder(g, P, x + 5, 1.0, -14.8, 2.4, false);
  }
  [-44, -14, 16, 46].forEach((x, idx) => {
    if (idx % 2 === 0) addPalmTree(g, P, x, 0, 39, 1.0, anims);
    else addTree(g, P, x, 0, 39, 1.06, null, anims);
    addLamp(g, P, x + 7, 2.8, 34, 1);
  });
  addPerson(g, P, -22, 2.8, 31.8, 0x1f5216, true);
  addPerson(g, P, 8, 2.8, 31.2, 0xe09f3e, true);
  addSculptedExcavator(g, P, -10, 1.3, -10.5, anims);
  // Avenida ribereña asfaltada + vereda con sardinel + señalización y tránsito en ambos sentidos
  addBox(g, 128, 2.4, 3.6, P.concrete, 0, 1.2, -28.6);
  addBox(g, 128, 1.8, 14.4, P.asphalt, 0, 0.9, -37.6);
  addBox(g, 128, 2.4, 3.4, P.concrete, 0, 1.2, -46.4);
  for (let x = -48; x <= 48; x += 14) addBox(g, 6.4, 0.14, 0.55, P.yellow, x, 1.86, -37.6);
  const bus = addSculptedVehicle(g, P, 24, 1.8, -34.2, true, 0xf59e0b, 1);
  const car = addSculptedVehicle(g, P, -18, 1.8, -41.0, false, 0x2563eb, -1);
  if (anims) {
    anims.push((t) => {
      bus.position.x = ((t * 7.5 + 32) % 108) - 54;
      car.position.x = 54 - ((t * 9.5 + 15) % 108);
    });
  }
  return g;
}
