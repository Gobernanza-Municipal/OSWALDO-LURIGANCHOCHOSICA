import { esc } from '/shared/index.js';
import { hydrateIcons, initNav, initNewsletter, observeReveals, initCounters, initMagnets } from '../../core/index.js';
import { PILARES, CAPAS, IA_USOS, NIVEL_CLS, RUTA } from './data.js';
import { initServiciosChart } from './serviciosChart.js';

initNav();
initCounters();
initMagnets();

function initPilares() {
  const g = document.getElementById('pilares-grid');
  if (!g) return;
  g.innerHTML = PILARES.map((p, i) => `
    <li class="reveal" style="transition-delay:${(i % 2) * 90}ms">
      <article class="flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-7 shadow-card sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <span class="grid h-14 w-14 place-items-center rounded-2xl bg-bosque text-oro-light"><svg class="h-7 w-7" data-icon="${p.icono}" aria-hidden="true"></svg></span>
          <p class="text-right"><span class="block font-display text-3xl font-extrabold text-bosque">${esc(p.dato[0])}</span><span class="block max-w-[10rem] text-xs leading-snug text-muted">${esc(p.dato[1])}</span></p>
        </div>
        <p class="mt-6 text-sm font-semibold uppercase tracking-wider text-territorio">${esc(p.pregunta)}</p>
        <h3 class="mt-1 font-display text-xl font-extrabold text-bosque">${esc(p.titulo)}</h3>
        <p class="mt-3 text-[15px] leading-relaxed text-muted">${esc(p.texto)}</p>
      </article>
    </li>`).join('');
  hydrateIcons(g);
  observeReveals(g);
}

function initCapas() {
  const box = document.getElementById('capas');
  const info = document.getElementById('capa-info');
  if (!box || !info) return;
  const on = new Set(CAPAS.map((c) => c.id));
  const cls = (a) => 'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ' + (a ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-muted line-through decoration-slate-400');
  const render = () => {
    box.innerHTML = CAPAS.map((c) => `<button type="button" data-id="${c.id}" aria-pressed="${on.has(c.id)}" class="${cls(on.has(c.id))}"><span class="h-2.5 w-2.5 rounded-full ring-2 ring-white/70" style="background:${c.color}"></span>${esc(c.nombre)}</button>`).join('');
    document.querySelectorAll('#geo-svg [data-capa]').forEach((g) => { g.style.opacity = on.has(g.dataset.capa) ? 1 : 0; g.style.transition = 'opacity .3s'; });
    const act = CAPAS.filter((c) => on.has(c.id));
    info.textContent = act.length ? act.map((c) => c.info).join(' ') : 'Activa al menos una capa para ver la información en el esquema.';
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; on.has(b.dataset.id) ? on.delete(b.dataset.id) : on.add(b.dataset.id); render(); });
  render();
}

function initIAyRuta() {
  const g = document.getElementById('ia-grid');
  if (g) {
    g.innerHTML = IA_USOS.map((u, i) => `
      <li class="reveal" style="transition-delay:${(i % 2) * 80}ms"><article class="flex h-full flex-col rounded-3xl border border-slate-100 bg-white p-6 shadow-card">
        <span class="self-start rounded-full px-3 py-1 text-xs font-bold ${NIVEL_CLS[u.nivel]}">${esc(u.nivel)}</span>
        <h3 class="mt-4 font-display text-lg font-extrabold leading-snug text-bosque">${esc(u.titulo)}</h3>
        <p class="mt-2 text-[15px] leading-relaxed text-muted">${esc(u.texto)}</p>
      </article></li>`).join('');
    observeReveals(g);
  }

  const tabs = document.getElementById('ruta-tabs');
  const panel = document.getElementById('ruta-panel');
  if (!tabs || !panel) return;
  let cur = 'consolidar';
  const cls = (a) => 'rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ' + (a ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque');
  const render = () => {
    const r = RUTA.find((x) => x.id === cur);
    tabs.innerHTML = RUTA.map((x) => `<button type="button" role="tab" data-id="${x.id}" aria-selected="${x.id === cur}" tabindex="${x.id === cur ? 0 : -1}" class="${cls(x.id === cur)}">${esc(x.tab)} <span class="font-normal opacity-80">· ${esc(x.plazo)}</span></button>`).join('');
    panel.classList.remove('fx-seam-swap');
    void panel.offsetWidth;
    panel.classList.add('fx-seam-swap');
    panel.innerHTML = r.items.map((it, i) => `<article class="ui-item-in rounded-3xl border border-slate-100 bg-white p-6 shadow-card" style="--d:${i * 70}ms"><span class="grid h-9 w-9 place-items-center rounded-full bg-bosque font-display font-extrabold text-oro-light">${i + 1}</span><h3 class="mt-4 font-display text-lg font-extrabold text-bosque">${esc(it[0])}</h3><p class="mt-2 text-[15px] leading-relaxed text-muted">${esc(it[1])}</p></article>`).join('');
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) { cur = b.dataset.id; render(); } });
  tabs.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = RUTA.findIndex((x) => x.id === cur);
    cur = RUTA[(i + (e.key === 'ArrowRight' ? 1 : RUTA.length - 1)) % RUTA.length].id;
    render();
    tabs.querySelector(`[data-id="${cur}"]`).focus();
  });
  render();
}

initPilares();
initServiciosChart();
initCapas();
initIAyRuta();
observeReveals(document);
initNewsletter();
hydrateIcons();
