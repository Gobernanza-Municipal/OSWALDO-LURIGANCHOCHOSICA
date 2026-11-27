import { esc } from '/shared/index.js';
import { hydrateIcons, initNav, initNewsletter, observeReveals } from '../../core/index.js';
import { CANALES, REDES, INTERESES, FAQ } from './data.js';

initNav();

const canalesUl = document.getElementById('canales');
canalesUl.innerHTML = CANALES.map((c) => {
  const inner = `<span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bosque text-oro-light"><svg class="h-6 w-6" data-icon="${c.icono}" aria-hidden="true"></svg></span>
    <span class="min-w-0"><span class="block text-xs font-bold uppercase tracking-wider text-territorio">${esc(c.titulo)}</span><span class="block break-words font-display text-base font-extrabold text-bosque">${esc(c.valor)}</span><span class="block text-sm text-muted">${esc(c.nota)}</span></span>`;
  const cls = 'flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card';
  return `<li>${c.href ? `<a href="${esc(c.href)}" ${c.externo ? 'target="_blank" rel="noopener noreferrer"' : ''} class="${cls} transition-colors hover:border-territorio-light">${inner}</a>` : `<div class="${cls}">${inner}</div>`}</li>`;
}).join('');

const redesGrid = document.getElementById('redes-grid');
redesGrid.innerHTML = REDES.map((r, i) => `<li class="reveal" style="transition-delay:${i * 50}ms"><a href="${esc(r.href)}" target="_blank" rel="noopener noreferrer" class="flex h-full flex-col items-center rounded-3xl border border-slate-100 bg-white p-5 text-center shadow-card transition-all hover:-translate-y-1 hover:border-territorio-light">
  <span class="grid h-14 w-14 place-items-center rounded-2xl bg-bosque text-oro-light"><svg class="h-7 w-7" data-icon="${r.n.toLowerCase()}" aria-hidden="true"></svg></span>
  <span class="mt-4 font-display text-base font-extrabold text-bosque">${esc(r.n)}</span>
  <span class="mt-0.5 break-all text-sm text-muted">${esc(r.u)}</span><span class="sr-only"> (se abre en una pestaña nueva)</span></a></li>`).join('');

document.getElementById('m-int').innerHTML = INTERESES.map((t) => `<label class="cursor-pointer"><input type="checkbox" name="intereses" value="${esc(t)}" class="peer sr-only"><span class="inline-block rounded-full border border-white/40 px-4 py-2 text-sm font-semibold text-white transition-colors peer-checked:border-oro-light peer-checked:bg-oro-light peer-checked:text-bosque peer-focus-visible:ring-2 peer-focus-visible:ring-white">${esc(t)}</span></label>`).join('');

document.getElementById('faq').innerHTML = FAQ.map(([q, a], i) => `<details class="group rounded-2xl border border-slate-200 bg-white p-5 shadow-card" ${i === 0 ? 'open' : ''}>
  <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-extrabold text-bosque"><span>${esc(q)}</span><svg class="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" data-icon="plus" aria-hidden="true"></svg></summary>
  <p class="mt-3 text-[15px] leading-relaxed text-muted">${esc(a)}</p></details>`).join('');

async function postJson(url, payload, { ok, error }) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'No se pudo enviar.');
    ok(data);
  } catch (err) {
    error(err.message);
  }
}

