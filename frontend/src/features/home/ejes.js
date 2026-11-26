import { esc, EJES_CATALOGO } from '/shared/index.js';
import { hydrateIcons, initShopDeck } from '../../core/index.js?v=20261126';

export function initEjes() {
  const grid = document.getElementById('ejes-grid');
  if (!grid) return;

  grid.innerHTML = EJES_CATALOGO.map((e, i) => `
    <li class="shop-hito-slide">
      <a href="legado.html?eje=${encodeURIComponent(e.id)}" class="eje-card shop-hito-card group flex h-full flex-col rounded-[28px] bg-white p-7">
        <div class="flex items-start justify-between gap-4">
          <span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-[0_10px_24px_-8px_rgba(46,116,30,0.55)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" style="background:linear-gradient(135deg,#1F5216 0%,#3F8C24 52%,#97D13F 100%)">
            <svg class="h-7 w-7" data-icon="${e.icono}" aria-hidden="true"></svg>
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-xs font-bold text-bosque ring-1 ring-territorio-light/30">
            <span class="h-1.5 w-1.5 rounded-full bg-territorio-light"></span>
            Eje 0${i + 1} · ${e.obras} obras
          </span>
        </div>
        <h3 class="mt-6 font-display text-xl font-extrabold leading-snug">${esc(e.titulo)}</h3>
        <p class="mt-3 flex-1 text-[15px] leading-relaxed text-muted">${esc(e.texto)}</p>
        <div class="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <span class="text-xs font-semibold uppercase tracking-wider text-territorio">Explorar resultados</span>
          <span class="grid h-9 w-9 place-items-center rounded-full bg-mist text-bosque transition-all duration-300 group-hover:bg-bosque group-hover:text-oro-light group-hover:translate-x-1">
            <svg class="h-4 w-4" data-icon="arrow-right" aria-hidden="true"></svg>
          </span>
        </div>
      </a>
    </li>`).join('');

  hydrateIcons(grid);
  initShopDeck({
    list: grid,
    prevBtn: document.getElementById('ejes-prev'),
    nextBtn: document.getElementById('ejes-next')
  });
}
