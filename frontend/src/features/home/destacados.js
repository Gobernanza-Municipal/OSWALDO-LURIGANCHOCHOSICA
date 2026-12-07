/**
 * destacados.js
 * - Proyectos e intervenciones destacados: pestañas con indicador animado + carrusel por panel.
 * - Reconocimientos: carrusel centrado con leyenda deslizante y descripción expandible.
 * - Conoce Lurigancho-Chosica: tarjetas Geovisor / Infografías con efecto tilt 3D.
 * Sin dependencias (scroll-snap nativo).
 */

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ----------------------------- utilidades ----------------------------- */
function pageCount(track) {
  const max = track.scrollWidth - track.clientWidth;
  if (max <= 2) return 1;
  return Math.ceil(track.scrollWidth / track.clientWidth - 0.05);
}

function enableDrag(track) {
  let down = false, startX = 0, startLeft = 0, moved = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      track.classList.remove('is-dragging');
      // Re-alinear al snap más cercano
      const card = track.firstElementChild;
      if (card) {
        const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
        track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior: 'smooth' });
      }
      // Evita el click accidental tras arrastrar
      const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      track.addEventListener('click', block, { capture: true, once: true });
      setTimeout(() => track.removeEventListener('click', block, { capture: true }), 0);
    }
  });
}

/* --------------------- carrusel simple con puntos --------------------- */
function initTrack(panel) {
  const track = panel.querySelector('[data-pd-track]');
  const dots = panel.querySelector('[data-pd-dots]');
  if (!track || track.dataset.bound) return;
  track.dataset.bound = '1';
  enableDrag(track);

  const render = () => {
    if (!dots) return;
    const n = pageCount(track);
    if (n <= 1) { dots.innerHTML = ''; return; }
    if (dots.children.length !== n) {
      dots.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pd-dot';
        b.setAttribute('aria-label', `Ir al grupo ${i + 1} de ${n}`);
        b.addEventListener('click', () => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }));
        dots.appendChild(b);
      }
    }
    const max = track.scrollWidth - track.clientWidth;
    const idx = max <= 0 ? 0 : Math.round((track.scrollLeft / max) * (n - 1));
    [...dots.children].forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
  };
  let raf = 0;
  const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
  track.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  panel._pdRender = render;
  render();
}

/* ------------------- Proyectos destacados (pestañas) ------------------- */
export function initProyectosDestacados() {
  const root = document.querySelector('[data-pd]');
  if (!root) return;
  const scroller = root.querySelector('[data-pd-scroller]');
  const indicator = root.querySelector('[data-pd-indicator]');
  const tabs = [...root.querySelectorAll('[data-pd-tab]')];
  const panels = [...root.querySelectorAll('[data-pd-panel]')];
  if (!tabs.length) return;

  const moveIndicator = (tab) => {
    if (!indicator || !tab) return;
    const inset = 24;
    indicator.style.width = `${Math.max(0, tab.offsetWidth - inset * 2)}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft + inset}px)`;
    indicator.style.opacity = '1';
  };

  const activate = (key, focus = false) => {
    let activeTab = null;
    tabs.forEach((t) => {
      const on = t.dataset.pdTab === key;
      t.dataset.active = String(on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) activeTab = t;
    });
    panels.forEach((p) => {
      const on = p.dataset.pdPanel === key;
      p.hidden = !on;
      if (on) {
        initTrack(p);
        const track = p.querySelector('[data-pd-track]');
        if (track) track.scrollLeft = 0;
        p._pdRender?.();
        if (!reduce()) {
          p.classList.remove('is-entering');
          void p.offsetWidth;
          p.classList.add('is-entering');
        }
      }
    });
    if (activeTab) {
      moveIndicator(activeTab);
      const l = activeTab.offsetLeft - scroller.clientWidth / 2 + activeTab.offsetWidth / 2;
      scroller.scrollTo({ left: Math.max(0, l), behavior: reduce() ? 'auto' : 'smooth' });
      if (focus) activeTab.focus();
    }
  };

  const currentIndex = () => Math.max(0, tabs.findIndex((t) => t.dataset.active === 'true'));
  const step = (d) => {
    const i = (currentIndex() + d + tabs.length) % tabs.length;
    activate(tabs[i].dataset.pdTab);
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => activate(t.dataset.pdTab));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const i = (currentIndex() + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        activate(tabs[i].dataset.pdTab, true);
      }
    });
  });
  root.querySelector('[data-pd-prev]')?.addEventListener('click', () => step(-1));
  root.querySelector('[data-pd-next]')?.addEventListener('click', () => step(1));
  window.addEventListener('resize', () => moveIndicator(tabs[currentIndex()]), { passive: true });

  const first = tabs.find((t) => t.dataset.active === 'true') || tabs[0];
  activate(first.dataset.pdTab);
  // Recalcula cuando las fuentes terminan de cargar (cambia el ancho de las pestañas)
  document.fonts?.ready.then(() => moveIndicator(tabs[currentIndex()]));
  root.querySelectorAll('.pd-panel').forEach((p) => p.classList.remove('is-entering'));
}

