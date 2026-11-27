import { esc, norm, fmtFecha, chipCls, debounce } from '/shared/index.js';
import { hydrateIcons, initNav, initNewsletter, observeReveals, animateNumber, initMediaModal, bindDialogLightDismiss, initMagnets } from '../../core/index.js';
import { BIO, VALORES, FICHA, FORMACION, EXPERIENCIA, RECONOCIMIENTOS, GALERIA, GAL_CATS, PRENSA, TIPO_CLS } from './data.js';

initNav();

document.getElementById('bio-text').innerHTML = BIO.map((p) => `<p>${esc(p)}</p>`).join('');
document.getElementById('valores').innerHTML = VALORES.map((v, i) => `<li class="ui-item-in inline-flex items-center gap-2 rounded-full bg-bosque px-4 py-2 text-sm font-semibold text-white" style="--d:${i * 55}ms"><span class="h-2 w-2 rounded-full bg-oro-light"></span>${esc(v)}</li>`).join('');
document.getElementById('ficha').innerHTML = FICHA.map((f, i) => `<div class="ui-item-in flex flex-wrap justify-between gap-x-6 gap-y-1 py-3" style="--d:${i * 45}ms"><dt class="font-semibold text-bosque">${esc(f[0])}</dt><dd class="text-right text-ink">${esc(f[1])}</dd></div>`).join('');

const renderTimelineItem = (x, i) => `<li class="fx-timeline-card ui-item-in flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card" style="--d:${i * 55}ms">
  <span class="mt-1 h-3 w-3 shrink-0 rounded-full bg-oro ring-4 ring-amber-100" aria-hidden="true"></span>
  <div><p class="text-xs font-bold uppercase tracking-wider text-territorio">${esc(x.anio)}</p><p class="mt-1 font-display text-lg font-extrabold leading-snug text-bosque">${esc(x.titulo)}</p><p class="text-[15px] text-muted">${esc(x.lugar)}</p></div></li>`;
document.getElementById('formacion-list').innerHTML = FORMACION.map(renderTimelineItem).join('');
document.getElementById('experiencia-list').innerHTML = EXPERIENCIA.map(renderTimelineItem).join('');

function initReconocimientos() {
  const f = document.getElementById('rec-filter'), g = document.getElementById('rec-grid');
  let anio = 'todos';
  const years = ['todos', ...[...new Set(RECONOCIMIENTOS.map((r) => r.anio))].sort()];
  const render = () => {
    f.innerHTML = years.map((y) => `<button type="button" data-y="${y}" aria-pressed="${String(anio) === String(y)}" class="${chipCls(String(anio) === String(y))}">${y === 'todos' ? 'Todos' : y}</button>`).join('');
    const list = RECONOCIMIENTOS.filter((r) => anio === 'todos' || String(r.anio) === String(anio));
    g.innerHTML = list.map((r, i) => `<li class="ui-item-in" style="--d:${Math.min(i * 45, 270)}ms"><article class="flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-7 shadow-card">
      <div class="flex items-center justify-between"><span class="grid h-12 w-12 place-items-center rounded-2xl bg-bosque text-oro-light"><svg class="h-6 w-6" data-icon="award" aria-hidden="true"></svg></span><span class="font-display text-2xl font-extrabold text-oro">${r.anio}</span></div>
      <h3 class="mt-5 font-display text-lg font-extrabold leading-snug text-bosque">${esc(r.nombre)}</h3>
      <p class="mt-1 text-sm font-semibold text-territorio">${esc(r.otorga)}</p>
      <p class="mt-3 flex-1 text-[15px] leading-relaxed text-muted">${esc(r.texto)}</p></article></li>`).join('');
    hydrateIcons(g);
  };
  f.addEventListener('click', (e) => { const b = e.target.closest('[data-y]'); if (b) { anio = b.dataset.y; render(); } });
  render();
}

