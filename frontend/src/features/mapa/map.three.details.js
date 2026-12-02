// Activos 3D esculpidos con geometrías extruidas en caché compartida (cero recreación por obra).
import { addBox, addCyl, addAO, getSharedGeos } from './map.three.parts.js';

function getVehicleGeo(P, isBus) {
  const k = isBus ? 'busBody' : 'carBody';
  if (P._geos[k]) return P._geos[k];
  const wid = isBus ? 2.85 : 2.15;
  const sh = new THREE.Shape();
  if (isBus) {
    sh.moveTo(-5.5, 0.55); sh.lineTo(5.3, 0.55); sh.lineTo(5.55, 1.5); sh.lineTo(5.2, 3.85);
    sh.lineTo(-5.35, 3.85); sh.lineTo(-5.5, 0.55);
  } else {
    sh.moveTo(-2.45, 0.5); sh.lineTo(2.45, 0.5); sh.lineTo(2.5, 1.15); sh.lineTo(1.55, 1.38);
    sh.lineTo(0.75, 2.25); sh.lineTo(-1.15, 2.25); sh.lineTo(-1.95, 1.42); sh.lineTo(-2.45, 1.25); sh.closePath();
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: wid - 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 });
  g.translate(0, 0, -(wid - 0.16) / 2);
  P._geos[k] = g;
  return g;
}

function getPalmTrunkGeo(P) {
  if (P._geos.palmTrunk) return P._geos.palmTrunk;
  const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.4, 3.6, 0.2), new THREE.Vector3(0.1, 7.6, -0.1)];
  P._geos.palmTrunk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, 0.36, 6, false);
  return P._geos.palmTrunk;
}

export function addSculptedVehicle(parent, P, x, y, z, isBus, colorHex, dir = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (dir < 0) g.rotation.y = Math.PI;
  const bodyMat = P.getPaintMat(colorHex);
  const len = isBus ? 11.2 : 5.0;
  const wid = isBus ? 2.85 : 2.15;
  addAO(g, P, 0, 0, 0, len + 2.2, wid + 1.6);
  g.add(new THREE.Mesh(getVehicleGeo(P, isBus), bodyMat));

  if (isBus) {
    addBox(g, 9.6, 1.25, wid + 0.04, P.windshield, -0.1, 2.65, 0);
    addBox(g, 0.25, 1.35, wid - 0.3, P.windshield, 5.4, 2.6, 0, 0, 0, -0.14);
    addBox(g, 2.8, 0.36, 1.7, P.white, -1.0, 4.05, 0);
  } else {
    addBox(g, 2.35, 0.78, wid - 0.08, P.windshield, -0.2, 1.78, 0);
  }
  const wx = isBus ? 3.5 : 1.52;
  [-wx, wx].forEach((px) => [-wid / 2 + 0.06, wid / 2 - 0.06].forEach((pz) => {
    addCyl(g, 0.56, 0.56, 0.40, P.asphalt, px, 0.56, pz, 8, Math.PI / 2);
  }));
  addBox(g, 0.16, 0.32, wid - 0.45, P.led, len / 2 + 0.04, 0.98, 0);
  addBox(g, 0.16, 0.28, wid - 0.55, P.redLight, -len / 2 - 0.04, 1.02, 0);
  const beam = new THREE.Mesh(getSharedGeos().plane, P.glowMat);
  beam.rotation.x = -Math.PI / 2;
  beam.scale.set(6.0, wid + 0.8, 1);
  beam.position.set(len / 2 + 3.0, 0.14, 0);
  g.add(beam);
  parent.add(g);
  return g;
}

export function addPalmTree(parent, P, x, y, z, scale = 1, anims = null) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  addAO(g, P, 0, 0, 0, 6.0, 6.0);
  g.add(new THREE.Mesh(getPalmTrunkGeo(P), P.wood));
  const crown = new THREE.Group();
  crown.position.set(0.1, 7.6, -0.1);
  for (let i = 0; i < 6; i += 1) {
    const frond = new THREE.Group();
    frond.rotation.y = (i / 6) * Math.PI * 2;
    addBox(frond, 3.8, 0.12, 0.85, i % 2 ? P.steelGreen : P.steelLight, 1.8, 0.2, 0, 0, 0, -0.28);
    addBox(frond, 2.2, 0.10, 0.65, P.grass, 4.3, -0.65, 0, 0, 0, -0.68);
    crown.add(frond);
  }
  g.add(crown);
  parent.add(g);
  if (anims) {
    const ph = (x + z) * 0.15;
    anims.push((t) => { crown.rotation.z = Math.sin(t * 1.5 + ph) * 0.06; });
  }
}

