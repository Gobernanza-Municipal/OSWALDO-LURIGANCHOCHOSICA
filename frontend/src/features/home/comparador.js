import { esc } from '/shared/index.js';
import { hydrateIcons } from '../../core/index.js';
import { HOME_OBRAS, HOME_AVANCES } from './data.js';

export function initComparador() {
  const tabs = document.getElementById('cmp-tabs');
  const before = document.getElementById('cmp-before');
  const after = document.getElementById('cmp-after');
  const handle = document.getElementById('cmp-handle');
  const range = document.getElementById('cmp-range');
  const avancesGrid = document.getElementById('avances-grid');
  if (!tabs || !before || !after || !handle || !range) return;

  let idx = 0;

  const renderPanel = (p, label, isAfter) => p.foto
    ? `<div class="h-full w-full relative overflow-hidden bg-slate-900">
         <img src="${esc(p.foto)}" alt="${esc(label)} — ${esc(p.texto)}" class="h-full w-full object-cover object-center select-none pointer-events-none">
       </div>`
    : `<div class="h-full w-full flex flex-col justify-end p-6 sm:p-10 text-white" style="background:linear-gradient(135deg, ${p.bg[0]}, ${p.bg[1]})">
         <p class="max-w-md font-display text-lg sm:text-2xl font-bold leading-snug drop-shadow">${esc(p.texto)}</p>
         <span class="mt-2 text-xs uppercase tracking-widest ${isAfter ? 'text-oro-light' : 'text-white/75'}">${label}</span>
       </div>`;

  const setPos = (v) => {
    before.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    handle.style.left = `${v}%`;
  };

  const renderTabs = () => {
    tabs.innerHTML = HOME_OBRAS.map((x, i) => `
      <button type="button" role="tab" aria-selected="${i === idx}" data-idx="${i}"
              class="rounded-full px-4 py-2 text-sm font-semibold transition-all ${i === idx ? 'bg-bosque text-white shadow-sm scale-[1.02]' : 'bg-white text-bosque border border-slate-200 hover:border-bosque'}">
        ${esc(x.nombre)}
      </button>`).join('');
  };

  const renderDetails = (o) => {
    before.innerHTML = renderPanel(o.antes, 'Antes de la intervención', false);
    after.innerHTML = renderPanel(o.ahora, 'Con la obra entregada', true);
    document.getElementById('cmp-name').textContent = o.nombre;
    document.getElementById('cmp-place').textContent = o.lugar;
    document.getElementById('cmp-caption').textContent = `${o.antes.texto} → ${o.ahora.texto}`;
    document.getElementById('cmp-stats').innerHTML = o.datos.map(([k, v]) => `
      <div class="rounded-2xl bg-white/10 px-3.5 py-2.5">
        <dt class="text-[11px] uppercase tracking-wider text-white/80">${esc(k)}</dt>
        <dd class="font-display text-base font-extrabold text-oro-light">${esc(v)}</dd>
      </div>`).join('');

    const obraLink = document.getElementById('cmp-obra-link');
    if (obraLink) {
      obraLink.href = o.obraId ? `mapa.html?obra=${o.obraId}` : (o.cui ? `mapa.html?cui=${o.cui}` : 'mapa.html');
    }
    const fuenteLink = document.getElementById('cmp-fuente-link');
    if (fuenteLink && o.fuenteUrl) {
      fuenteLink.href = o.fuenteUrl;
    }

    range.value = 50;
    setPos(50);
  };

  const render = () => {
    renderTabs();
    renderDetails(HOME_OBRAS[idx]);
  };

  if (avancesGrid && Array.isArray(HOME_AVANCES)) {
    avancesGrid.innerHTML = HOME_AVANCES.map((a) => `
      <article class="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
        <div class="relative aspect-[16/9] overflow-hidden bg-slate-900">
          <img src="${esc(a.foto)}" alt="${esc(a.titulo)}" class="h-full w-full object-cover" loading="lazy">
          <span class="absolute left-3 top-3 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900 shadow">${esc(a.estado)}</span>
          <span class="absolute right-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">${esc(a.hitoFecha)}</span>
        </div>
        <div class="flex flex-1 flex-col justify-between p-5">
          <div>
            <p class="text-xs font-extrabold uppercase tracking-wider text-territorio">${esc(a.ejecutor)}</p>
            <h4 class="mt-1 font-display text-base font-extrabold text-bosque leading-snug">${esc(a.titulo)}</h4>
            <p class="mt-2 text-xs leading-relaxed text-muted">${esc(a.resumen)}</p>
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <a href="mapa.html?obra=${a.obraId}" class="text-xs font-extrabold text-bosque hover:text-territorio">Ver ficha en el mapa →</a>
            <a href="${esc(a.fuenteUrl)}" target="_blank" rel="noopener noreferrer" class="rounded-full bg-mist px-3 py-1 text-[11px] font-bold text-territorio hover:bg-oro-light/40">Ver fuente ↗</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  let isTransitioning = false;
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-idx]');
    if (!b || isTransitioning) return;
    const newIdx = +b.dataset.idx;
    if (newIdx === idx) return;

    isTransitioning = true;
    const aside = document.querySelector('aside[aria-labelledby="cmp-aside-title"]');
    const cmpBox = document.getElementById('cmp');
    const caption = document.getElementById('cmp-caption');

    aside?.classList.add('cmp-switching');
    cmpBox?.classList.add('cmp-switching');
    caption?.classList.add('cmp-switching');

    idx = newIdx;
    renderTabs();

    setTimeout(() => {
      renderDetails(HOME_OBRAS[idx]);
      setTimeout(() => {
        aside?.classList.remove('cmp-switching');
        cmpBox?.classList.remove('cmp-switching');
        caption?.classList.remove('cmp-switching');
        isTransitioning = false;
      }, 30);
    }, 150);
  });
  range.addEventListener('input', (e) => setPos(e.target.value));
  render();
  hydrateIcons();
}
