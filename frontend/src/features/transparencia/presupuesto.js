import { esc, fmtM } from '/shared/index.js';
import { reduceMotion } from '../../core/index.js';
import { SECTORES, ANIOS, MONTO, PCT } from './data.js';

const INK = '#1E293B', MUTED = '#475569', GRID = '#E2E8F0';
const nf = (v, d = 1) => v.toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d });

export const totalAnio = (i) => SECTORES.reduce((s, x) => s + MONTO[x.id][i], 0);
export const totalGeneral = [0, 1, 2, 3].reduce((s, i) => s + totalAnio(i), 0);
export const pctTotal = (i) => Math.round(SECTORES.reduce((s, x) => s + MONTO[x.id][i] * PCT[x.id][i], 0) / totalAnio(i));

function tableHtml(caption, heads, rows) {
  return `<table class="w-full min-w-[460px] text-left text-sm"><caption class="sr-only">${esc(caption)}</caption>
    <thead><tr class="border-b border-slate-200 text-muted">${heads.map((h, i) => `<th class="py-2 ${i ? 'text-right' : ''} pr-4 font-semibold">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr class="border-b border-slate-100 ${r.total ? 'bg-mist font-bold' : ''}">${r.cells.map((c, i) => `<td class="py-2 pr-4 ${i ? 'text-right tabular-nums' : 'font-semibold text-ink'}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function onEnterView(el, cb) {
  if (!el || reduceMotion() || !('IntersectionObserver' in window)) {
    cb();
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    cb();
  }, { threshold: 0.22 });
  io.observe(el);
}

export function initGraficos() {
  const hasChart = typeof Chart !== 'undefined';
  const reduce = reduceMotion();
  if (hasChart) {
    Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.color = MUTED;
  }

  // Gráfico A: Inversión por sector y año
  (() => {
    const wrap = document.getElementById('a-wrap'), tableBox = document.getElementById('a-table'), btn = document.getElementById('a-table-btn');
    const legend = document.getElementById('a-legend'), modeBox = document.getElementById('a-mode');
    const note = document.getElementById('a-note'), sub = document.getElementById('a-sub');
    let mode = 'monto', chart = null, drawn = false;
    const hidden = new Set();
    const dataFor = (id) => (mode === 'monto' ? MONTO[id] : MONTO[id].map((v, i) => +(v / totalAnio(i) * 100).toFixed(1)));
    const modes = [['monto', 'S/ millones'], ['pct', '% del total']];

    const renderControls = () => {
      modeBox.innerHTML = modes.map(([k, n]) => `<button type="button" data-m="${k}" aria-pressed="${mode === k}" class="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${mode === k ? 'bg-bosque text-white' : 'text-bosque hover:bg-mist'}">${n}</button>`).join('');
      legend.innerHTML = SECTORES.map((s) => { const off = hidden.has(s.id); return `<li><button type="button" data-s="${s.id}" aria-pressed="${!off}" class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${off ? 'border-slate-200 bg-white text-slate-500' : 'border-slate-300 bg-white text-ink hover:border-bosque'}"><span class="h-3 w-3 rounded-sm" style="background:${off ? '#CBD5E1' : s.color}"></span><span class="${off ? 'line-through' : ''}">${esc(s.nombre)}</span></button></li>`; }).join('');
      sub.textContent = mode === 'monto' ? 'Millones de soles devengados por año' : 'Participación de cada sector en la inversión anual';
      note.textContent = `Total 2023–2026: ${fmtM(totalGeneral)}. Mayor año de inversión: 2025 con ${fmtM(totalAnio(2))}. 2026* es un dato preliminar.`;
    };

    const renderTable = () => {
      const rows = SECTORES.map((s) => ({ cells: [s.nombre, ...MONTO[s.id].map((v) => fmtM(v))] }));
      rows.push({ total: true, cells: ['Total', ...[0, 1, 2, 3].map((i) => fmtM(totalAnio(i)))] });
      tableBox.innerHTML = tableHtml('Inversión ejecutada por sector y año, en millones de soles', ['Sector', ...ANIOS], rows);
    };

    const totalsPlugin = {
      id: 'totals',
      afterDatasetsDraw(c) {
        if (mode !== 'monto') return;
        const { ctx } = c; ctx.save(); ctx.font = '700 12px Inter, sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'center';
        ANIOS.forEach((_, i) => {
          let top = null, sum = 0, x = null;
          c.data.datasets.forEach((ds, k) => { if (!c.isDatasetVisible(k)) return; sum += ds.data[i]; const el = c.getDatasetMeta(k).data[i]; if (el && (top === null || el.y < top)) { top = el.y; x = el.x; } });
          if (top !== null) ctx.fillText(fmtM(sum), x, top - 8);
        });
        ctx.restore();
      }
    };

    const build = () => {
      if (!hasChart) return;
      drawn = true;
      if (chart) chart.destroy();
      chart = new Chart(document.getElementById('chart-a'), {
        type: 'bar',
        data: { labels: ANIOS, datasets: SECTORES.map((s) => ({ label: s.nombre, data: dataFor(s.id), backgroundColor: s.color, borderColor: '#fff', borderWidth: 2, borderSkipped: false, maxBarThickness: 84, hidden: hidden.has(s.id) })) },
        options: {
          responsive: true, maintainAspectRatio: false,
          animation: reduce ? false : { duration: 1050, easing: 'easeOutQuart', delay: (ctx) => (ctx.type === 'data' ? ctx.dataIndex * 110 + ctx.datasetIndex * 35 : 0) },
          layout: { padding: { top: 24 } }, interaction: { mode: 'index', intersect: false },
          plugins: { legend: { display: false }, tooltip: { backgroundColor: INK, padding: 12, titleFont: { weight: '700' }, boxPadding: 4, callbacks: { label: (c) => ` ${c.dataset.label}: ${mode === 'monto' ? fmtM(c.parsed.y) : nf(c.parsed.y, 1) + '%'}`, footer: (items) => (mode === 'monto' ? 'Total: ' + fmtM(items.reduce((s, it) => s + it.parsed.y, 0)) : '') } } },
          scales: { x: { stacked: true, grid: { display: false }, border: { color: '#94A3B8' }, ticks: { color: MUTED, font: { weight: '600' }, maxRotation: 0, autoSkip: false } }, y: { stacked: true, beginAtZero: true, max: mode === 'pct' ? 100 : undefined, grid: { color: GRID }, border: { display: false }, ticks: { callback: (v) => (mode === 'monto' ? v : `${v}%`) }, title: { display: true, text: mode === 'monto' ? 'Millones de soles' : 'Porcentaje del total anual', color: MUTED } } }
        },
        plugins: [totalsPlugin]
      });
    };

    const setTableView = (on) => { wrap.classList.toggle('hidden', on); legend.classList.toggle('hidden', on); modeBox.classList.toggle('hidden', on); tableBox.classList.toggle('hidden', !on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Ver como gráfico' : 'Ver como tabla'; };
    modeBox.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; renderControls(); build(); } });
    legend.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const id = b.dataset.s; hidden.has(id) ? hidden.delete(id) : hidden.add(id); if (hidden.size === SECTORES.length) hidden.delete(id); renderControls(); build(); });
    btn.addEventListener('click', () => setTableView(tableBox.classList.contains('hidden')));
    renderControls(); renderTable();
    if (hasChart) onEnterView(wrap, () => { if (!drawn) build(); });
    else { setTableView(true); btn.classList.add('hidden'); note.textContent = 'No se pudo cargar la librería de gráficos; se muestra la tabla de datos.'; }
  })();

  // Gráfico B: Ejecución (%)
  (() => {
    const sel = document.getElementById('b-sector'), wrap = document.getElementById('b-wrap'), tableBox = document.getElementById('b-table'), btn = document.getElementById('b-table-btn'), note = document.getElementById('b-note');
    let chart = null, cur = 'total', drawn = false, rafId = 0, prog = 1;
    sel.innerHTML = '<option value="total">Todos los sectores</option>' + SECTORES.map((s) => `<option value="${s.id}">${esc(s.nombre)}</option>`).join('');
    const serie = () => (cur === 'total' ? [0, 1, 2, 3].map(pctTotal) : PCT[cur]);
    const color = () => (cur === 'total' ? '#1B4332' : SECTORES.find((s) => s.id === cur).color);
    const nombre = () => (cur === 'total' ? 'Todos los sectores' : SECTORES.find((s) => s.id === cur).nombre);

    const glideAndLabels = {
      id: 'glideAndLabels',
      beforeDatasetsDraw(c) {
        const meta = c.getDatasetMeta(0);
        if (!meta.data.length || prog >= 1) return;
        const x0 = meta.data[0].x - 10;
        const x1 = meta.data[meta.data.length - 1].x + 12;
        c.ctx.save();
        c.ctx.beginPath();
        c.ctx.rect(0, 0, x0 + (x1 - x0) * prog, c.height);
        c.ctx.clip();
      },
      afterDatasetsDraw(c) {
        if (prog < 1) c.ctx.restore();
        const meta = c.getDatasetMeta(0), d = c.data.datasets[0].data, { ctx } = c;
        ctx.save(); ctx.font = '700 12px Inter, sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'center';
        if (meta.data[0] && prog > 0.02) ctx.fillText(`${d[0]}%`, meta.data[0].x, meta.data[0].y - 14);
        const last = d.length - 1;
        if (meta.data[last] && prog >= 0.96) ctx.fillText(`${d[last]}%`, meta.data[last].x, meta.data[last].y - 14);
        ctx.restore();
      }
    };

    const renderMeta = () => {
      const s = serie();
      note.textContent = `${nombre()}: de ${s[0]}% en 2023 a ${s[3]}% en 2026 (preliminar). Mejor año: ${ANIOS[s.indexOf(Math.max(...s))].replace('*', '')} con ${Math.max(...s)}%.`;
      tableBox.innerHTML = tableHtml('Porcentaje de ejecución por año', ['Año', 'Ejecución'], ANIOS.map((a, i) => ({ cells: [a, `${s[i]}%`] })));
      return s;
    };

    const build = () => {
      const s = renderMeta();
      if (!hasChart) return;
      drawn = true;
      cancelAnimationFrame(rafId);
      if (chart) chart.destroy();
      prog = reduce ? 1 : 0;
      chart = new Chart(document.getElementById('chart-b'), {
        type: 'line',
        data: { labels: ANIOS, datasets: [{ label: nombre(), data: s, borderColor: color(), backgroundColor: color(), borderWidth: 3, pointRadius: 6, pointHoverRadius: 8, pointBackgroundColor: color(), pointBorderColor: '#fff', pointBorderWidth: 2, tension: 0 }] },
        options: {
          responsive: true, maintainAspectRatio: false, animation: false,
          layout: { padding: { top: 28, right: 16 } }, interaction: { mode: 'index', intersect: false },
          plugins: { legend: { display: false }, tooltip: { backgroundColor: INK, padding: 12, callbacks: { label: (c) => ` ${c.dataset.label}: ${c.parsed.y}%` } } },
          scales: { x: { grid: { display: false }, border: { color: '#94A3B8' }, ticks: { color: MUTED, font: { weight: '600' }, maxRotation: 0, autoSkip: false } }, y: { min: 70, max: 100, grid: { color: GRID }, border: { display: false }, ticks: { callback: (v) => `${v}%`, stepSize: 10 }, title: { display: true, text: 'Ejecución (% del presupuesto)', color: MUTED } } }
        },
        plugins: [glideAndLabels]
      });
      if (!reduce) {
        const t0 = performance.now(), dur = 1350;
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          prog = 1 - ((1 - p) ** 3);
          chart?.draw();
          if (p < 1) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }
    };

    sel.addEventListener('change', () => { cur = sel.value; build(); });
    btn.addEventListener('click', () => { const on = tableBox.classList.contains('hidden'); wrap.classList.toggle('hidden', on); tableBox.classList.toggle('hidden', !on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Ver como gráfico' : 'Ver como tabla'; });
    renderMeta();
    if (hasChart) onEnterView(wrap, () => { if (!drawn) build(); });
    else { wrap.classList.add('hidden'); tableBox.classList.remove('hidden'); btn.classList.add('hidden'); }
  })();
}
