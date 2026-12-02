// Materiales PBR compartidos, pool de geometrías unitarias y micro-activos 3D de alto rendimiento.
import { makeAsphaltTex, makeConcreteTex, makeBrickTex, makeWaterTex, makePitchTex, makeMeshTex, makeRadialTex, makeRockTex } from './map.three.tex.js';
import { makeScoreboardTex, makeBridgeSignTex } from './map.three.env.js';

let sharedGeos = null;

export function getSharedGeos() {
  if (sharedGeos) return sharedGeos;
  const cyls = new Map();
  sharedGeos = {
    box: new THREE.BoxGeometry(1, 1, 1),
    plane: new THREE.PlaneGeometry(1, 1),
    dodec: new THREE.DodecahedronGeometry(1, 0),
    sphere: new THREE.SphereGeometry(1, 8, 8),
    cyl(rt, rb, segs = 8) {
      const ratio = rb > 0 ? Math.round((rt / rb) * 10) / 10 : 0;
      const s = Math.min(segs, 12);
      const key = `${ratio}:${s}`;
      if (!cyls.has(key)) cyls.set(key, new THREE.CylinderGeometry(ratio, 1, 1, s));
      return cyls.get(key);
    },
    dispose() {
      this.box.dispose();
      this.plane.dispose();
      this.dodec.dispose();
      this.sphere.dispose();
      cyls.forEach((g) => g.dispose());
      cyls.clear();
      sharedGeos = null;
    }
  };
  return sharedGeos;
}

export function createPalette() {
  const std = (color, roughness = 0.72, metalness = 0.1, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const phys = (color, roughness, metalness, clearcoat, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.08, envMapIntensity: 1.35, ...extra });
  const waterTex = makeWaterTex();
  const concreteTex = makeConcreteTex();
  const asphaltTex = makeAsphaltTex();
  const brickTex = makeBrickTex();
  const rockTex = makeRockTex();
  const scoreTex = makeScoreboardTex();
  const colorCache = new Map();
  const paintCache = new Map();
  const wallCache = new Map();

  return {
    waterTex,
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.86, metalness: 0.08 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.06 }),
    concreteDark: std(0x64748b, 0.82, 0.16, { map: concreteTex }),
    brick: new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.84, metalness: 0.04 }),
    track: std(0xc2410c, 0.76, 0.05, { map: concreteTex }),
    steel: std(0x64748b, 0.28, 0.82),
    steelGreen: std(0x1f5216, 0.30, 0.48),
    steelLight: std(0x97d13f, 0.32, 0.35),
    gold: std(0xe09f3e, 0.24, 0.82),
    yellow: std(0xf59e0b, 0.34, 0.25),
    redLight: std(0xef4444, 0.18, 0.2, { emissive: 0xdc2626, emissiveIntensity: 1.3 }),
    greenLight: std(0x22c55e, 0.18, 0.2, { emissive: 0x16a34a, emissiveIntensity: 1.3 }),
    white: std(0xf8fafc, 0.52, 0.06),
    glass: phys(0x0b1629, 0.06, 0.25, 0.9, { reflectivity: 0.9, envMapIntensity: 1.8 }),
    windshield: std(0x38bdf8, 0.12, 0.35, { transparent: true, opacity: 0.84 }),
    water: std(0x0284c7, 0.12, 0.25, { map: waterTex, transparent: true, opacity: 0.90 }),
    foam: std(0xf0f9ff, 0.38, 0.05, { transparent: true, opacity: 0.86 }),
    rock: new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92, metalness: 0.05 }),
    rockDark: std(0x57534e, 0.94, 0.05, { map: rockTex }),
    grass: std(0x4d7c0f, 0.86, 0.02),
    wood: std(0x78350f, 0.82, 0.04),
    skin: std(0xfde68a, 0.55, 0.02),
    solar: std(0x1d4ed8, 0.18, 0.78),
    beacon: std(0xfacc15, 0.2, 0.1, { emissive: 0xf59e0b, emissiveIntensity: 1.2 }),
    net: std(0xffffff, 0.6, 0.05, { transparent: true, opacity: 0.38, side: THREE.DoubleSide }),
    led: std(0xfef08a, 0.14, 0.1, { emissive: 0xfde047, emissiveIntensity: 1.6 }),
    scoreboard: new THREE.MeshStandardMaterial({ map: scoreTex, emissive: 0xffffff, emissiveMap: scoreTex, emissiveIntensity: 0.72, roughness: 0.22 }),
    bridgeSign: new THREE.MeshStandardMaterial({ map: makeBridgeSignTex(), roughness: 0.35, metalness: 0.25 }),
    pitch: new THREE.MeshStandardMaterial({ map: makePitchTex(), roughness: 0.82, metalness: 0.02 }),
    geomalla: new THREE.MeshStandardMaterial({ map: makeMeshTex(), transparent: true, side: THREE.DoubleSide, roughness: 0.34, metalness: 0.82 }),
    aoMat: new THREE.MeshBasicMaterial({ map: makeRadialTex('rgba(5,12,8,0.52)', 'rgba(5,12,8,0)'), transparent: true, depthWrite: false }),
    glowMat: new THREE.MeshBasicMaterial({ map: makeRadialTex('rgba(254,240,138,0.75)', 'rgba(254,240,138,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    beamMat: new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    getColorMat(hex, roughness = 0.65) {
      const k = `${hex}:${roughness}`;
      if (!colorCache.has(k)) colorCache.set(k, std(hex, roughness, 0.05));
      return colorCache.get(k);
    },
    getPaintMat(hex) {
      if (!paintCache.has(hex)) paintCache.set(hex, std(hex, 0.22, 0.55));
      return paintCache.get(hex);
    },
    getWallMat(hex) {
      if (!wallCache.has(hex)) wallCache.set(hex, new THREE.MeshStandardMaterial({ color: hex, map: concreteTex, roughness: 0.80, metalness: 0.04 }));
      return wallCache.get(hex);
    },
    _geos: {}
  };
}

