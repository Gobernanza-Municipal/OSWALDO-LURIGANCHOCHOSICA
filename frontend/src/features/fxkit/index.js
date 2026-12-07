/**
 * Página interna fx-kit.html: catálogo vivo del FX Kit (vendor/motion-fx/catalog.json).
 * Cada muestra activa su efecto solo mientras está en pantalla (los shaders y bucles se liberan al salir).
 */
import { playFx, attachFx, detachFx } from '../../core/fxKit.js?v=20261207';
import { sampleHtml, snippetFor } from './samples.js?v=20261207';

const CATALOG_URL = new URL('../../../vendor/motion-fx/catalog.json?v=20261207b', import.meta.url);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let catalog = { groups: [] };
const byId = new Map();

function cardHtml(item) {
  return `<article class="fxk-card" data-id="${esc(item.id)}">
    <div class="fxk-stage">${sampleHtml(item.k)}</div>
    <div class="fxk-meta">
      <h3>${esc(item.t || item.id)}</h3>
      <code>${esc(item.id)}</code>
      ${item.d ? `<p>${esc(item.d)}</p>` : ''}
    </div>
    <div class="fxk-actions">
      <button type="button" data-act="play">Reproducir</button>
      <button type="button" data-act="copy">Copiar código</button>
    </div>
  </article>`;
}

function render() {
  const q = $('fxk-search').value.trim().toLowerCase();
  const g = $('fxk-group').value;
  let shown = 0;
  const html = catalog.groups
    .filter((grp) => !g || grp.id === g)
    .map((grp) => {
      const items = grp.items.filter((it) => !q || it.id.toLowerCase().includes(q) || (it.t || '').toLowerCase().includes(q));
      if (!items.length) return '';
      shown += items.length;
      return `<section class="fxk-group"><h2>${esc(grp.label)} <small>${items.length}</small></h2>
        <div class="fxk-grid">${items.map(cardHtml).join('')}</div></section>`;
    })
    .join('');
  document.querySelectorAll('.fxk-sample').forEach((el) => detachFx(el));
  $('fxk-groups').innerHTML = html || '<p class="fxk-empty">Sin resultados.</p>';
  $('fxk-count').textContent = `${shown} efecto(s)`;
  document.querySelectorAll('.fxk-card').forEach((card) => liveIO.observe(card));
}

const liveIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    const sample = en.target.querySelector('.fxk-sample');
    if (!sample) return;
    if (en.isIntersecting) attachFx(sample, en.target.dataset.id);
    else detachFx(sample);
  });
}, { rootMargin: '120px 0px' });

let toastTimer = 0;
function toast(msg) {
  const t = $('fxk-toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), 1600);
}

async function onAction(e) {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const card = btn.closest('.fxk-card');
  const item = byId.get(card.dataset.id);
  if (btn.dataset.act === 'play') {
    playFx(card.querySelector('.fxk-sample'), item.id);
    return;
  }
  try {
    await navigator.clipboard.writeText(snippetFor(item));
    toast(`Copiado: ${item.id}`);
  } catch {
    toast('No se pudo copiar (el navegador lo bloqueó)');
  }
}

async function boot() {
  catalog = await fetch(CATALOG_URL).then((r) => r.json());
  catalog.groups.forEach((grp) => grp.items.forEach((it) => byId.set(it.id, it)));
  $('fxk-total').textContent = `· ${catalog.total} efectos`;
  $('fxk-group').insertAdjacentHTML('beforeend',
    catalog.groups.map((grp) => `<option value="${esc(grp.id)}">${esc(grp.label)} (${grp.items.length})</option>`).join(''));
  let t = 0;
  $('fxk-search').addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 180); });
  $('fxk-group').addEventListener('change', render);
  $('fxk-groups').addEventListener('click', onAction);
  render();
}

boot().catch((err) => {
  $('fxk-groups').innerHTML = `<p class="fxk-empty">No se pudo cargar el catálogo: ${esc(err.message)}</p>`;
});
