// Tarjetas apilables sticky con escala al scrollear (estilo Mina Projects) para Obras Emblemáticas.
import { esc } from '/shared/index.js';
import { reduceMotion } from '../../core/index.js';

const OBRAS_STACK = [
  {
    num: '01', cat: 'Infraestructura Vial · 2026', titulo: 'Nuevo Puente Definitivo La Capitana',
    resumen: 'Puente de 50 m, 2 carriles, veredas de 1.80 m, aisladores sísmicos y 32 sumideros sobre la quebrada Huaycoloro beneficiando a más de 300,000 usuarios.',
    fotos: ['assets/canva_media/imagenes/img_08_1120x630.png', 'assets/canva_media/imagenes/img_14_997x591.png', 'assets/canva_media/imagenes/img_18_1229x922.png'],
    href: 'mapa.html'
  },
  {
    num: '02', cat: 'Gestión de Riesgos · Premio BPGP 2026', titulo: 'Barreras Dinámicas (D.U. N.° 008-2026)',
    resumen: '20 de 22 barreras recuperadas (90.91 %) y 53 intervenciones preventivas en quebradas y río Rímac con balance de 0 damnificados en 2025–2026.',
    fotos: ['assets/canva_media/imagenes/img_10_945x756.png', 'assets/canva_media/imagenes/img_15_1152x864.png', 'assets/canva_media/imagenes/img_16_1152x864.png'],
    href: 'mapa.html?eje=riesgos'
  },
  {
    num: '03', cat: 'Pistas, Veredas y Áreas Verdes · 2026', titulo: 'Transformación Integral en Las Praderas',
    resumen: 'Inversión de S/ 6.78 millones cofinanciada con el Ministerio de Vivienda que transformó Cerro Camote para más de 4,600 vecinos.',
    fotos: ['assets/canva_media/imagenes/img_17_1600x900.png', 'assets/canva_media/imagenes/img_13_1600x989.png', 'assets/canva_media/imagenes/img_04_1008x568.png'],
    href: 'mapa.html?eje=infraestructura'
  },
  {
    num: '04', cat: 'Conectividad Interdistrital · EMAPE', titulo: '3 Nuevos Puentes Modulares de Doble Vía',
    resumen: 'Puente Cantuta (Caracol), Vallecito (El Cuadro) y Santa Clara / Santa Rosa conectando Lurigancho-Chosica con Chaclacayo y Ate.',
    fotos: ['assets/canva_media/imagenes/img_09_1076x717.png', 'assets/canva_media/imagenes/img_02_1008x568.png', 'assets/canva_media/imagenes/img_03_1008x568.png'],
    href: 'mapa.html?eje=infraestructura'
  },
  {
    num: '05', cat: 'Seguridad Ciudadana · 2024–2026', titulo: 'Renovación de Serenazgo y Videovigilancia',
    resumen: '18 camionetas, 70 motocicletas, 10 cuatrimotos, 55 casetas de seguridad, patrullaje integrado 24 h con la PNP y centro de videovigilancia en Ñaña.',
    fotos: ['assets/canva_media/imagenes/img_12_864x864.png', 'assets/canva_media/imagenes/img_16_1152x864.png', 'assets/canva_media/imagenes/img_05_1008x568.png'],
    href: 'mapa.html?eje=seguridad'
  },
  {
    num: '06', cat: 'Agua, Saneamiento y Deporte · 2023–2026', titulo: 'Agua en Chosica y Valle El Triunfo (Cerro Camote)',
    resumen: 'Planta de tratamiento Juan Carossio (+80 mil hab.), sistemas de agua en Nicolás de Piérola–Quirio y Mariscal Castilla, y 33 calles pavimentadas en Valle El Triunfo.',
    fotos: ['assets/canva_media/imagenes/img_04_1008x568.png', 'assets/canva_media/imagenes/img_07_1434x956.png', 'assets/canva_media/imagenes/img_14_997x591.png'],
    href: 'mapa.html?eje=desarrollo-humano'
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
  update();
}
