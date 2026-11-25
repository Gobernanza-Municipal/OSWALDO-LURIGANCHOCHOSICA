// Texturas procedurales PBR (asfalto, concreto, ladrillo, agua animada, césped, geomalla y halos de luz).

function canvasTex(w, h, draw, repeat = null) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

export function makeAsphaltTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1f2937';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i += 1) {
      const v = 24 + ((i * 37) % 28);
      g.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
      g.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
    }
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(0, 52, w, 28);
    g.fillRect(0, 176, w, 28);
  }, [6, 1]);
}

export function makeConcreteTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#cbd5e1';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i += 1) {
      const v = 185 + ((i * 29) % 35);
      g.fillStyle = `rgb(${v},${v + 4},${v + 8})`;
      g.fillRect((i * 61) % w, (i * 89) % h, 2, 2);
    }
    g.strokeStyle = 'rgba(71,85,105,0.22)';
    g.lineWidth = 2;
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, [3, 2]);
}

export function makeBrickTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b45309';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,244,230,0.42)';
    g.lineWidth = 2;
    for (let row = 0; row < 16; row += 1) {
      const y = row * 16;
      const off = (row % 2) * 16;
      for (let x = -16; x < w; x += 32) {
        g.fillStyle = (row + x) % 3 === 0 ? '#c2410c' : '#d97706';
        g.fillRect(x + off + 1, y + 1, 30, 14);
        g.strokeRect(x + off, y, 32, 16);
      }
    }
  }, [2, 2]);
}

export function makeWaterTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#0369a1');
    grd.addColorStop(0.5, '#0284c7');
    grd.addColorStop(1, '#0369a1');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(186,230,253,0.42)';
    g.lineWidth = 3;
    for (let i = 0; i < 28; i += 1) {
      const y = (i * 19) % h;
      const x = (i * 47) % w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 28, y - 5, x + 56, y);
      g.stroke();
    }
  }, [3, 3]);
}

export function makePitchTex() {
  return canvasTex(512, 320, (g) => {
    for (let i = 0; i < 10; i += 1) {
      g.fillStyle = i % 2 === 0 ? '#4a7c18' : '#5e9622';
      g.fillRect(i * 51.2, 0, 52, 320);
    }
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.lineWidth = 5;
    g.strokeRect(18, 18, 476, 284);
    g.beginPath(); g.moveTo(256, 18); g.lineTo(256, 302); g.stroke();
    g.beginPath(); g.arc(256, 160, 44, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff';
    [[256, 160], [68, 160], [444, 160]].forEach(([px, py]) => { g.beginPath(); g.arc(px, py, 4.5, 0, Math.PI * 2); g.fill(); });
    g.beginPath(); g.arc(92, 160, 28, -0.92, 0.92); g.stroke();
    g.beginPath(); g.arc(420, 160, 28, Math.PI - 0.92, Math.PI + 0.92); g.stroke();
    g.strokeRect(18, 86, 74, 148);
    g.strokeRect(420, 86, 74, 148);
    g.strokeRect(18, 122, 28, 76);
    g.strokeRect(466, 122, 28, 76);
  });
}

export function makeRockTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6b6661';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i += 1) {
      const v = 78 + ((i * 41) % 62);
      g.fillStyle = `rgb(${v},${v - 3},${v - 7})`;
      g.beginPath();
      g.arc((i * 73) % w, (i * 59) % h, 4 + (i % 7), 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(28,25,23,0.35)';
      g.lineWidth = 1.5;
      g.stroke();
    }
  }, [4, 3]);
}

export function makeMeshTex() {
  return canvasTex(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = '#dc2626';
    g.lineWidth = 6;
    for (let i = -128; i < 256; i += 24) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke();
      g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke();
    }
  }, [14, 4]);
}

export function makeRadialTex(inner, outer) {
  return canvasTex(128, 128, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    grd.addColorStop(0, inner);
    grd.addColorStop(1, outer);
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
}
