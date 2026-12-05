import { hydrateIcons, initNav, initNewsletter, observeReveals, initCounters, initMediaModal, initManifesto, initMagnets, reduceMotion } from '../../core/index.js?v=20261126r';
import { initComparador } from './comparador.js?v=20261126r';
import { initReelsPhone } from './multimedia.js?v=20261126r';
import { initEnPantalla } from './enPantalla.js?v=20261126r';
import { initGaleriaSlider } from './galeriaSlider.js?v=20261126r';
import { initDigistudio } from "../../core/digistudio.js?v=20261205c";
import { initBpgpWidget, initLassieTransitions } from './bpgpWidget.js?v=20261126r';

function initReconocimientosStack() {
  const host = document.getElementById('reconocimientos-stack');
  if (!host || reduceMotion()) return;
  const slots = [...host.querySelectorAll('[data-rec-slot]')];
  if (!slots.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const total = slots.length;
    slots.forEach((slot, i) => {
      const card = slot.firstElementChild;
      if (!card) return;
      const next = slots[i + 1];
      if (!next) {
        card.style.transform = 'scale(1)';
        card.style.filter = 'none';
        return;
      }
      const rCur = slot.getBoundingClientRect();
      const rNext = next.getBoundingClientRect();
      // Cálculo adaptativo al 50% y 100% de zoom según la altura real de la tarjeta
      const cardH = rCur.height || 260;
      const overlap = Math.max(0, Math.min(1, (rCur.bottom - rNext.top) / cardH));
      const targetScale = 1 - (total - 1 - i) * 0.036;
      const sc = 1 - overlap * (1 - targetScale);
      card.style.transform = `scale(${sc.toFixed(4)})`;

      // Profundidad 3D sutil idéntica a Obras Emblemáticas
      const depth = (1 - overlap * 0.05 * (total - 1 - i)).toFixed(3);
      card.style.filter = overlap > 0.05 ? `brightness(${depth})` : 'none';
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

initDigistudio();
initNav();
observeReveals();
initManifesto();
initMagnets();
initCounters();
initMediaModal();
initComparador();
initBpgpWidget();
initLassieTransitions();
initReelsPhone();
initEnPantalla();
initGaleriaSlider();
initReconocimientosStack();
initNewsletter();
hydrateIcons();
