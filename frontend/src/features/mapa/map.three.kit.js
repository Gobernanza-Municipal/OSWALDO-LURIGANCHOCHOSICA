// Kit de piezas urbanas modeladas a partir de las fotos y videos reales de las obras de Lurigancho-Chosica.
// Ejes: x a lo largo, z transversal, y vertical. Unidades en metros. THREE es global (map.three.loader.js).
import { addBox, addCyl, addAO, addPerson, getSharedGeos } from './map.three.parts.js';

export const BANDERIN = [0x22c55e, 0xfacc15, 0xef4444, 0xffffff, 0x38bdf8];
// Fachadas típicas de los barrios fotografiados (Ayllu, Yanacoto, Las Praderas, Valle El Triunfo)
export const FACHADAS = [0xf472b6, 0x22d3ee, 0xfde68a, 0xe2e8f0, 0x86efac, 0xfdba74, 0x60a5fa, 0xf8fafc];

// ---------- Materiales y texturas propias del kit (cacheadas en la paleta) ----------

function canvasTexture(w, h, draw, repeat = null) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.encoding = THREE.sRGBEncoding;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

// Los colores del kit se dan en sRGB (tal como se ven en las fotos) y se pasan a lineal para el render.
const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
const std = (opts) => {
  const o = { roughness: 0.7, metalness: 0.05, ...opts };
  if (typeof o.color === 'number') o.color = lin(o.color);
  if (typeof o.emissive === 'number') o.emissive = lin(o.emissive);
  return new THREE.MeshStandardMaterial(o);
};

