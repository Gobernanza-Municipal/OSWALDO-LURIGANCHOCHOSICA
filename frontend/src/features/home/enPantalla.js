import { esc } from '/shared/index.js';
import { hydrateIcons } from '../../core/index.js';
import { HOME_PANTALLA } from './data.js';

function resolveInlineEmbed(url) {
  if (!url) return null;
  if (url.endsWith('.mp4') || url.endsWith('.webm')) return { type: 'video', src: url };
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0` };
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') || (u.pathname.startsWith('/embed/') ? u.pathname.split('/')[2] : '');
      if (id) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` };
    }
    if (u.hostname.includes('dailymotion.com')) {
      const m = u.pathname.match(/\/video\/([a-zA-Z0-9]+)/);
      if (m) return { type: 'iframe', src: `https://geo.dailymotion.com/player.html?video=${m[1]}` };
    }
  } catch {
    return null;
  }
  return null;
}

export function initEnPantalla() {
  const grid = document.getElementById('screen-grid');
  const tabsWrap = document.getElementById('screen-tabs');
  const prevBtn = document.getElementById('screen-prev');
  const nextBtn = document.getElementById('screen-next');
  if (!grid) return;

  grid.classList.add('screen-carousel-track');

  let currentFilter = 'todos';

  const scrollByCard = (dir) => {
    const card = grid.querySelector('.screen-card-slide');
    const step = card ? card.offsetWidth + 24 : 360;
    grid.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  prevBtn?.addEventListener('click', () => scrollByCard(-1));
  nextBtn?.addEventListener('click', () => scrollByCard(1));

  const render = () => {
    const list = HOME_PANTALLA.map((item, idx) => ({ ...item, _idx: idx }))
      .filter((v) => currentFilter === 'todos' || v.tipo === currentFilter);

    if (tabsWrap) {
      const counts = {
        todos: HOME_PANTALLA.length,
        gestion: HOME_PANTALLA.filter((x) => x.tipo === 'gestion').length,
        medios: HOME_PANTALLA.filter((x) => x.tipo === 'medios').length
      };
      const filters = [
        ['todos', `Ver notas y entrevistas (${counts.todos})`],
        ['gestion', `Notas de gestión (${counts.gestion})`],
        ['medios', `En medios · Hemeroteca (${counts.medios})`]
      ];
      tabsWrap.innerHTML = filters.map(([id, label]) => {
        const on = currentFilter === id;
        return `<button type="button" data-screen-filter="${id}" aria-pressed="${on}" class="rounded-full border px-4 py-2 text-xs font-bold transition-colors ${on ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque'}">${esc(label)}</button>`;
      }).join('');
    }

    grid.innerHTML = list.map((v) => {
      const embed = resolveInlineEmbed(v.url);
      return `
        <article class="screen-card-slide flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft" data-screen-card="${v._idx}">
          <div class="relative aspect-video w-full overflow-hidden bg-bosque" data-screen-stage="${v._idx}">
            <img src="${esc(v.thumb)}" data-fallback="${esc(v.fallback || '')}" alt="${esc(v.titulo)}" class="h-full w-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy">
            <span class="absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm ${v.tipo === 'gestion' ? 'bg-oro-light text-bosque' : 'bg-white/95 text-bosque'}">${esc(v.tipoLabel || 'Nota')}</span>
            <span class="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">${esc(v.fecha || v.duracion)}</span>
            ${embed ? `<button type="button" data-screen-play="${v._idx}" class="absolute inset-0 grid place-items-center bg-black/20 hover:bg-black/35 transition-colors" aria-label="Reproducir: ${esc(v.titulo)}"><span class="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-bosque shadow-xl"><svg class="h-5 w-5 translate-x-0.5" data-icon="play" aria-hidden="true"></svg></span></button>` : ''}
          </div>
          <div class="flex flex-1 flex-col justify-between p-5">
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-territorio">${esc(v.fuente)}</p>
              <h4 class="mt-1.5 font-display text-base font-extrabold leading-snug text-bosque">${esc(v.titulo)}</h4>
              ${v.resumen ? `<p class="mt-2 text-xs leading-relaxed text-muted">${esc(v.resumen)}</p>` : ''}
            </div>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs font-bold">
              ${v.obraHref ? `<a href="${esc(v.obraHref)}" class="text-bosque hover:text-territorio underline">Ver ficha / resultado →</a>` : '<span></span>'}
              <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-full bg-mist px-3 py-1.5 text-territorio hover:bg-oro-light/40">Fuente original ↗</a>
            </div>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('img[data-fallback]').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.dataset.fallback && img.src !== img.dataset.fallback) {
          img.src = img.dataset.fallback;
          img.dataset.fallback = '';
        }
      });
    });
    hydrateIcons(grid);
  };

  tabsWrap?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-screen-filter]');
    if (!b) return;
    currentFilter = b.dataset.screenFilter;
    render();
  });

  const stopAll = () => {
    grid.querySelectorAll('.screen-inline-frame, .screen-inline-bar').forEach((el) => {
      if (el.tagName === 'VIDEO') { el.pause(); el.removeAttribute('src'); }
      el.remove();
    });
  };

  grid.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.screen-inline-close');
    if (closeBtn) { stopAll(); return; }
    const btn = e.target.closest('[data-screen-play]');
    if (!btn) return;
    const idx = +btn.dataset.screenPlay;
    const v = HOME_PANTALLA[idx];
    const stage = grid.querySelector(`[data-screen-stage="${idx}"]`);
    const info = v ? resolveInlineEmbed(v.url) : null;
    if (!stage || !info) { if (v?.url) window.open(v.url, '_blank', 'noopener'); return; }
    stopAll();
    let mediaEl;
    if (info.type === 'video') {
      mediaEl = document.createElement('video');
      mediaEl.className = 'screen-inline-frame absolute inset-0 z-10 h-full w-full bg-black object-contain';
      mediaEl.src = info.src;
      mediaEl.controls = true;
      mediaEl.autoplay = true;
      mediaEl.playsInline = true;
    } else {
      mediaEl = document.createElement('iframe');
      mediaEl.className = 'screen-inline-frame absolute inset-0 z-10 h-full w-full border-0 bg-black';
      mediaEl.src = info.src;
      mediaEl.title = v.titulo;
      mediaEl.allow = 'autoplay; fullscreen; picture-in-picture; web-share; encrypted-media';
      mediaEl.referrerPolicy = 'strict-origin-when-cross-origin';
      mediaEl.allowFullscreen = true;
    }
    const bar = document.createElement('div');
    bar.className = 'screen-inline-bar absolute right-2 top-2 z-20 flex items-center gap-1.5';
    bar.innerHTML = `<button type="button" class="screen-inline-close inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/25 backdrop-blur hover:bg-black" aria-label="Cerrar video">✕ Cerrar</button>`;
    stage.append(mediaEl, bar);
  });

  render();
}
