/**
 * FX Kit — animaciones de botones, opciones, textos, tarjetas e imágenes
 * (portadas desde Motion Showcase). Opt-in: solo actúa sobre elementos con `data-fx`.
 *
 *   <a class="btn" data-fx="magnetic-button">Ver obras</a>
 *   <h2 data-fx="studio-rise-blur" data-fx-on="view">Título</h2>
 *   <button data-fx="fx-confetti-button" data-fx-on="click">Enviar</button>
 *
 * Atributos:
 *   data-fx           id del efecto (ver fx-kit.html o vendor/motion-fx/catalog.json)
 *   data-fx-on        auto (por defecto: comportamiento persistente / se repite al pasar el mouse)
 *                     | hover | click | view | load
 *   data-fx-duration  segundos (por defecto 0.7)
 *   data-fx-scale     escala base (por defecto 1)
 *   data-fx-once      con data-fx-on="view": solo la primera vez que entra en pantalla
 *
 * El motor (vendor/motion-fx) se descarga solo si la página tiene algún [data-fx].
 * Con prefers-reduced-motion no se anima nada (los fondos estáticos taste-bg-* sí se aplican).
 */
import { reduceMotion } from './reveal.js';

const VER = '20261207b';
const VENDOR = new URL('../../vendor/motion-fx/', import.meta.url);
const SHADER_PALETTE = { bg: '#1F5216', accent: '#97D13F', ink: '#F4FAEC' };
const TRIGGERS = new Set(['auto', 'hover', 'click', 'view', 'load']);

let enginePromise = null;
let viewIO = null;
let mutationObs = null;
const bound = new WeakMap();

function loadEngine() {
  if (!enginePromise) enginePromise = import(new URL(`runElementEffect.js?v=${VER}`, VENDOR).href);
  return enginePromise;
}

function ensureCss(file) {
  const id = `fxkit-css-${file.replace(/\W/g, '')}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = new URL(`${file}?v=${VER}`, VENDOR).href;
  document.head.appendChild(link);
}

function needsCss(effectId) {
  if (effectId.startsWith('animate__')) ensureCss('animate.min.css');
  if (effectId.startsWith('taste-bg-')) ensureCss('backgrounds.css');
}

function readOptions(el) {
  const effectId = (el.dataset.fx || '').trim();
  const rawOn = (el.dataset.fxOn || 'auto').trim();
  const duration = Number.parseFloat(el.dataset.fxDuration);
  const scale = Number.parseFloat(el.dataset.fxScale);
  return {
    effectId,
    on: TRIGGERS.has(rawOn) ? rawOn : 'auto',
    duration: Number.isFinite(duration) && duration > 0 ? duration : 0.7,
    scale: Number.isFinite(scale) && scale > 0 ? scale : 1,
    once: el.hasAttribute('data-fx-once'),
  };
}

/** Reproduce un efecto una vez sobre `el` (sin dejar comportamiento persistente). */
export async function playFx(el, effectId, { duration = 0.7, scale = 1 } = {}) {
  if (!el || !effectId || reduceMotion()) return;
  needsCss(effectId);
  const { runElementEffect } = await loadEngine();
  runElementEffect(el, effectId, duration, scale, { persist: false });
}

/** Deja el efecto activo de forma persistente (hover, presión, brillo continuo, etc.). */
export async function attachFx(el, effectId, { duration = 0.7, scale = 1 } = {}) {
  if (!el || !effectId) return;
  const staticOnly = effectId.startsWith('taste-bg-');
  if (reduceMotion() && !staticOnly) return;
  needsCss(effectId);
  const { runElementEffect } = await loadEngine();
  runElementEffect(el, effectId, duration, scale, { persist: true, tastePalette: SHADER_PALETTE });
}

/** Quita el efecto y los listeners que haya agregado. */
export async function detachFx(el) {
  if (!el) return;
  const unbind = bound.get(el);
  if (unbind) unbind();
  bound.delete(el);
  if (enginePromise) (await enginePromise).cleanupElementEffect(el);
}

function getViewObserver() {
  if (viewIO) return viewIO;
  viewIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const opts = readOptions(el);
      if (opts.once) viewIO.unobserve(el);
      playFx(el, opts.effectId, opts);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -24px 0px' });
  return viewIO;
}

function bindEvent(el, type, opts) {
  const handler = () => playFx(el, opts.effectId, opts);
  el.addEventListener(type, handler, { passive: true });
  return () => el.removeEventListener(type, handler);
}

function bindElement(el) {
  if (bound.has(el)) return;
  const opts = readOptions(el);
  if (!opts.effectId) return;
  let unbind = () => {};
  if (opts.on === 'auto') attachFx(el, opts.effectId, opts);
  else if (opts.on === 'hover') unbind = bindEvent(el, 'mouseenter', opts);
  else if (opts.on === 'click') unbind = bindEvent(el, 'click', opts);
  else if (opts.on === 'load') playFx(el, opts.effectId, opts);
  else if (opts.on === 'view') {
    getViewObserver().observe(el);
    unbind = () => viewIO.unobserve(el);
  }
  bound.set(el, unbind);
}

/** Vincula todos los [data-fx] dentro de `root`. Se puede llamar varias veces. */
export function scanFx(root = document) {
  if (root.nodeType === 1 && root.hasAttribute('data-fx')) bindElement(root);
  root.querySelectorAll?.('[data-fx]').forEach(bindElement);
}

function watchMutations() {
  if (mutationObs || typeof MutationObserver === 'undefined') return;
  let pending = [];
  let raf = 0;
  mutationObs = new MutationObserver((records) => {
    records.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) pending.push(n); }));
    if (!pending.length || raf) return;
    raf = requestAnimationFrame(() => {
      const nodes = pending;
      pending = [];
      raf = 0;
      nodes.forEach((n) => { if (n.isConnected) scanFx(n); });
    });
  });
  mutationObs.observe(document.body, { childList: true, subtree: true });
}

export function initFxKit(root = document) {
  scanFx(root);
  watchMutations();
}