/** Materiales del kit, creados una vez por paleta. */
export function kit(P) {
  if (P._kit) return P._kit;
  const paverGrid = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#8f949b';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5b6068';
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i += 1) {
      g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke();
    }
  }, [6, 1]);
  const paverRed = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#b4533c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(70,25,15,0.55)';
    g.lineWidth = 2;
    for (let r = 0; r < 8; r += 1) {
      const off = (r % 2) * 16;
      for (let x = -32; x < w; x += 32) g.strokeRect(x + off, r * 16, 32, 16);
    }
  }, [8, 1]);
  const losa = canvasTexture(256, 160, (g, w, h) => {
    g.fillStyle = '#c7a982';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 22, 0, Math.PI * 2); g.stroke();
    g.strokeRect(10, h / 2 - 32, 34, 64);
    g.strokeRect(w - 44, h / 2 - 32, 34, 64);
  });
  const mural = canvasTexture(1024, 160, (g, w, h) => {
    g.fillStyle = '#7dd3fc';
    g.fillRect(0, 0, w, h);
    [[60, 90, '#ef4444'], [190, 40, '#22c55e'], [880, 110, '#f472b6'], [980, 50, '#facc15']].forEach(([x, y, c]) => {
      g.fillStyle = c;
      for (let k = 0; k < 6; k += 1) { g.beginPath(); g.ellipse(x + Math.cos(k) * 22, y + Math.sin(k) * 22, 20, 12, k, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#fde047'; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
    });
    g.font = '900 92px Arial Black, Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 10;
    g.strokeStyle = '#14532d';
    g.strokeText('Te ♥ Valle el Triunfo', w / 2, h / 2 + 4);
    g.fillStyle = '#ef4444';
    g.fillText('Te ♥', w / 2 - 300, h / 2 + 4);
    g.fillStyle = '#facc15';
    g.fillText('Valle el Triunfo', w / 2 + 110, h / 2 + 4);
  });
  const plaque = canvasTexture(256, 384, (g, w, h) => {
    g.fillStyle = '#8fd19e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.fillRect(26, 70, w - 52, 220);
    g.strokeStyle = '#1f5216';
    g.lineWidth = 6;
    g.strokeRect(26, 70, w - 52, 220);
    g.fillStyle = '#1f5216';
    g.font = '800 22px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('LURIGANCHO', w / 2, 44);
    g.font = '800 19px Arial, sans-serif';
    ['OBRA', 'INAUGURADA', 'GESTIÓN', '2023 - 2026'].forEach((t, i) => g.fillText(t, w / 2, 120 + i * 44));
    g.fillStyle = '#e11d48';
    g.fillRect(26, 300, w - 52, 10);
    g.fillStyle = '#1f5216';
    g.font = '900 24px Arial, sans-serif';
    g.fillText('CHOSICA', w / 2, 350);
  });
  const piano = canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#f8fafc';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0f172a';
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i += 1) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); }
    g.fillStyle = '#0f172a';
    [1, 2, 4, 5, 6].forEach((i) => g.fillRect(i * 32 - 9, 0, 18, h * 0.62));
  });
  const bailey = canvasTexture(128, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#c4cad2';
    g.lineWidth = 7;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w / 2, h - 4); g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(4, h - 4); g.lineTo(w / 4, 4); g.lineTo(w / 2, h - 4); g.lineTo(3 * w / 4, 4); g.lineTo(w - 4, h - 4);
    g.stroke();
  }, [1, 1]);
  const coliseoSign = canvasTexture(1024, 128, (g, w, h) => {
    g.fillStyle = '#f5f0e1';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#15803d';
    g.font = '900 64px Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('COLISEO CARMELA ESTRELLA', w / 2, h / 2 + 2);
  });
  const crosswalkWhite = std({ color: 0xffffff, roughness: 0.5 });
  P._kit = {
    curb: std({ color: 0xfacc15, roughness: 0.55 }),
    lineYellow: std({ color: 0xfbbf24, roughness: 0.5, emissive: 0x7c5a00, emissiveIntensity: 0.15 }),
    lineWhite: crosswalkWhite,
    sidewalk: std({ color: 0xd6d3cd, roughness: 0.85 }),
    dirt: std({ color: 0xb89a74, roughness: 0.95 }),
    dirtDark: std({ color: 0x9c7f5c, roughness: 0.95 }),
    hill: std({ color: 0xa48a6a, roughness: 0.97, flatShading: true }),
    berm: std({ color: 0x4f8a2b, roughness: 0.9 }),
    hedge: std({ color: 0x2f6b2a, roughness: 0.9 }),
    foliage: std({ color: 0x3f7d2c, roughness: 0.85, flatShading: true }),
    foliageDark: std({ color: 0x24512a, roughness: 0.85, flatShading: true }),
    eucalyptus: std({ color: 0x7f9a6a, roughness: 0.85, flatShading: true }),
    trunk: std({ color: 0x6b4a2f, roughness: 0.9 }),
    blackMetal: std({ color: 0x1f2328, roughness: 0.4, metalness: 0.6 }),
    galvanized: std({ color: 0xaab3bd, roughness: 0.35, metalness: 0.75 }),
    trussGrey: std({ color: 0x7f8fa3, roughness: 0.38, metalness: 0.7 }),
    pole: std({ color: 0x9ca3af, roughness: 0.8 }),
    globe: std({ color: 0xffffff, roughness: 0.2, emissive: 0xfff7d6, emissiveIntensity: 0.9 }),
    rebar: std({ color: 0x5b4636, roughness: 0.6, metalness: 0.5 }),
    tank: std({ color: 0x1e293b, roughness: 0.5 }),
    tankBlue: std({ color: 0x1d4ed8, roughness: 0.5 }),
    windowDark: std({ color: 0x1e293b, roughness: 0.25, metalness: 0.3 }),
    door: std({ color: 0x7c2d12, roughness: 0.6 }),
    gateMetal: std({ color: 0x334155, roughness: 0.5, metalness: 0.5 }),
    roofSheet: std({ color: 0x94a3b8, roughness: 0.5, metalness: 0.4 }),
    roofRed: std({ color: 0xb45309, roughness: 0.7 }),
    paverGrid: std({ map: paverGrid, roughness: 0.85 }),
    paverRed: std({ map: paverRed, roughness: 0.85 }),
    losa: std({ map: losa, roughness: 0.9 }),
    mural: std({ map: mural, roughness: 0.75 }),
    plaque: std({ map: plaque, roughness: 0.6 }),
    piano: std({ map: piano, roughness: 0.6 }),
    bailey: std({ map: bailey, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.7 }),
    coliseoSign: std({ map: coliseoSign, roughness: 0.6 }),
    cream: std({ color: 0xf2ead3, roughness: 0.75 }),
    limeGreen: std({ color: 0x3ccf3c, roughness: 0.5 }),
    crimson: std({ color: 0x9f1239, roughness: 0.7 }),
    waterCalm: std({ color: 0x5b8fa8, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.88 }),
    seat: (hex) => {
      P._kitSeats ??= new Map();
      if (!P._kitSeats.has(hex)) P._kitSeats.set(hex, std({ color: hex, roughness: 0.45 }));
      return P._kitSeats.get(hex);
    }
  };
  return P._kit;
}

// ---------- Primitivas ----------