/* ------------------------ Reconocimientos ------------------------ */
export function initReconocimientosCarousel() {
  const root = document.querySelector('[data-rk]');
  if (!root) return;
  const track = root.querySelector('[data-rk-track]');
  const slides = [...root.querySelectorAll('[data-rk-slide]')];
  const dots = root.querySelector('[data-rk-dots]');
  const prev = root.querySelector('[data-rk-prev]');
  const next = root.querySelector('[data-rk-next]');
  if (!track || !slides.length) return;

  /* Carrusel infinito por transform: se clonan las tarjetas en COPIES bloques
     y se trabaja con un índice virtual que se normaliza al bloque central. */
  const n = slides.length;
  const COPIES = 5;
  const MID = Math.floor(COPIES / 2) * n;
  root.classList.add('is-loop');
  track.classList.add('is-loop');

  const all = [];
  for (let c = 0; c < COPIES; c++) {
    slides.forEach((s) => {
      let el = s;
      if (c !== Math.floor(COPIES / 2)) {
        el = s.cloneNode(true);
        el.setAttribute('aria-hidden', 'true');
        el.querySelectorAll('a, button').forEach((x) => x.setAttribute('tabindex', '-1'));
      }
      all.push(el);
    });
  }
  track.replaceChildren(...all);
  track.querySelectorAll('img').forEach((img) => { img.draggable = false; img.loading = 'eager'; });

  let v = MID; // índice virtual (empieza en la tarjeta actual: la primera / más reciente)
  let offset = 0;

  const targetX = (i) => {
    const s = all[i];
    return track.clientWidth / 2 - (s.offsetLeft - track.offsetLeft + s.offsetWidth / 2);
  };
  const apply = (x, animate) => {
    track.classList.toggle('no-anim', !animate || reduce());
    track.style.transform = `translate3d(${x}px,0,0)`;
    offset = x;
  };
  // Salto instantáneo (sin animación) a un índice equivalente; fuerza el reflow para fijarlo
  const jumpTo = (i) => { v = i; apply(targetX(v), false); setActive(); void track.offsetWidth; };
  const normalize = () => {
    if (v < MID || v >= MID + n) jumpTo(MID + (((v - MID) % n) + n) % n);
  };

  const dotEls = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rk-dot';
    b.setAttribute('aria-label', `Ver reconocimiento ${i + 1} de ${n}`);
    b.addEventListener('click', () => {
      const cur = ((v % n) + n) % n;
      let d = i - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      go(v + d);
    });
    dots?.appendChild(b);
    return b;
  });

  const setActive = () => {
    const real = ((v % n) + n) % n;
    all.forEach((s, k) => {
      const on = k === v;
      s.classList.toggle('is-active', on);
      if (!on) {
        const card = s.querySelector('.rk-card');
        card?.classList.remove('is-open');
        card?.querySelector('.rk-caption-btn')?.setAttribute('aria-expanded', 'false');
      }
    });
    dotEls.forEach((d, k) => d.setAttribute('aria-current', String(k === real)));
  };

  function go(i) {
    // Si el destino se sale de los clones, primero salta (sin animación) al equivalente central
    if (i < n || i >= all.length - n) {
      const delta = i - v;
      normalize();
      i = v + delta;
    }
    v = i;
    apply(targetX(v), true);
    setActive();
  }

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && e.propertyName === 'transform') normalize();
  });

  prev?.addEventListener('click', () => go(v - 1));
  next?.addEventListener('click', () => go(v + 1));
  root.addEventListener('keydown', (e) => {
    if (e.target.closest('a, input, textarea')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(v - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(v + 1); }
  });

  /* --- Arrastre con mouse / dedo --- */
  let down = false, moved = false, startX = 0, startOff = 0, pid = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; pid = e.pointerId;
    const m = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    startOff = m.m41; // posición real aunque esté animando
  });
  track.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== pid) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      track.classList.add('is-dragging');
      try { track.setPointerCapture(pid); } catch { /* noop */ }
    }
    if (moved) apply(startOff + dx, false);
  });
  const end = (e) => {
    if (!down || e.pointerId !== pid) return;
    down = false;
    if (!moved) return;
    track.classList.remove('is-dragging');
    const s = all[v];
    const stepW = s.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0);
    // Índice más cercano al centro tras soltar; un arrastre corto igual avanza una tarjeta
    let i = v + Math.round((targetX(v) - offset) / stepW);
    const dx = e.clientX - startX;
    if (i === v && Math.abs(dx) > stepW * 0.12) i = v + (dx < 0 ? 1 : -1);
    go(Math.max(0, Math.min(all.length - 1, i)));
    const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    track.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => track.removeEventListener('click', block, { capture: true }), 0);
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  track.addEventListener('dragstart', (e) => e.preventDefault());

  /* --- Rueda / trackpad horizontal --- */
  let wheelAcc = 0, wheelLock = 0;
  track.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (Date.now() < wheelLock) return;
    wheelAcc += e.deltaX;
    if (Math.abs(wheelAcc) > 40) {
      go(v + (wheelAcc > 0 ? 1 : -1));
      wheelAcc = 0; wheelLock = Date.now() + 450;
    }
  }, { passive: false });

  /* --- Clics en tarjetas --- */
  all.forEach((s, k) => {
    const card = s.querySelector('.rk-card');
    const btn = s.querySelector('.rk-caption-btn');
    // Clic en una tarjeta lateral: la centra
    card?.addEventListener('click', (e) => {
      if (k !== v && !e.target.closest('a')) { e.preventDefault(); e.stopPropagation(); go(k); }
    });
    btn?.addEventListener('click', (e) => {
      if (k !== v) return; // lo maneja el clic de la tarjeta
      e.stopPropagation();
      const open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  window.addEventListener('resize', () => apply(targetX(v), false), { passive: true });

  // Empieza en la tarjeta actual (la primera), centrada y con vecinas a ambos lados
  jumpTo(MID);
  setActive();
  requestAnimationFrame(() => apply(targetX(v), false));
  document.fonts?.ready.then(() => apply(targetX(v), false));
}

/* ------------------------ Tilt 3D (Geovisor / Infografías) ------------------------ */
export function initTiltCards() {
  if (reduce() || !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('[data-tilt-card]').forEach((card) => {
    const glare = card.querySelector('[data-tilt-glare]');
    let rafId = null, rect = null, hovering = false;
    let cx = 0, cy = 0, tx = 0, ty = 0, gx = 50, gy = 50;

    const render = () => {
      if (!hovering) { rafId = null; return; }
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      card.style.transform = `perspective(1000px) rotateX(${(-cy * 14).toFixed(2)}deg) rotateY(${(cx * 14).toFixed(2)}deg) scale3d(1.02,1.02,1.02)`;
      if (glare) {
        glare.style.setProperty('--glare-x', `${gx.toFixed(1)}%`);
        glare.style.setProperty('--glare-y', `${gy.toFixed(1)}%`);
        glare.style.opacity = '1';
      }
      rafId = requestAnimationFrame(render);
    };

    card.addEventListener('pointerenter', () => {
      hovering = true;
      rect = card.getBoundingClientRect();
      card.style.transition = 'box-shadow .3s ease';
      card.style.willChange = 'transform';
      if (!rafId) rafId = requestAnimationFrame(render);
    }, { passive: true });

    card.addEventListener('pointermove', (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      if (!rect.width) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      tx = Math.max(-0.5, Math.min(0.5, px - 0.5));
      ty = Math.max(-0.5, Math.min(0.5, py - 0.5));
      gx = Math.max(0, Math.min(100, px * 100));
      gy = Math.max(0, Math.min(100, py * 100));
    }, { passive: true });

    const leave = () => {
      hovering = false; tx = ty = cx = cy = 0;
      card.style.willChange = 'auto';
      card.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1), box-shadow .3s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      if (glare) glare.style.opacity = '0';
    };
    card.addEventListener('pointerleave', leave, { passive: true });
    card.addEventListener('pointercancel', leave, { passive: true });
    window.addEventListener('scroll', () => { if (hovering) rect = card.getBoundingClientRect(); }, { passive: true });
  });
}

export function initDestacados() {
  initProyectosDestacados();
  initReconocimientosCarousel();
  initTiltCards();
}
