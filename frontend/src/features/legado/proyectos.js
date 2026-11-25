import { esc, fmtM, chipCls, EJES_CATALOGO } from '/shared/index.js';
import { hydrateIcons, animateMultiNumbers } from '../../core/index.js';
import { PROYECTOS_LEGADO } from './data.js';

export function initProyectos() {
  const fAnio = document.getElementById('f-anio');
  const fEje = document.getElementById('f-eje');
  const grid = document.getElementById('proy-grid');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  if (!fAnio || !fEje || !grid) return;

  const state = { anio: 'todos', eje: 'todos' };
  const findEje = (id) => EJES_CATALOGO.find((e) => e.id === id);
  const anios = ['todos', 2023, 2024, 2025, 2026];
  const ejes = [{ id: 'todos', titulo: 'Todos' }, ...EJES_CATALOGO];

  const chips = () => {
    fAnio.innerHTML = anios.map((a) => `<button type="button" data-anio="${a}" aria-pressed="${String(state.anio) === String(a)}" class="${chipCls(String(state.anio) === String(a))}">${a === 'todos' ? 'Todos' : a}</button>`).join('');
    fEje.innerHTML = ejes.map((e) => `<button type="button" data-eje="${e.id}" aria-pressed="${state.eje === e.id}" class="${chipCls(state.eje === e.id)}">${esc(e.titulo)}</button>`).join('');
  };

  const card = (p, idx) => {
    const e = findEje(p.eje);
    const ok = p.estado === 'Entregado';
    return `<li class="ui-item-in" style="--d:${Math.min(idx * 40, 320)}ms"><article class="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <div class="relative h-48 overflow-hidden" style="background:linear-gradient(135deg, ${e.tono[0]}, ${e.tono[1]})">
        ${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" class="h-full w-full object-cover" loading="lazy">` : `<svg class="absolute -right-4 -bottom-4 h-40 w-40 text-white/15" data-icon="${e.icono}" aria-hidden="true"></svg>`}
        <span class="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-bosque shadow-sm">${p.anio}</span>
        <span class="absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${ok ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">${esc(p.estado)}</span>
      </div>
      <div class="flex flex-1 flex-col p-6">
        <p class="text-xs font-semibold uppercase tracking-wider text-territorio">${esc(e.titulo)}</p>
        <h3 class="mt-2 font-display text-lg font-extrabold leading-snug text-bosque">${esc(p.nombre)}</h3>
        <p class="mt-2 flex items-center gap-1.5 text-sm text-muted"><svg class="h-4 w-4 shrink-0" data-icon="map-pin" aria-hidden="true"></svg>${esc(p.lugar)}</p>
        <dl class="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
          <div><dt class="text-xs text-muted">Inversión</dt><dd class="font-display font-extrabold text-bosque">${fmtM(p.inversion)}</dd></div>
          <div><dt class="text-xs text-muted">Beneficiarios</dt><dd class="font-display font-extrabold text-bosque">${esc(p.benef)}</dd></div>
        </dl>
      </div></article></li>`;
  };

  const render = () => {
    chips();
    const list = PROYECTOS_LEGADO.filter((p) => (state.anio === 'todos' || String(p.anio) === String(state.anio)) && (state.eje === 'todos' || p.eje === state.eje));
    grid.innerHTML = list.map(card).join('');
    empty.classList.toggle('hidden', list.length > 0);
    const total = list.reduce((s, p) => s + p.inversion, 0);
    if (list.length) {
      animateMultiNumbers(count, [list.length, total], ([n, inv]) => {
        const r = Math.round(n);
        return `Mostrando ${r} ${r === 1 ? 'proyecto' : 'proyectos'} · ${fmtM(inv)}`;
      }, 650);
    } else {
      count._prevNums = [0, 0];
      count.textContent = 'Sin resultados';
    }
    hydrateIcons(grid);
    try {
      const params = new URLSearchParams();
      if (state.eje !== 'todos') params.set('eje', state.eje);
      if (state.anio !== 'todos') params.set('anio', state.anio);
      history.replaceState(null, '', params.toString() ? `?${params}` : location.pathname);
    } catch {}
  };

  fAnio.addEventListener('click', (e) => { const b = e.target.closest('[data-anio]'); if (b) { state.anio = b.dataset.anio; render(); } });
  fEje.addEventListener('click', (e) => { const b = e.target.closest('[data-eje]'); if (b) { state.eje = b.dataset.eje; render(); } });
  document.getElementById('reset-btn')?.addEventListener('click', () => { state.anio = 'todos'; state.eje = 'todos'; render(); });

  document.addEventListener('click', (e) => {
    const bE = e.target.closest('[data-filtrar-eje]');
    const bA = e.target.closest('[data-filtrar-anio]');
    if (!bE && !bA) return;
    if (bE) { state.eje = bE.dataset.filtrarEje; state.anio = 'todos'; }
    if (bA) { state.anio = bA.dataset.filtrarAnio; state.eje = 'todos'; }
    render();
    document.getElementById('proyectos')?.scrollIntoView({ behavior: 'smooth' });
  });

  try {
    const params = new URLSearchParams(location.search);
    if (findEje(params.get('eje'))) state.eje = params.get('eje');
    if (['2023', '2024', '2025', '2026'].includes(params.get('anio'))) state.anio = params.get('anio');
  } catch {}
  render();
}