const _lookM = new THREE.Matrix4();
const _UP = new THREE.Vector3(0, 1, 0);
const _UPX = new THREE.Vector3(1, 0, 0);

/** Viga de sección tw × th entre dos puntos p y q. */
export function addBeam(parent, mat, p, q, tw = 0.2, th = 0.2) {
  const m = new THREE.Mesh(getSharedGeos().box, mat);
  m.scale.set(tw, th, p.distanceTo(q));
  m.position.copy(p).add(q).multiplyScalar(0.5);
  const dir = q.clone().sub(p).normalize();
  _lookM.lookAt(q, p, Math.abs(dir.y) > 0.98 ? _UPX : _UP);
  m.quaternion.setFromRotationMatrix(_lookM);
  parent.add(m);
  return m;
}

/** Plano texturizado. Por defecto vertical mirando a +z; rotX = -π/2 lo acuesta. */
export function addPanel(parent, mat, w, h, x, y, z, rotY = 0, rotX = 0) {
  const m = new THREE.Mesh(getSharedGeos().plane, mat);
  m.scale.set(w, h, 1);
  m.position.set(x, y, z);
  m.rotation.set(rotX, rotY, 0, 'YXZ');
  parent.add(m);
  return m;
}

/** Prisma extruido a partir de un perfil 2D (x, y) a lo largo de z (centrado). */
export function addPrism(parent, mat, pts, depth, z = 0) {
  const s = new THREE.Shape();
  pts.forEach(([px, py], i) => (i ? s.lineTo(px, py) : s.moveTo(px, py)));
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2 + z);
  const m = new THREE.Mesh(geo, mat);
  parent.add(m);
  return m;
}

// ---------- Vialidad (tal como se ve en las fotos: sardinel amarillo, eje amarillo, cebras) ----------

/**
 * Calzada recta a lo largo de x. Devuelve la cota superior del asfalto.
 * opts: { lanes (1 = un sentido), center: 'yellow'|'double'|'none', edge: true, y }
 */
export function addRoad(parent, P, len, width, x, z, opts = {}) {
  const K = kit(P);
  const y = opts.y ?? 0;
  const top = y + 0.3;
  addBox(parent, len, 0.3, width, P.asphalt, x, y + 0.15, z);
  if (opts.center !== 'none') {
    if (opts.center === 'double') {
      addBox(parent, len, 0.04, 0.15, K.lineYellow, x, top + 0.02, z - 0.15);
      addBox(parent, len, 0.04, 0.15, K.lineYellow, x, top + 0.02, z + 0.15);
    } else {
      addBox(parent, len, 0.04, 0.2, K.lineYellow, x, top + 0.02, z);
    }
  }
  if (opts.edge !== false) {
    [-1, 1].forEach((s) => addBox(parent, len, 0.04, 0.15, K.lineWhite, x, top + 0.02, z + s * (width / 2 - 0.45)));
  }
  return top;
}

/** Vereda de concreto con sardinel pintado de amarillo (borde hacia la pista en z = edgeZ). */
export function addSidewalk(parent, P, len, width, x, edgeZ, side, opts = {}) {
  const K = kit(P);
  const y = opts.y ?? 0;
  const h = opts.h ?? 0.45;
  const cz = edgeZ + side * (width / 2);
  addBox(parent, len, h, width, K.sidewalk, x, y + h / 2, cz);
  addBox(parent, len, h + 0.04, 0.22, K.curb, x, y + (h + 0.04) / 2, edgeZ + side * 0.11);
  return y + h;
}

/** Berma verde con sardinel amarillo (Valle El Triunfo, San Fernando). */
export function addBerm(parent, P, len, width, x, z, y = 0, curbs = true) {
  const K = kit(P);
  addBox(parent, len, 0.4, width, K.berm, x, y + 0.2, z);
  if (curbs) [-1, 1].forEach((s) => addBox(parent, len, 0.46, 0.2, K.curb, x, y + 0.23, z + s * (width / 2 - 0.1)));
}

/** Cebra peatonal de franjas blancas cruzando una pista de ancho `width` (franjas paralelas a la pista). */
export function addCrosswalk(parent, P, width, x, z, y, rotY = 0) {
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y + 0.03, z);
  g.rotation.y = rotY;
  for (let zz = -width / 2 + 0.8; zz <= width / 2 - 0.6; zz += 1.1) addBox(g, 3.2, 0.04, 0.55, K.lineWhite, 0, 0, zz);
  parent.add(g);
  return g;
}

