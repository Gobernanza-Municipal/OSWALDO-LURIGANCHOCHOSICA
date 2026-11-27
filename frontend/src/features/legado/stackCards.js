// Tarjetas apilables sticky con escala al scrollear (estilo Mina Projects) para Obras Emblemáticas.
import { esc } from '/shared/index.js';
import { reduceMotion } from '../../core/index.js';

const OBRAS_STACK = [
  {
    num: '01', cat: 'Obra Emblemática · Cerro Camote', titulo: 'Valle El Triunfo: 33 Calles y Pasaje Huanta',
    resumen: 'Más de 39,000 m² de pavimento flexible, 8 km de pistas, alameda central iluminada y la escalinata artística Pasaje Huanta con S/ 10.01 millones de inversión para +13,000 vecinos.',
    fotos: ['assets/contenido/valle-el-triunfo/triunfo-11.jpg', 'assets/contenido/valle-el-triunfo/triunfo-5.jpg', 'assets/contenido/valle-el-triunfo/triunfo-12.jpg'],
    href: 'mapa.html?eje=infraestructura'
  },
  {
    num: '02', cat: 'Pistas, Veredas y Bulevar · 2026', titulo: 'Transformación Integral en Las Praderas',
    resumen: 'Inversión de S/ 6.78 millones cofinanciada con el Ministerio de Vivienda que transformó Cerro Camote con pistas, pérgolas y áreas verdes para más de 4,600 vecinos.',
    fotos: ['assets/contenido/las-praderas/praderas-1.jpg', 'assets/contenido/las-praderas/praderas-3.jpg', 'assets/canva_media/imagenes/img_17_1600x900.png'],
    href: 'mapa.html?eje=infraestructura'
  },
  {
    num: '03', cat: 'Infraestructura Vial · Huachipa', titulo: 'Puente Bailey “Cadena” y Nuevo Puente La Capitana',
    resumen: 'Instalación con grúa del Puente Bailey “Cadena” sobre la canalización de la quebrada Huaycoloro y construcción del puente definitivo de 50 m beneficiando a más de 300,000 usuarios.',
    fotos: ['assets/contenido/puente-bailey-cadena/cadena-4.jpg', 'assets/contenido/puente-bailey-cadena/cadena-5.jpg', 'assets/canva_media/imagenes/img_08_1120x630.png'],
    href: 'mapa.html'
  },
  {
    num: '04', cat: 'Pistas y Veredas en Chosica · 2025–2026', titulo: 'San Fernando Alto, Las Flores del Ayllu y Yanacoto',
    resumen: 'Asfaltado integral, óvalo central arborizado en San Fernando Alto, veredas escalonadas en Las Flores del Ayllu y pavimento con badenes en Rinconada de Yanacoto.',
    fotos: ['assets/contenido/san-fernando-alto/san-fernando-3.jpg', 'assets/contenido/flores-ayllu/ayllu-1.jpg', 'assets/contenido/pistas-yanacoto/yanacoto-2.jpg'],
    href: 'mapa.html?eje=infraestructura'
  },
  {
    num: '05', cat: 'Gestión de Riesgos · Premio BPGP 2026', titulo: 'Barreras Dinámicas (D.U. N.° 008-2026) y Río Rímac',
    resumen: '20 de 22 barreras recuperadas (90.91 %) y 53 intervenciones preventivas en quebradas y río Rímac con balance de 0 damnificados en 2025–2026.',
    fotos: ['assets/canva_media/imagenes/img_10_945x756.png', 'assets/canva_media/imagenes/img_15_1152x864.png', 'assets/canva_media/imagenes/img_09_1076x717.png'],
    href: 'mapa.html?eje=riesgos'
  },
  {
    num: '06', cat: 'Agua, Deporte y Seguridad · 2023–2026', titulo: 'Agua en Chosica, Coliseo Carmela Estrella y Estadio',
    resumen: 'Planta de tratamiento Juan Carossio (+80 mil hab.), pozos en Nicolás de Piérola–Quirio, reapertura del Coliseo Carmela Estrella y grass sintético en Nicolás de Piérola.',
    fotos: ['assets/canva_media/imagenes/img_04_1008x568.png', 'assets/contenido/pistas-yanacoto/yanacoto-1.jpg', 'assets/contenido/valle-el-triunfo/triunfo-1.jpg'],
    href: 'mapa.html?eje=espacios-publicos'
  }
];

export function initStackCards() {
  const host = document.getElementById('legado-stack');
  if (!host) return;

  host.innerHTML = OBRAS_STACK.map((o, i) => `
    <div class="stack-slot" style="top:${92 + i * 22}px" data-stack-slot="${i}">
      <article class="stack-card p-5 sm:p-7 lg:p-9">
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div class="flex items-baseline gap-4">
            <span class="font-display text-4xl sm:text-5xl font-extrabold text-oro-light">${o.num}</span>
            <div>
              <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-territorio-light">${esc(o.cat)}</p>
              <h3 class="mt-0.5 font-display text-xl sm:text-2xl font-extrabold">${esc(o.titulo)}</h3>
            </div>
          </div>
          <a href="${esc(o.href)}" data-magnet="0.25" class="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/10">
            Ver en Mapa 3D ↗
          </a>
        </div>
        <p class="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-white/80">${esc(o.resumen)}</p>
        <div class="mt-5 grid gap-3 sm:grid-cols-12">
          <div class="sm:col-span-5 grid gap-3">
            <img src="${esc(o.fotos[1])}" alt="${esc(o.titulo)}" class="h-32 sm:h-36 w-full object-cover" loading="lazy">
            <img src="${esc(o.fotos[2])}" alt="${esc(o.titulo)}" class="h-32 sm:h-40 w-full object-cover" loading="lazy">
          </div>
          <div class="sm:col-span-7">
            <img src="${esc(o.fotos[0])}" alt="${esc(o.titulo)}" class="h-64 sm:h-full max-h-[320px] w-full object-cover" loading="lazy">
          </div>
        </div>
      </article>
    </div>`).join('');

  if (reduceMotion()) return;
  const slots = [...host.querySelectorAll('[data-stack-slot]')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const total = slots.length;
    slots.forEach((slot, i) => {
      const card = slot.firstElementChild;
      const next = slots[i + 1];
      if (!next) { card.style.transform = 'scale(1)'; return; }
      const rCur = slot.getBoundingClientRect();
      const rNext = next.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(1, (rCur.bottom - rNext.top) / 360));
      const targetScale = 1 - (total - 1 - i) * 0.035;
      const sc = 1 - overlap * (1 - targetScale);
      card.style.transform = `scale(${sc.toFixed(4)})`;
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}
