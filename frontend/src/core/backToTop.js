import { throttle } from '/shared/index.js';
import { reduceMotion } from './reveal.js';

let mounted = false;

export function initBackToTop() {
  if (mounted) return;
  mounted = true;

  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.type = 'button';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Volver arriba');
  btn.setAttribute('title', 'Volver arriba');
  btn.innerHTML = '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';

  const sync = () => {
    btn.classList.toggle('is-visible', window.scrollY > 320);
  };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  });

  window.addEventListener('scroll', throttle(sync, 100), { passive: true });
  document.body.appendChild(btn);
  sync();
}

