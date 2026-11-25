import { esc } from '/shared/index.js';
import { bindDialogLightDismiss } from '../../core/index.js';

const FOTOS_GALERIA = [
  { foto: 'assets/canva_media/imagenes/img_08_1120x630.png', titulo: 'Nuevo Puente Definitivo La Capitana', lugar: 'Huachipa · 2026' },
  { foto: 'assets/canva_media/imagenes/img_15_1152x864.png', titulo: 'Premio 2026 Buenas Prácticas CAD', lugar: 'Universidad del Pacífico' },
  { foto: 'assets/canva_media/imagenes/img_04_1008x568.png', titulo: 'Estadio AA.HH. Nicolás de Piérola', lugar: 'Grass sintético renovado' },
  { foto: 'assets/canva_media/imagenes/img_09_1076x717.png', titulo: '3 Nuevos Puentes Modulares', lugar: 'Cantuta, Vallecito y Santa Clara' },
  { foto: 'assets/canva_media/imagenes/img_10_945x756.png', titulo: 'Barreras Dinámicas D.U. 008-2026', lugar: '5 Quebradas protegidas' },
  { foto: 'assets/canva_media/imagenes/img_17_1600x900.png', titulo: 'Chosica en Cifras: Las Praderas', lugar: 'S/ 6.78 millones · +4,600 vecinos' },
  { foto: 'assets/canva_media/imagenes/img_07_1434x956.png', titulo: 'Sello Municipal Nivel Platinum', lugar: 'Reconocimiento MIDIS' },
  { foto: 'assets/canva_media/imagenes/img_02_1008x568.png', titulo: 'Inauguración con dirigentes vecinales', lugar: 'Nicolás de Piérola' },
  { foto: 'assets/canva_media/imagenes/img_03_1008x568.png', titulo: 'Tribunas llenas en inauguración', lugar: 'Lurigancho-Chosica' },
  { foto: 'assets/canva_media/imagenes/img_14_997x591.png', titulo: 'Avenidas asfaltadas y señalizadas', lugar: 'Toma aérea dron' },
  { foto: 'assets/canva_media/imagenes/img_16_1152x864.png', titulo: 'Ceremonia oficial BPGP 2026', lugar: 'Premio Nacional' },
  { foto: 'assets/canva_media/imagenes/img_18_1229x922.png', titulo: 'Cercanía con vecinos en obra', lugar: 'Lurigancho-Chosica' }
];

export function initGaleriaSlider() {
  const row1 = document.getElementById('gal-marquee-1');
  const row2 = document.getElementById('gal-marquee-2');
  const dlg = document.getElementById('lightbox');
  if (!row1 || !row2) return;

  const tile = (item, idx) => `
    <button type="button" data-gal-idx="${idx}" class="group relative h-52 w-72 sm:w-80 shrink-0 overflow-hidden rounded-2xl shadow-card focus:outline-none">
      <img src="${esc(item.foto)}" alt="${esc(item.titulo)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy">
      <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 text-left text-white">
        <span class="block text-sm font-bold leading-snug">${esc(item.titulo)}</span>
        <span class="block text-xs text-oro-light">${esc(item.lugar)}</span>
      </span>
    </button>`;

  const half1 = FOTOS_GALERIA.slice(0, 6);
  const half2 = FOTOS_GALERIA.slice(6);
  row1.className = 'marquee-track';
  row2.className = 'marquee-track reverse';
  row1.innerHTML = [...half1, ...half1].map((it, i) => tile(it, i % half1.length)).join('');
  row2.innerHTML = [...half2, ...half2].map((it, i) => tile(it, 6 + (i % half2.length))).join('');

  if (!dlg) return;
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbMeta = document.getElementById('lb-meta');

  const open = (idx) => {
    const it = FOTOS_GALERIA[idx];
    if (!it) return;
    lbImg.innerHTML = `<img src="${esc(it.foto)}" alt="${esc(it.titulo)}" class="h-full w-full object-contain bg-slate-950">`;
    lbTitle.textContent = it.titulo;
    lbMeta.textContent = it.lugar;
    dlg.showModal();
  };

  document.getElementById('galeria-home')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gal-idx]');
    if (b) open(+b.dataset.galIdx);
  });
  document.getElementById('lb-close')?.addEventListener('click', () => dlg.close());
  bindDialogLightDismiss(dlg);
}