export function addDetailedHouse(parent, P, x, y, z, w, h, d, wallHex, useBrick = false) {
  addAO(parent, P, x, y, z, w + 7, d + 7);
  const wall = useBrick ? P.brick : P.getWallMat(wallHex);
  const frontDir = z > 0 ? -1 : 1;
  const frontZ = z + frontDir * (d / 2);
  addBox(parent, w, h, d, wall, x, y + h / 2, z);
  addBox(parent, w + 0.3, 1.6, d + 0.3, P.concreteDark, x, y + 0.8, z);
  addBox(parent, w + 1.0, 0.7, d + 1.0, P.concrete, x, y + h + 0.35, z);
  addBox(parent, w + 0.7, 1.2, 0.38, wall, x, y + h + 1.2, frontZ);
  addBox(parent, w * 0.52, 0.36, 1.8, P.concrete, x + w * 0.12, y + h * 0.52, frontZ + frontDir * 0.85);
  addBox(parent, w * 0.52, 1.05, 0.12, P.windshield, x + w * 0.12, y + h * 0.52 + 0.68, frontZ + frontDir * 1.7);
  [0.74, 0.30].forEach((ry) => {
    addBox(parent, w * 0.76, h * 0.21, 0.28, P.white, x, y + h * ry, frontZ + frontDir * 0.06);
    addBox(parent, w * 0.70, h * 0.17, 0.34, P.glass, x, y + h * ry, frontZ + frontDir * 0.08);
  });
  addBox(parent, 2.7, 4.0, 0.34, P.wood, x - w * 0.26, y + 2.0, frontZ + frontDir * 0.08);
  addCyl(parent, 1.45, 1.55, 2.7, P.asphalt, x + w * 0.26, y + h + 2.6, z - frontDir * d * 0.15, 8);
  addBox(parent, 4.2, 0.22, 2.6, P.solar, x - w * 0.18, y + h + 1.45, z + frontDir * d * 0.10, 0.35);
}

export function addSculptedExcavator(parent, P, x, y, z, anims) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 12, 8);
  [-1.9, 1.9].forEach((tz) => {
    addBox(g, 8.2, 1.35, 1.15, P.asphalt, 0, 0.75, tz);
    [-3.6, 3.6].forEach((tx) => addCyl(g, 0.72, 0.72, 1.2, P.steel, tx, 0.75, tz, 8, Math.PI / 2));
  });
  addBox(g, 6.2, 2.3, 3.8, P.yellow, -0.4, 2.7, 0);
  addBox(g, 1.6, 2.1, 3.7, P.asphalt, -3.4, 2.7, 0);
  addBox(g, 2.8, 2.2, 2.1, P.windshield, 1.2, 4.6, 0.65);
  addBox(g, 3.0, 0.28, 2.3, P.yellow, 1.2, 5.8, 0.65);
  const beacon = new THREE.Mesh(getSharedGeos().sphere, P.beacon);
  beacon.scale.setScalar(0.42);
  beacon.position.set(1.2, 6.2, 0.65);
  g.add(beacon);
  const arm = new THREE.Group();
  arm.position.set(2.2, 3.4, -0.55);
  addBox(arm, 8.8, 1.15, 0.95, P.yellow, 4.2, 1.5, 0, 0, 0, 0.36);
  addBox(arm, 5.4, 0.88, 0.82, P.yellow, 8.4, 0.5, 0, 0, 0, -0.58);
  addBox(arm, 2.6, 3.2, 2.3, P.steel, 10.6, -1.2, 0, 0, 0, -0.35);
  g.add(arm);
  parent.add(g);
  if (anims) {
    anims.push((t) => { arm.rotation.z = Math.sin(t * 1.4) * 0.16; });
  }
}
