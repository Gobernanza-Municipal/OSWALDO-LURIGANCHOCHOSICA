// Maquetas arquitectónicas PBR 3D realistas: Puentes Definitivos/Modulares y enrutador de obras.
import { addBox, addCyl, addLamp, addPerson, addBoulder, addAO } from './map.three.parts.js';
import { addSculptedVehicle, addPalmTree } from './map.three.details.js';
import { buildBarrera, buildDefensa } from './map.three.risk.js';
import { buildEstadio, buildVial, buildMuro, buildEscalera, buildParque, buildPlanta, buildEducacion, buildSeguridad } from './map.three.urban.js';

export function getKind(o) {
  if (o.tipo3d) {
    if (o.tipo3d.startsWith('puente')) return 'puente';
    return o.tipo3d;
  }
  const n = o.nombre.toLowerCase();
  if (n.includes('puente')) return 'puente';
  if (n.includes('campo deportivo') || n.includes('estadio') || n.includes('coliseo') || n.includes('complejo deportivo')) return 'estadio';
  if (n.includes('barrera')) return 'barrera';
  if (n.includes('defensa ribereña') || n.includes('rímac') || n.includes('bocatoma') || n.includes('canal ')) return 'defensa';
  if (n.includes('muro')) return 'muro';
  if (n.includes('escalera')) return 'escalera';
  if (n.includes('parque')) return 'parque';
  if (n.includes('agua') || n.includes('pozo') || n.includes('reservorio') || n.includes('desagüe') || n.includes('planta')) return 'planta';
  if (n.includes('i.e.') || n.includes('educativa') || n.includes('colegio')) return 'educacion';
  if (n.includes('videovigilancia') || n.includes('serenazgo') || n.includes('seguridad')) return 'seguridad';
  return 'vial';
}