(() => {
  const form = document.getElementById('contact-form'), status = document.getElementById('c-status'), btn = document.getElementById('c-send');
  const msg = document.getElementById('c-msg'), count = document.getElementById('c-count');
  msg.addEventListener('input', () => { count.textContent = `${msg.value.length} / 1500`; });
  const MSGS = {
    'c-nombre': 'Escribe tu nombre completo.',
    'c-email': 'Ingresa un correo electrónico válido.',
    'c-motivo': 'Selecciona el motivo de tu mensaje.',
    'c-msg': 'Escribe un mensaje de al menos 10 caracteres.',
    'c-terms': 'Debes aceptar los Términos y Condiciones para continuar.',
    'c-privacy': 'Debes autorizar la Política de Privacidad para continuar.'
  };
  const setErr = (id, on) => {
    const el = document.getElementById(id), p = form.querySelector(`[data-err="${id}"]`);
    p.textContent = on ? MSGS[id] : ''; p.classList.toggle('hidden', !on);
    el.setAttribute('aria-invalid', on ? 'true' : 'false');
    if (on) {
      el.setAttribute('aria-describedby', `${id}-err`); p.id = `${id}-err`;
      el.classList.remove('fx-input-error');
      void el.offsetWidth;
      el.classList.add('fx-input-error');
    } else {
      el.removeAttribute('aria-describedby');
      el.classList.remove('fx-input-error');
    }
    el.classList.toggle('border-red-600', on && el.type !== 'checkbox');
  };
  const show = (cls, text) => { status.className = `mt-5 rounded-2xl p-4 text-sm font-medium ${cls}`; status.textContent = text; };
  Object.keys(MSGS).forEach((id) => { const el = document.getElementById(id); ['input', 'change'].forEach((ev) => el.addEventListener(ev, () => { if (el.checkValidity()) setErr(id, false); })); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(MSGS).forEach((id) => { const el = document.getElementById(id), bad = !el.checkValidity(); setErr(id, bad); if (bad && !first) first = el; });
    if (first) { first.focus(); show('bg-red-50 text-red-800', 'Revisa los campos marcados e inténtalo de nuevo.'); return; }
    btn.disabled = true; status.className = 'hidden';
    await postJson(form.getAttribute('action') || '/api/contacto', {
      nombre: document.getElementById('c-nombre').value.trim(),
      email: document.getElementById('c-email').value.trim(),
      telefono: document.getElementById('c-tel').value.trim(),
      motivo: document.getElementById('c-motivo').value,
      mensaje: msg.value.trim(),
      acceptTerms: document.getElementById('c-terms').checked,
      acceptPrivacy: document.getElementById('c-privacy').checked,
      _gotcha: form.querySelector('input[name="_gotcha"]')?.value || ''
    }, {
      ok: () => { form.reset(); show('bg-green-50 text-green-900', '¡Gracias! Recibimos tu mensaje y te responderemos pronto.'); count.textContent = '0 / 1500'; },
      error: (m) => show('bg-red-50 text-red-800', m || 'No se pudo enviar. Inténtalo nuevamente en unos minutos.')
    });
    btn.disabled = false;
  });
})();

(() => {
  const form = document.getElementById('com-form'), st = document.getElementById('m-status');
  const em = document.getElementById('m-email'), terms = document.getElementById('m-terms'), privacy = document.getElementById('m-privacy');
  const btn = form.querySelector('button[type="submit"]');
  const show = (cls, t) => { st.className = `mt-4 min-h-[1.25rem] text-sm font-medium ${cls}`; st.textContent = t; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!em.checkValidity()) { show('text-red-200', 'Ingresa un correo electrónico válido.'); em.focus(); return; }
    if (!terms.checked) { show('text-red-200', 'Debes aceptar los Términos y Condiciones para suscribirte.'); terms.focus(); return; }
    if (!privacy.checked) { show('text-red-200', 'Debes autorizar la Política de Privacidad para suscribirte.'); privacy.focus(); return; }
    if (btn) btn.disabled = true;
    const intereses = [...form.querySelectorAll('input[name="intereses"]:checked')].map((i) => i.value);
    await postJson(form.getAttribute('action') || '/api/comunidad', {
      nombre: document.getElementById('m-nombre').value.trim(),
      email: em.value.trim(),
      intereses,
      acceptTerms: terms.checked,
      acceptPrivacy: privacy.checked,
      _gotcha: form.querySelector('input[name="_gotcha"]')?.value || ''
    }, {
      ok: () => { form.reset(); show('text-green-200', '¡Gracias! Ya formas parte de la comunidad.'); },
      error: (m) => show('text-red-200', m || 'No se pudo enviar. Inténtalo nuevamente en unos minutos.')
    });
    if (btn) btn.disabled = false;
  });
})();

observeReveals(document);
initNewsletter();
hydrateIcons();
