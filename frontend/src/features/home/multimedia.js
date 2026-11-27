import { esc, chipCls } from '/shared/index.js';
import { hydrateIcons, reduceMotion } from '../../core/index.js';
import { HOME_REELS } from './data.js';

export function initReelsPhone() {
  const feed = document.getElementById('reel-feed');
  const leftCol = document.getElementById('reel-flank-left');
  const rightCol = document.getElementById('reel-flank-right');
  const list = document.getElementById('reel-list');
  const seriesTabs = document.getElementById('reel-series-tabs');
  if (!feed) return;

  const SERIES = [
    ['todas', 'Todas las series'],
    ['estrenan', 'Obras que se estrenan'],
    ['prepara', 'Chosica se prepara'],
    ['barrio', 'En el barrio']
  ];

  let activeSerie = 'todas';
  let currentReels = [...HOME_REELS];
  const phoneEl = feed.closest('.phone');

  const stopInlinePlayer = () => {
    feed.querySelectorAll('.reel-iframe, .reel-stop').forEach((el) => {
      if (el.tagName === 'VIDEO') { el.pause(); el.removeAttribute('src'); }
      el.remove();
    });
    phoneEl?.classList.remove('is-playing');
  };

  const sideCard = (r, i, edgeCls = '') => `
    <button type="button" data-go="${i}" class="reel-side-card ${edgeCls} group text-left" aria-label="Ver en el teléfono: ${esc(r.titulo)}">
      <img src="${esc(r.thumb)}" alt="${esc(r.titulo)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy">
      <span class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15"></span>
      <span class="absolute inset-x-0 bottom-0 p-3.5 text-white">
        <span class="block text-[10px] font-bold uppercase tracking-wider text-oro-light">${esc(r.serieLabel || 'Chosica en Replay')}</span>
        <span class="mt-0.5 block text-xs font-bold leading-tight line-clamp-2">${esc(r.titulo)}</span>
      </span>
    </button>`;

  const renderFlanks = (activeIdx) => {
    const n = currentReels.length;
    if (!n) return;
    const at = (offset) => (activeIdx + offset + n) % n;
    if (leftCol) {
      leftCol.innerHTML = sideCard(currentReels[at(-2)], at(-2), 'edge-left hidden xl:block') + sideCard(currentReels[at(-1)], at(-1));
    }
    if (rightCol) {
      rightCol.innerHTML = sideCard(currentReels[at(1)], at(1)) + sideCard(currentReels[at(2)], at(2), 'edge-right hidden xl:block');
    }
  };

  const renderSeriesTabs = () => {
    if (!seriesTabs) return;
    seriesTabs.innerHTML = SERIES.map(([id, label]) => `
      <button type="button" data-reel-serie="${id}" aria-pressed="${activeSerie === id}" class="${chipCls(activeSerie === id)}">
        ${esc(label)}
      </button>
    `).join('');
  };

  const renderFeed = () => {
    stopInlinePlayer();
    currentReels = activeSerie === 'todas'
      ? [...HOME_REELS]
      : HOME_REELS.filter((r) => r.serie === activeSerie);
    if (!currentReels.length) currentReels = [...HOME_REELS];

    feed.innerHTML = currentReels.map((r, i) => `
      <article class="reel bg-black" data-reel-idx="${i}" aria-label="Video ${i + 1} de ${currentReels.length}: ${esc(r.titulo)}">
        <img src="${esc(r.thumb)}" alt="${esc(r.titulo)}" class="absolute inset-0 h-full w-full object-cover object-center" loading="lazy">
        <div class="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80" aria-hidden="true"></div>
        <div class="absolute inset-x-0 top-12 z-[2] text-center text-[11px] font-semibold tracking-wide text-white/90" aria-hidden="true">
          <span class="opacity-70">Siguiendo</span> <span class="mx-1 opacity-40">|</span> <span>Para ti</span>
        </div>
        <button type="button" class="absolute left-1/2 top-[46%] z-[3] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center bg-transparent text-white/70 transition-all hover:scale-110 hover:text-white/95 drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)]"
                data-play-inline="${i}" aria-label="Reproducir en el teléfono: ${esc(r.titulo)}">
          <svg class="h-10 w-10 translate-x-0.5" data-icon="play" aria-hidden="true"></svg>
        </button>
        <div class="absolute right-3 bottom-24 z-[2] flex flex-col items-center gap-3 text-[10px] font-semibold text-white/95" aria-hidden="true">
          <span class="grid h-8 w-8 place-items-center rounded-full bg-bosque text-oro-light font-display font-extrabold ring-2 ring-white">OV</span>
          <span class="flex flex-col items-center"><span>♥</span><span>${140 + i * 16}</span></span>
          <span class="flex flex-col items-center"><span>💬</span><span>${15 + i * 3}</span></span>
        </div>
        <div class="relative z-[2] pr-10">
          <p class="text-[11px] font-bold uppercase tracking-wider text-oro-light">${esc(r.serieLabel || 'Chosica en Replay')} · ${esc(r.sector || 'Lurigancho-Chosica')}</p>
          <p class="mt-1 font-display text-sm font-bold leading-snug">${esc(r.titulo)}</p>
          <p class="mt-0.5 text-[11px] text-white/80">${esc(r.fecha || '2025–2026')} · Clip ${i + 1} de ${currentReels.length}</p>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <a href="mapa.html?obra=${r.obraId || 1}" class="rounded-full bg-oro-light px-2.5 py-1 text-[10px] font-extrabold text-bosque hover:bg-white">Ver ficha de la obra</a>
            <a href="${esc(r.url)}" target="_blank" rel="noopener" class="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur hover:bg-white/30">Video original ↗</a>
          </div>
        </div>
      </article>`).join('');

    if (list) {
      list.innerHTML = currentReels.map((r, i) => `
        <button type="button" data-go="${i}" class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-bosque shadow-sm hover:border-bosque hover:bg-bosque hover:text-white">
          <span class="h-2 w-2 rounded-full bg-territorio-light"></span>${i + 1}. ${esc(r.titulo.slice(0, 28))}
        </button>`).join('');
    }

    hydrateIcons(feed);
    renderFlanks(0);
    feed.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    // Precargar o inicializar automáticamente el primer video en el teléfono
    setTimeout(() => {
      if (currentReels[0]?.url) {
        playInline(0);
      }
    }, 300);
  };

  renderSeriesTabs();
  renderFeed();

  const playInline = (idx) => {
    const r = currentReels[idx];
    const slide = feed.querySelector(`[data-reel-idx="${idx}"]`);
    if (!r || !slide) return;
    stopInlinePlayer();
    let playerEl;
    if (r.url.endsWith('.mp4') || r.url.endsWith('.webm')) {
      playerEl = document.createElement('video');
      playerEl.className = 'reel-iframe object-cover bg-black';
      playerEl.src = r.url;
      playerEl.controls = true;
      playerEl.autoplay = true;
      playerEl.playsInline = true;
    } else {
      const m = r.url.match(/\/video\/(\d+)/);
      if (!m) { window.open(r.url, '_blank', 'noopener'); return; }
      playerEl = document.createElement('iframe');
      playerEl.className = 'reel-iframe';
      playerEl.src = `https://www.tiktok.com/player/v1/${m[1]}?autoplay=1&music_info=1&description=1&rel=0`;
      playerEl.title = r.titulo;
      playerEl.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      playerEl.allowFullscreen = true;
    }
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'reel-stop';
    stopBtn.setAttribute('aria-label', 'Detener video');
    stopBtn.textContent = '✕ Cerrar';
    stopBtn.addEventListener('click', (ev) => { ev.stopPropagation(); stopInlinePlayer(); });
    slide.append(playerEl, stopBtn);
    phoneEl?.classList.add('is-playing');
  };

  const isVertical = () => window.innerWidth < 1024;
  const slideW = () => feed.clientWidth || 274;
  const slideH = () => feed.clientHeight || 492;
  let active = 0;
  let autoTimer = null;
  let ignoreScrollUntil = 0;

  const go = (i, { autoPlay = true } = {}) => {
    stopInlinePlayer();
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    const n = currentReels.length;
    if (!n) return;
    active = ((i % n) + n) % n;
    ignoreScrollUntil = performance.now() + 450;
    const behavior = reduceMotion() ? 'auto' : 'smooth';
    feed.scrollTo(isVertical() ? { top: active * slideH(), behavior } : { left: active * slideW(), behavior });
    renderFlanks(active);
    if (autoPlay) {
      autoTimer = setTimeout(() => playInline(active), reduceMotion() ? 60 : 280);
    }
  };

  seriesTabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reel-serie]');
    if (!btn) return;
    activeSerie = btn.dataset.reelSerie;
    active = 0;
    renderSeriesTabs();
    renderFeed();
  });

  let wheelTimer = null;
  feed.addEventListener('scroll', () => {
    if (performance.now() < ignoreScrollUntil) return;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      const idx = isVertical()
        ? Math.round(feed.scrollTop / slideH())
        : Math.round(feed.scrollLeft / slideW());
      const clamped = Math.max(0, Math.min(currentReels.length - 1, idx));
      if (clamped !== active) {
        active = clamped;
        renderFlanks(active);
        playInline(active);
      }
    }, 180);
  }, { passive: true });

  feed.addEventListener('click', (e) => {
    const playBtn = e.target.closest('[data-play-inline]');
    if (playBtn) { e.stopPropagation(); playInline(+playBtn.dataset.playInline); }
  });

  const stage = document.querySelector('.phone-stage');
  if (stage) {
    let startPos = 0, startScroll = 0, delta = 0, dragging = false, suppressClick = false;
    const setDragOffset = (px) => {
      const shift = px ? `translate3d(${px}px, 0, 0)` : '';
      stage.querySelectorAll('.reel-side-card').forEach((c) => { c.style.transform = shift; });
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      const vert = isVertical();
      startPos = vert ? e.clientY : e.clientX;
      startScroll = vert ? feed.scrollTop : feed.scrollLeft;
      delta = 0;
      suppressClick = false;
      stage.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const vert = isVertical();
      delta = (vert ? e.clientY : e.clientX) - startPos;
      if (Math.abs(delta) > 8) suppressClick = true;
      if (vert) {
        const maxY = Math.max(0, feed.scrollHeight - slideH());
        feed.scrollTop = Math.max(0, Math.min(maxY, startScroll - delta));
      } else {
        setDragOffset(Math.max(-90, Math.min(90, delta * 0.4)));
        const maxX = Math.max(0, feed.scrollWidth - slideW());
        feed.scrollLeft = Math.max(0, Math.min(maxX, startScroll - delta));
      }
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      setDragOffset(0);
      if (delta < -45) go(active + 1);
      else if (delta > 45) go(active - 1);
      else go(active, { autoPlay: false });
      if (suppressClick) setTimeout(() => { suppressClick = false; }, 60);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    stage.addEventListener('click', (e) => {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  document.getElementById('multimedia')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  });
  document.getElementById('reel-prev')?.addEventListener('click', () => go(active - 1));
  document.getElementById('reel-next')?.addEventListener('click', () => go(active + 1));
  feed.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  });
}
