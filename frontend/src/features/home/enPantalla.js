import { esc } from '/shared/index.js';
import { hydrateIcons } from '../../core/index.js';
import { HOME_PANTALLA } from './data.js';

function resolveInlineEmbed(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') || (u.pathname.startsWith('/embed/') ? u.pathname.split('/')[2] : '');
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    }
    if (u.hostname.includes('dailymotion.com')) {
      const m = u.pathname.match(/\/video\/([a-zA-Z0-9]+)/);
      if (m) return `https://geo.dailymotion.com/player.html?video=${m[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function initEnPantalla() {
  const grid = document.getElementById('screen-grid');
  if (!grid) return;

  const [main, ...rest] = HOME_PANTALLA;
  const card = (v, idx, big) => `
    <div class="relative w-full overflow-hidden rounded-3xl shadow-card ${big ? 'h-full min-h-[360px]' : 'aspect-video'} bg-bosque transition-transform duration-500" data-screen-card="${idx}" data-lassie-morph>
      <button type="button" data-screen-play="${idx}"
              class="group relative block h-full w-full text-left"
              aria-label="Reproducir aquí: ${esc(v.titulo)}">
        <img src="${esc(v.thumb)}" data-fallback="${esc(v.fallback || '')}" alt="${esc(v.titulo)}" class="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105" loading="lazy">
        <span class="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" aria-hidden="true"></span>
        <span class="absolute inset-0 grid place-items-center"><span class="grid ${big ? 'h-14 w-14' : 'h-11 w-11'} place-items-center rounded-full bg-white/95 text-bosque shadow-xl transition-transform duration-300 group-hover:scale-110"><svg class="${big ? 'h-6 w-6' : 'h-5 w-5'} translate-x-0.5" data-icon="play" aria-hidden="true"></svg></span></span>
        <span class="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">${esc(v.duracion)}</span>
        <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-5 text-white">
          <span class="block text-xs font-semibold uppercase tracking-wider text-oro-light">${esc(v.fuente)}</span>
          <span class="mt-1 block font-display ${big ? 'text-2xl' : 'text-sm'} font-bold leading-snug">${esc(v.titulo)}</span>
        </span>
      </button>
    </div>`;

  grid.innerHTML = `<div class="lg:col-span-2">${card(main, 0, true)}</div><div class="grid sm:grid-cols-2 lg:grid-cols-1 gap-5">${rest.slice(0, 2).map((v, k) => card(v, k + 1, false)).join('')}</div><div class="lg:col-span-3 grid sm:grid-cols-2 gap-6">${rest.slice(2).map((v, k) => card(v, k + 3, false)).join('')}</div>`;
  grid.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallback && img.src !== img.dataset.fallback) {
        img.src = img.dataset.fallback;
        img.dataset.fallback = '';
      }
    });
  });
  hydrateIcons(grid);

  const stopAll = () => {
    grid.querySelectorAll('.screen-inline-frame, .screen-inline-bar').forEach((el) => el.remove());
  };

  grid.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.screen-inline-close');
    if (closeBtn) { stopAll(); return; }
    const btn = e.target.closest('[data-screen-play]');
    if (!btn) return;
    const idx = +btn.dataset.screenPlay;
    const v = HOME_PANTALLA[idx];
    const box = grid.querySelector(`[data-screen-card="${idx}"]`);
    const src = v ? resolveInlineEmbed(v.url) : null;
    if (!box || !src) { if (v?.url) window.open(v.url, '_blank', 'noopener'); return; }
    stopAll();
    const iframe = document.createElement('iframe');
    iframe.className = 'screen-inline-frame absolute inset-0 z-10 h-full w-full border-0 bg-black';
    iframe.src = src;
    iframe.title = v.titulo;
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; web-share; encrypted-media';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    const bar = document.createElement('div');
    bar.className = 'screen-inline-bar absolute right-3 top-3 z-20 flex items-center gap-1.5';
    bar.innerHTML = `<a href="${esc(v.url)}" target="_blank" rel="noopener" class="rounded-full bg-black/75 px-2.5 py-1.5 text-[11px] font-semibold text-white/90 ring-1 ring-white/20 backdrop-blur hover:bg-black">Abrir ↗</a>
      <button type="button" class="screen-inline-close inline-flex items-center gap-1 rounded-full bg-black/80 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur hover:bg-black" aria-label="Cerrar video">✕ Cerrar</button>`;
    box.append(iframe, bar);
  });
}