let arrowGeo = null;
function getArrowGeo() {
  if (arrowGeo) return arrowGeo;
  const s = new THREE.Shape();
  s.moveTo(-1.6, -0.18); s.lineTo(0.6, -0.18); s.lineTo(0.6, -0.55); s.lineTo(1.6, 0);
  s.lineTo(0.6, 0.55); s.lineTo(0.6, 0.18); s.lineTo(-1.6, 0.18); s.closePath();
  arrowGeo = new THREE.ShapeGeometry(s);
  arrowGeo.rotateX(-Math.PI / 2);
  return arrowGeo;
}

/** Flecha direccional pintada en el asfalto, apunta a +x girada rotY. */
export function addArrow(parent, P, x, z, y, rotY = 0) {
  const m = new THREE.Mesh(getArrowGeo(), kit(P).lineWhite);
  m.position.set(x, y + 0.04, z);
  m.rotation.y = rotY;
  m.scale.setScalar(1.1);
  parent.add(m);
  return m;
}

/** Tapa de buzón (aparece en todas las fotos de calles nuevas). */
export function addManhole(parent, P, x, z, y) {
  addCyl(parent, 0.45, 0.45, 0.04, kit(P).gateMetal, x, y + 0.03, z, 12);
}

// ---------- Mobiliario ----------

/** Farol negro con luminaria globo (plazuela y alameda de Valle El Triunfo). */
export function addGlobeLamp(parent, P, x, z, y = 0, h = 4.2, heads = 1) {
  const K = kit(P);
  addCyl(parent, 0.22, 0.28, 0.5, K.blackMetal, x, y + 0.25, z, 8);
  addCyl(parent, 0.07, 0.1, h, K.blackMetal, x, y + h / 2, z, 6);
  const geos = getSharedGeos();
  const offs = heads === 1 ? [[0, 0]] : [[-0.5, 0], [0.5, 0], [0, 0.5]].slice(0, heads);
  offs.forEach(([ox, oz]) => {
    if (heads > 1) addBox(parent, Math.abs(ox) * 2 || 0.08, 0.06, Math.abs(oz) * 2 || 0.08, K.blackMetal, x + ox / 2, y + h - 0.1, z + oz / 2);
    const s = new THREE.Mesh(geos.sphere, K.globe);
    s.scale.setScalar(0.32);
    s.position.set(x + ox, y + h + 0.25, z + oz);
    parent.add(s);
  });
}

/** Poste de concreto de alumbrado público con pastoral y luminaria LED (presente en todos los barrios). */
export function addStreetPole(parent, P, x, z, y = 0, dirZ = 1, h = 9) {
  const K = kit(P);
  addCyl(parent, 0.14, 0.22, h, K.pole, x, y + h / 2, z, 8);
  addBox(parent, 0.08, 0.08, 1.8, K.pole, x, y + h - 0.6, z + dirZ * 0.9);
  addBox(parent, 0.5, 0.14, 0.25, P.led, x, y + h - 0.65, z + dirZ * 1.8);
  addBox(parent, 1.3, 0.1, 0.1, K.pole, x, y + h - 1.4, z);
}

/** Cableado aéreo entre postes (catenaria simple). */
export function addWire(parent, P, a, b, sag = 0.6, n = 6) {
  const K = kit(P);
  let prev = a;
  for (let i = 1; i <= n; i += 1) {
    const t = i / n;
    const p = new THREE.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * sag, a.z + (b.z - a.z) * t);
    addBeam(parent, K.blackMetal, prev, p, 0.04, 0.04);
    prev = p;
  }
}

/** Guirnalda de banderines de colores (inauguraciones en Ayllu, Yanacoto y Las Praderas). */
export function addFestoon(parent, P, a, b, sag = 0.8, n = 14, colors = BANDERIN) {
  const K = kit(P);
  let prev = a;
  for (let i = 1; i <= n; i += 1) {
    const t = i / n;
    const p = new THREE.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * sag, a.z + (b.z - a.z) * t);
    addBeam(parent, K.blackMetal, prev, p, 0.03, 0.03);
    const flag = addBox(parent, 0.45, 0.5, 0.03, P.getColorMat(colors[i % colors.length], 0.6), p.x, p.y - 0.28, p.z);
    flag.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
    prev = p;
  }
}

