// Kit de piezas de infraestructura (hidráulica, gestión de riesgos, saneamiento y equipamiento) para las maquetas
// específicas de cada obra. Mismas convenciones que map.three.kit.js: metros, x a lo largo, z transversal, y vertical.
import { addBox, addCyl, addAO, getSharedGeos } from './map.three.parts.js';
import { addSculptedVehicle } from './map.three.details.js';
import { kit, addPanel } from './map.three.kit.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rotOf = (o, k) => (((o.id * k) % 180) * Math.PI) / 180;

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

const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
const std = (opts) => {
  const o = { roughness: 0.7, metalness: 0.05, ...opts };
  if (typeof o.color === 'number') o.color = lin(o.color);
  if (typeof o.emissive === 'number') o.emissive = lin(o.emissive);
  return new THREE.MeshStandardMaterial(o);
};

/** Materiales de infraestructura, creados una vez por paleta. */
export function infra(P) {
  if (P._infra) return P._infra;
  // Malla de anillos entrelazados (barreras dinámicas): se repite cada metro de UV.
  const rings = canvasTexture(128, 128, (g, w) => {
    g.clearRect(0, 0, w, w);
    g.strokeStyle = '#d1d5db';
    g.lineWidth = 7;
    [[32, 32], [96, 32], [0, 96], [64, 96], [128, 96], [32, 160], [96, 160], [0, -32], [64, -32], [128, -32]].forEach(([x, y]) => {
      g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.stroke();
    });
    g.strokeStyle = 'rgba(80,90,100,0.9)';
    g.lineWidth = 2;
    for (let i = 0; i <= 128; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); }
  }, [1, 1]);
  // Gavión: piedra canto rodado tras malla hexagonal
  const gabion = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#6b6661';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i += 1) {
      const v = 95 + ((i * 37) % 70);
      g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      g.beginPath();
      g.ellipse((i * 53) % w, (i * 31) % h, 9 + (i % 5), 7 + (i % 4), i, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(210,215,220,0.85)';
    g.lineWidth = 1.6;
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 8, y + 8); g.closePath(); g.stroke();
    }
  }, [1, 1]);
  // Agua de canal con estrías de flujo (se desplaza en x)
  const flow = canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#4a7f95';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210,235,245,0.45)';
    g.lineWidth = 2;
    for (let i = 0; i < 18; i += 1) {
      const y = (i * 23) % h;
      const x = (i * 71) % w;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 3, x + 44, y); g.stroke();
    }
  }, [1, 1]);
  // Río con sedimento (Rímac en temporada seca)
  const river = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#7b8a7f';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(235,240,235,0.5)';
    g.lineWidth = 3;
    for (let i = 0; i < 26; i += 1) {
      const y = (i * 29) % h;
      const x = (i * 83) % w;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y - 6, x + 60, y); g.stroke();
    }
  }, [6, 2]);
  // Piso de caucho EPDM de los juegos inclusivos
  const epdm = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#2563eb';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#22c55e';
    g.beginPath(); g.arc(70, 80, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#facc15';
    g.beginPath(); g.arc(190, 170, 54, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ef4444';
    g.beginPath(); g.ellipse(190, 50, 40, 26, 0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f97316';
    g.beginPath(); g.ellipse(60, 205, 46, 28, -0.3, 0, Math.PI * 2); g.fill();
  }, [1, 1]);
  // Muro de monitores de la central de videovigilancia
  const screens = canvasTexture(512, 192, (g, w, h) => {
    g.fillStyle = '#0b1220';
    g.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 3;
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
      const x = 6 + c * (w - 12) / cols;
      const y = 6 + r * (h - 12) / rows;
      const cw = (w - 12) / cols - 6;
      const ch = (h - 12) / rows - 6;
      const k = r * cols + c;
      g.fillStyle = ['#334155', '#475569', '#3f6212', '#1e3a8a', '#57534e'][k % 5];
      g.fillRect(x, y, cw, ch);
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(x + 4, y + ch * 0.55, cw - 8, 3);
      g.fillRect(x + cw * 0.3, y + 6, 4, ch * 0.5);
      g.fillStyle = '#ef4444';
      g.beginPath(); g.arc(x + cw - 8, y + 8, 3, 0, Math.PI * 2); g.fill();
    }
  });
  // Rejilla de captación / rejas de ventana
  const grille = canvasTexture(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#374151';
    for (let x = 2; x < w; x += 10) g.fillRect(x, 0, 4, h);
    g.fillRect(0, 0, w, 4);
    g.fillRect(0, h - 4, w, 4);
  }, [1, 1]);
  // Cerco de malla olímpica (rombos)
  const chain = canvasTexture(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 2;
    for (let i = -64; i < 128; i += 12) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke();
      g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke();
    }
  }, [1, 1]);
  // Tarrajeo nuevo de muro con juntas de dilatación verticales
  const muroFace = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#c9c6bf';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i += 1) {
      const v = 180 + ((i * 29) % 40);
      g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.5)`;
      g.fillRect((i * 67) % w, (i * 41) % h, 2, 2);
    }
    g.fillStyle = '#4b5563';
    g.fillRect(0, 0, 3, h);
    g.fillStyle = 'rgba(70,70,70,0.25)';
    g.fillRect(0, h - 10, w, 10);
  }, [1, 1]);
  // Grass sintético escolar (sin líneas de fútbol 11)
  const turf = canvasTexture(256, 160, (g, w, h) => {
    for (let i = 0; i < 8; i += 1) { g.fillStyle = i % 2 ? '#3f8f2a' : '#4ea233'; g.fillRect(i * 32, 0, 33, h); }
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 3;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 20, 0, Math.PI * 2); g.stroke();
  });
  // Chacra con surcos de cultivo
  const crop = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#8a6d4b';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      g.fillStyle = '#5f8f2e';
      g.fillRect(x + 2, 0, 4, h);
      g.fillStyle = '#7fb23f';
      for (let y = 0; y < h; y += 6) g.fillRect(x + 3, y, 2, 3);
    }
  }, [6, 6]);
  P._infra = {
    rings: std({ map: rings, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.8 }),
    gabion: std({ map: gabion, roughness: 0.9 }),
    flowTex: flow,
    flow: std({ map: flow, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.9 }),
    riverTex: river,
    river: std({ map: river, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.92 }),
    epdm: std({ map: epdm, roughness: 0.9 }),
    screens: new THREE.MeshStandardMaterial({ map: screens, emissive: 0xffffff, emissiveMap: screens, emissiveIntensity: 0.8, roughness: 0.3 }),
    grille: std({ map: grille, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 }),
    chain: std({ map: chain, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 }),
    muroFace: std({ map: muroFace, roughness: 0.85 }),
    turf: std({ map: turf, roughness: 0.9 }),
    crop: std({ map: crop, roughness: 0.95 }),
    raschel: std({ color: 0x14532d, roughness: 0.9, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
    concreteNew: std({ color: 0xd9d6cf, roughness: 0.8 }),
    concreteOld: std({ color: 0x9a968d, roughness: 0.9 }),
    steelBlue: std({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.6 }),
    valveRed: std({ color: 0xb91c1c, roughness: 0.4, metalness: 0.5 }),
    hdpe: std({ color: 0x1f2937, roughness: 0.5 }),
    pvcOrange: std({ color: 0xf97316, roughness: 0.5 }),
    pvcGrey: std({ color: 0x9ca3af, roughness: 0.5 }),
    rope: std({ color: 0x4b5563, roughness: 0.4, metalness: 0.8 }),
    hea: std({ color: 0x5f6b78, roughness: 0.45, metalness: 0.75 }),
    yellowMachine: std({ color: 0xf2b10c, roughness: 0.45, metalness: 0.3 }),
    serenazgo: std({ color: 0xf8fafc, roughness: 0.25, metalness: 0.5 }),
    lightRed: std({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2, roughness: 0.2 }),
    lightBlue: std({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2.2, roughness: 0.2 }),
    rail: std({ color: 0x6b7280, roughness: 0.35, metalness: 0.85 }),
    sleeper: std({ color: 0x57534e, roughness: 0.9 }),
    ballast: std({ color: 0x78716c, roughness: 0.95 }),
    sediment: std({ color: 0xa8957a, roughness: 0.97, flatShading: true }),
    sand: std({ color: 0xcdb891, roughness: 0.95 }),
    helmetWhite: std({ color: 0xffffff, roughness: 0.4 })
  };
  return P._infra;
}

// ---------- Geometría ----------

/** Tubo (cilindro) entre dos puntos. */
export function addTube(parent, mat, a, b, r = 0.15, segs = 8) {
  const m = new THREE.Mesh(getSharedGeos().cyl(1, 1, segs), mat);
  m.scale.set(r, a.distanceTo(b), r);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  parent.add(m);
  return m;
}

/** Tubería por una polilínea de puntos, con codos esféricos. */
export function addPipeline(parent, mat, pts, r = 0.15) {
  const geos = getSharedGeos();
  for (let i = 1; i < pts.length; i += 1) {
    addTube(parent, mat, pts[i - 1], pts[i], r);
    if (i < pts.length - 1) {
      const s = new THREE.Mesh(geos.sphere, mat);
      s.scale.setScalar(r * 1.05);
      s.position.copy(pts[i]);
      parent.add(s);
    }
  }
}

const torusGeos = new Map();
/** Aro de radio r y grosor de tubo `tube` (anillo de freno, volante, baranda circular). Por defecto en el plano xy. */
export function addRing(parent, mat, r, tube, x, y, z, rx = 0, ry = 0) {
  const ratio = Math.max(0.005, Math.round((tube / r) * 200) / 200);
  if (!torusGeos.has(ratio)) torusGeos.set(ratio, new THREE.TorusGeometry(1, ratio, 5, r > 2 ? 32 : 14));
  const m = new THREE.Mesh(torusGeos.get(ratio), mat);
  m.scale.setScalar(r);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  parent.add(m);
  return m;
}

/** Terreno de malla desplazada por una función h(x, z). Devuelve la malla. */
export function addTerrain(parent, mat, w, d, sx, sz, hFn, cx = 0, cz = 0) {
  const geo = new THREE.PlaneGeometry(w, d, sx, sz);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) pos.setY(i, hFn(pos.getX(i) + cx, pos.getZ(i) + cz));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(cx, 0, cz);
  parent.add(m);
  return m;
}

/** Cinta vertical (paño de malla) que sigue el suelo abajo y una línea recta arriba. uv en metros / periodo. */
export function addCurtain(parent, mat, x0, x1, bottomFn, topA, topB, z, period = 1, steps = 12) {
  const pos = [];
  const uv = [];
  const nrm = [];
  for (let i = 0; i < steps; i += 1) {
    const xa = x0 + ((x1 - x0) * i) / steps;
    const xb = x0 + ((x1 - x0) * (i + 1)) / steps;
    const ta = topA + ((topB - topA) * i) / steps;
    const tb = topA + ((topB - topA) * (i + 1)) / steps;
    const ba = bottomFn(xa);
    const bb = bottomFn(xb);
    const quad = [[xa, ba], [xb, bb], [xb, tb], [xa, ba], [xb, tb], [xa, ta]];
    quad.forEach(([x, y]) => { pos.push(x, y, z); uv.push(x / period, y / period); nrm.push(0, 0, 1); });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, mat);
  parent.add(m);
  return m;
}

/** Perfil I (HEA / viga de acero) vertical de alto h. */
export function addIBeam(parent, mat, x, y, z, h, w = 0.3, rotY = 0, tilt = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(tilt, rotY, 0, 'YXZ');
  addBox(g, w, h, 0.03, mat, 0, h / 2, 0);
  [-1, 1].forEach((s) => addBox(g, 0.03, h, w, mat, s * w / 2, h / 2, 0));
  parent.add(g);
  return g;
}

// ---------- Rótulos ----------

function signMaterial(P, key, draw) {
  const k = `${key}`;
  P._infraSigns ??= new Map();
  if (!P._infraSigns.has(k)) {
    const tex = canvasTexture(512, 288, draw);
    P._infraSigns.set(k, std({ map: tex, roughness: 0.55 }));
  }
  return P._infraSigns.get(k);
}

function wrapLines(g, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  words.forEach((w) => {
    const t = cur ? `${cur} ${w}` : w;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}

/** Datos del cartel de obra a partir de la ficha (nombre sin sector, CUI, estado). */
export function obraSignInfo(o) {
  const full = String(o.nombre || '');
  const title = full.includes('|') ? full.split('|').slice(1).join('|').trim() : full;
  const cui = (full.match(/CUI\s*([\d\s/]+)/) || [])[1];
  return {
    title: title.replace(/\s*\(CUI[^)]*\)/, ''),
    cui: cui ? `CUI ${cui.trim()}` : (o.conceptoMonto ? String(o.conceptoMonto).slice(0, 46) : ''),
    estado: String(o.estado || '').toUpperCase(),
    monto: `S/ ${Number(o.inversion || 0).toFixed(2)} MILLONES`
  };
}

/**
 * Cartel de obra sobre dos parantes (el que se ve en cada frente de obra): banda verde institucional,
 * nombre de la obra, CUI, monto y estado.
 */
export function addObraSign(parent, P, o, x, z, y = 0, rotY = 0, scale = 1) {
  const K = kit(P);
  const info = obraSignInfo(o);
  const mat = signMaterial(P, `obra-${o.id}`, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f5216';
    g.fillRect(0, 0, w, 54);
    g.fillStyle = '#97d13f';
    g.fillRect(0, 54, w, 8);
    g.fillStyle = '#ffffff';
    g.font = '800 26px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('LURIGANCHO - CHOSICA', w / 2, 37);
    g.fillStyle = '#0f172a';
    g.font = '800 25px Arial, sans-serif';
    const lines = wrapLines(g, info.title.toUpperCase(), w - 40).slice(0, 4);
    lines.forEach((l, i) => g.fillText(l, w / 2, 98 + i * 30));
    g.font = '700 20px Arial, sans-serif';
    g.fillStyle = '#334155';
    g.fillText(info.cui, w / 2, 98 + lines.length * 30 + 6);
    g.fillStyle = '#e11d48';
    g.fillRect(0, h - 46, w, 46);
    g.fillStyle = '#ffffff';
    g.font = '800 21px Arial, sans-serif';
    g.fillText(`${info.monto}  ·  ${info.estado}`.slice(0, 48), w / 2, h - 16);
  });
  const sg = new THREE.Group();
  sg.position.set(x, y, z);
  sg.rotation.y = rotY;
  sg.scale.setScalar(scale);
  [-2.6, 2.6].forEach((sx) => addBox(sg, 0.16, 4.6, 0.16, K.blackMetal, sx, 2.3, 0));
  addBox(sg, 6.1, 3.45, 0.1, K.gateMetal, 0, 3.4, -0.04);
  addPanel(sg, mat, 6, 3.375, 0, 3.4, 0.02);
  parent.add(sg);
  return sg;
}

/** Letrero simple de una o dos líneas (rótulo de componente: "SEDIMENTADOR", "CÁMARA DE CARGA"…). */
export function addLabel(parent, P, text, x, y, z, rotY = 0, w = 3.2, bg = '#1f5216') {
  const mat = signMaterial(P, `lbl-${text}-${bg}`, (g, cw, ch) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 10;
    g.strokeRect(12, 12, cw - 24, ch - 24);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const lines = String(text).split('\n');
    let size = lines.length > 1 ? 64 : 76;
    g.font = `900 ${size}px Arial, sans-serif`;
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > cw - 56) {
      size = Math.floor((size * (cw - 56)) / widest);
      g.font = `900 ${size}px Arial, sans-serif`;
    }
    lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * (size + 8)));
  });
  // Doble cara: se lee desde cualquier lado de la maqueta
  const front = addPanel(parent, mat, w, w * 0.5625, x, y, z, rotY);
  addPanel(parent, mat, w, w * 0.5625, x - Math.sin(rotY) * 0.02, y, z - Math.cos(rotY) * 0.02, rotY + Math.PI);
  return front;
}

// ---------- Piezas comunes ----------

/** Trabajador con casco blanco y chaleco naranja (personal de obra / operación). */
export function addWorker(parent, P, x, y, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addCyl(g, 0.22, 0.24, 0.72, P.getColorMat(0x1e3a8a, 0.7), 0, 0.36, 0, 6);
  addCyl(g, 0.27, 0.3, 0.82, P.getColorMat(0xf97316, 0.5), 0, 1.1, 0, 6);
  const head = new THREE.Mesh(getSharedGeos().sphere, P.skin);
  head.scale.setScalar(0.25);
  head.position.set(0, 1.72, 0);
  g.add(head);
  addCyl(g, 0.27, 0.31, 0.17, infra(P).helmetWhite, 0, 1.9, 0, 8);
  parent.add(g);
  return g;
}

/** Baranda de tubo galvanizado de dos rieles a lo largo de x. */
export function addRailing(parent, P, len, x, y, z, h = 1.1, post = 1.5, rotY = 0) {
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, len, 0.06, 0.06, K.galvanized, 0, h, 0);
  addBox(g, len, 0.05, 0.05, K.galvanized, 0, h * 0.5, 0);
  for (let px = -len / 2; px <= len / 2 + 0.01; px += post) addBox(g, 0.06, h, 0.06, K.galvanized, px, h / 2, 0);
  parent.add(g);
  return g;
}

/** Cerco perimétrico de malla olímpica con postes. */
export function addChainFence(parent, P, len, x, y, z, h = 2.4, rotY = 0) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const m = addPanel(g, I.chain, len, h, 0, h / 2, 0);
  const geo = m.geometry.clone();
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * len / 0.9, uv.getY(i) * h / 0.9);
  m.geometry = geo;
  for (let px = -len / 2; px <= len / 2 + 0.01; px += 3) addCyl(g, 0.05, 0.05, h + 0.2, K.galvanized, px, (h + 0.2) / 2, 0, 6);
  addBox(g, len, 0.05, 0.05, K.galvanized, 0, h, 0);
  parent.add(g);
  return g;
}

/** Muro perimétrico de ladrillo tarrajeado con columnetas y alambre de púas. */
export function addPerimeterWall(parent, P, len, x, y, z, h = 2.6, rotY = 0, hex = 0xe7e5e4) {
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, len, h, 0.25, P.getWallMat(hex), 0, h / 2, 0);
  addBox(g, len, 0.15, 0.35, P.concrete, 0, h + 0.07, 0);
  for (let px = -len / 2; px <= len / 2 + 0.01; px += 3.5) {
    addBox(g, 0.32, h + 0.1, 0.32, P.getWallMat(0x1f5216), px, (h + 0.1) / 2, 0);
    addBox(g, 0.04, 0.5, 0.04, K.blackMetal, px, h + 0.4, 0);
  }
  [0.25, 0.45].forEach((dy) => addBox(g, len, 0.02, 0.02, K.blackMetal, 0, h + dy, 0));
  parent.add(g);
  return g;
}

/** Caseta de concreto (bombeo, válvulas, operador): losa, puerta metálica, ventanas con reja, sardinel. */
export function addCaseta(parent, P, x, z, w, d, h, y = 0, rotY = 0, opts = {}) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const wall = P.getWallMat(opts.color ?? 0xe7e5e4);
  addBox(g, w + 0.6, 0.3, d + 0.6, P.concrete, 0, 0.15, 0);
  addBox(g, w, h, d, wall, 0, 0.3 + h / 2, 0);
  addBox(g, w + 0.5, 0.25, d + 0.5, P.concrete, 0, 0.3 + h + 0.12, 0);
  addBox(g, w + 0.05, 0.5, d + 0.05, P.getWallMat(opts.band ?? 0x1f5216), 0, 0.3 + h - 0.25, 0);
  // Puerta metálica de dos hojas al frente (+z) y ventanas altas con reja
  addBox(g, Math.min(2.2, w * 0.45), 2.3, 0.08, K.gateMetal, -w * 0.18, 0.3 + 1.15, d / 2 + 0.04);
  const nWin = Math.max(1, Math.floor(w / 3));
  for (let i = 0; i < nWin; i += 1) {
    const wx = -w / 2 + (i + 0.5) * (w / nWin);
    if (Math.abs(wx + w * 0.18) < 1.4) continue;
    addBox(g, 1.2, 0.7, 0.06, K.windowDark, wx, 0.3 + h - 1.0, d / 2 + 0.03);
    addPanel(g, I.grille, 1.25, 0.75, wx, 0.3 + h - 1.0, d / 2 + 0.08);
  }
  [-1, 1].forEach((s) => {
    addBox(g, 0.06, 0.7, 1.4, K.windowDark, s * (w / 2 + 0.03), 0.3 + h - 1.0, 0);
  });
  if (opts.label) addLabel(g, P, opts.label, w * 0.2, 0.3 + h - 0.25, d / 2 + 0.06, 0, Math.min(3, w * 0.5));
  parent.add(g);
  return g;
}

/** Reservorio apoyado circular de concreto: escalera de gato, tapa de inspección, ventilación y caseta de válvulas. */
export function addReservorioApoyado(parent, P, x, z, r, h, y = 0, label = null) {
  const K = kit(P);
  const I = infra(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addCyl(g, r + 0.4, r + 0.4, 0.4, P.concrete, 0, 0.2, 0, 24);
  addCyl(g, r, r, h, I.concreteNew, 0, 0.4 + h / 2, 0, 24);
  addCyl(g, r + 0.15, r + 0.15, 0.35, P.concrete, 0, 0.4 + h + 0.17, 0, 24);
  addCyl(g, r * 0.35, r * 0.95, 0.6, I.concreteNew, 0, 0.4 + h + 0.6, 0, 20);
  addBox(g, 0.9, 0.12, 0.9, K.gateMetal, r * 0.5, 0.4 + h + 0.42, 0);
  // Ventilación cuello de ganso
  addCyl(g, 0.08, 0.08, 0.9, K.galvanized, -r * 0.4, 0.4 + h + 0.8, 0, 6);
  addCyl(g, 0.08, 0.08, 0.5, K.galvanized, -r * 0.4 + 0.2, 0.4 + h + 1.25, 0, 6, 0, Math.PI / 2);
  // Escalera de gato exterior con guardacuerpo
  const lz = r + 0.25;
  [-0.25, 0.25].forEach((sx) => addBox(g, 0.05, h + 1, 0.05, K.galvanized, sx, 0.4 + (h + 1) / 2, lz));
  for (let ry = 0.7; ry < h + 1.2; ry += 0.35) addBox(g, 0.5, 0.04, 0.04, K.galvanized, 0, 0.4 + ry, lz);
  for (let ry = 2.4; ry < h + 1.2; ry += 0.6) addRing(g, K.galvanized, 0.38, 0.03, 0, 0.4 + ry, lz + 0.3, Math.PI / 2);
  // Baranda de techo
  for (let a = 0; a < 16; a += 1) {
    const an = (a / 16) * Math.PI * 2;
    addBox(g, 0.05, 1, 0.05, K.galvanized, Math.cos(an) * (r - 0.1), 0.4 + h + 0.85, Math.sin(an) * (r - 0.1));
  }
  addRing(g, K.galvanized, r - 0.1, 0.04, 0, 0.4 + h + 1.35, 0, Math.PI / 2);
  if (label) addLabel(g, P, label, -r - 0.03, 0.4 + h * 0.6, 0, -Math.PI / 2, Math.min(5, r * 1.2));
  // Caseta de válvulas adosada
  addCaseta(g, P, r + 2.2, -r * 0.3, 2.8, 2.4, 2.2, 0, -Math.PI / 2);
  parent.add(g);
  return g;
}

/** Caja de válvula / registro de concreto con tapa metálica (aire, purga, control). */
export function addValveBox(parent, P, x, z, y = 0, s = 1) {
  const K = kit(P);
  addBox(parent, 1.2 * s, 0.5, 1.2 * s, P.concrete, x, y + 0.25, z);
  addBox(parent, 0.8 * s, 0.06, 0.8 * s, K.gateMetal, x, y + 0.52, z);
}

/** Buzón de desagüe: cuerpo cilíndrico con tapa de fierro fundido. */
export function addBuzon(parent, P, x, z, y = 0, exposedDepth = 0) {
  const K = kit(P);
  if (exposedDepth > 0) addCyl(parent, 0.75, 0.75, exposedDepth, P.concrete, x, y - exposedDepth / 2, z, 14);
  addCyl(parent, 0.75, 0.75, 0.12, P.concrete, x, y + 0.04, z, 14);
  addCyl(parent, 0.33, 0.33, 0.05, K.gateMetal, x, y + 0.12, z, 12);
}

/** Válvula con volante en una tubería horizontal a lo largo de x. */
export function addValve(parent, P, x, y, z, r = 0.2) {
  const I = infra(P);
  addCyl(parent, r * 1.5, r * 1.5, r * 2.2, I.valveRed, x, y, z, 8, 0, Math.PI / 2);
  addCyl(parent, 0.04, 0.04, 0.6, kit(P).blackMetal, x, y + r * 1.5 + 0.3, z, 4);
  addRing(parent, I.valveRed, 0.25, 0.03, x, y + r * 1.5 + 0.62, z, Math.PI / 2);
}


// ---------- Vehículos y maquinaria ----------

/** Vehículo que recorre una vía a lo largo de x en el carril z (ida y vuelta en bucle). */
export function driveAlong(g, P, anims, { y, z, half, isBus = false, color = 0xf8fafc, dir = 1, speed = 8, phase = 0, node = null }) {
  const car = node || addSculptedVehicle(g, P, 0, y, z, isBus, color, dir);
  if (node) { node.position.set(0, y, z); if (dir < 0) node.rotation.y = Math.PI; }
  anims.push((t) => {
    const d = ((t * speed + phase) % (half * 2)) - half;
    car.position.x = dir > 0 ? d : -d;
  });
  return car;
}

function wheels(g, P, xs, half, r = 0.55) {
  xs.forEach((wx) => [-half, half].forEach((wz) => addCyl(g, r, r, 0.4, P.asphalt, wx, r, wz, 10, Math.PI / 2)));
}

/** Volquete de 15 m³ (descolmatación, eliminación de desmonte). Mira hacia +x. */
export function addDumpTruck(parent, P, x, y, z, color = 0xdc2626) {
  const I = infra(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 9, 4);
  addBox(g, 7.4, 0.35, 1.2, kit(P).blackMetal, -0.2, 1.0, 0);
  addBox(g, 1.9, 2.0, 2.4, P.getPaintMat(color), 2.7, 2.1, 0);
  addBox(g, 0.08, 0.8, 2.1, P.windshield, 3.66, 2.55, 0);
  addBox(g, 4.6, 1.5, 2.5, I.yellowMachine, -0.9, 2.15, 0);
  addBox(g, 4.4, 0.5, 2.2, I.sediment, -0.9, 3.05, 0);
  wheels(g, P, [2.6, -1.0, -2.4], 1.05);
  parent.add(g);
  return g;
}

/** Cargador frontal con cucharón. Mira hacia +x. */
export function addLoader(parent, P, x, y, z, anims = null) {
  const I = infra(P);
  const K = kit(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 8, 4);
  addBox(g, 4.2, 1.3, 2.0, I.yellowMachine, -0.6, 1.5, 0);
  addBox(g, 1.6, 1.6, 1.7, I.yellowMachine, -0.3, 2.9, 0);
  addBox(g, 1.5, 1.1, 1.75, P.windshield, -0.3, 3.0, 0);
  addBox(g, 1.8, 0.12, 1.9, I.yellowMachine, -0.3, 3.75, 0);
  wheels(g, P, [1.0, -1.9], 1.05, 0.75);
  const arm = new THREE.Group();
  arm.position.set(1.2, 1.9, 0);
  [-0.7, 0.7].forEach((az) => addBox(arm, 2.4, 0.25, 0.22, I.yellowMachine, 1.1, -0.2, az, 0, 0, -0.3));
  addBox(arm, 0.9, 1.0, 2.5, K.gateMetal, 2.4, -0.8, 0);
  g.add(arm);
  if (anims) anims.push((t) => { arm.rotation.z = 0.15 + Math.sin(t * 0.9) * 0.18; });
  parent.add(g);
  return g;
}

/** Camión mixer (obras en ejecución). Mira hacia +x. */
export function addMixer(parent, P, x, y, z, anims = null) {
  const I = infra(P);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addAO(g, P, 0, 0, 0, 9, 4);
  addBox(g, 7, 0.35, 1.2, kit(P).blackMetal, -0.2, 1.0, 0);
  addBox(g, 1.8, 2.0, 2.4, P.getPaintMat(0xf8fafc), 2.7, 2.1, 0);
  addBox(g, 0.08, 0.8, 2.1, P.windshield, 3.62, 2.55, 0);
  const drum = new THREE.Group();
  drum.position.set(-0.9, 2.6, 0);
  drum.rotation.z = 0.18;
  addCyl(drum, 0.7, 1.2, 2.2, I.yellowMachine, -0.9, 0, 0, 12, 0, Math.PI / 2);
  addCyl(drum, 1.2, 0.8, 1.8, I.yellowMachine, 1.1, 0, 0, 12, 0, Math.PI / 2);
  g.add(drum);
  wheels(g, P, [2.6, -1.0, -2.4], 1.05);
  if (anims) anims.push((t) => { drum.rotation.x = t * 1.2; });
  parent.add(g);
  return g;
}

/** Roca suelta (enrocado, bolonería) sin sombra propia: barata para cientos de piezas. */
export function addRock(parent, mat, x, y, z, r, seed = 0) {
  const m = new THREE.Mesh(getSharedGeos().dodec, mat);
  m.position.set(x, y, z);
  m.scale.set(r * (1 + ((seed * 13) % 5) * 0.06), r * 0.75, r * (1 + ((seed * 7) % 4) * 0.07));
  m.rotation.set(seed * 0.7, seed * 1.3, seed * 0.4);
  parent.add(m);
  return m;
}

/** Tanque / cámara de concreto abierto por arriba: losa de fondo y cuatro muros. Devuelve la cota del agua. */
export function addOpenTank(parent, mat, w, h, d, x, y, z, wall = 0.25, waterMat = null, freeboard = 0.35) {
  addBox(parent, w, 0.25, d, mat, x, y + 0.125, z);
  [-1, 1].forEach((s) => {
    addBox(parent, w, h, wall, mat, x, y + h / 2, z + s * (d / 2 - wall / 2));
    addBox(parent, wall, h, d - 2 * wall, mat, x + s * (w / 2 - wall / 2), y + h / 2, z);
  });
  const wy = y + h - freeboard;
  if (waterMat) addBox(parent, w - 2 * wall, 0.05, d - 2 * wall, waterMat, x, wy, z);
  return wy;
}
