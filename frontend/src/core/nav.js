import { throttle } from '/shared/index.js';
import { initLegalBanner } from './legalBanner.js';
import { initBottomNav } from './bottomNav.js';
import { initBackToTop } from './backToTop.js';
import { initMotionFX } from './motionFX.js';
import { initFxKit } from './fxKit.js?v=20261207';

export function initNav() {
  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('mobile-menu');
  const header = document.getElementById('site-header');
  const year = document.getElementById('year');

  if (btn && menu) {
    // Reemplaza display:none (.hidden) por animación real grid-template-rows 0fr <-> 1fr
    menu.classList.remove('hidden');
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      menu.inert = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (open) {
        menu.querySelectorAll('li').forEach((li, i) => {
          li.classList.remove('ui-item-in');
          li.style.setProperty('--d', `${i * 40}ms`);
          void li.offsetWidth;
          li.classList.add('ui-item-in');
        });
      }
    };

    btn.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  }

  if (header) {
    const syncHeader = () => {
      const scrolled = window.scrollY > 24;
      header.classList.toggle('is-scrolled', scrolled);
      header.classList.toggle('shadow-card', scrolled);
    };
    window.addEventListener('scroll', throttle(syncHeader, 80), { passive: true });
    syncHeader();
  }

  if (year) year.textContent = new Date().getFullYear();

  initLegalBanner();
  initBottomNav();
  initBackToTop();
  initMotionFX();
  initFxKit();
}