function buildPuente(o, P, anims) {
  const g = new THREE.Group();
  const isCap = o.id === 1 || o.tipo3d === 'puente-arco';
  g.rotation.y = ((isCap ? -18 : 22) * Math.PI) / 180;

  // Cauce canalizado + sombra de contacto + riberas enrocadas con rocas 3D
  addAO(g, P, 0, 0.9, 0, 134, 38);
  addBox(g, 52, 0.9, 92, P.water, 0, 0.45, 0);
  [-30, 30].forEach((rx) => {
    addBox(g, 14, 3.6, 88, P.rock, rx, 1.8, 0);
    [-28, 0, 28].forEach((rz) => addBoulder(g, P, rx + (rx > 0 ? -5.5 : 5.5), 0.8, rz, 2.3, rz === 0));
  });

  // Estribos de concreto armado con aletas laterales (wingwalls) + rampas de acceso
  [-55, 55].forEach((ax) => {
    const dir = ax > 0 ? 1 : -1;
    addBox(g, 15, 12.4, 24, P.concreteDark, ax, 6.2, 0);
    addBox(g, 10, 9.5, 2.2, P.concrete, ax - dir * 3, 4.75, 13.0, 0, dir * 0.25, 0);
    addBox(g, 10, 9.5, 2.2, P.concrete, ax - dir * 3, 4.75, -13.0, 0, -dir * 0.25, 0);
    addBox(g, 36, 2.4, 22, P.asphalt, ax + dir * 20, 6.4, 0, 0, 0, -dir * 0.34);
  });

  // Vigas longitudinales bajo tablero + tablero asfaltado + barreras New Jersey trapezoidales extruidas + veredas
  [-6.8, 0, 6.8].forEach((gz) => addBox(g, 114, 1.6, 1.3, P.steel, 0, 11.4, gz));
  addBox(g, 116, 2.4, 22.8, P.asphalt, 0, 12.9, 0);
  const njShape = new THREE.Shape();
  njShape.moveTo(-0.48, 0); njShape.lineTo(0.48, 0); njShape.lineTo(0.32, 0.45); njShape.lineTo(0.18, 1.35);
  njShape.lineTo(-0.18, 1.35); njShape.lineTo(-0.32, 0.45); njShape.closePath();
  const njGeo = new THREE.ExtrudeGeometry(njShape, { depth: 114, bevelEnabled: false });
  njGeo.rotateY(Math.PI / 2); njGeo.translate(-57, 14.0, 0);
  [-1, 1].forEach((s) => {
    addBox(g, 116, 1.1, 3.2, P.concrete, 0, 14.55, s * 9.8);
    const nj = new THREE.Mesh(njGeo, P.concreteDark);
    nj.position.z = s * 7.9; nj.castShadow = true; nj.receiveShadow = true;
    g.add(nj);
    addBox(g, 114, 0.45, 0.42, P.steelGreen, 0, 16.4, s * 11.2);
    addBox(g, 114, 0.32, 0.35, P.steelLight, 0, 15.5, s * 11.2);
  });

  // 6 pilotes profundos con zapatas, espuma hidráulica, cabezales trapezoidales, aisladores sísmicos y sumideros
  [-24, 0, 24].forEach((px) => {
    addBox(g, 4.8, 1.5, 19.6, P.concrete, px, 10.6, 0);
    [-6.8, 6.8].forEach((pz) => {
      addCyl(g, 3.8, 4.3, 0.55, P.foam, px, 0.95, pz, 14);
      addCyl(g, 2.1, 2.5, 9.4, P.concreteDark, px, 5.1, pz, 14);
      addCyl(g, 2.6, 2.6, 0.95, P.gold, px, 10.1, pz, 14);
    });
  });
  for (let x = -48; x <= 48; x += 8) {
    addBox(g, 0.32, 1.9, 0.32, P.steel, x, 15.6, 11.2);
    addBox(g, 0.32, 1.9, 0.32, P.steel, x, 15.6, -11.2);
    addBox(g, 0.55, 0.35, 0.9, P.steel, x, 12.4, 11.6);
    addBox(g, 0.55, 0.35, 0.9, P.steel, x, 12.4, -11.6);
  }
  const foam1 = addBox(g, 3.4, 0.22, 17, P.foam, -10, 0.95, -18);
  const foam2 = addBox(g, 3.0, 0.22, 15, P.foam, 11, 0.95, 16);
  anims.push((t) => { foam1.position.z = ((t * 9 + 10) % 74) - 37; foam2.position.z = ((t * 8 + 46) % 74) - 37; });
  for (let x = -46; x <= 46; x += 12) addBox(g, 6.8, 0.16, 0.72, P.yellow, x, 14.2, 0);

  if (isCap) {
    // Puente La Capitana: arcos parabólicos tubulares + péndolas con anclajes + arriostres superiores en K + pórticos
    [-10.8, 10.8].forEach((az) => {
      const pts = [];
      for (let i = -8; i <= 8; i += 1) pts.push(new THREE.Vector3(i * 5.2, 37.2 - i * i * 0.34, az));
      const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 1.05, 12, false), P.steelGreen);
      arch.castShadow = true; arch.receiveShadow = true;
      g.add(arch);
      for (let i = -6; i <= 6; i += 2) {
        const yTop = 37.2 - i * i * 0.34;
        addCyl(g, 0.24, 0.24, yTop - 14.5, P.white, i * 5.2, 14.5 + (yTop - 14.5) / 2, az, 8);
        addCyl(g, 0.52, 0.52, 0.9, P.gold, i * 5.2, 14.9, az, 8);
      }
    });
    [-20.8, -10.4, 0, 10.4, 20.8].forEach((cx) => {
      const i = cx / 5.2;
      const yTop = 37.2 - i * i * 0.34 - 0.7;
      addCyl(g, 0.48, 0.48, 21.6, P.steelLight, cx, yTop, 0, 8, Math.PI / 2);
    });
    [-50, 50].forEach((px) => {
      addCyl(g, 0.48, 0.58, 10.8, P.steel, px, 19.4, 10.6, 8);
      addCyl(g, 0.48, 0.58, 10.8, P.steel, px, 19.4, -10.6, 8);
      addBox(g, 0.95, 3.6, 15.2, P.bridgeSign, px, 23.5, 0);
    });
  } else {
    // Puente Modular Bailey: doble cordón superior/inferior, montantes, diagonales en X y portales superiores
    [-10.8, 10.8].forEach((tz) => {
      addBox(g, 94, 1.15, 1.05, P.steelGreen, 0, 25.8, tz);
      addBox(g, 94, 0.95, 1.05, P.steelGreen, 0, 15.2, tz);
      for (let x = -42; x <= 42; x += 12) {
        addBox(g, 0.95, 10.8, 0.95, P.steel, x, 20.5, tz);
        if (x < 42) {
          addCyl(g, 0.34, 0.34, 15.6, P.steelLight, x + 6, 20.5, tz, 6, 0, 0.78);
          addCyl(g, 0.34, 0.34, 15.6, P.steelLight, x + 6, 20.5, tz, 6, 0, -0.78);
        }
      }
    });
    for (let x = -36; x <= 36; x += 18) {
      addBox(g, 0.85, 0.85, 21.8, P.steelLight, x, 25.8, 0);
      addCyl(g, 0.25, 0.25, 11.0, P.steel, x, 25.8, 0, 6, Math.PI / 2, 0.65);
    }
  }

  [-36, 0, 36].forEach((x) => { addLamp(g, P, x, 15.0, 10.3, 1); addLamp(g, P, x, 15.0, -10.3, -1); });
  [-48, 48].forEach((x) => addPalmTree(g, P, x, 2.4, 24, 0.95, anims));
  addPerson(g, P, -14, 15.1, 9.6, 0xe09f3e, true);
  addPerson(g, P, 18, 15.1, -9.6, 0x38bdf8);
  const bus = addSculptedVehicle(g, P, -20, 14.1, 4.1, true, 0x1f5216, 1);
  const car1 = addSculptedVehicle(g, P, 24, 14.1, 4.1, false, 0xe09f3e, 1);
  const car2 = addSculptedVehicle(g, P, 10, 14.1, -4.1, false, 0xdc2626, -1);
  anims.push((t) => {
    bus.position.x = ((t * 7 + 30) % 92) - 46;
    car1.position.x = ((t * 10 + 75) % 92) - 46;
    car2.position.x = 46 - ((t * 9 + 20) % 92);
  });
  return g;
}

