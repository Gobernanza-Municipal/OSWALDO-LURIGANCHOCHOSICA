import { esc } from '/shared/index.js';
import { bindDialogLightDismiss } from '../../core/index.js';

export const ALBUMES_GALERIA = [
  { id: 'todos', titulo: 'Todos los álbumes (16)' },
  { id: 'las-praderas', titulo: 'Álbum 1 · Las Praderas, Cerro Camote' },
  { id: 'nicolas-pierola', titulo: 'Álbum 2 · Nicolás de Piérola' },
  { id: 'antes-lluvias', titulo: 'Álbum 3 · Antes de las lluvias' },
  { id: 'distrito-encuentra', titulo: 'Álbum 4 · El distrito se encuentra' }
];

export const FOTOS_GALERIA = [
  // Álbum 1 · Las Praderas, Cerro Camote
  { album: 'las-praderas', sector: 'Jicamarca', fecha: '20/06/2026', credito: 'MVCS / Archivo Municipal', obraHref: 'mapa.html?cui=2618179', foto: 'assets/contenido/las-praderas/praderas-1.jpg', titulo: 'Vista general aérea de Las Praderas (Zona 4, Anexo 08)', lugar: 'Cerro Camote · Jicamarca · CUI 2618179' },
  { album: 'las-praderas', sector: 'Jicamarca', fecha: '20/06/2026', credito: 'MVCS / Archivo Municipal', obraHref: 'mapa.html?cui=2618179', foto: 'assets/contenido/las-praderas/praderas-3.jpg', titulo: 'Pistas, veredas, bulevar con pérgolas y áreas verdes', lugar: 'Las Praderas · S/ 6.781.580,23 · +4.600 vecinos' },
  { album: 'las-praderas', sector: 'Jicamarca', fecha: '20/06/2026', credito: 'MVCS / Archivo Municipal', obraHref: 'mapa.html?cui=2618179', foto: 'assets/contenido/las-praderas/praderas-4.jpg', titulo: 'Calles internas renovadas y señalización vial en Cerro Camote', lugar: 'Zona 4, Anexo 08 · Jicamarca' },
  { album: 'las-praderas', sector: 'Jicamarca', fecha: '20/06/2026', credito: 'MVCS / PMIB', obraHref: 'mapa.html?cui=2618179', foto: 'assets/canva_media/imagenes/img_17_1600x900.png', titulo: 'Lámina técnica 3D: Pistas, veredas y áreas verdes en Las Praderas', lugar: 'Fuente: Ministerio de Vivienda, 2026' },

  // Álbum 2 · Nicolás de Piérola
  { album: 'nicolas-pierola', sector: 'Chosica', fecha: '09/09/2025', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?obra=12', foto: 'assets/canva_media/imagenes/img_04_1008x568.png', titulo: 'Campo de grass sintético en Nicolás de Piérola (1ra Etapa)', lugar: 'AA.HH. Nicolás de Piérola · Chosica' },
  { album: 'nicolas-pierola', sector: 'Chosica', fecha: '09/09/2025', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?obra=12', foto: 'assets/canva_media/imagenes/img_02_1008x568.png', titulo: 'Develación de placa inaugural junto a dirigentes vecinales', lugar: '1ra Etapa AA.HH. Nicolás de Piérola' },
  { album: 'nicolas-pierola', sector: 'Chosica', fecha: '09/09/2025', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?obra=12', foto: 'assets/canva_media/imagenes/img_03_1008x568.png', titulo: 'Jornada de inauguración con familias en las tribunas', lugar: 'AA.HH. Nicolás de Piérola · 09/09/2025' },
  { album: 'nicolas-pierola', sector: 'Chosica', fecha: '09/09/2025', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?obra=12', foto: 'assets/canva_media/imagenes/img_05_1008x568.png', titulo: 'Apertura oficial del arco y césped sintético renovado', lugar: 'AA.HH. Nicolás de Piérola · Chosica' },

  // Álbum 3 · Antes de las lluvias
  { album: 'antes-lluvias', sector: 'Chosica', fecha: '19/08/2026', credito: 'MDLC / ANA (D.U. 008-2026)', obraHref: 'mapa.html?obra=5', foto: 'assets/canva_media/imagenes/img_10_945x756.png', titulo: 'Mantenimiento de barreras dinámicas y 6 unidades previstas D.U. 008-2026', lugar: 'Yanacoto, Quirio, La Ronda, Chacrasana y Sr. de los Milagros' },
  { album: 'antes-lluvias', sector: 'Huachipa', fecha: '2025–2026', credito: 'MDLC / ANIN', obraHref: 'mapa.html?obra=30', foto: 'assets/contenido/puente-bailey-cadena/cadena-4.jpg', titulo: 'Canalización de la Quebrada Huaycoloro y Puente Bailey “Cadena”', lugar: 'Tramo Huaycoloro · Huachipa' },
  { album: 'antes-lluvias', sector: 'Huachipa', fecha: '31/08/2026', credito: 'EMAPE / MML', obraHref: 'mapa.html?obra=1', foto: 'assets/canva_media/imagenes/img_08_1120x630.png', titulo: 'Nuevo Puente Definitivo La Capitana sobre quebrada Huaycoloro', lugar: 'Huachipa · Inicio informado 31/08/2026' },
  { album: 'antes-lluvias', sector: 'Chosica', fecha: '2026', credito: 'Ciudadanos al Día (CAD)', obraHref: 'mapa.html?obra=10', foto: 'assets/canva_media/imagenes/img_15_1152x864.png', titulo: 'Reconocimiento BPGP 2026 por 53 intervenciones preventivas y 0 damnificados', lugar: '24 en quebradas y 29 en el cauce del río Rímac' },

  // Álbum 4 · El distrito se encuentra
  { album: 'distrito-encuentra', sector: 'Jicamarca', fecha: '2026', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?cui=2607851', foto: 'assets/contenido/valle-el-triunfo/triunfo-11.jpg', titulo: 'Valle El Triunfo: 33 calles pavimentadas y alameda de encuentro vecinal', lugar: 'Cerro Camote · Jicamarca · CUI 2607851' },
  { album: 'distrito-encuentra', sector: 'Jicamarca', fecha: '2026', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?cui=2653314', foto: 'assets/contenido/valle-el-triunfo/triunfo-5.jpg', titulo: 'Escalinata artística Pasaje Huanta en Valle El Triunfo', lugar: 'Cerro Camote · Jicamarca · CUI 2653314' },
  { album: 'distrito-encuentra', sector: 'Chosica', fecha: 'Marzo 2026', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?cui=2543083', foto: 'assets/contenido/pistas-yanacoto/yanacoto-1.jpg', titulo: 'Encuentro vecinal e inauguración de pistas en Rinconada de Yanacoto', lugar: 'Yanacoto · Chosica · CUI 2543083' },
  { album: 'distrito-encuentra', sector: 'Chosica', fecha: 'Mayo 2026', credito: 'Archivo Municipal MDLC', obraHref: 'mapa.html?cui=2542296', foto: 'assets/contenido/flores-ayllu/ayllu-1.jpg', titulo: 'Jornada de inauguración en Las Flores del Ayllu y San Fernando Alto', lugar: 'El Ayllu · Chosica · CUI 2542296' }
];

export function initGaleriaSlider() {
  const row1 = document.getElementById('gal-marquee-1');
  const row2 = document.getElementById('gal-marquee-2');
  const filterWrap = document.getElementById('gal-album-tabs');
  const sectorSel = document.getElementById('gal-sector-select');
  const albumGrid = document.getElementById('gal-album-grid');
  const marqueeBox = document.getElementById('gal-marquee-box');
  const dlg = document.getElementById('lightbox');
  if (!row1 || !row2) return;

  let activeAlbum = 'todos';
  let activeSector = 'todos';

  const tile = (item, idx) => `
    <button type="button" data-gal-idx="${idx}" class="group relative h-56 w-72 sm:w-80 shrink-0 overflow-hidden rounded-2xl shadow-card focus:outline-none text-left">
      <img src="${esc(item.foto)}" alt="${esc(item.titulo)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy">
      <span class="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-oro-light backdrop-blur-sm">${esc(item.sector)} · ${esc(item.fecha)}</span>
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 text-left text-white">
        <span class="block text-sm font-bold leading-snug">${esc(item.titulo)}</span>
        <span class="mt-0.5 block text-[11px] text-oro-light">${esc(item.lugar)}</span>
        <span class="mt-0.5 block text-[10px] text-white/75">Crédito: ${esc(item.credito)}</span>
      </span>
    </button>`;

  const gridCard = (item, idx) => `
    <article class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <button type="button" data-gal-idx="${idx}" class="group relative aspect-[16/10] w-full overflow-hidden bg-slate-900 text-left">
        <img src="${esc(item.foto)}" alt="${esc(item.titulo)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy">
        <span class="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-oro-light">${esc(item.sector)} · ${esc(item.fecha)}</span>
      </button>
      <div class="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 class="font-display text-sm font-extrabold text-bosque leading-snug">${esc(item.titulo)}</h3>
          <p class="mt-1 text-xs text-muted">${esc(item.lugar)}</p>
          <p class="mt-0.5 text-[11px] text-slate-500">Crédito: ${esc(item.credito)}</p>
        </div>
        <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-bold">
          <button type="button" data-gal-idx="${idx}" class="text-territorio hover:underline">Ampliar foto</button>
          <a href="${esc(item.obraHref || 'mapa.html')}" class="text-bosque hover:text-territorio underline">Ver ficha →</a>
        </div>
      </div>
    </article>`;

  const half = Math.ceil(FOTOS_GALERIA.length / 2);
  const half1 = FOTOS_GALERIA.slice(0, half);
  const half2 = FOTOS_GALERIA.slice(half);
  row1.className = 'marquee-track';
  row2.className = 'marquee-track reverse';
  row1.innerHTML = [...half1, ...half1].map((it, i) => tile(it, i % half1.length)).join('');
  row2.innerHTML = [...half2, ...half2].map((it, i) => tile(it, half + (i % half2.length))).join('');

  const renderFilters = () => {
    if (filterWrap) {
      filterWrap.innerHTML = ALBUMES_GALERIA.map((a) => {
        const on = activeAlbum === a.id;
        return `<button type="button" data-album="${a.id}" aria-pressed="${on}" class="rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${on ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque'}">${esc(a.titulo)}</button>`;
      }).join('');
    }
    if (albumGrid && marqueeBox) {
      const isFiltered = activeAlbum !== 'todos' || activeSector !== 'todos';
      marqueeBox.classList.toggle('hidden', isFiltered);
      albumGrid.classList.toggle('hidden', !isFiltered);
      if (isFiltered) {
        const items = FOTOS_GALERIA.map((it, idx) => ({ ...it, _idx: idx }))
          .filter((it) => (activeAlbum === 'todos' || it.album === activeAlbum) && (activeSector === 'todos' || it.sector === activeSector));
        albumGrid.innerHTML = items.map((it) => gridCard(it, it._idx)).join('');
      }
    }
  };

  filterWrap?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-album]');
    if (!b) return;
    activeAlbum = b.dataset.album;
    renderFilters();
  });

  sectorSel?.addEventListener('change', () => {
    activeSector = sectorSel.value;
    renderFilters();
  });

  renderFilters();

  if (!dlg) return;
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbMeta = document.getElementById('lb-meta');

  const open = (idx) => {
    const it = FOTOS_GALERIA[idx];
    if (!it) return;
    lbImg.innerHTML = `<img src="${esc(it.foto)}" alt="${esc(it.titulo)}" class="h-full w-full object-contain bg-slate-950">`;
    lbTitle.textContent = it.titulo;
    lbMeta.innerHTML = `${esc(it.lugar)} · Fecha: ${esc(it.fecha)} · Crédito: ${esc(it.credito)} · <a href="${esc(it.obraHref || 'mapa.html')}" class="font-bold text-territorio underline">Ver ficha de la obra →</a>`;
    dlg.showModal();
  };

  document.getElementById('galeria-home')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gal-idx]');
    if (b) open(+b.dataset.galIdx);
  });
  document.getElementById('lb-close')?.addEventListener('click', () => dlg.close());
  bindDialogLightDismiss(dlg);
}
