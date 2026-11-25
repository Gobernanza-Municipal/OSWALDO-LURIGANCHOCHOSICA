// Materiales PBR texturizados, sombras de contacto y micro-activos 3D realistas en Three.js.
import { makeAsphaltTex, makeConcreteTex, makeBrickTex, makeWaterTex, makePitchTex, makeMeshTex, makeRadialTex, makeRockTex } from './map.three.tex.js';
import { makeScoreboardTex, makeBridgeSignTex } from './map.three.env.js';

export function createPalette() {
  const std = (color, roughness = 0.72, metalness = 0.1, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const phys = (color, roughness, metalness, clearcoat, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.08, envMapIntensity: 1.45, ...extra });
  const waterTex = makeWaterTex();
  const concreteTex = makeConcreteTex();
  const asphaltTex = makeAsphaltTex();
  const brickTex = makeBrickTex();
  const rockTex = makeRockTex();
  return {
    waterTex,
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, bumpMap: asphaltTex, bumpScale: 0.22, roughness: 0.86, metalness: 0.08 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, bumpMap: concreteTex, bumpScale: 0.16, roughness: 0.78, metalness: 0.06 }),
    concreteDark: std(0x64748b, 0.82, 0.16, { map: concreteTex, bumpMap: concreteTex, bumpScale: 0.14 }),
    brick: new THREE.MeshStandardMaterial({ map: brickTex, bumpMap: brickTex, bumpScale: 0.22, roughness: 0.84, metalness: 0.04 }),
    track: std(0xc2410c, 0.76, 0.05, { map: concreteTex }),
    steel: phys(0x64748b, 0.22, 0.88, 0.45),
    steelGreen: phys(0x1f5216, 0.24, 0.68, 0.75),
    steelLight: phys(0x97d13f, 0.26, 0.48, 0.7),
    gold: phys(0xe09f3e, 0.18, 0.92, 0.65),
    yellow: phys(0xf59e0b, 0.30, 0.30, 0.8),
    redLight: std(0xef4444, 0.18, 0.2, { emissive: 0xdc2626, emissiveIntensity: 1.4 }),
    greenLight: std(0x22c55e, 0.18, 0.2, { emissive: 0x16a34a, emissiveIntensity: 1.4 }),
    white: std(0xf8fafc, 0.52, 0.06),
    glass: phys(0x0b1629, 0.04, 0.25, 1.0, { reflectivity: 1.0, envMapIntensity: 2.1 }),
    windshield: phys(0x38bdf8, 0.05, 0.35, 1.0, { transparent: true, opacity: 0.84, envMapIntensity: 2.0 }),
    water: phys(0x0284c7, 0.05, 0.28, 1.0, { map: waterTex, bumpMap: waterTex, bumpScale: 0.24, transparent: true, opacity: 0.90, envMapIntensity: 1.9 }),
    foam: std(0xf0f9ff, 0.38, 0.05, { transparent: true, opacity: 0.86 }),
    rock: new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 0.34, roughness: 0.92, metalness: 0.05 }),
    rockDark: std(0x57534e, 0.94, 0.05, { map: rockTex, bumpMap: rockTex, bumpScale: 0.30 }),
    grass: std(0x4d7c0f, 0.86, 0.02),
    wood: std(0x78350f, 0.82, 0.04),
    led: std(0xfef08a, 0.14, 0.1, { emissive: 0xfde047, emissiveIntensity: 1.8 }),
    scoreboard: new THREE.MeshStandardMaterial({ map: makeScoreboardTex(), emissive: 0xffffff, emissiveMap: makeScoreboardTex(), emissiveIntensity: 0.72, roughness: 0.22 }),
    bridgeSign: new THREE.MeshStandardMaterial({ map: makeBridgeSignTex(), roughness: 0.35, metalness: 0.25 }),
    pitch: new THREE.MeshStandardMaterial({ map: makePitchTex(), roughness: 0.82, metalness: 0.02 }),
    geomalla: new THREE.MeshStandardMaterial({ map: makeMeshTex(), transparent: true, side: THREE.DoubleSide, roughness: 0.34, metalness: 0.82 }),
    aoMat: new THREE.MeshBasicMaterial({ map: makeRadialTex('rgba(5,12,8,0.56)', 'rgba(5,12,8,0)'), transparent: true, depthWrite: false }),
    glowMat: new THREE.MeshBasicMaterial({ map: makeRadialTex('rgba(254,240,138,0.78)', 'rgba(254,240,138,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    beamMat: new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  };
}

export function addAO(parent, P, x, y, z, rx, rz) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rx, rz), P.aoMat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 0.09, z);
  parent.add(m);
}

