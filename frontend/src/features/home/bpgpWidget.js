import { reduceMotion } from '../../core/reveal.js';
import { animateNumber } from '../../core/counter.js';

const BPGP_TABS = {
  barreras: {
    badge: '90,91 % · 20 de 22 barreras existentes operativas',
    title: '20 de las 22 barreras dinámicas existentes volvieron a operar (90,91 %)',
    desc: 'La práctica ganadora del Premio BPGP 2026 recuperó 20 de las 22 barreras existentes en quebradas de Chosica. Adicionalmente, mediante el D.U. N.° 008-2026 (19/08/2026) se previeron 6 nuevas unidades con intervención autorizada a la ANA en Yanacoto (1), Quirio (1), La Ronda (1), Chacrasana (2) y Señor de los Milagros (1).',
    chips: ['20/22 barreras existentes (90,91 %)', 'Ficha separada: 6 previstas D.U. 008-2026', 'Articulación con ANA', 'Premio BPGP 2026'],
    kpiIndex: 0
  },
  intervenciones: {
    badge: '53 Intervenciones Físicas (2025–2026) + 18 Equipos de Monitoreo',
    title: '24 intervenciones en quebradas, 29 en el río Rímac y 6 brigadas voluntarias',
    desc: 'Durante 2025–2026 se ejecutaron 53 intervenciones físicas (24 en quebradas y 29 en el cauce del río Rímac), se reforzaron 18 equipos de monitoreo (9 sistemas de alerta temprana SAT y 9 pluviómetros) y se organizaron 6 brigadas comunitarias voluntarias.',
    chips: ['24 en quebradas', '29 en el río Rímac', '9 SAT + 9 pluviómetros (18 equipos)', '6 brigadas voluntarias'],
    kpiIndex: 1
  },
  damnificados: {
    badge: '0 Fallecidos, Heridos y Damnificados · Alcance: Zonas Intervenidas',
    title: 'Cero fallecidos, heridos y damnificados en zonas intervenidas (2025 y 2026)',
    desc: 'Alcance del indicador: en las zonas intervenidas, durante las temporadas de lluvias de 2025 y 2026, la ficha oficial del Premio BPGP 2026 reporta cero fallecidos, cero heridos y cero damnificados.',
    chips: ['Alcance: Zonas intervenidas', 'Lluvias 2025: 0 afectados', 'Lluvias 2026: 0 afectados', 'Fuente: Ficha Premio BPGP 2026'],
    kpiIndex: 2
  },
  beneficiarios: {
    badge: 'Ganadora Premio BPGP 2026 · Movilidad y Espacios Públicos Sostenibles',
    title: '«Chosica se prepara antes de las lluvias» — Ciudadanos al Día (CAD)',
    desc: 'Reconocida como ganadora del Premio a las Buenas Prácticas en Gestión Pública 2026 en la categoría Movilidad y Espacios Públicos Sostenibles por recuperar barreras existentes y combinar obras de mitigación, monitoreo temprano y brigadas comunitarias.',
    chips: ['Ganadora BPGP 2026 (CAD)', 'Movilidad y Espacios Públicos Sostenibles', '18 equipos de monitoreo', '6 brigadas comunitarias'],
    kpiIndex: -1
  }
};

export function initBpgpWidget() {
  const root = document.getElementById('bpgp-orbital-widget');
  if (!root) return;

  const tabsWrap = root.querySelector('[data-bpgp-tabs]');
  const indicator = root.querySelector('[data-bpgp-indicator]');
  const buttons = [...root.querySelectorAll('[data-bpgp-tab]')];
  const nodes = [...root.querySelectorAll('[data-bpgp-node]')];
  const kpiCards = [...root.querySelectorAll('[data-bpgp-kpi]')];
  const detailBox = root.querySelector('[data-bpgp-detail]');
  const badgeEl = root.querySelector('[data-bpgp-badge]');
  const titleEl = root.querySelector('[data-bpgp-title]');
  const descEl = root.querySelector('[data-bpgp-desc]');
  const chipsEl = root.querySelector('[data-bpgp-chips]');

  function moveIndicator(btn) {
    if (!indicator || !tabsWrap || !btn) return;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    indicator.style.width = `${btnRect.width}px`;
    indicator.style.height = `${btnRect.height}px`;
    indicator.style.transform = `translate3d(${btnRect.left - wrapRect.left}px, ${btnRect.top - wrapRect.top}px, 0)`;
  }

  function activateTab(key, triggerCount = false) {
    const info = BPGP_TABS[key];
    if (!info) return;

    buttons.forEach((b) => {
      const active = b.dataset.bpgpTab === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) moveIndicator(b);
    });

    nodes.forEach((n) => {
      const match = n.dataset.bpgpNode === key || key === 'beneficiarios';
      n.classList.toggle('is-highlighted', match);
      n.classList.toggle('is-dimmed', !match);
    });

    kpiCards.forEach((card, idx) => {
      const highlight = info.kpiIndex === -1 || info.kpiIndex === idx;
      card.classList.toggle('is-focused', highlight);
      if (triggerCount && highlight) {
        const numEl = card.querySelector('[data-count]');
        if (numEl) {
          animateNumber(numEl, parseFloat(numEl.dataset.count), {
            decimals: parseInt(numEl.dataset.decimals || '0', 10),
            suffix: numEl.dataset.suffix || '',
            duration: 950,
            from: 0
          });
        }
      }
    });

    if (detailBox) {
      detailBox.classList.remove('lassie-detail-swap');
      void detailBox.offsetWidth;
      detailBox.classList.add('lassie-detail-swap');
    }
    if (badgeEl) badgeEl.textContent = info.badge;
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
    if (chipsEl) {
      chipsEl.innerHTML = info.chips
        .map((c) => `<span class="bpgp-chip">${c}</span>`)
        .join('');
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.bpgpTab, true));
  });

  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      if (node.dataset.bpgpNode) activateTab(node.dataset.bpgpNode, true);
    });
  });

  window.addEventListener('resize', () => {
    const current = buttons.find((b) => b.classList.contains('is-active'));
    if (current) moveIndicator(current);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        root.classList.toggle('is-drawn', en.isIntersecting);
      });
    }, { threshold: 0.22 });
    io.observe(root);
  } else {
    root.classList.add('is-drawn');
  }

  requestAnimationFrame(() => activateTab('barreras', false));
}

export function initLassieTransitions() {
  const heroStage = document.querySelector('[data-hero-sketch-stage]');
  const replayBtn = document.querySelector('[data-hero-sketch-replay]');
  if (heroStage && replayBtn) {
    replayBtn.addEventListener('click', () => {
      heroStage.classList.remove('is-opened');
      void heroStage.offsetWidth;
      setTimeout(() => heroStage.classList.add('is-opened'), 60);
    });
  }
  if (heroStage) {
    requestAnimationFrame(() => setTimeout(() => heroStage.classList.add('is-opened'), 140));
  }

  if (reduceMotion()) return;
  const morphTargets = [...document.querySelectorAll('[data-lassie-morph]')];
  if (!morphTargets.length) return;

  let ticking = false;
  const updateScrollMorph = () => {
    ticking = false;
    const vh = window.innerHeight || 800;
    morphTargets.forEach((el) => {
      const r = el.getBoundingClientRect();
      const raw = (vh - r.top) / (vh * 0.85);
      const p = Math.max(0, Math.min(1, raw));
      el.style.setProperty('--lassie-p', p.toFixed(3));
    });
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollMorph);
    }
  }, { passive: true });
  updateScrollMorph();
}
