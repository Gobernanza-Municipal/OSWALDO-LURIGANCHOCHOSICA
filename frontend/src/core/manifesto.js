// Manifiesto editorial estilo Orvante: ilumina palabra por palabra al scrollear con borde suave de 3 palabras.
import { reduceMotion } from './reveal.js';

export function initManifesto(root = document) {
  const blocks = [...root.querySelectorAll('[data-scroll-manifesto]')];
  if (!blocks.length) return;

  const entries = blocks.map((el) => {
    const raw = el.textContent.trim();
    const words = raw.split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="mf-word">${w}</span>`).join(' ');
    const spans = [...el.querySelectorAll('.mf-word')];
    if (reduceMotion()) spans.forEach((s) => { s.style.opacity = '1'; s.classList.add('is-lit'); });
    return { el, spans };
  });

  if (reduceMotion()) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 800;
    const startY = vh * 0.92;
    const endY = vh * 0.22;
    const spanY = Math.max(1, startY - endY);

    for (const { el, spans } of entries) {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (startY - rect.top) / spanY));
      const n = spans.length;
      const head = progress * (n + 3);
      for (let i = 0; i < n; i += 1) {
        const t = Math.max(0, Math.min(1, (head - i) / 3));
        const s = spans[i];
        s.style.opacity = (0.20 + t * 0.80).toFixed(3);
        s.classList.toggle('is-lit', t > 0.72);
      }
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

