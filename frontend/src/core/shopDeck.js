import { reduceMotion } from './reveal.js';

export function initShopDeck({ list, prevBtn, nextBtn, intervalMs = 3200 }) {
  if (!list) return;
  const slides = [...list.children];
  const total = slides.length;
  if (total < 2) return;

  let active = 0;
  let paused = false;
  let isDown = false;
  let startX = 0;
  let dragX = 0;
  let wasDragged = false;
  let activePointerId = null;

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

  const setDragOffset = (px) => {
    list.style.setProperty('--deck-drag-x', `${px.toFixed(1)}px`);
  };

  const go = (idx) => {
    active = (idx + total) % total;
    setDragOffset(0);
    render();
  };

  // Evita que el navegador inicie arrastre nativo de enlaces <a> o imágenes al arrastrar con el mouse
  list.addEventListener('dragstart', (e) => e.preventDefault());

  slides.forEach((el, i) => {
    el.addEventListener('click', (e) => {
      if (wasDragged) {
        e.preventDefault();
        e.stopPropagation();
        wasDragged = false;
        return;
      }
      if (el.dataset.pos === 'prev' || el.dataset.pos === 'next') {
        e.preventDefault();
        e.stopPropagation();
        go(i);
      }
    }, true);
  });

  prevBtn?.addEventListener('click', () => go(active - 1));
  nextBtn?.addEventListener('click', () => go(active + 1));

  list.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDown = true;
    paused = true;
    wasDragged = false;
    startX = e.clientX;
    dragX = 0;
    activePointerId = e.pointerId;
    list.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    dragX = e.clientX - startX;
    if (Math.abs(dragX) > 6) {
      wasDragged = true;
      setDragOffset(Math.max(-180, Math.min(180, dragX * 0.55)));
    }
  }, { passive: true });

  const finishDrag = (e) => {
    if (!isDown) return;
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    isDown = false;
    activePointerId = null;
    list.classList.remove('is-dragging');
    const dx = dragX;
    dragX = 0;
    setDragOffset(0);
    if (Math.abs(dx) > 34) {
      go(dx < 0 ? active + 1 : active - 1);
    }
    setTimeout(() => { wasDragged = false; paused = false; }, 80);
  };

  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  list.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
  list.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !isDown) paused = false; });

  render();
  if (!reduceMotion()) {
    setInterval(() => {
      if (!paused && !isDown && !document.hidden) go(active + 1);
    }, intervalMs);
  }
}
