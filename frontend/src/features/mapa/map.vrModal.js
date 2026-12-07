import { esc, fmtM } from '/shared/index.js';
import { bindDialogLightDismiss } from '../../core/index.js';
import { MAP_OBRAS, MAP_CATS } from './map.data.js?v=20261202a';
import { loadThree } from './map.three.loader.js?v=20261202a';

export function initVrModal() {
  const dlg = document.getElementById('vr-modal');
  if (!dlg) return;

  const stage = document.getElementById('vr-stage');
  const card = document.getElementById('vr-card');
  let rafId = null, renderer = null, scene = null, camera = null, palette = null, currentGroup = null, anims = [], viewMode = 'foto', currentObra = null;

  let canvasWrap = document.getElementById('vr-canvas-wrap');
  let videoWrap = document.getElementById('vr-video-wrap');
  let controlsBar = document.getElementById('vr-controls-bar');
  let thumbsBar = document.getElementById('vr-thumbs-bar');

  if (card && !canvasWrap) {
    canvasWrap = document.createElement('div');
    canvasWrap.id = 'vr-canvas-wrap';
    canvasWrap.className = 'hidden relative w-full aspect-[16/10] bg-slate-900';
    canvasWrap.innerHTML = '<canvas id="vr-canvas-3d" class="h-full w-full block"></canvas>';
    card.insertBefore(canvasWrap, card.firstChild);

    videoWrap = document.createElement('div');
    videoWrap.id = 'vr-video-wrap';
    videoWrap.className = 'hidden relative w-full aspect-[16/10] bg-black';
    videoWrap.innerHTML = '<video id="vr-video-el" class="h-full w-full object-contain bg-black" controls playsinline preload="metadata"></video>';
    card.insertBefore(videoWrap, card.firstChild);

    controlsBar = document.createElement('div');
    controlsBar.id = 'vr-controls-bar';
    controlsBar.className = 'absolute right-3 top-3 z-10 flex flex-wrap gap-1.5';
    card.appendChild(controlsBar);
  }

  if (stage && !thumbsBar) {
    stage.classList.add('flex-col', 'gap-3');
    thumbsBar = document.createElement('div');
    thumbsBar.id = 'vr-thumbs-bar';
    thumbsBar.className = 'hidden flex flex-wrap items-center justify-center gap-2 pt-1';
    stage.appendChild(thumbsBar);
  }

  const stopMedia = () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    const v = document.getElementById('vr-video-el');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
  };

  const start360 = async (o) => {
    if (!canvasWrap) return;
    try { await loadThree(); } catch { return; }
    const [{ createPalette }, { buildThreeObra, disposeThreeObra }] = await Promise.all([
      import('./map.three.parts.js?v=20261202a'),
      import('./map.three.obras.js?v=20261207b')
    ]);
    if (viewMode !== '360' || currentObra?.id !== o.id) return;
    const canvas = document.getElementById('vr-canvas-3d');
    const rect = card.getBoundingClientRect();
    const w = Math.max(480, Math.round(rect.width || 600));
    const h = Math.round(w * (10 / 16));
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputEncoding = THREE.sRGBEncoding;
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);
      scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1f5216, 1.45));
      const sun = new THREE.DirectionalLight(0xfff5db, 2.4);
      sun.position.set(90, 140, 80);
      scene.add(sun);
      camera = new THREE.PerspectiveCamera(42, 16 / 10, 1, 600);
      palette = createPalette();
    }
    renderer.setSize(w, h, false);
    if (currentGroup) { scene.remove(currentGroup); disposeThreeObra(currentGroup); }
    anims = [];
    currentGroup = buildThreeObra(o, palette, anims);
    scene.add(currentGroup);
    const t0 = performance.now();
    const loop = (now) => {
      const t = (now - t0) * 0.001;
      anims.forEach((fn) => fn(t));
      camera.position.set(Math.cos(t * 0.45) * 115, 58, Math.sin(t * 0.45) * 115);
      camera.lookAt(0, 8, 0);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  };

  const renderControls = () => {
    if (!controlsBar || !currentObra) return;
    const pill = (mode, label) => {
      const on = viewMode === mode;
      return `<button type="button" data-vr-mode="${mode}" class="rounded-full px-3 py-1 text-[11px] font-bold shadow-lg border transition-colors ${on ? 'bg-oro-light text-bosque border-white' : 'bg-bosque/90 text-white border-white/25 hover:bg-territorio'}">${label}</button>`;
    };
    const btns = [pill('foto', '📸 Foto')];
    if (currentObra.lamina3d && currentObra.lamina3d !== currentObra.foto) btns.push(pill('lamina', '📐 Lámina 3D'));
    if (currentObra.video) btns.push(pill('video', '🎬 Video'));
    btns.push(pill('360', '🧊 Maqueta 360°'));
    controlsBar.innerHTML = btns.join('');
  };

  const setViewMode = (nextMode, customImg = null) => {
    stopMedia();
    viewMode = nextMode;
    const img = document.getElementById('vr-img');
    const v = document.getElementById('vr-video-el');
    if (img) {
      img.classList.toggle('hidden', viewMode === '360' || viewMode === 'video');
      if (viewMode === 'foto') img.src = customImg || currentObra?.foto || '';
      if (viewMode === 'lamina') img.src = currentObra?.lamina3d || currentObra?.foto || '';
    }
    if (canvasWrap) canvasWrap.classList.toggle('hidden', viewMode !== '360');
    if (videoWrap) videoWrap.classList.toggle('hidden', viewMode !== 'video');
    if (thumbsBar) thumbsBar.classList.toggle('hidden', viewMode !== 'foto' || !(currentObra?.galeria?.length > 1));

    if (viewMode === '360' && currentObra) {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      start360(currentObra);
    } else if (viewMode === 'video' && currentObra?.video && v) {
      card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      v.src = currentObra.video;
      v.play().catch(() => {});
    }
    renderControls();
  };

  controlsBar?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vr-mode]');
    if (!b) return;
    e.stopPropagation();
    setViewMode(b.dataset.vrMode);
  });

  thumbsBar?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vr-thumb]');
    if (!b) return;
    thumbsBar.querySelectorAll('[data-vr-thumb]').forEach((el) => el.classList.toggle('ring-2', el === b));
    setViewMode('foto', b.dataset.vrThumb);
  });

  const close = () => { stopMedia(); dlg.close(); };

  const open = (id) => {
    const o = MAP_OBRAS.find((x) => x.id === id);
    if (!o) return;
    currentObra = o;
    const c = MAP_CATS[o.eje];
    document.getElementById('vr-title').textContent = o.nombre;
    document.getElementById('vr-eje').textContent = `${c.titulo} · Sector ${o.sector}${o.cui ? ` · CUI ${o.cui}` : ''}`;
    document.getElementById('vr-img').src = o.foto;
    document.getElementById('vr-img').alt = o.nombre;
    document.getElementById('vr-ubicacion').textContent = `${o.ubicacionExacta}${o.ejecutor ? ` · Ejecutor: ${o.ejecutor}` : ''}`;
    document.getElementById('vr-coords').textContent = `GPS: ${o.lat.toFixed(5)}, ${o.lng.toFixed(5)}`;
    document.getElementById('vr-fecha').textContent = `${o.estado} · ${o.fechaInauguracion}`;
    document.getElementById('vr-razon').textContent = o.razonObra;
    document.getElementById('vr-inv').textContent = o.conceptoMonto || fmtM(o.inversion);
    document.getElementById('vr-benef').textContent = o.benef;
    document.getElementById('vr-maps-link').href = `https://www.google.com/maps?q=${o.lat},${o.lng}`;
    const fuenteEl = document.getElementById('vr-fuente-link');
    if (fuenteEl) fuenteEl.href = o.fuenteUrl || 'https://docs.google.com/spreadsheets/d/13M8pDPK221OIMeurY_8VG0BhKuksIro-/edit';
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';

    if (thumbsBar) {
      const gal = o.galeria || [];
      thumbsBar.innerHTML = gal.length > 1
        ? gal.map((src, idx) => `<button type="button" data-vr-thumb="${esc(src)}" class="h-12 w-16 overflow-hidden rounded-lg border border-white/25 transition-transform hover:scale-105 ${idx === 0 ? 'ring-2 ring-oro-light' : ''}"><img src="${esc(src)}" alt="" class="h-full w-full object-cover" loading="lazy" decoding="async"></button>`).join('')
        : '';
    }

    setViewMode('foto');
    dlg.showModal();
  };

  stage?.addEventListener('mousemove', (e) => {
    if (viewMode === '360' || viewMode === 'video') return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg) scale(1.03)`;
  });
  stage?.addEventListener('mouseleave', () => { card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)'; });

  document.addEventListener('click', (e) => { const btn = e.target.closest('[data-vr-id]'); if (btn) open(+btn.dataset.vrId); });
  document.getElementById('vr-close')?.addEventListener('click', close);
  dlg.addEventListener('close', stopMedia);
  bindDialogLightDismiss(dlg);
}
