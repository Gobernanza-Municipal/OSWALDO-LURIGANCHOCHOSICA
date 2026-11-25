import { reduceMotion } from './reveal.js';

export function initShopDeck({ list, prevBtn, nextBtn, intervalMs = 2600 }) {
  if (!list) return;
  const slides = [...list.children];
  const total = slides.length;
  if (total < 2) return;

  let active = 0;
  let paused = false;
  let startX = 0;
  const mq = window.matchMedia('(max-width: 767px)');

  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'mt-5 flex items-center justify-center gap-1.5';
  dotsWrap.setAttribute('aria-label', 'Indicador de tarjetas');
  const dots = slides.map((_, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shop-deck-dot';
    b.setAttribute('aria-label', `Ver tarjeta ${idx + 1}`);
    b.addEventListener('click', () => go(idx));
    dotsWrap.appendChild(b);
    return b;
  });
  list.parentElement?.appendChild(dotsWrap);

  const render = () => {
    slides.forEach((el, i) => {
      const diff = (i - active + total) % total;
      let pos = 'hidden';
      if (diff === 0) pos = 'center';
      else if (diff === 1) pos = 'next';
      else if (diff === total - 1) pos = 'prev';
      else if (diff === 2) pos = 'far-next';
      else if (diff === total - 2) pos = 'far-prev';
      el.dataset.pos = pos;
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
  };

  const go = (idx) => {
    active = (idx + total) % total;
    render();
  };

  slides.forEach((el, i) => {
    el.addEventListener('click', (e) => {
      if (!mq.matches || el.dataset.pos === 'center') return;
      e.preventDefault();
      e.stopPropagation();
      go(i);
    }, true);
  });

  prevBtn?.addEventListener('click', () => go(active - 1));
  nextBtn?.addEventListener('click', () => go(active + 1));

  list.addEventListener('pointerdown', (e) => { startX = e.clientX; paused = true; });
  list.addEventListener('pointerup', (e) => {
    paused = false;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 36) go(dx < 0 ? active + 1 : active - 1);
  });
  list.addEventListener('pointercancel', () => { paused = false; });
  list.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
  list.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') paused = false; });

  render();
  if (!reduceMotion()) {
    setInterval(() => {
      if (!paused && !document.hidden) go(active + 1);
    }, intervalMs);
  }
}
