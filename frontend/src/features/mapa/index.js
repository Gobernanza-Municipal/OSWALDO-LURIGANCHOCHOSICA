import { esc, norm, fmtM, debounce, throttle } from '/shared/index.js';
import { hydrateIcons, initNav, initNewsletter, reduceMotion, animateMultiNumbers, observeReveals } from '../../core/index.js?v=20261126e';
import { MAP_CATS, MAP_OBRAS } from './map.data.js?v=20261202a';
import { getSectoresList, fmtDevengado } from './map.sectores.js?v=20261127d';
import { createMapEngine } from './map.engine.js?v=20261202c';
import { initVrModal } from './map.vrModal.js?v=20261202a';
import { initCoordPicker } from './map.coords.js?v=20261126e';

initNav();
initVrModal();

const reduce = reduceMotion();
const state = { q: '', sector: 'todos', anio: 'todos', eje: 'todos', vista: 'todos', active: null, activeZone: null };

const selSector = document.getElementById('f-sector');
const selAnio = document.getElementById('f-anio');
const inputQ = document.getElementById('q');
const fEje = document.getElementById('f-eje');
const list = document.getElementById('list');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const zoneBanner = document.getElementById('zone-banner');
const topoBar = document.getElementById('topo-bar');

let coordPicker = { isActive: () => false };

const renderZoneBanner = () => {
  if (!zoneBanner) return;
  const s = getSectoresList().find((x) => x.id === state.activeZone);
  if (!s) { zoneBanner.classList.add('hidden'); zoneBanner.innerHTML = ''; return; }
  zoneBanner.classList.remove('hidden', 'ui-item-in');
  void zoneBanner.offsetWidth;
  zoneBanner.classList.add('ui-item-in');
  zoneBanner.innerHTML = `<div class="flex items-start justify-between gap-2">
    <div>
      <p class="flex items-center gap-1.5 font-display text-sm font-extrabold text-bosque"><span class="h-2.5 w-2.5 rounded-full" style="background:${s.color}"></span>Sector ${esc(s.nombre)} · ${s.obrasCulminadas} obras (${fmtDevengado(s.devengado)})</p>
      <p class="mt-1 text-xs leading-relaxed text-slate-600">${esc(s.localidades)}.</p>
    </div>
    <button type="button" id="zone-close" class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-bosque" aria-label="Cerrar ficha de sector">×</button>
  </div>`;
  zoneBanner.querySelector('#zone-close')?.addEventListener('click', () => {
    state.activeZone = null; state.sector = 'todos'; selSector.value = 'todos';
    engine.setActiveSector(null); renderZoneBanner(); update({ refit: true });
  });
};

const btn3d = document.getElementById('btn-3d'), btn2d = document.getElementById('btn-2d'), btnTopo = document.getElementById('btn-topo');
const togglePill = (b, on) => {
  if (!b) return;
  b.setAttribute('aria-pressed', String(on));
  b.classList.toggle('bg-bosque', on); b.classList.toggle('text-white', on);
  b.classList.toggle('bg-white/95', !on); b.classList.toggle('text-bosque', !on);
};
const syncDimBtns = (on3d) => { togglePill(btn3d, on3d); togglePill(btn2d, !on3d); };

const engine = createMapEngine({
  onSelectObra: (id) => select(id, { fly: true, scrollList: true }),
  onSelectSector: (secId) => {
    state.activeZone = state.activeZone === secId ? null : secId;
    state.sector = state.activeZone || 'todos';
    selSector.value = state.sector;
    engine.setActiveSector(state.activeZone);
    renderZoneBanner();
    update({ refit: !state.activeZone });
    if (state.activeZone) engine.flyToSector(getSectoresList().find((s) => s.id === state.activeZone));
  },
  onSelectTopo: async (tileId) => {
    await engine.flyToTopo(tileId);
    syncDimBtns(true);
    togglePill(btnTopo, true);
    topoBar?.classList.remove('hidden');
  },
  isCoordMode: () => coordPicker.isActive()
});
coordPicker = initCoordPicker(engine.map);

