import { hydrateIcons } from './icons.js';

const ITEMS = [
  { href: 'index.html', label: 'Inicio', icon: 'home' },
  { href: 'index.html#infografias', label: 'Datos', icon: 'award' },
  { href: 'mapa.html', label: 'Mapa', icon: 'map-pin' },
  { href: 'index.html#galeria-home', label: 'Galería', icon: 'play' },
  { href: 'contacto.html', label: 'Hablemos', icon: 'chat' }
];

let mounted = false;

export function initBottomNav() {
  if (mounted) return;
  mounted = true;

  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const nav = document.createElement('nav');
  nav.id = 'mobile-bottom-nav';
  nav.setAttribute('aria-label', 'Accesos rápidos móviles');
  nav.className = 'fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur md:hidden';
  nav.style.paddingBottom = 'env(safe-area-inset-bottom, 0px)';

  nav.innerHTML = `<ul class="mx-auto grid max-w-lg grid-cols-5 px-1 py-1">${ITEMS.map((item) => {
    const active = current === item.href || (current === '' && item.href === 'index.html');
    const cls = active
      ? 'text-bosque font-bold'
      : 'text-muted hover:text-bosque';
    return `<li>
      <a href="${item.href}" ${active ? 'aria-current="page"' : ''} class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] transition-transform active:scale-95 ${cls}">
        <svg class="h-5 w-5 ${active ? 'text-oro' : ''}" data-icon="${item.icon}" aria-hidden="true"></svg>
        <span>${item.label}</span>
      </a>
    </li>`;
  }).join('')}</ul>`;

  document.body.classList.add('pb-16', 'md:pb-0');
  document.body.appendChild(nav);
  hydrateIcons(nav);
}
