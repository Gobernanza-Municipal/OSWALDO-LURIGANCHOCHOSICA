import { esc, fmtM, EJES_CATALOGO } from '/shared/index.js';
import { hydrateIcons, initShopDeck, reduceMotion } from '../../core/index.js';
import { INVERSION_TOTAL_M, LINEA_TIEMPO } from './data.js';

const EJE_FOTOS = {
  infraestructura: 'assets/canva_media/imagenes/img_08_1120x630.png',
  riesgos: 'assets/canva_media/imagenes/img_10_945x756.png',
  seguridad: 'assets/canva_media/imagenes/img_16_1152x864.png',
  'desarrollo-humano': 'assets/canva_media/imagenes/img_07_1434x956.png',
  modernizacion: 'assets/canva_media/imagenes/img_12_864x864.png',
  'espacios-publicos': 'assets/canva_media/imagenes/img_04_1008x568.png'
};

export function initHitos() {
  const grid = document.getElementById('hitos-grid');
  if (!grid) return;

  grid.innerHTML = EJES_CATALOGO.map((e) => `
    <li class="shop-hito-slide">
      <article class="shop-hito-card flex h-full flex-col rounded-[28px] bg-white p-2.5">
        <div class="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[#F2F4F5]">
          <img src="${esc(EJE_FOTOS[e.id] || EJE_FOTOS.infraestructura)}" alt="${esc(e.titulo)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy">
          <span class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold tracking-[-0.02em] text-black shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <svg class="h-3.5 w-3.5 text-territorio" data-icon="${e.icono}" aria-hidden="true"></svg>
            ${esc(e.cifra)}
          </span>
        </div>
        <div class="flex flex-1 flex-col px-3.5 pb-3 pt-4">
          <p class="text-[11px] font-medium tracking-[-0.015em] text-[#787574]">${esc(e.etiqueta)}</p>
          <h3 class="mt-1 text-[17px] font-semibold leading-snug tracking-[-0.035em] !bg-none !text-black" style="-webkit-text-fill-color:#000000">${esc(e.titulo)}</h3>
          <ul class="mt-3 grid flex-1 content-start gap-1.5">
            ${e.hitos.slice(0, 3).map((h) => `<li class="flex gap-2 text-[13px] leading-snug tracking-[-0.015em] text-[#332F2D]"><svg class="mt-0.5 h-4 w-4 shrink-0 text-territorio" data-icon="check" aria-hidden="true"></svg><span>${esc(h)}</span></li>`).join('')}
          </ul>
          <button type="button" data-filtrar-eje="${e.id}" class="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-[#EBEBEB] bg-white px-4 py-1.5 text-xs font-semibold tracking-[-0.02em] text-black shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-colors hover:bg-bosque hover:text-white">
            Ver obras <svg class="h-3.5 w-3.5" data-icon="arrow-right" aria-hidden="true"></svg>
          </button>
        </div>
      </article>
    </li>`).join('');

  hydrateIcons(grid);
  initShopDeck({
    list: grid,
    prevBtn: document.getElementById('hitos-prev'),
    nextBtn: document.getElementById('hitos-next')
  });
}

function typeText(el, fullText, speed = 18) {
  return new Promise((resolve) => {
    el.textContent = '';
    el.classList.add('tl-typing');
    let i = 0;
    const tick = () => {
      i += Math.max(1, Math.ceil(fullText.length / 26));
      el.textContent = fullText.slice(0, i);
      if (i < fullText.length) {
        setTimeout(tick, speed);
      } else {
        el.textContent = fullText;
        el.classList.remove('tl-typing');
        resolve();
      }
    };
    tick();
  });
}

export function initLineaTiempo() {
  const tl = document.getElementById('tl');
  if (!tl) return;
  const reduce = reduceMotion();

  tl.innerHTML = LINEA_TIEMPO.map((y) => `
    <li class="tl-item ${reduce ? 'is-typed' : ''}" data-tl-item>
      <span class="tl-dot" aria-hidden="true"></span>
      <p class="font-display text-4xl font-extrabold text-oro" data-type="${y.anio}">${reduce ? y.anio : ''}</p>
      <h3 class="mt-1 font-display text-lg font-extrabold text-bosque" data-type="${esc(y.titulo)}">${reduce ? esc(y.titulo) : ''}</h3>
      <ul class="mt-4 grid gap-2 text-[15px] leading-snug text-muted">
        ${y.hitos.map((h) => `<li class="tl-bullet flex gap-2"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-territorio-light" aria-hidden="true"></span><span data-type="${esc(h)}">${reduce ? esc(h) : ''}</span></li>`).join('')}
      </ul>
      <p class="tl-meta mt-4 flex flex-wrap gap-2 text-xs font-semibold">
        <span class="rounded-full bg-mist px-3 py-1 text-bosque">${y.obras} obras</span>
        <span class="rounded-full bg-mist px-3 py-1 text-bosque">S/ ${y.inversion} M</span>
      </p>
      <button type="button" data-filtrar-anio="${y.anio}" class="tl-meta mt-4 inline-flex items-center gap-2 text-sm font-semibold text-territorio hover:underline">
        Ver proyectos ${y.anio} <svg class="h-4 w-4" data-icon="arrow-right" aria-hidden="true"></svg>
      </button>
    </li>`).join('');
  hydrateIcons(tl);

  if (reduce) return;

  const runItem = async (li) => {
    if (li.dataset.done) return;
    li.dataset.done = '1';
    li.classList.add('is-active');
    const nodes = [...li.querySelectorAll('[data-type]')];
    for (let idx = 0; idx < nodes.length; idx += 1) {
      const node = nodes[idx];
      node.closest('.tl-bullet')?.classList.add('is-shown');
      await typeText(node, node.dataset.type, idx < 2 ? 26 : 14);
    }
    li.classList.add('is-typed');
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        runItem(en.target);
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.22 });

  tl.querySelectorAll('[data-tl-item]').forEach((li) => io.observe(li));
}

export function initBarras() {
  const ul = document.getElementById('bars');
  if (!ul) return;

  const reduce = reduceMotion();
  ul.innerHTML = EJES_CATALOGO.map((e) => `
    <li>
      <div class="flex items-baseline justify-between gap-3 text-sm"><span class="font-semibold text-ink">${esc(e.titulo)}</span><span class="shrink-0 font-semibold text-bosque">${e.inversion}% · ${fmtM(INVERSION_TOTAL_M * e.inversion / 100)}</span></div>
      <div class="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label="${esc(e.titulo)}: ${e.inversion}% de la inversión">
        <div class="bar h-full rounded-full bg-gradient-to-r from-territorio to-oro-light" style="width:${e.inversion * 2.5}%;transform-origin:left center;transform:scaleX(${reduce ? 1 : 0});transition:transform .95s cubic-bezier(.16,1,.3,1)"></div>
      </div>
    </li>`).join('');

  if (!reduce) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) {
        ul.querySelectorAll('.bar').forEach((b, i) => {
          b.style.transitionDelay = `${i * 55}ms`;
          b.style.transform = 'scaleX(1)';
        });
        io.disconnect();
      }
    }), { threshold: 0.3 });
    io.observe(ul);
  }
}
