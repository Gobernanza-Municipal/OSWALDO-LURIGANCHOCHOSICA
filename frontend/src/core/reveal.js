export const reduceMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) {
        el.classList.add('is-visible');
      } else {
        // Bidireccional: si salió por arriba, al subir el scroll reingresa desde arriba;
        // si salió por abajo, al bajar el scroll reingresa desde abajo.
        el.dataset.revealDir = en.boundingClientRect.top < 0 ? 'up' : 'down';
        el.classList.remove('is-visible');
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
);

function initScrollProgress() {
  if (document.querySelector('.scroll-progress') || reduceMotion()) return;
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  // Si el navegador soporta CSS Scroll-Driven Animations, no se añade listener JS
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) {
    return;
  }

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

export function observeReveals(root = document) {
  initScrollProgress();
  // Mejora progresiva: el CSS solo oculta .reveal cuando esta clase existe.
  // Si el JS no carga (p. ej. bloqueado por CORS dentro de un iframe/proxy), todo queda visible.
  document.documentElement.classList.add('reveal-on');
  const reduce = reduceMotion();
  root.querySelectorAll('.reveal').forEach((el) => {
    if (reduce) { el.classList.add('is-visible'); return; }
    if (!el.dataset.revealBound) {
      el.dataset.revealBound = '1';
      revealIO.observe(el);
    }
  });
}

export function initCounters(root = document) {
  const fmt = new Intl.NumberFormat('es-PE');
  const reduce = reduceMotion();
  const render = (el, v) => {
    el.textContent = (el.dataset.prefix || '') + fmt.format(Math.round(v)) + (el.dataset.suffix || '');
  };

  const co = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = +el.dataset.count;
        co.unobserve(el);
        if (reduce) { render(el, target); return; }
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / 1600, 1);
          render(el, target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.5 }
  );

  root.querySelectorAll('[data-count]').forEach((el) => co.observe(el));
}
