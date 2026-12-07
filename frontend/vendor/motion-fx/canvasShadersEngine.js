/**
 * Motor Canvas 2D GPU-friendly (60 FPS) para los 25 efectos visuales
 * (ASCII Sphere, Aurora, Bayer Dither, Water Caustics, Dotted Globe, Prism, God Rays, etc.)
 * Pausa automáticamente fuera de pantalla (IntersectionObserver) y no tiene límite de contextos WebGL.
 */

export function mountCanvasShader(hostEl, fxId, palette = {}) {
  if (!hostEl || !fxId) return { destroy() {} };

  const bg = palette.bg || "#090d16";
  const accent = palette.accent || "#38bdf8";
  const ink = palette.ink || "#f8fafc";

  const canvas = document.createElement("canvas");
  canvas.className = "__ms-fx-layer __ms-shader-canvas";
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "0",
    display: "block",
  });
  hostEl.insertBefore(canvas, hostEl.firstChild);

  const ctx = canvas.getContext("2d");
  let rafId = 0;
  let visible = true;
  let destroyed = false;
  let w = 320;
  let h = 180;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  function resize() {
    const r = hostEl.getBoundingClientRect();
    w = Math.max(120, Math.round(r.width || 300));
    h = Math.max(80, Math.round(r.height || 176));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(hostEl);

  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            visible = Boolean(entries[0]?.isIntersecting);
            if (visible && !destroyed && !rafId) {
              rafId = requestAnimationFrame(loop);
            }
          },
          { threshold: 0.02 }
        )
      : null;
  if (io) io.observe(hostEl);

  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  // Precomputed stars / pulses / globe points
  const stars = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 0.6 + (i % 3) * 0.5,
    p: i * 0.7,
  }));

  function renderFrame(t) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (fxId === "ascii-shade") {
      const chars = " .:-=+*#%@";
      const cell = 10;
      const cx = w * 0.52;
      const cy = h * 0.5;
      const rad = Math.min(w, h) * 0.4;
      const lx = Math.cos(t * 0.9) * 0.7;
      const ly = Math.sin(t * 0.6) * 0.5 - 0.3;
      const lz = 0.7;
      ctx.font = "bold 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = cell / 2; y < h; y += cell) {
        for (let x = cell / 2; x < w; x += cell) {
          const dx = (x - cx) / rad;
          const dy = (y - cy) / rad;
          const d2 = dx * dx + dy * dy;
          let lum = 0;
          if (d2 < 1) {
            const dz = Math.sqrt(1 - d2);
            const dot = dx * lx + dy * ly + dz * lz;
            lum = Math.max(0.08, Math.min(1, dot * 0.85 + 0.25));
            ctx.fillStyle = lum > 0.65 ? accent : ink;
          } else {
            const wave = Math.sin(x * 0.04 + t * 1.4) * Math.cos(y * 0.05 - t);
            lum = Math.max(0, wave * 0.22);
            ctx.fillStyle = "rgba(148,163,184,0.38)";
          }
          const ch = chars[Math.min(chars.length - 1, Math.floor(lum * chars.length))];
          if (ch !== " ") ctx.fillText(ch, x, y);
        }
      }
      return;
    }

    if (fxId === "aurora-curtains") {
      stars.forEach((s) => {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.45 * Math.sin(t * 2 + s.p)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h * 0.7, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      for (let b = 0; b < 3; b++) {
        ctx.save();
        for (let x = 0; x < w; x += 6) {
          const nx = x / w;
          const yBase = h * (0.58 + b * 0.1) + Math.sin(nx * 5 + t * (0.8 + b * 0.25) + b * 2) * 22;
          const rayH = 55 + Math.sin(nx * 11 - t * 1.4 + b) * 26;
          const g = ctx.createLinearGradient(x, yBase, x, yBase - rayH);
          g.addColorStop(0, b === 0 ? "rgba(16,185,129,0.55)" : b === 1 ? "rgba(56,189,248,0.42)" : "rgba(168,85,247,0.34)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x, yBase - rayH, 7, rayH);
        }
        ctx.restore();
      }
      return;
    }

    if (fxId === "bayer-dither") {
      const px = 6;
      for (let y = 0; y < h; y += px) {
        for (let x = 0; x < w; x += px) {
          const dx = x / w - (0.5 + 0.25 * Math.sin(t * 0.9));
          const dy = y / h - (0.5 + 0.2 * Math.cos(t * 0.7));
          const v = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 1.75);
          const thr = (BAYER4[(y / px) & 3][(x / px) & 3] + 0.5) / 16;
          if (v > thr) {
            ctx.fillStyle = v > thr + 0.28 ? accent : "rgba(248,250,252,0.45)";
            ctx.fillRect(x, y, px - 1, px - 1);
          }
        }
      }
      return;
    }

    if (fxId === "caustics") {
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        const yOff = (i / 13) * h;
        for (let x = 0; x <= w; x += 8) {
          const y = yOff + Math.sin(x * 0.035 + t * 1.6 + i) * 14 + Math.cos(x * 0.02 - t * 1.1 + i * 0.7) * 10;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 2 === 0 ? "rgba(6,182,212,0.45)" : "rgba(186,230,253,0.28)";
        ctx.stroke();
      }
      return;
    }

    if (fxId === "contour-lines") {
      const cx = w * (0.5 + 0.08 * Math.sin(t * 0.6));
      const cy = h * (0.5 + 0.06 * Math.cos(t * 0.5));
      for (let r = 14; r < Math.max(w, h) * 0.7; r += 13) {
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.14) {
          const wobble = Math.sin(a * 3 + t * 0.9 + r * 0.04) * 10 + Math.cos(a * 5 - t * 0.6) * 5;
          const x = cx + Math.cos(a) * (r * 1.35 + wobble);
          const y = cy + Math.sin(a) * (r * 0.75 + wobble * 0.6);
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = r % 39 === 14 ? accent : "rgba(34,197,94,0.32)";
        ctx.lineWidth = r % 39 === 14 ? 1.5 : 0.9;
        ctx.stroke();
      }
      return;
    }

    if (fxId === "dot-terrain") {
      const rows = 14;
      const cols = 28;
      for (let r = 0; r < rows; r++) {
        const depth = (r + 1) / rows;
        const yBase = h * 0.34 + depth * h * 0.65;
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const x = w * (0.05 + nx * 0.9);
          const elev = Math.sin(nx * 7 + t * 1.2 + r * 0.45) * 14 * depth + Math.cos(r * 0.7 - t) * 7 * depth;
          ctx.fillStyle = elev > 6 ? accent : `rgba(199,210,254,${0.2 + depth * 0.65})`;
          ctx.beginPath();
          ctx.arc(x, yBase - elev, 1.1 + depth * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    if (fxId === "dotted-globe") {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rad = Math.min(w, h) * 0.39;
      for (let lat = -75; lat <= 75; lat += 15) {
        const phi = (lat * Math.PI) / 180;
        const rRing = Math.cos(phi) * rad;
        const y = cy + Math.sin(phi) * rad;
        for (let lon = 0; lon < 360; lon += 16) {
          const th = (lon * Math.PI) / 180 + t * 0.65;
          const z = Math.cos(th);
          if (z > -0.15) {
            const x = cx + Math.sin(th) * rRing;
            const alpha = Math.max(0.12, (z + 0.15) / 1.15);
            ctx.fillStyle = (lat + lon) % 45 === 0 ? accent : `rgba(226,232,240,${alpha * 0.85})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.2 + alpha * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Animated city arc
      const arcP = (t * 0.5) % 1;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.45, cy - rad * 0.15);
      ctx.quadraticCurveTo(cx, cy - rad * (0.75 + 0.15 * Math.sin(t * 2)), cx + rad * 0.48, cy + rad * 0.12);
      ctx.setLineDash([rad * 1.2 * arcP, rad * 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }

    if (fxId === "edge-glow") {
      const pad = 10;
      const rw = w - pad * 2;
      const rh = h - pad * 2;
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad, pad, rw, rh);
      const perim = (rw + rh) * 2;
      const pos = ((t * 140) % perim);
      const pointAt = (p) => {
        const d = ((p % perim) + perim) % perim;
        if (d < rw) return [pad + d, pad];
        if (d < rw + rh) return [pad + rw, pad + (d - rw)];
        if (d < rw * 2 + rh) return [pad + rw - (d - rw - rh), pad + rh];
        return [pad, pad + rh - (d - rw * 2 - rh)];
      };
      for (let i = 0; i < 22; i++) {
        const [px, py] = pointAt(pos - i * 4);
        const a = (1 - i / 22) * 0.9;
        ctx.fillStyle = i < 4 ? "#ffffff" : accent;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 - i * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return;
    }

    if (fxId === "film-light-leak" || fxId === "duotone-grade" || fxId === "grain-gradient" || fxId === "gradient-mesh") {
      const gx = w * (0.25 + 0.5 * Math.sin(t * 0.7));
      const gy = h * (0.35 + 0.3 * Math.cos(t * 0.55));
      const g1 = ctx.createRadialGradient(gx, gy, 8, gx, gy, Math.max(w, h) * 0.65);
      g1.addColorStop(0, accent);
      g1.addColorStop(0.5, fxId === "film-light-leak" ? "rgba(244,63,94,0.35)" : "rgba(99,102,241,0.35)");
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);
      const gx2 = w * (0.75 - 0.3 * Math.cos(t * 0.6));
      const gy2 = h * (0.7 - 0.25 * Math.sin(t * 0.8));
      const g2 = ctx.createRadialGradient(gx2, gy2, 6, gx2, gy2, Math.max(w, h) * 0.55);
      g2.addColorStop(0, "rgba(56,189,248,0.45)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
      if (fxId === "gradient-mesh") {
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 0.8;
        for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      }
      return;
    }

    if (fxId === "fluted-glass") {
      const ribs = 16;
      const rw = w / ribs;
      for (let i = 0; i < ribs; i++) {
        const shift = Math.sin(t * 1.1 + i * 0.45) * 0.5 + 0.5;
        const g = ctx.createLinearGradient(i * rw, 0, (i + 1) * rw, h);
        g.addColorStop(0, `rgba(168,85,247,${0.12 + shift * 0.36})`);
        g.addColorStop(0.5, `rgba(56,189,248,${0.1 + (1 - shift) * 0.35})`);
        g.addColorStop(1, "rgba(255,255,255,0.06)");
        ctx.fillStyle = g;
        ctx.fillRect(i * rw, 0, rw - 1, h);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fillRect(i * rw, 0, 1.5, h);
      }
      return;
    }

    if (fxId === "god-rays" || fxId === "spotlight-cone") {
      const count = fxId === "spotlight-cone" ? 1 : 5;
      for (let i = 0; i < count; i++) {
        const sx = count === 1 ? w * 0.18 : w * (0.1 + i * 0.2) + Math.sin(t * 0.7 + i) * 14;
        const spread = count === 1 ? w * 0.52 : 34 + (i % 2) * 18;
        const g = ctx.createLinearGradient(sx, 0, sx + spread * 0.6, h);
        g.addColorStop(0, count === 1 ? "rgba(96,165,250,0.52)" : "rgba(250,204,21,0.34)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + (count === 1 ? 28 : 16), 0);
        ctx.lineTo(sx + spread + 40, h);
        ctx.lineTo(sx + spread - 30, h);
        ctx.closePath();
        ctx.fill();
      }
      stars.slice(0, 16).forEach((s) => {
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.arc(((s.x * w + t * 10) % w), ((s.y * h + t * 6) % h), s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    if (fxId === "grid-pulse" || fxId === "ruled-grounds") {
      const step = 24;
      ctx.strokeStyle = "rgba(148,163,184,0.16)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      const px = ((t * 95) % (w + 60)) - 30;
      const py = Math.floor(h / step / 2) * step;
      const g = ctx.createRadialGradient(px, py, 2, px, py, 56);
      g.addColorStop(0, accent);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - 56, py - 56, 112, 112);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (fxId === "halftone-screen") {
      const step = 12;
      const lx = w * (0.5 + 0.28 * Math.cos(t * 0.9));
      const ly = h * (0.5 + 0.22 * Math.sin(t * 0.7));
      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          const dist = Math.hypot(x - lx, y - ly);
          const r = Math.max(0.8, 5.2 - dist * 0.032);
          ctx.fillStyle = dist < 60 ? accent : "rgba(248,250,252,0.45)";
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    if (fxId === "line-engraving" || fxId === "ridgeline" || fxId === "silk-folds") {
      const lines = fxId === "silk-folds" ? 9 : 15;
      for (let i = 0; i < lines; i++) {
        ctx.beginPath();
        const yBase = (i + 1) * (h / (lines + 1));
        for (let x = 0; x <= w; x += 6) {
          const nx = (x / w - 0.5) * 2;
          const bump = Math.exp(-nx * nx * 4.5) * (fxId === "ridgeline" ? 34 : 22);
          const wave = Math.sin(x * 0.04 + t * 1.4 + i * 0.5) * (fxId === "silk-folds" ? 14 : 5);
          const y = yBase - bump * Math.abs(Math.sin(t * 0.6 + i * 0.4)) + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i === Math.floor(lines / 2) ? accent : "rgba(226,232,240,0.42)";
        ctx.lineWidth = fxId === "silk-folds" ? 4.5 : i === Math.floor(lines / 2) ? 2 : 1.1;
        ctx.stroke();
      }
      return;
    }

    if (fxId === "orb-sphere") {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rad = Math.min(w, h) * 0.34;
      const g = ctx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, 4, cx, cy, rad * 1.45);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.32, accent);
      g.addColorStop(0.7, "rgba(99,102,241,0.28)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.15, rad * 0.36, t * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    if (fxId === "prism-dispersion") {
      const cx = w * 0.42;
      const cy = h * 0.5;
      // Incoming white beam
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, cy + 16);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      // Rainbow fan
      const spectrum = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#818cf8", "#ec4899"];
      spectrum.forEach((col, i) => {
        const angle = -0.34 + i * 0.11 + Math.sin(t * 1.2) * 0.04;
        ctx.strokeStyle = col;
        ctx.lineWidth = 5;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(w, cy + Math.tan(angle) * (w - cx));
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // Glass triangle
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 32);
      ctx.lineTo(cx + 28, cy + 24);
      ctx.lineTo(cx - 28, cy + 24);
      ctx.closePath();
      ctx.stroke();
      return;
    }

    if (fxId === "soft-light-bars") {
      for (let i = 0; i < 6; i++) {
        const bx = w * 0.48 + i * 24;
        const alpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 0.65));
        const g = ctx.createLinearGradient(bx, 0, bx + 16, h);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(0.5, accent);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fillRect(bx, 8, 14, h - 16);
      }
      ctx.globalAlpha = 1;
      return;
    }

    // painterly-landscape & default atmospheric horizon
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, bg);
    sky.addColorStop(0.6, accent);
    sky.addColorStop(1, "#0f172a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) {
        const y = h * (0.52 + layer * 0.14) + Math.sin(x * 0.015 + t * 0.5 + layer * 2) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? "rgba(15,23,42,0.45)" : layer === 1 ? "rgba(15,23,42,0.68)" : "rgba(9,13,22,0.92)";
      ctx.fill();
    }
  }

  let start = performance.now();
  function loop(now) {
    if (destroyed || !visible) {
      rafId = 0;
      return;
    }
    const t = (now - start) / 1000;
    renderFrame(t);
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      canvas.remove();
    },
  };
}
