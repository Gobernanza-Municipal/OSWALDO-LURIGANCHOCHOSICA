import { esc } from '/shared/index.js';
import { reduceMotion } from '../../core/index.js';
import { YEARS, SERIES } from './data.js';

export function initServiciosChart() {
  const tabs = document.getElementById('serv-tabs');
  const chart = document.getElementById('serv-chart');
  const tbody = document.getElementById('serv-tbody');
  const tableWrap = document.getElementById('serv-table-wrap');
  const tableBtn = document.getElementById('serv-table-btn');
  if (!tabs || !chart) return;

  const reduce = reduceMotion();
  let cur = 'tramites';
  tabs.innerHTML = Object.entries(SERIES).map(([k, s]) => `<button type="button" role="tab" data-k="${k}" aria-selected="false">${esc(s.tab)}</button>`).join('');
  const tabCls = (on) => 'rounded-full border px-4 py-2 text-sm font-semibold transition-colors ' + (on ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque');

  const draw = () => {
    const s = SERIES[cur];
    tabs.querySelectorAll('[role=tab]').forEach((b) => { const on = b.dataset.k === cur; b.setAttribute('aria-selected', on); b.className = tabCls(on); b.tabIndex = on ? 0 : -1; });
    document.getElementById('serv-title-chart').textContent = s.titulo;
    document.getElementById('serv-sub').textContent = s.sub;
    document.getElementById('serv-th').textContent = s.titulo;
    document.getElementById('serv-summary').textContent = s.frase(s.fmt(s.vals[0]), s.fmt(s.vals[3]));
    tbody.innerHTML = YEARS.map((y, i) => `<tr class="border-b border-slate-100"><td class="py-2 pr-4 font-semibold text-ink">${y}</td><td class="py-2 text-ink">${esc(s.fmt(s.vals[i]))}</td></tr>`).join('');

    const ticks = [];
    for (let v = 0; v <= s.max; v += s.step) ticks.push(v);
    const last = s.vals.length - 1;
    chart.innerHTML = `
      <div class="absolute inset-x-0 bottom-7 top-6">
        ${ticks.map((v) => `<div class="absolute inset-x-0 flex items-center" style="bottom:${(v / s.max) * 100}%;transform:translateY(50%)"><span class="w-10 pr-2 text-right text-[11px] text-muted">${v.toLocaleString('es-PE')}</span><span class="ml-2 h-px flex-1 ${v === 0 ? 'bg-slate-400' : 'bg-slate-200'}"></span></div>`).join('')}
        <div class="absolute inset-y-0 left-12 right-0 flex items-end justify-around gap-3 sm:gap-6">
          ${s.vals.map((v, i) => `
            <div class="relative flex h-full w-full max-w-[84px] items-end justify-center">
              ${(i === 0 || i === last) ? `<span class="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-ink" style="bottom:calc(${(v / s.max) * 100}% + 6px)">${esc(s.fmt(v))}</span>` : ''}
              <button type="button" class="bar w-full max-w-[56px] rounded-t-[4px] ${i === last ? 'bg-bosque' : 'bg-territorio-light'}" data-i="${i}" style="height:${(v / s.max) * 100}%;transform-origin:bottom center;transform:scaleY(${reduce ? 1 : 0});transition:transform .68s cubic-bezier(.23,1,.32,1) ${i * 60}ms" aria-label="${YEARS[i]}: ${esc(s.fmt(v))}"></button>
            </div>`).join('')}
        </div>
      </div>
      <div class="absolute inset-x-0 bottom-0 flex h-6 justify-around gap-3 pl-12 sm:gap-6" aria-hidden="true">
        ${YEARS.map((y) => `<span class="w-full max-w-[84px] text-center text-xs font-semibold text-muted">${y}</span>`).join('')}
      </div>
      <div id="serv-tip" class="pointer-events-none absolute z-10 hidden whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white shadow-lg"></div>`;
    if (!reduce) requestAnimationFrame(() => requestAnimationFrame(() => chart.querySelectorAll('.bar').forEach((b) => { b.style.transform = 'scaleY(1)'; })));
  };

  const tip = () => document.getElementById('serv-tip');
  const showTip = (b) => {
    const s = SERIES[cur], t = tip(), i = +b.dataset.i;
    t.textContent = `${YEARS[i]} · ${s.fmt(s.vals[i])}`;
    t.classList.remove('hidden');
    const cr = chart.getBoundingClientRect(), br = b.getBoundingClientRect();
    t.style.left = `${Math.max(0, Math.min(cr.width - t.offsetWidth, br.left - cr.left + br.width / 2 - t.offsetWidth / 2))}px`;
    t.style.top = `${Math.max(0, br.top - cr.top - t.offsetHeight - 8)}px`;
  };

  chart.addEventListener('mouseover', (e) => { const b = e.target.closest('.bar'); if (b) showTip(b); });
  chart.addEventListener('focusin', (e) => { const b = e.target.closest('.bar'); if (b) showTip(b); });
  chart.addEventListener('mouseout', (e) => { if (e.target.closest('.bar')) tip()?.classList.add('hidden'); });
  chart.addEventListener('focusout', () => tip()?.classList.add('hidden'));
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) { cur = b.dataset.k; draw(); } });
  tabs.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const keys = Object.keys(SERIES), i = keys.indexOf(cur);
    cur = keys[(i + (e.key === 'ArrowRight' ? 1 : keys.length - 1)) % keys.length];
    draw();
    tabs.querySelector(`[data-k="${cur}"]`).focus();
  });
  tableBtn.addEventListener('click', () => {
    const on = tableWrap.classList.toggle('hidden') === false;
    chart.classList.toggle('hidden', on);
    tableBtn.setAttribute('aria-pressed', on);
    tableBtn.textContent = on ? 'Ver como gráfico' : 'Ver como tabla';
  });
  draw();
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { draw(); io.disconnect(); } }, { threshold: 0.4 });
  io.observe(chart);
}