function addStructureNameplate(g, o) {
  if (typeof document === 'undefined') return;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const ctx = c.getContext('2d');
  // Placa arquitectónica 3D con borde verde bosque y acento dorado
  ctx.fillStyle = 'rgba(15, 42, 31, 0.94)';
  ctx.strokeStyle = '#97D13F';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(14, 14, 996, 192, 36);
  else ctx.rect(14, 14, 996, 192);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#97D13F';
  ctx.font = '800 30px Poppins, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`OBRA #${o.id} · SECTOR ${(o.sector || '').toUpperCase()} · S/ ${Number(o.inversion || 0).toFixed(2)}M`, 512, 72);

  ctx.fillStyle = '#FFFFFF';
  const title = String(o.nombre || '');
  ctx.font = title.length > 48 ? '800 33px Poppins, Arial, sans-serif' : '800 38px Poppins, Arial, sans-serif';
  const maxTxt = title.length > 56 ? title.slice(0, 54) + '…' : title;
  ctx.fillText(maxTxt, 512, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.name = 'obra-nameplate';
  sp.position.set(0, 39, 0);
  sp.scale.set(66, 14.2, 1);
  sp.renderOrder = 999;
  g.add(sp);
}

export function buildThreeObra(o, P, anims) {
  const kind = getKind(o);
  let g;
  if (kind === 'puente') g = buildPuente(o, P, anims);
  else if (kind === 'estadio') g = buildEstadio(o, P, anims);
  else if (kind === 'barrera') g = buildBarrera(o, P, anims);
  else if (kind === 'defensa') g = buildDefensa(o, P, anims);
  else if (kind === 'muro') g = buildMuro(o, P, anims);
  else if (kind === 'escalera') g = buildEscalera(o, P, anims);
  else if (kind === 'parque') g = buildParque(o, P, anims);
  else if (kind === 'planta') g = buildPlanta(o, P, anims);
  else if (kind === 'educacion') g = buildEducacion(o, P, anims);
  else if (kind === 'seguridad') g = buildSeguridad(o, P, anims);
  else g = buildVial(o, P, anims);
  addStructureNameplate(g, o);
  return g;
}