/** Banca de concreto con asiento de madera. */
export function addBench(parent, P, x, z, y = 0, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  [-0.7, 0.7].forEach((sx) => addBox(g, 0.25, 0.45, 0.45, P.concrete, sx, 0.22, 0));
  addBox(g, 1.9, 0.08, 0.5, P.wood, 0, 0.48, 0);
  addBox(g, 1.9, 0.4, 0.07, P.wood, 0, 0.8, -0.22);
  parent.add(g);
}

/** Pérgola metálica negra con techo de listones (alameda de Valle El Triunfo). */
export function addMetalPergola(parent, P, x, z, w = 4.5, d = 3, h = 2.9, y = 0, rotY = 0) {
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addBox(g, 0.14, h, 0.14, K.blackMetal, sx * (w / 2 - 0.1), h / 2, sz * (d / 2 - 0.1)));
  addBox(g, w + 0.3, 0.16, d + 0.3, K.blackMetal, 0, h, 0);
  for (let xx = -w / 2; xx <= w / 2 + 0.01; xx += 0.4) addBox(g, 0.08, 0.1, d + 0.2, P.wood, xx, h + 0.12, 0);
  addBench(g, P, 0, 0, 0, 0);
  parent.add(g);
}

/** Monolito verde con placa de inauguración (fotos de Valle El Triunfo y San Fernando). */
export function addPlaque(parent, P, x, z, y = 0, rotY = 0) {
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, 1.8, 0.3, 0.9, P.concrete, 0, 0.15, 0);
  addBox(g, 1.3, 2.4, 0.5, K.berm, 0, 1.5, 0);
  addPanel(g, K.plaque, 1.1, 1.65, 0, 1.55, 0.26);
  parent.add(g);
}

/** Árbol de copa redonda (ficus / molle). */
export function addRoundTree(parent, P, x, z, y = 0, s = 1, anims = null) {
  const K = kit(P);
  const geos = getSharedGeos();
  addCyl(parent, 0.16 * s, 0.24 * s, 2.6 * s, K.trunk, x, y + 1.3 * s, z, 6);
  const crown = new THREE.Group();
  crown.position.set(x, y + 3.2 * s, z);
  [[0, 0, 0, 1.6], [0.8, 0.4, 0.3, 1.1], [-0.7, 0.3, -0.4, 1.15]].forEach(([ox, oy, oz, r], i) => {
    const m = new THREE.Mesh(geos.dodec, i ? K.foliage : K.foliageDark);
    m.scale.setScalar(r * s);
    m.position.set(ox * s, oy * s, oz * s);
    crown.add(m);
  });
  parent.add(crown);
  if (anims) {
    const ph = x * 0.3 + z * 0.2;
    anims.push((t) => { crown.rotation.z = Math.sin(t * 1.4 + ph) * 0.03; });
  }
}

/** Eucalipto alto y delgado (bordes de la pista de Yanacoto). */
export function addEucalyptus(parent, P, x, z, y = 0, s = 1) {
  const K = kit(P);
  const geos = getSharedGeos();
  addCyl(parent, 0.14 * s, 0.26 * s, 9 * s, K.trunk, x, y + 4.5 * s, z, 6);
  [[0, 8.6, 0, 1.7], [0.6, 7.2, 0.4, 1.4], [-0.5, 10, -0.2, 1.2]].forEach(([ox, oy, oz, r]) => {
    const m = new THREE.Mesh(geos.dodec, K.eucalyptus);
    m.scale.set(r * s, r * 1.5 * s, r * s);
    m.position.set(x + ox * s, y + oy * s, z + oz * s);
    parent.add(m);
  });
}

/** Ciprés columnar (alineados a la canalización del Huaycoloro en el render de La Capitana). */
export function addCypress(parent, P, x, z, y = 0, s = 1) {
  const K = kit(P);
  addCyl(parent, 0.12, 0.18, 1.2 * s, K.trunk, x, y + 0.6 * s, z, 6);
  addCyl(parent, 0.05, 1.1 * s, 5.4 * s, K.foliageDark, x, y + 3.9 * s, z, 8);
}

/** Seto bajo recortado. */
export function addHedge(parent, P, len, x, z, y = 0, rotY = 0) {
  const m = addBox(parent, len, 0.9, 0.9, kit(P).hedge, x, y + 0.45, z);
  m.rotation.y = rotY;
}

// ---------- Viviendas (autoconstrucción típica de los conos de Lima) ----------

const rnd = (seed) => {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};

/**
 * Fila de viviendas adosadas a lo largo de x, de x0 a x1, con la fachada en z = frontZ mirando hacia `face` (+1/-1).
 * Mezcla casas tarrajeadas de colores, ladrillo caravista sin acabar (con fierros en el techo) y tanques de agua.
 */