export function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function addCyl(parent, rt, rb, h, mat, x, y, z, segs = 12, rx = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, 0, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function addTree(parent, P, x, y, z, scale = 1, blossom = null, anims = null) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 7.4 * scale, 7.4 * scale);
  addCyl(g, 0.34 * scale, 0.58 * scale, 4.4 * scale, P.wood, 0, 2.2 * scale, 0, 8);
  addCyl(g, 0.18 * scale, 0.28 * scale, 2.2 * scale, P.wood, 0.55 * scale, 3.6 * scale, 0, 6, 0, -0.55);
  const canopy = new THREE.Group();
  const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.85 * scale, 1), P.steelGreen);
  f1.position.set(0, 5.3 * scale, 0); f1.castShadow = true; f1.receiveShadow = true;
  const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.15 * scale, 1), P.steelLight);
  f2.position.set(1.15 * scale, 6.45 * scale, -0.7 * scale); f2.castShadow = true;
  const f4 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9 * scale, 1), P.grass);
  f4.position.set(-1.0 * scale, 5.8 * scale, 0.85 * scale); f4.castShadow = true;
  canopy.add(f1, f2, f4);
  if (blossom) {
    const bm = new THREE.MeshStandardMaterial({ color: blossom, roughness: 0.55 });
    const f3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 0), bm);
    f3.position.set(-0.8 * scale, 6.8 * scale, 0.6 * scale);
    canopy.add(f3);
  }
  g.add(canopy);
  parent.add(g);
  if (anims) {
    const ph = (x + z) * 0.2;
    anims.push((t) => { canopy.rotation.z = Math.sin(t * 1.7 + ph) * 0.045; });
  }
}

export function addLamp(parent, P, x, y, z, dirZ = 1) {
  addCyl(parent, 0.42, 0.55, 0.9, P.concreteDark, x, y + 0.45, z, 8);
  addCyl(parent, 0.16, 0.28, 9.2, P.steel, x, y + 4.8, z, 8);
  addBox(parent, 0.26, 0.26, 2.7, P.steel, x, y + 9.2, z - dirZ * 1.15);
  addBox(parent, 0.75, 0.32, 1.35, P.led, x, y + 9.05, z - dirZ * 2.15);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), P.glowMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(x, y + 8.8, z - dirZ * 2.15);
  parent.add(halo);
}