export function addAO(parent, P, x, y, z, rx, rz) {
  const m = new THREE.Mesh(getSharedGeos().plane, P.aoMat);
  m.rotation.x = -Math.PI / 2;
  m.scale.set(rx, rz, 1);
  m.position.set(x, y + 0.09, z);
  parent.add(m);
}

export function addBox(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(getSharedGeos().box, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

export function addCyl(parent, rt, rb, h, mat, x, y, z, segs = 8, rx = 0, rz = 0) {
  const r = Math.max(rb, 0.001);
  const m = new THREE.Mesh(getSharedGeos().cyl(rt, r, segs), mat);
  m.scale.set(r, h, r);
  m.position.set(x, y, z);
  if (rx || rz) m.rotation.set(rx, 0, rz);
  parent.add(m);
  return m;
}

export function addTree(parent, P, x, y, z, scale = 1, blossom = null, anims = null) {
  const g = new THREE.Group();
  const geos = getSharedGeos();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 7.2 * scale, 7.2 * scale);
  addCyl(g, 0.34 * scale, 0.58 * scale, 4.4 * scale, P.wood, 0, 2.2 * scale, 0, 6);
  const canopy = new THREE.Group();
  const f1 = new THREE.Mesh(geos.dodec, P.steelGreen);
  f1.scale.setScalar(2.85 * scale);
  f1.position.set(0, 5.3 * scale, 0);
  const f2 = new THREE.Mesh(geos.dodec, P.steelLight);
  f2.scale.setScalar(2.1 * scale);
  f2.position.set(1.1 * scale, 6.4 * scale, -0.7 * scale);
  canopy.add(f1, f2);
  if (blossom) {
    const f3 = new THREE.Mesh(geos.dodec, P.getColorMat(blossom, 0.55));
    f3.scale.setScalar(1.35 * scale);
    f3.position.set(-0.8 * scale, 6.7 * scale, 0.6 * scale);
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
  addCyl(parent, 0.42, 0.55, 0.9, P.concreteDark, x, y + 0.45, z, 6);
  addCyl(parent, 0.16, 0.28, 9.2, P.steel, x, y + 4.8, z, 6);
  addBox(parent, 0.26, 0.26, 2.7, P.steel, x, y + 9.2, z - dirZ * 1.15);
  addBox(parent, 0.75, 0.32, 1.35, P.led, x, y + 9.05, z - dirZ * 2.15);
  const halo = new THREE.Mesh(getSharedGeos().plane, P.glowMat);
  halo.rotation.x = -Math.PI / 2;
  halo.scale.set(5.6, 5.6, 1);
  halo.position.set(x, y + 8.8, z - dirZ * 2.15);
  parent.add(halo);
}

export function addBoulder(parent, P, x, y, z, r, dark = false) {
  addAO(parent, P, x, y, z, r * 2.3, r * 2.3);
  const m = new THREE.Mesh(getSharedGeos().dodec, dark ? P.rockDark : P.rock);
  m.position.set(x, y + r * 0.62, z);
  m.scale.set(r * 1.22, r * 0.82, r * 1.04);
  m.rotation.set(x * 0.3, z * 0.2, 0.4);
  parent.add(m);
}

export function addPerson(parent, P, x, y, z, shirtHex, helmet = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addCyl(g, 0.22, 0.24, 0.72, P.asphalt, 0, 0.36, 0, 6);
  addCyl(g, 0.26, 0.30, 0.82, P.getColorMat(shirtHex, 0.65), 0, 1.10, 0, 6);
  const head = new THREE.Mesh(getSharedGeos().sphere, P.skin);
  head.scale.setScalar(0.26);
  head.position.set(0, 1.74, 0);
  g.add(head);
  if (helmet) addCyl(g, 0.28, 0.32, 0.18, P.yellow, 0, 1.92, 0, 6);
  parent.add(g);
  return g;
}