function initGaleria() {
  const f = document.getElementById('gal-filter'), g = document.getElementById('gal-grid');
  const dlg = document.getElementById('lightbox'), img = document.getElementById('lb-img');
  let cat = 'todos', view = [], idx = 0;

  const scene = (it, eager = false) => `<img src="${esc(it.foto)}" alt="${esc(it.titulo)}" class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="${eager ? 'eager' : 'lazy'}">`;
  const cardBtn = (it, i, eager = false) => `<button type="button" data-i="${i}" class="gal-tile group relative block w-full shrink-0 overflow-hidden rounded-2xl shadow-card" style="aspect-ratio:${it.ratio}" aria-label="Ampliar: ${esc(it.titulo)}">
      ${scene(it, eager)}
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10 text-left text-white"><span class="block text-sm font-bold leading-snug">${esc(it.titulo)}</span><span class="block text-xs text-white/80">${esc(it.lugar)} · ${it.anio}</span></span>
      <span class="absolute inset-0 bg-bosque/0 transition-colors group-hover:bg-bosque/15"></span></button>`;

  const render = () => {
    f.innerHTML = GAL_CATS.map(([id, n]) => `<button type="button" data-c="${id}" aria-pressed="${cat === id}" class="${chipCls(cat === id)}">${n}</button>`).join('');
    view = GALERIA.filter((it) => cat === 'todos' || it.cat === cat);
    if (cat === 'todos') {
      g.className = 'gal-vmarquee mt-10';
      const cols = [[], [], [], []];
      view.forEach((it, i) => cols[i % 4].push([it, i]));
      g.innerHTML = cols.map((col, c) => `<li class="gal-vcol ${c % 2 ? 'is-down' : ''}"><div class="gal-vtrack" style="--dur:${18 + c * 2.5}s">${[...col, ...col].map(([it, i]) => cardBtn(it, i, true)).join('')}</div></li>`).join('');
    } else {
      g.className = 'mt-10 columns-2 gap-4 md:columns-3 lg:columns-4';
      g.innerHTML = view.map((it, i) => `<li class="mb-4 break-inside-avoid">${cardBtn(it, i)}</li>`).join('');
    }
  };
  const show = (i) => {
    idx = (i + view.length) % view.length;
    const it = view[idx];
    img.classList.remove('fx-seam-swap');
    void img.offsetWidth;
    img.classList.add('fx-seam-swap');
    img.innerHTML = scene(it);
    document.getElementById('lb-title').textContent = it.titulo;
    document.getElementById('lb-meta').textContent = `${it.lugar} · ${it.anio}`;
    document.getElementById('lb-count').textContent = `${idx + 1} / ${view.length}`;
  };
  f.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; render(); } });
  g.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { show(+b.dataset.i); dlg.showModal(); } });
  document.getElementById('lb-prev').addEventListener('click', () => show(idx - 1));
  document.getElementById('lb-next').addEventListener('click', () => show(idx + 1));
  document.getElementById('lb-close').addEventListener('click', () => dlg.close());
  bindDialogLightDismiss(dlg);
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  render();
}

function initPrensa() {
  const f = document.getElementById('p-filter'), list = document.getElementById('p-list'), q = document.getElementById('p-q'), count = document.getElementById('p-count');
  let tipo = 'todos';
  const tipos = ['todos', ...new Set(PRENSA.map((p) => p.tipo))];
  const render = () => {
    f.innerHTML = tipos.map((t) => `<button type="button" data-t="${esc(t)}" aria-pressed="${tipo === t}" class="${chipCls(tipo === t)}">${t === 'todos' ? 'Todos' : esc(t)}</button>`).join('');
    const s = norm(q.value.trim());
    const items = PRENSA.filter((p) => (tipo === 'todos' || p.tipo === tipo) && (!s || norm(`${p.titulo} ${p.medio}`).includes(s))).sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (items.length) {
      animateNumber(count, items.length, { suffix: items.length === 1 ? ' publicación' : ' publicaciones', duration: 500 });
    } else {
      count.dataset.currentVal = '0';
      count.textContent = 'Sin resultados';
    }
    list.innerHTML = items.length ? items.map((p, i) => `<li class="ui-item-in" style="--d:${Math.min(i * 35, 245)}ms"><a href="${esc(p.url || '#')}" ${p.externo ? 'target="_blank" rel="noopener noreferrer"' : ''} class="group flex flex-col gap-2 p-5 transition-colors hover:bg-mist sm:flex-row sm:items-center sm:gap-5">
      <span class="shrink-0 text-sm font-semibold text-muted sm:w-40">${esc(fmtFecha(p.fecha))}</span>
      <span class="min-w-0 flex-1"><span class="block font-display text-base font-extrabold leading-snug text-bosque group-hover:underline">${esc(p.titulo)}${p.externo ? ' ↗' : ''}</span><span class="mt-1 block text-sm text-muted">${esc(p.medio)}</span></span>
      <span class="shrink-0 self-start rounded-full px-3 py-1 text-xs font-bold ${TIPO_CLS[p.tipo]}">${esc(p.tipo)}</span></a></li>`).join('')
      : '<li class="p-8 text-center text-muted">No hay publicaciones con ese filtro.</li>';
  };
  f.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { tipo = b.dataset.t; render(); } });
  q.addEventListener('input', debounce(render, 180));
  render();
}

initReconocimientos();
initGaleria();
initPrensa();
initMediaModal();
initMagnets();
observeReveals(document);
initNewsletter();
hydrateIcons();