export function addVehicle(parent, P, x, y, z, isBus, colorHex, dir = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (dir < 0) g.rotation.y = Math.PI;
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.16, metalness: 0.55, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.65 });
  const len = isBus ? 10.8 : 4.9;
  const wid = isBus ? 2.8 : 2.15;
  const h = isBus ? 2.15 : 1.1;
  addAO(g, P, 0, 0, 0, len + 2.4, wid + 1.8);
  addBox(g, len, h, wid, bodyMat, 0, 0.6 + h / 2, 0);
  addBox(g, len + 0.2, 0.26, wid + 0.08, P.steel, 0, 0.52, 0);
  addBox(g, isBus ? 10.3 : 2.6, isBus ? 1.2 : 0.86, wid - 0.18, P.windshield, isBus ? 0 : -0.2, 0.6 + h + (isBus ? 0.55 : 0.42), 0);
  if (isBus) {
    addBox(g, 10.5, 0.28, wid - 0.08, P.white, 0, 4.02, 0);
    addBox(g, 2.4, 0.35, 1.6, P.steel, -1.2, 4.25, 0);
  }
  const wx = isBus ? 3.45 : 1.55;
  [-wx, wx].forEach((px) => [-wid / 2, wid / 2].forEach((pz) => {
    addCyl(g, 0.54, 0.54, 0.38, P.asphalt, px, 0.54, pz, 12, Math.PI / 2);
    addCyl(g, 0.26, 0.26, 0.42, P.white, px, 0.54, pz, 8, Math.PI / 2);
  }));
  addBox(g, 0.18, 0.32, wid - 0.4, P.led, len / 2 + 0.06, 0.95, 0);
  addBox(g, 0.18, 0.28, wid - 0.5, P.redLight, -len / 2 - 0.06, 0.95, 0);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.8, wid + 0.8), P.glowMat);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(len / 2 + 2.9, 0.14, 0);
  g.add(beam);
  parent.add(g);
  return g;
}

export function addHouse(parent, P, x, y, z, w, h, d, wallHex, useBrick = false) {
  addAO(parent, P, x, y, z, w + 7, d + 7);
  const wall = useBrick ? P.brick : new THREE.MeshStandardMaterial({ color: wallHex, map: P.concrete.map, roughness: 0.80, metalness: 0.04 });
  addBox(parent, w, h, d, wall, x, y + h / 2, z);
  addBox(parent, w + 0.9, 0.85, d + 0.9, P.concrete, x, y + h + 0.42, z);
  addBox(parent, w + 0.6, 1.1, 0.35, wall, x, y + h + 1.2, z + (z > 0 ? -d / 2 : d / 2));
  const fz = z > 0 ? z - d / 2 - 0.6 : z + d / 2 + 0.6;
  addBox(parent, w * 0.48, 0.35, 1.5, P.concrete, x + w * 0.14, y + h * 0.52, fz);
  addBox(parent, w * 0.48, 1.0, 0.12, P.glass, x + w * 0.14, y + h * 0.52 + 0.65, fz + (z > 0 ? -0.7 : 0.7));
  addBox(parent, w * 0.74, h * 0.19, d + 0.22, P.glass, x, y + h * 0.72, z);
  addBox(parent, w * 0.42, h * 0.19, d + 0.22, P.glass, x + w * 0.18, y + h * 0.28, z);
  addBox(parent, 2.5, 3.8, d + 0.26, P.wood, x - w * 0.24, y + 1.9, z);
  addCyl(parent, 1.5, 1.6, 2.9, P.asphalt, x + w * 0.24, y + h + 2.1, z - d * 0.15, 12);
  addBox(parent, 3.9, 0.2, 2.5, new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.16, metalness: 0.78 }), x - w * 0.18, y + h + 1.35, z + d * 0.12, 0.35);
}

export function addBoulder(parent, P, x, y, z, r, dark = false) {
  addAO(parent, P, x, y, z, r * 2.4, r * 2.4);
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), dark ? P.rockDark : P.rock);
  m.position.set(x, y + r * 0.62, z);
  m.scale.set(1.22, 0.82, 1.04);
  m.rotation.set(x * 0.3, z * 0.2, 0.4);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
}

export function addPerson(parent, P, x, y, z, shirtHex, helmet = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const shirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.65 });
  addCyl(g, 0.12, 0.11, 0.72, P.asphalt, -0.13, 0.36, 0, 6);
  addCyl(g, 0.12, 0.11, 0.72, P.asphalt, 0.13, 0.36, 0, 6);
  addCyl(g, 0.26, 0.30, 0.82, shirt, 0, 1.10, 0, 8);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 }));
  head.position.set(0, 1.74, 0); head.castShadow = true;
  g.add(head);
  if (helmet) addCyl(g, 0.28, 0.32, 0.18, P.yellow, 0, 1.92, 0, 8);
  parent.add(g);
  return g;
}
