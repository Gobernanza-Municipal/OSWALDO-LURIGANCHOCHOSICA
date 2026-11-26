/* Selector interactivo de coordenadas con cursor fino (retícula 1px),
   lista persistente y botones de copiar individual o toda la lista. */
import { esc } from '/shared/index.js';

const STORAGE_KEY = 'ov_map_coords_v1';

function loadSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)) : [];
  } catch { return []; }
}

export function initCoordPicker(map) {
  const btn = document.getElementById('btn-coords');
  const panel = document.getElementById('coords-panel');
  const live = document.getElementById('coords-live');
  const labelInput = document.getElementById('coords-label');
  const listEl = document.getElementById('coords-list');
  const countEl = document.getElementById('coords-count');
  const copyAllBtn = document.getElementById('coords-copy-all');
  const clearBtn = document.getElementById('coords-clear');
  const closeBtn = document.getElementById('coords-close');
  const mapEl = document.getElementById('map');
  if (!btn || !panel || !mapEl) return { isActive: () => false };

  let active = false;
  let points = loadSaved();
  const pinMarkers = [];

  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(points)); } catch {} };

  const copyText = async (text, feedbackEl, defaultLabel) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    if (feedbackEl) {
      feedbackEl.textContent = '¡Copiado!';
      setTimeout(() => { feedbackEl.textContent = defaultLabel; }, 1300);
    }
  };

  const syncMarkers = () => {
    while (pinMarkers.length) pinMarkers.pop().remove();
    points.forEach((p, idx) => {
      const el = document.createElement('div');
      el.className = 'coord-pin';
      el.title = `${p.label}: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`;
      el.textContent = String(idx + 1);
      pinMarkers.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(map));
    });
  };

  const render = () => {
    syncMarkers();
    countEl.textContent = `${points.length} ${points.length === 1 ? 'punto' : 'puntos'}`;
    if (!points.length) {
      listEl.innerHTML = '<li class="px-3 py-4 text-center text-xs text-slate-500">Haz clic en el mapa para guardar coordenadas exactas.</li>';
      return;
    }
    listEl.innerHTML = points.map((p, i) => `
      <li class="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-slate-50">
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-bosque">${i + 1}. ${esc(p.label)}</p>
          <p class="font-mono text-[11px] text-slate-600 select-all">${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}</p>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <button type="button" data-copy-idx="${i}" class="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-bosque hover:bg-emerald-50">Copiar</button>
          <button type="button" data-del-idx="${i}" class="rounded-lg px-1.5 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar punto ${i + 1}">×</button>
        </div>
      </li>`).join('');
  };

  const setActive = (next) => {
    active = next;
    mapEl.classList.toggle('is-coord-mode', active);
    panel.classList.toggle('hidden', !active);
    btn.classList.toggle('bg-bosque', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('bg-white/95', !active);
    btn.classList.toggle('text-bosque', !active);
    btn.setAttribute('aria-pressed', String(active));
    btn.textContent = active ? '✦ Coordenadas ON' : '📍 Coordenadas';
    if (!active) live.textContent = 'Mueve el cursor sobre el mapa';
  };

  map.on('mousemove', (e) => {
    if (!active) return;
    live.textContent = `${e.lngLat.lat.toFixed(6)}, ${e.lngLat.lng.toFixed(6)}`;
  });

  map.on('click', (e) => {
    if (!active) return;
    const rawLabel = (labelInput?.value || '').trim();
    const label = rawLabel || `Punto ${points.length + 1}`;
    points.push({ label, lat: Number(e.lngLat.lat.toFixed(6)), lng: Number(e.lngLat.lng.toFixed(6)) });
    if (labelInput) labelInput.value = '';
    save();
    render();
  });

  listEl.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy-idx]');
    if (copyBtn) {
      const p = points[Number(copyBtn.dataset.copyIdx)];
      if (p) copyText(`${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`, copyBtn, 'Copiar');
      return;
    }
    const delBtn = e.target.closest('[data-del-idx]');
    if (delBtn) {
      points.splice(Number(delBtn.dataset.delIdx), 1);
      save();
      render();
    }
  });

  copyAllBtn?.addEventListener('click', () => {
    if (!points.length) return;
    const text = points.map((p, i) => `${i + 1}. ${p.label}: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`).join('\n');
    copyText(text, copyAllBtn, 'Copiar lista');
  });

  clearBtn?.addEventListener('click', () => { points = []; save(); render(); });
  btn.addEventListener('click', () => setActive(!active));
  closeBtn?.addEventListener('click', () => setActive(false));

  render();
  return { isActive: () => active, setActive };
}
