import { reduceMotion } from './reveal.js';

let initialized = false;
let barObserver = null;

function canHover() {
  return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function bindCard(card) {
  if (card.dataset.fxCard) return;
  card.dataset.fxCard = '1';
  card.classList.add('fx-card');
  if (!canHover() || reduceMotion()) return;

  let raf = 0;
  card.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = card.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      card.style.setProperty('--mx', `${px}px`);
      card.style.setProperty('--my', `${py}px`);
      const rx = ((py / r.height) - 0.5) * -3.2;
      const ry = ((px / r.width) - 0.5) * 3.2;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`;
    });
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
}

function bindSheen(btn) {
  if (btn.dataset.fxBtn) return;
  btn.dataset.fxBtn = '1';
  btn.classList.add('fx-sheen');
}

function bindProgressBar(bar) {
  if (bar.dataset.fxBar) return;
  bar.dataset.fxBar = '1';
  if (reduceMotion()) return;
  bar.classList.add('fx-bar');
  barObserver?.observe(bar);
}

function applyStagger(root) {
  root.querySelectorAll('.grid, ul, ol').forEach((container) => {
    const items = [...container.children].filter((el) => el.classList.contains('reveal') && !el.style.transitionDelay);
    if (items.length < 2) return;
    items.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 55, 385)}ms`;
    });
  });
}

function enhanceTree(root = document) {
  root.querySelectorAll('.shadow-card, article.rounded-3xl').forEach((card) => {
    if (!card.closest('dialog') && !card.closest('#site-header') && !card.matches('details, .glosario-card')) bindCard(card);
  });
  root.querySelectorAll('a.rounded-full, button.rounded-full').forEach((btn) => {
    const cls = btn.className || '';
    if (cls.includes('bg-bosque') || cls.includes('bg-oro')) bindSheen(btn);
  });
  root.querySelectorAll('[class*="h-2"] > div[style*="width:"], [class*="h-3"] > div[style*="width:"]').forEach(bindProgressBar);
  applyStagger(root);
}

export function initMotionFX() {
  if (initialized) return;
  initialized = true;

  if (!reduceMotion() && 'IntersectionObserver' in window) {
    barObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-filled');
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
  }

  enhanceTree(document);
  requestAnimationFrame(() => enhanceTree(document));

  let timer = 0;
  const mo = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => enhanceTree(document), 120);
  });
  const main = document.querySelector('main');
  if (main) mo.observe(main, { childList: true, subtree: true });
}
