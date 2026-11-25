// Efecto Magnet estilo Mina: atrae suavemente botones CTA principales hacia el cursor.
import { reduceMotion } from './reveal.js';

export function initMagnets(root = document) {
  if (reduceMotion() || !window.matchMedia('(pointer: fine)').matches) return;
  const nodes = [...root.querySelectorAll('[data-magnet]')];
  nodes.forEach((el) => {
    const strength = Number(el.dataset.magnet) || 0.28;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transition = 'transform .22s cubic-bezier(.22, 1, .36, 1)';
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };
    const onLeave = () => {
      el.style.transition = 'transform .55s cubic-bezier(.22, 1, .36, 1)';
      el.style.transform = 'translate3d(0, 0, 0)';
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
  });
}