export function addHouseRow(parent, P, x0, x1, frontZ, face, y = 0, seed = 1, opts = {}) {
  const K = kit(P);
  const r = rnd(seed * 7919);
  const depth = opts.depth ?? 10;
  const maxFloors = opts.maxFloors ?? 3;
  const palette = opts.colors ?? FACHADAS;
  let x = x0;
  while (x < x1 - 2) {
    const w = Math.min(x1 - x, 5.5 + r() * 3.5);
    const floors = 1 + Math.floor(r() * maxFloors);
    const h = floors * 3.0;
    const cx = x + w / 2;
    const cz = frontZ - face * (depth / 2);
    const unfinished = r() < (opts.brickRatio ?? 0.45);
    const wall = unfinished ? P.brick : P.getWallMat(palette[Math.floor(r() * palette.length)]);
    addBox(parent, w - 0.1, h, depth, wall, cx, y + h / 2, cz);
    addBox(parent, w + 0.05, 0.25, depth + 0.1, P.concrete, cx, y + h + 0.12, cz);
    const fz = frontZ + face * 0.05;
    // Puerta / portón y ventanas por piso
    if (r() < 0.35) addBox(parent, Math.min(3, w - 1.2), 2.4, 0.12, K.gateMetal, cx - w * 0.12, y + 1.2, fz);
    else addBox(parent, 1.0, 2.2, 0.12, K.door, cx - w * 0.22, y + 1.1, fz);
    for (let f = 0; f < floors; f += 1) {
      const wy = y + f * 3 + (f === 0 ? 1.7 : 1.6);
      addBox(parent, Math.min(2.2, w * 0.38), 1.2, 0.12, K.windowDark, cx + w * 0.18, wy, fz);
      if (f > 0 && r() < 0.4) addBox(parent, w * 0.6, 0.15, 0.8, P.concrete, cx, y + f * 3, frontZ + face * 0.4);
    }
    // Azotea: fierros de columnas en espera o tanque de agua
    if (unfinished && r() < 0.8) {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => addCyl(parent, 0.06, 0.06, 1.1, K.rebar, cx + sx * (w / 2 - 0.3), y + h + 0.7, cz + sz * (depth / 2 - 0.3), 4));
    }
    if (r() < 0.55) addCyl(parent, 0.55, 0.6, 1.3, r() < 0.7 ? K.tank : K.tankBlue, cx + w * 0.2, y + h + 0.9, cz - face * depth * 0.2, 10);
    if (!unfinished && r() < 0.25) addBox(parent, w * 0.7, 0.08, depth * 0.6, K.roofSheet, cx, y + h + 1.6, cz, 0.08);
    x += w;
  }
}

/** Gente usando la obra (vecinos caminando o celebrando). */
export function addCrowd(parent, P, n, cx, cz, rx, rz, y = 0, seed = 1) {
  const shirts = [0xef4444, 0xffffff, 0x22c55e, 0x2563eb, 0xf59e0b, 0xec4899];
  for (let i = 0; i < n; i += 1) {
    const a = (i * 2.399 + seed) % (Math.PI * 2);
    const rr = Math.sqrt((i * 0.618 + seed * 0.1) % 1);
    const p = addPerson(parent, P, cx + Math.cos(a) * rx * rr, y, cz + Math.sin(a) * rz * rr, shirts[(i + seed) % shirts.length]);
    p.rotation.y = a;
    if (i % 5 === 0) p.scale.setScalar(0.72);
  }
}

/** Mototaxi (presente en las fotos de Valle El Triunfo y Las Praderas). */
export function addMototaxi(parent, P, x, z, y = 0, color = 0x2563eb) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 3.4, 2.2);
  addBox(g, 1.6, 1.1, 1.3, P.getPaintMat(color), -0.3, 1.05, 0);
  addBox(g, 1.6, 0.1, 1.4, P.getColorMat(0x111827), -0.3, 1.75, 0);
  addBox(g, 0.9, 0.5, 0.3, P.getPaintMat(color), 0.8, 0.75, 0);
  [[-0.7, -0.6], [-0.7, 0.6], [1.1, 0]].forEach(([wx, wz]) => addCyl(g, 0.3, 0.3, 0.2, P.asphalt, wx, 0.3, wz, 8, Math.PI / 2));
  parent.add(g);
  return g;
}
