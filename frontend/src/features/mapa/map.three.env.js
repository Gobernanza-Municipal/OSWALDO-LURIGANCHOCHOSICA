// Entorno IBL procedural (PMREM cielo andino soleado) y texturas HD de señalética arquitectónica.

export function createSkyEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0.0, '#1d4ed8');
  sky.addColorStop(0.32, '#60a5fa');
  sky.addColorStop(0.49, '#e0f2fe');
  sky.addColorStop(0.52, '#fef3c7');
  sky.addColorStop(0.60, '#57534e');
  sky.addColorStop(1.0, '#1c1917');
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 256);
  // Disco solar brillante para reflejos especulares reales en metales, vidrios y agua
  const sun = g.createRadialGradient(350, 74, 4, 350, 74, 58);
  sun.addColorStop(0, 'rgba(255,255,245,1)');
  sun.addColorStop(0.28, 'rgba(254,243,199,0.85)');
  sun.addColorStop(1, 'rgba(254,243,199,0)');
  g.fillStyle = sun;
  g.fillRect(280, 10, 140, 130);
  // Nubes suaves dispersas
  g.fillStyle = 'rgba(255,255,255,0.45)';
  [[90, 62, 46, 12], [210, 82, 58, 14], [430, 96, 42, 11]].forEach(([x, y, rx, ry]) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.encoding = THREE.sRGBEncoding;
  envScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
  ));
  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  tex.dispose();
  return rt.texture;
}

export function makeScoreboardTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#07120a';
  g.fillRect(0, 0, 512, 192);
  g.fillStyle = '#1f5216';
  g.fillRect(0, 0, 512, 44);
  g.fillStyle = '#a4dc4a';
  g.font = 'bold 22px sans-serif';
  g.textAlign = 'center';
  g.fillText('ESTADIO MUNICIPAL · CHOSICA', 256, 30);
  g.fillStyle = '#ffffff';
  g.font = 'bold 64px monospace';
  g.fillText('LOC 2 : 0 VIS', 256, 122);
  g.fillStyle = '#fde047';
  g.font = 'bold 20px monospace';
  g.fillText('2DO TIEMPO · 78:42', 256, 168);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

export function makeBridgeSignTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#1f5216';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#97d13f';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 112);
  g.fillStyle = '#ffffff';
  g.font = 'bold 34px sans-serif';
  g.textAlign = 'center';
  g.fillText('PUENTE LA CAPITANA', 256, 62);
  g.fillStyle = '#a4dc4a';
  g.font = 'bold 22px sans-serif';
  g.fillText('LURIGANCHO - CHOSICA · 50 m', 256, 98);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}
