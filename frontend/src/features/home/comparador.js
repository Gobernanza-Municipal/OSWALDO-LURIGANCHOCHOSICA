import { esc } from '/shared/index.js';
import { animateNumber } from '../../core/index.js';
import { HOME_OBRAS } from './data.js';

function animateStatValue(dd, rawText) {
  const m = String(rawText).match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) { dd.textContent = rawText; return; }
  const prefix = m[1];
  const numStr = m[2].replace(/,/g, '');
  const suffix = m[3];
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  animateNumber(dd, parseFloat(numStr), { prefix, suffix, decimals, duration: 800, from: 0 });
}

export function initComparador() {
  const tabs = document.getElementById('cmp-tabs');
  const before = document.getElementById('cmp-before');
  const after = document.getElementById('cmp-after');
  const range = document.getElementById('cmp-range');
  const handle = document.getElementById('cmp-handle');
  if (!tabs || !before || !after || !range || !handle) return;

  let current = 0;

  const setPos = (v) => {
    before.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    handle.style.left = `${v}%`;
    range.setAttribute('aria-valuetext', `Mostrando ${Math.round(v)}% del estado anterior`);
  };

  const select = (i) => {
    current = i;
    const o = HOME_OBRAS[i];
    const cmpWrap = document.getElementById('cmp');
    if (cmpWrap) {
      cmpWrap.classList.remove('fx-seam-swap');
      void cmpWrap.offsetWidth;
      cmpWrap.classList.add('fx-seam-swap');
    }
    before.innerHTML = `<img src="${esc(o.fotoAntes)}" alt="Antes: ${esc(o.nombre)}" class="h-full w-full object-cover">`;
    after.innerHTML = `<img src="${esc(o.fotoAhora)}" alt="Ahora: ${esc(o.nombre)}" class="h-full w-full object-cover">`;
    const nameEl = document.getElementById('cmp-name');
    nameEl.textContent = o.nombre;
    nameEl.classList.remove('ui-item-in'); void nameEl.offsetWidth; nameEl.classList.add('ui-item-in');
    document.getElementById('cmp-place').textContent = o.lugar;
    document.getElementById('cmp-caption').textContent = o.caption;
    const statsEl = document.getElementById('cmp-stats');
    statsEl.innerHTML = o.stats.map((s) => `
      <div class="rounded-2xl bg-white/10 px-4 py-3">
        <dd class="font-display text-2xl font-extrabold text-white num-live"></dd>
        <dt class="text-sm text-white/75">${esc(s[1])}</dt>
      </div>`).join('');
    statsEl.querySelectorAll('dd').forEach((dd, idx) => animateStatValue(dd, o.stats[idx][0]));

    tabs.querySelectorAll('[role=tab]').forEach((b, k) => {
      const on = k === i;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      b.className = 'rounded-full px-5 py-2.5 text-sm font-semibold transition-colors border ' +
        (on ? 'bg-bosque text-white border-bosque' : 'bg-white text-bosque border-slate-300 hover:border-bosque');
    });
    range.value = 50;
    setPos(50);
  };

  tabs.innerHTML = HOME_OBRAS.map((o, i) => `<button type="button" role="tab" aria-selected="false" data-i="${i}">${esc(o.eje)}</button>`).join('');
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[role=tab]'); if (b) select(+b.dataset.i); });
  tabs.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const n = HOME_OBRAS.length;
    const next = (current + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
    select(next);
    tabs.children[next].focus();
  });
  range.addEventListener('input', () => setPos(+range.value));
  select(0);
}