const sectores = [...new Set(MAP_OBRAS.map((o) => o.sector))].sort((a, b) => a.localeCompare(b, 'es'));
selSector.innerHTML = '<option value="todos">Todos los sectores (8)</option>' + sectores.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

const chipMapCls = (on) => 'shrink-0 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ' + (on ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque');

const renderChips = () => {
  const vistaChips = [
    `<button type="button" data-vista="destacados" aria-pressed="${state.vista === 'destacados'}" class="${chipMapCls(state.vista === 'destacados')}">★ 13 Destacados</button>`,
    `<button type="button" data-vista="todos" aria-pressed="${state.vista === 'todos'}" class="${chipMapCls(state.vista === 'todos')}">Catálogo (${MAP_OBRAS.length})</button>`
  ].join('');
  const ejeChips = [['todos', { titulo: 'Todos los ejes', color: '#94A3B8' }], ...Object.entries(MAP_CATS)].map(([id, c]) =>
    `<button type="button" data-eje="${id}" aria-pressed="${state.eje === id}" class="${chipMapCls(state.eje === id)}"><span class="h-2.5 w-2.5 rounded-full ring-2 ring-white/70" style="background:${c.color}"></span>${esc(c.titulo)}</button>`).join('');
  fEje.innerHTML = vistaChips + ejeChips;
};

document.getElementById('legend').innerHTML = '<p class="mb-1.5 font-semibold text-bosque">201 obras · S/ 119,28 M devengado</p><p class="mb-2 text-[11px] text-muted">Obras Públicas al 17/11/2026</p>' +
  Object.values(MAP_CATS).map((c) => `<p class="flex items-center gap-2 py-0.5 text-ink"><span class="h-3 w-3 shrink-0 rounded-full" style="background:${c.color}"></span>${esc(c.titulo)}</p>`).join('');

const filtered = () => {
  const q = norm(state.q.trim());
  return MAP_OBRAS.filter((o) =>
    (state.vista === 'todos' || o.destacado) &&
    (state.eje === 'todos' || o.eje === state.eje) &&
    (state.sector === 'todos' || o.sector === state.sector) &&
    (state.anio === 'todos' || String(o.anio) === String(state.anio)) &&
    (!q || norm(`${o.nombre} ${o.cui || ''} ${o.sector} ${o.ubicacionExacta} ${o.resumen} ${o.ejecutor || ''} ${MAP_CATS[o.eje].titulo}`).includes(q)));
};

const markList = () => {
  list.querySelectorAll('button[data-id]').forEach((b) => {
    const on = +b.dataset.id === state.active;
    b.setAttribute('aria-current', on);
    b.classList.toggle('bg-emerald-50', on);
  });
};

const select = (id, { fly = true, scrollList = false } = {}) => {
  state.active = id;
  const o = MAP_OBRAS.find((x) => x.id === id);
  if (!o) return;
  engine.markers.forEach((m, mid) => m.getElement().classList.toggle('is-active', mid === id));
  if (fly) engine.flyToObra(o, reduce); else engine.openPopup(o);
  markList();
  if (scrollList) list.querySelector(`button[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
};

const renderList = (items) => {
  list.innerHTML = items.map((o) => {
    const c = MAP_CATS[o.eje], on = state.active === o.id;
    const ok = o.estado === 'Entregado' || o.estado === 'Finalizado';
    return `<li class="map-list-item"><button type="button" data-id="${o.id}" aria-current="${on}" style="--c:${c.color}" class="map-list-btn flex w-full items-start gap-3 px-5 py-4 text-left ${on ? 'bg-emerald-50' : 'hover:bg-mist'}">
      <span class="mt-1 h-3.5 w-3.5 shrink-0 rounded-full ring-4 ring-white" style="background:${c.color}"></span>
      <span class="min-w-0 flex-1">
        <span class="block text-[15px] font-semibold leading-snug text-ink">${esc(o.nombre)}</span>
        <span class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted"><svg class="h-3.5 w-3.5 shrink-0" data-icon="map-pin" aria-hidden="true"></svg>${esc(o.sector)} · ${o.anio}${o.cui ? ` · CUI ${esc(o.cui)}` : ''}${o.ejecutor ? ` · ${esc(o.ejecutor)}` : ''}</span>
        <span class="mt-2 flex flex-wrap items-center gap-2 text-xs"><span class="rounded-full px-2.5 py-0.5 font-semibold ${ok ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">${esc(o.estado)}</span><span class="font-semibold text-bosque">${o.conceptoMonto ? esc(o.conceptoMonto) : fmtM(o.inversion)}</span></span>
      </span></button></li>`;
  }).join('');
  hydrateIcons(list);
};

const update = ({ refit = true } = {}) => {
  const items = filtered();
  if (state.active && !items.some((o) => o.id === state.active)) { state.active = null; engine.closePopup(); }
  renderChips(); renderList(items); engine.setMarkers(items, state.active);
  empty.classList.toggle('hidden', items.length > 0);
  const total = items.reduce((s, o) => s + (o.inversion || 0), 0);
  if (items.length) animateMultiNumbers(count, [items.length, total], ([n, inv]) => `${Math.round(n)} ${Math.round(n) === 1 ? 'ficha' : 'fichas'} · ${fmtM(inv)} ref.`, 450);
  else { count._prevNums = [0, 0]; count.textContent = 'Sin resultados'; }
  if (refit) engine.fit(items);
  try {
    const p = new URLSearchParams();
    if (state.eje !== 'todos') p.set('eje', state.eje);
    if (state.anio !== 'todos') p.set('anio', state.anio);
    if (state.sector !== 'todos') p.set('sector', state.sector);
    if (state.active) p.set('obra', String(state.active));
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
  } catch {}
};

const panel = document.getElementById('panel'), wrap = document.getElementById('map-wrap');
const tabL = document.getElementById('tab-lista'), tabM = document.getElementById('tab-mapa');
const setTab = (t) => {
  const isMap = t === 'mapa';
  panel.classList.toggle('m-hide', isMap); wrap.classList.toggle('m-hide', !isMap);
  [[tabL, !isMap], [tabM, isMap]].forEach(([b, on]) => {
    b.setAttribute('aria-selected', on);
    b.className = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ' + (on ? 'bg-bosque text-white' : 'bg-mist text-bosque');
  });
  if (isMap) setTimeout(() => engine.map.resize(), 60);
};

btn3d?.addEventListener('click', async () => {
  btn3d.disabled = true;
  const orig = btn3d.textContent;
  btn3d.textContent = 'Cargando 3D…';
  try {
    const on = await engine.set3D(true);
    syncDimBtns(on);
    if (on) topoBar?.classList.remove('hidden');
  }
  finally { btn3d.textContent = orig; btn3d.disabled = false; }
});
btn2d?.addEventListener('click', async () => {
  syncDimBtns(await engine.set3D(false));
  topoBar?.classList.add('hidden');
});

btnTopo?.addEventListener('click', async () => {
  btnTopo.disabled = true;
  try {
    const wasHidden = topoBar?.classList.contains('hidden');
    if (wasHidden) {
      await engine.flyToTopo();
      syncDimBtns(true);
      togglePill(btnTopo, true);
      topoBar?.classList.remove('hidden');
    } else {
      const on = await engine.toggleTopo();
      togglePill(btnTopo, on);
      topoBar?.classList.toggle('hidden', !on);
    }
  } finally { btnTopo.disabled = false; }
});

topoBar?.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-topo-id]');
  if (!b) return;
  const tid = b.dataset.topoId === 'all' ? null : b.dataset.topoId;
  await engine.flyToTopo(tid);
  syncDimBtns(true);
});

document.getElementById('btn-trazado')?.addEventListener('click', (e) => {
  const on = engine.toggleTrazado();
  togglePill(e.currentTarget, on);
  e.currentTarget.textContent = on ? 'Ocultar Trazado' : 'Mostrar Trazado';
  if (!on) { const bSec = document.getElementById('btn-sectores'); if (bSec) { togglePill(bSec, false); bSec.textContent = 'Ver Sectores (8)'; } }
});
document.getElementById('btn-sectores')?.addEventListener('click', (e) => {
  const on = engine.toggleSectores();
  togglePill(e.currentTarget, on);
  e.currentTarget.textContent = on ? 'Ocultar Sectores (8)' : 'Ver Sectores (8)';
  if (on) { const bTrz = document.getElementById('btn-trazado'); if (bTrz) { togglePill(bTrz, true); bTrz.textContent = 'Ocultar Trazado'; } }
});
document.getElementById('btn-nombres')?.addEventListener('click', (e) => {
  const on = engine.toggleNames();
  togglePill(e.currentTarget, on);
  e.currentTarget.textContent = on ? 'Ocultar Nombres' : 'Mostrar Nombres';
});
document.getElementById('btn-ambient')?.addEventListener('click', (e) => {
  const on = engine.toggleAmbient();
  togglePill(e.currentTarget, on);
  e.currentTarget.textContent = on ? '🚗 Tráfico y Aves: Sí' : '🚗 Tráfico y Aves: No';
});

inputQ.addEventListener('input', debounce(() => { state.q = inputQ.value; update(); }, 200));
selSector.addEventListener('change', () => { state.sector = selSector.value; state.activeZone = state.sector === 'todos' ? null : state.sector; engine.setActiveSector(state.activeZone); renderZoneBanner(); update(); });
selAnio.addEventListener('change', () => { state.anio = selAnio.value; update(); });
fEje.addEventListener('click', (e) => {
  const bV = e.target.closest('[data-vista]'); if (bV) { state.vista = bV.dataset.vista; update(); return; }
  const bE = e.target.closest('[data-eje]'); if (bE) { state.eje = bE.dataset.eje; update(); }
});
document.getElementById('reset').addEventListener('click', () => {
  Object.assign(state, { q: '', sector: 'todos', anio: 'todos', eje: 'todos', vista: 'todos', active: null, activeZone: null });
  inputQ.value = ''; selSector.value = 'todos'; selAnio.value = 'todos';
  engine.closePopup(); engine.setActiveSector(null); renderZoneBanner(); update();
});
document.getElementById('recenter')?.addEventListener('click', () => engine.fit(filtered()));
document.getElementById('btn-orbit')?.addEventListener('click', (e) => {
  const on = engine.toggleOrbit();
  e.currentTarget.textContent = on ? 'Detener 360°' : 'Orbitar 360°';
  e.currentTarget.classList.toggle('btn-orbit-active', on);
});
list.addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (b) { setTab('mapa'); select(+b.dataset.id, { fly: true }); } });
tabL.addEventListener('click', () => setTab('lista')); tabM.addEventListener('click', () => setTab('mapa'));
setTab('lista');

let initialObraId = null;
try {
  const p = new URLSearchParams(location.search);
  if (MAP_CATS[p.get('eje')]) state.eje = p.get('eje');
  if (['2023', '2024', '2025', '2026'].includes(p.get('anio'))) { state.anio = p.get('anio'); selAnio.value = state.anio; }
  if (p.get('sector') && sectores.includes(p.get('sector'))) { state.sector = p.get('sector'); selSector.value = state.sector; }
  if (p.get('vista') === 'destacados') state.vista = 'destacados';
  if (p.get('cui')) { const byCui = MAP_OBRAS.find((x) => String(x.cui) === String(p.get('cui'))); if (byCui) initialObraId = byCui.id; }
  else if (p.get('obra')) { const byId = MAP_OBRAS.find((x) => x.id === +p.get('obra')); if (byId) initialObraId = byId.id; }
} catch {}

update({ refit: !initialObraId });
if (initialObraId) { setTab('mapa'); setTimeout(() => select(initialObraId, { fly: true, scrollList: true }), 250); }
observeReveals(document);
window.addEventListener('resize', throttle(() => engine.map.resize(), 150));
initNewsletter();
hydrateIcons();
