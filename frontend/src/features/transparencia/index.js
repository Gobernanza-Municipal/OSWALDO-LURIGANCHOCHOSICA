import { esc, norm, chipCls, debounce } from '/shared/index.js';
import { hydrateIcons, initNav, initNewsletter, observeReveals, animateNumber, initMagnets } from '../../core/index.js';
import { DOCS, FUENTES, GLOSARIO } from './data.js';
import { initGraficos, totalGeneral, pctTotal } from './presupuesto.js?v=202606';

initNav();

animateNumber(document.getElementById('h-total'), Math.round(totalGeneral), { prefix: 'S/ ', suffix: ' M', duration: 1100, from: 0 });
animateNumber(document.getElementById('h-pct'), pctTotal(3), { suffix: '%', duration: 1000, from: 0 });
animateNumber(document.getElementById('h-docs'), DOCS.filter((d) => d.estado === 'Disponible').length, { duration: 900, from: 0 });

initGraficos();

function initDocumentos() {
  const list = document.getElementById('d-list'), f = document.getElementById('d-filter'), q = document.getElementById('d-q'), count = document.getElementById('d-count'), dest = document.getElementById('doc-destacado');
  let tipo = 'todos';
  const tipos = ['todos', ...new Set(DOCS.filter((d) => !d.destacado).map((d) => d.tipo))];
  const meta = (d) => [d.anio, d.paginas ? `${d.paginas} páginas` : null, d.tamano ? `PDF · ${d.tamano}` : 'PDF'].filter(Boolean).join(' · ');
  const btnHtml = (d, big, onDark) => (d.estado === 'Disponible'
    ? `<a href="${esc(d.href)}" download class="inline-flex items-center gap-2 rounded-full ${onDark ? 'bg-oro-light text-bosque hover:bg-white' : 'bg-bosque text-white hover:bg-territorio'} ${big ? 'px-6 py-3' : 'px-4 py-2'} text-sm font-semibold transition-colors" aria-label="Descargar PDF: ${esc(d.titulo)}"><svg class="h-4 w-4" data-icon="download" aria-hidden="true"></svg>Descargar</a>`
    : `<span class="inline-flex items-center gap-2 rounded-full bg-amber-100 ${big ? 'px-6 py-3' : 'px-4 py-2'} text-sm font-semibold text-amber-900"><svg class="h-4 w-4" data-icon="clock" aria-hidden="true"></svg>${esc(d.estado)}</span>`);

  const feat = DOCS.find((d) => d.destacado);
  dest.innerHTML = `<article class="grid items-center gap-6 rounded-3xl bg-bosque p-7 text-white shadow-soft sm:p-10 lg:grid-cols-12">
    <div class="lg:col-span-8"><p class="text-xs font-bold uppercase tracking-[0.18em] text-oro-light">Documento destacado</p>
      <h3 class="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">${esc(feat.titulo)}</h3>
      <p class="mt-3 max-w-2xl text-white/85">${esc(feat.resumen)}</p></div>
    <div class="lg:col-span-4 lg:justify-self-end">${btnHtml(feat, true, true)}<p class="mt-3 text-xs text-white/70">Documento oficial de rendición de cuentas.</p></div></article>`;

  const render = () => {
    f.innerHTML = tipos.map((t) => `<button type="button" data-t="${esc(t)}" aria-pressed="${tipo === t}" class="${chipCls(tipo === t)}">${t === 'todos' ? 'Todos' : esc(t)}</button>`).join('');
    const s = norm(q.value.trim());
    const items = DOCS.filter((d) => !d.destacado && (tipo === 'todos' || d.tipo === tipo) && (!s || norm(`${d.titulo} ${d.anio} ${d.tipo}`).includes(s))).sort((a, b) => b.anio - a.anio || a.titulo.localeCompare(b.titulo, 'es'));
    if (items.length) {
      animateNumber(count, items.length, { suffix: items.length === 1 ? ' documento' : ' documentos', duration: 500 });
    } else {
      count.dataset.currentVal = '0';
      count.textContent = 'Sin resultados';
    }
    list.innerHTML = items.length ? items.map((d, i) => `<li class="ui-item-in flex flex-col gap-4 p-5 sm:flex-row sm:items-center" style="--d:${Math.min(i * 40, 280)}ms">
      <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-700" aria-hidden="true"><svg class="h-6 w-6" data-icon="file" aria-hidden="true"></svg></span>
      <div class="min-w-0 flex-1"><p class="text-xs font-bold uppercase tracking-wider text-territorio">${esc(d.tipo)}</p><h3 class="mt-0.5 font-display text-base font-extrabold leading-snug text-bosque">${esc(d.titulo)}</h3><p class="mt-1 text-sm text-muted">${esc(meta(d))}</p></div>
      <div class="shrink-0">${btnHtml(d, false)}</div></li>`).join('') : '<li class="p-8 text-center text-muted">No hay documentos con ese filtro.</li>';
    hydrateIcons(list);
    hydrateIcons(dest);
  };
  f.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { tipo = b.dataset.t; render(); } });
  q.addEventListener('input', debounce(render, 180));
  render();
}

