const reduceMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function formatNum(val, decimals = 0) {
  return Number(val).toLocaleString('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function animateNumber(el, target, {
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 900,
  from = null
} = {}) {
  if (!el) return;
  const to = Number(target);
  const startVal = from !== null ? Number(from) : (el.dataset.currentVal !== undefined ? Number(el.dataset.currentVal) : 0);

  if (el._numRaf) cancelAnimationFrame(el._numRaf);
  el.classList.add('num-live');

  if (reduceMotion() || (startVal === to && el.dataset.currentVal !== undefined)) {
    el.dataset.currentVal = String(to);
    el.textContent = `${prefix}${formatNum(to, decimals)}${suffix}`;
    return;
  }

  el.classList.add('num-updating');
  const t0 = performance.now();

  const step = (now) => {
    const p = Math.min((now - t0) / duration, 1);
    const val = startVal + (to - startVal) * easeOutExpo(p);
    el.textContent = `${prefix}${formatNum(val, decimals)}${suffix}`;
    if (p < 1) {
      el._numRaf = requestAnimationFrame(step);
    } else {
      el.dataset.currentVal = String(to);
      el.textContent = `${prefix}${formatNum(to, decimals)}${suffix}`;
      el.classList.remove('num-updating');
      el._numRaf = null;
    }
  };

  el._numRaf = requestAnimationFrame(step);
}

export function animateMultiNumbers(el, targets, renderFn, duration = 650) {
  if (!el) return;
  const prev = el._prevNums || targets.map(() => 0);
  if (el._numRaf) cancelAnimationFrame(el._numRaf);
  el.classList.add('num-live');

  if (reduceMotion()) {
    el._prevNums = [...targets];
    el.textContent = renderFn(targets);
    return;
  }

  el.classList.add('num-updating');
  const t0 = performance.now();

  const step = (now) => {
    const p = Math.min((now - t0) / duration, 1);
    const k = easeOutExpo(p);
    const cur = targets.map((t, i) => prev[i] + (t - prev[i]) * k);
    el.textContent = renderFn(cur);
    if (p < 1) {
      el._numRaf = requestAnimationFrame(step);
    } else {
      el._prevNums = [...targets];
      el.textContent = renderFn(targets);
      el.classList.remove('num-updating');
      el._numRaf = null;
    }
  };

  el._numRaf = requestAnimationFrame(step);
}

export function initCounters(root = document) {
  const co = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        const el = en.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';

        if (en.isIntersecting) {
          animateNumber(el, target, { prefix, suffix, decimals, duration: 1200, from: 0 });
        } else if (!reduceMotion()) {
          // Reinicia suavemente al salir de vista para contar al volver con el scroll
          el.dataset.currentVal = '0';
        }
      });
    },
    { threshold: 0.35 }
  );

  root.querySelectorAll('[data-count]').forEach((el) => co.observe(el));
}
