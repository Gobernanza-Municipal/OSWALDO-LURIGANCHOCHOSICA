/* Efectos estilo "Digistudio": título partido letra por letra, párrafo palabra por palabra,
   parallax con el puntero y barridos de títulos. Todo se repite al subir y al bajar el scroll. */
import { reduceMotion } from './reveal.js';

function splitChars(el) {
  if (el.dataset.digiDone) return;
  el.dataset.digiDone = '1';
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let i = 0;
  text.split(/\s+/).forEach((word, wi, arr) => {
    const w = document.createElement('span');
    w.className = wi === arr.length - 1 && arr.length > 1 ? 'digi-word digi-word--accent' : 'digi-word';
    w.setAttribute('aria-hidden', 'true');
    [...word].forEach((ch) => {
      const mask = document.createElement('span');
      mask.className = 'digi-char-mask';
      const c = document.createElement('span');
      c.className = 'digi-char';
      c.style.setProperty('--i', i++);
      c.textContent = ch;
      mask.appendChild(c);
      w.appendChild(mask);
    });
    el.appendChild(w);
    if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
  });
}

function splitWords(el) {
  if (el.dataset.digiDone) return;
  el.dataset.digiDone = '1';
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((word, i) => {
    const s = document.createElement('span');
    s.className = 'digi-w';
    s.style.setProperty('--i', i);
    s.textContent = word;
    el.appendChild(s);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
}

function bindParallax(hero) {
  const layers = [...hero.querySelectorAll('[data-digi-depth]')];
  layers.forEach((l) => l.style.setProperty('--d', l.dataset.digiDepth));
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let raf = 0;
  hero.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
      hero.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--px', 0);
    hero.style.setProperty('--py', 0);
  }, { passive: true });
  // Las variables se heredan: se propagan a las capas desde el hero
}

export function initDigistudio(root = document) {
  const hero = root.querySelector('.digi-hero');
  const reduce = reduceMotion();

  if (hero) {
    hero.querySelectorAll('[data-digi-split]').forEach(splitChars);
    hero.querySelectorAll('[data-digi-words]').forEach(splitWords);
    if (reduce) {
      hero.classList.add('is-in');
    } else {
      bindParallax(hero);
      // Bidireccional: entra → anima; sale → se reinicia para repetir al volver
      new IntersectionObserver((entries) => {
        entries.forEach((en) => hero.classList.toggle('is-in', en.isIntersecting));
      }, { threshold: 0.25 }).observe(hero);
    }
  }

  if (reduce) return;

  // Barrido de máscara en los títulos de sección (h2), repetible al subir y bajar
  const headings = [...root.querySelectorAll('main section h2')].filter((h) => !h.closest('.digi-hero, dialog'));
  // Se observa el contenedor (un elemento recortado al 100% por su clip-path no cuenta como visible)
  const owners = new Map();
  const hio = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      (owners.get(en.target) || []).forEach((h) => h.classList.toggle('is-in', en.isIntersecting));
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  headings.forEach((h) => {
    h.classList.add('digi-heading');
    const box = h.parentElement || h;
    if (!owners.has(box)) {
      owners.set(box, []);
      hio.observe(box);
    }
    owners.get(box).push(h);
  });
}
