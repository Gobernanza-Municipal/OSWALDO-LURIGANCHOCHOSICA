/** Muestras y fragmentos copiables por tipo de elemento (boton | letra | tarjeta | imagen | panel). */

const IMG = 'assets/contenido/las-praderas/praderas-1.jpg';

const SAMPLES = {
  boton: '<button type="button" class="fxk-sample fxk-btn">Ver obras</button>',
  letra: '<span class="fxk-sample fxk-text">Lurigancho-Chosica 2026</span>',
  imagen: `<img class="fxk-sample fxk-img" src="${IMG}" alt="Las Praderas" loading="lazy" width="220" height="140">`,
  tarjeta: '<div class="fxk-sample fxk-tile"><b>201 obras</b><span>culminadas en 8 sectores</span></div>',
  panel: '<div class="fxk-sample fxk-panel"><b>Sección destacada</b></div>',
};

export function sampleHtml(kind) {
  return SAMPLES[kind] || SAMPLES.boton;
}

const SNIPPETS = {
  boton: (id) => `<a class="btn" href="#" data-fx="${id}">Ver obras</a>`,
  letra: (id) => `<h2 data-fx="${id}" data-fx-on="view">Lurigancho-Chosica</h2>`,
  imagen: (id) => `<img src="assets/contenido/..." alt="" data-fx="${id}" data-fx-on="view">`,
  tarjeta: (id) => `<article class="rounded-2xl bg-white p-6 shadow-card" data-fx="${id}">…</article>`,
  panel: (id) => `<section class="relative overflow-hidden" data-fx="${id}">…</section>`,
};

export function snippetFor(item) {
  const make = SNIPPETS[item.k] || SNIPPETS.boton;
  return make(item.id);
}
