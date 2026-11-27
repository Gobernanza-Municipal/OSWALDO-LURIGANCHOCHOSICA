import { esc, fmtM } from '/shared/index.js';
import { bindDialogLightDismiss } from '../../core/index.js';
import { MAP_OBRAS, MAP_CATS } from './map.data.js?v=20261126p';

export function initVrModal() {
  const dlg = document.getElementById('vr-modal');
  if (!dlg) return;

  const stage = document.getElementById('vr-stage');
  const card = document.getElementById('vr-card');
  const close = () => dlg.close();

  const open = (id) => {
    const o = MAP_OBRAS.find((x) => x.id === id);
    if (!o) return;
    const c = MAP_CATS[o.eje];
    document.getElementById('vr-title').textContent = o.nombre;
    document.getElementById('vr-eje').textContent = `${c.titulo} · ${o.sector}`;
    document.getElementById('vr-img').src = o.foto;
    document.getElementById('vr-img').alt = o.nombre;
    document.getElementById('vr-ubicacion').textContent = o.ubicacionExacta;
    document.getElementById('vr-coords').textContent = `GPS: ${o.lat.toFixed(5)}, ${o.lng.toFixed(5)}`;
    document.getElementById('vr-fecha').textContent = o.fechaInauguracion;
    document.getElementById('vr-razon').textContent = o.razonObra;
    document.getElementById('vr-inv').textContent = fmtM(o.inversion);
    document.getElementById('vr-benef').textContent = o.benef;
    document.getElementById('vr-maps-link').href = `https://www.google.com/maps?q=${o.lat},${o.lng}`;
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    dlg.showModal();
  };

  // Efecto interactivo 3D / Realidad Virtual al mover el cursor sobre la obra
  stage?.addEventListener('mousemove', (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg) scale(1.03)`;
  });
  stage?.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vr-id]');
    if (btn) open(+btn.dataset.vrId);
  });
  document.getElementById('vr-close')?.addEventListener('click', close);
  bindDialogLightDismiss(dlg);
}
