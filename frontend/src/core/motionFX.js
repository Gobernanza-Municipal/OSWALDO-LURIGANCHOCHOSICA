import { reduceMotion } from './reveal.js';

let initialized = false;
let barObserver = null;

/* Escalonamiento no uniforme (Emil Kowalski Wave Stagger: intervalos decrecientes) */
const WAVE_DELAYS = [0, 55, 100, 138, 170, 195, 215, 235];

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
      const rx = ((py / r.height) - 0.5) * -2.8;
      const ry = ((px / r.width) - 0.5) * 2.8;
      card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`;
    });
  }, { passive: true });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  }, { passive: true });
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

/* Coreografía de onda (Wave Stagger) para grillas, listas y elementos del Hero */
function applyStagger(root) {
  root.querySelectorAll('.grid, ul, ol').forEach((container) => {
    const items = [...container.children].filter((el) => el.classList.contains('reveal') && !el.style.transitionDelay);
    if (items.length < 2) return;
    items.forEach((el, idx) => {
      const delay = WAVE_DELAYS[Math.min(idx, WAVE_DELAYS.length - 1)];
      el.style.transitionDelay = `${delay}ms`;
    });
  });

  if (reduceMotion()) return;

  /* Coreografía de entrada inicial en secciones Hero institucionales */
  root.querySelectorAll('main > section:first-of-type').forEach((hero) => {
    if (hero.dataset.fxHero) return;
    hero.dataset.fxHero = '1';
    if (hero.classList.contains('bg-bosque')) {
      hero.classList.add('fx-hero-atmosphere');
    }
    const copyCol = hero.querySelector('.reveal');
    if (copyCol) {
      const children = [...copyCol.children].filter((c) => !c.classList.contains('sr-only'));
      children.forEach((child, i) => {
        const delay = WAVE_DELAYS[Math.min(i, WAVE_DELAYS.length - 1)];
        child.style.setProperty('--hero-d', `${delay}ms`);
        child.classList.add('hero-stagger-item');
      });
    }
  });
}

/* Píldora deslizante universal para grupos de tabs y filtros (Emil Kowalski Sliding Pill) */
function syncPillGroup(group) {
  let ind = group.querySelector(':scope > .fx-pill-indicator');
  const active = group.querySelector(':scope > [aria-selected="true"], :scope > [aria-pressed="true"]');
  if (!active) {
    group.classList.remove('has-indicator');
    return;
  }
  if (!ind) {
    ind = document.createElement('span');
    ind.className = 'fx-pill-indicator';
    ind.setAttribute('aria-hidden', 'true');
    group.prepend(ind);
  }
  const gRect = group.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  if (aRect.width === 0 || gRect.width === 0) return;
  const x = aRect.left - gRect.left + group.scrollLeft;
  const y = aRect.top - gRect.top + group.scrollTop;
  ind.style.width = `${aRect.width}px`;
  ind.style.height = `${aRect.height}px`;
  ind.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  group.classList.add('has-indicator');
}

function bindPillGroups(root = document) {
  const selectors = '#cmp-tabs, #ruta-tabs, #serv-tabs, #rec-filter, #gal-filter, #p-filter, #d-filter, #f-anio, #f-eje, #a-mode';
  root.querySelectorAll(selectors).forEach((group) => {
    if (group.id === 'f-eje' && group.closest('#panel')) return; // En el mapa lateral tiene scroll horizontal con chips de colores
    group.classList.add('fx-pill-group');
    syncPillGroup(group);
    if (!group.dataset.fxPillBound) {
      group.dataset.fxPillBound = '1';
      group.addEventListener('click', () => requestAnimationFrame(() => syncPillGroup(group)));
    }
  });
}

function enhanceTree(root = document) {
  root.querySelectorAll('.shadow-card, article.rounded-3xl, .rounded-2xl.backdrop-blur').forEach((card) => {
    if (!card.closest('dialog') && !card.closest('#site-header') && !card.matches('details, .glosario-card')) bindCard(card);
  });
  root.querySelectorAll('#doc-destacado article, [aria-label*="Tablero"], #bpgp-orbital-widget').forEach((feat) => {
    feat.classList.add('fx-edge-glow');
  });
  root.querySelectorAll('#formacion-list > li, #experiencia-list > li').forEach((li, i) => {
    li.classList.add('fx-timeline-card');
    if (!li.classList.contains('ui-item-in')) {
      li.style.setProperty('--d', `${Math.min(i * 45, 220)}ms`);
      li.classList.add('ui-item-in');
    }
  });
  root.querySelectorAll('a.rounded-full, button.rounded-full').forEach((btn) => {
    const cls = btn.className || '';
    if (cls.includes('bg-bosque') || cls.includes('bg-oro')) bindSheen(btn);
  });
  root.querySelectorAll('[class*="h-2"] > div[style*="width:"], [class*="h-3"] > div[style*="width:"]').forEach(bindProgressBar);
  applyStagger(root);
  bindPillGroups(root);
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

  window.addEventListener('resize', () => {
    document.querySelectorAll('.fx-pill-group').forEach(syncPillGroup);
  }, { passive: true });

  let timer = 0;
  const mo = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => enhanceTree(document), 60);
  });
  const main = document.querySelector('main');
  if (main) mo.observe(main, { childList: true, subtree: true });
}