const fuGrid = document.getElementById('fu-grid');
fuGrid.innerHTML = FUENTES.map((s, i) => `<li class="reveal" style="transition-delay:${i * 70}ms"><article class="flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-card">
  <span class="grid h-12 w-12 place-items-center rounded-2xl bg-bosque text-oro-light"><svg class="h-6 w-6" data-icon="external" aria-hidden="true"></svg></span>
  <h3 class="mt-5 font-display text-lg font-extrabold leading-snug text-bosque">${esc(s.nombre)}</h3>
  <p class="mt-2 flex-1 text-[15px] leading-relaxed text-muted">${esc(s.texto)}</p>
  ${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-territorio hover:underline">${esc(s.cta)} <svg class="h-4 w-4" data-icon="arrow-right" aria-hidden="true"></svg></a>` : '<p class="mt-5 text-sm text-muted">Búscalo en gob.pe por su nombre.</p>'}
</article></li>`).join('');

const glosarioEl = document.getElementById('glosario');
glosarioEl.innerHTML = GLOSARIO.map(([t, d], i) => {
  const open = i === 0;
  return `<article class="glosario-card cursor-pointer rounded-2xl border border-slate-200 bg-white shadow-card ${open ? 'is-open' : ''}" data-spin="${open ? 45 : 0}">
    <button type="button" class="glosario-trigger flex w-full items-center justify-between gap-4 p-5 text-left font-display text-base font-extrabold text-bosque" aria-expanded="${open}">
      <span>${esc(t)}</span>
      <svg class="glosario-cross h-5 w-5 shrink-0" style="transform:rotate(${open ? 45 : 0}deg);transition:transform 0.42s cubic-bezier(0.22,1,0.36,1)" data-icon="plus" aria-hidden="true"></svg>
    </button>
    <div class="glosario-panel" style="display:grid;grid-template-rows:${open ? '1fr' : '0fr'};opacity:${open ? 1 : 0};transition:grid-template-rows 0.35s cubic-bezier(0.22,1,0.36,1),opacity 0.25s ease">
      <div class="glosario-inner" style="overflow:hidden;min-height:0"><p class="px-5 pb-5 text-[15px] leading-relaxed text-muted">${esc(d)}</p></div>
    </div>
  </article>`;
}).join('');

glosarioEl.addEventListener('click', (e) => {
  const card = e.target.closest('.glosario-card');
  if (!card) return;
  const wasOpen = card.classList.contains('is-open');
  const setCardState = (el, open) => {
    const icon = el.querySelector('.glosario-cross');
    const panel = el.querySelector('.glosario-panel');
    const next = (Number(el.dataset.spin) || 0) + (open ? 225 : 135);
    el.dataset.spin = String(next);
    el.classList.toggle('is-open', open);
    el.querySelector('.glosario-trigger')?.setAttribute('aria-expanded', String(open));
    if (panel) {
      panel.style.gridTemplateRows = open ? '1fr' : '0fr';
      panel.style.opacity = open ? '1' : '0';
    }
    if (icon) icon.style.transform = `rotate(${next}deg)`;
  };
  if (!wasOpen) {
    glosarioEl.querySelectorAll('.glosario-card.is-open').forEach((other) => { if (other !== card) setCardState(other, false); });
  }
  setCardState(card, !wasOpen);
});

initDocumentos();
initMagnets();
observeReveals(document);
initNewsletter();
hydrateIcons();
