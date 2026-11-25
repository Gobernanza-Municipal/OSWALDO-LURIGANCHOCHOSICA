export function initNewsletter() {
  const form = document.getElementById('newsletter');
  const msg = document.getElementById('nl-msg');
  const email = document.getElementById('nl-email');
  const terms = document.getElementById('nl-terms');
  const privacy = document.getElementById('nl-privacy');
  if (!form || !msg || !email) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const show = (cls, text) => {
    msg.textContent = text;
    msg.className = `mt-2 min-h-[1.25rem] text-sm ${cls}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!email.checkValidity()) {
      show('text-red-300', 'Ingresa un correo electrónico válido.');
      email.focus();
      return;
    }
    if (terms && !terms.checked) {
      show('text-red-300', 'Debes aceptar los Términos y Condiciones.');
      terms.focus();
      return;
    }
    if (privacy && !privacy.checked) {
      show('text-red-300', 'Debes autorizar la Política de Privacidad.');
      privacy.focus();
      return;
    }

    const gotcha = form.querySelector('input[name="_gotcha"]')?.value || '';
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await fetch(form.getAttribute('action') || '/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: email.value.trim(),
          acceptTerms: Boolean(terms?.checked),
          acceptPrivacy: Boolean(privacy?.checked),
          _gotcha: gotcha
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'No se pudo completar la suscripción.');
      show('text-green-300', '¡Gracias! Te has suscrito correctamente.');
      form.reset();
    } catch (err) {
      show('text-red-300', err.message || 'No se pudo enviar. Inténtalo nuevamente en unos minutos.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
