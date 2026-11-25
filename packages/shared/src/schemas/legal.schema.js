import {
  hasExplicitDoubleConsent,
  isValidEmail,
  sanitizeText
} from '../validators/contact.js';

export function validateContactDto(payload) {
  const errors = [];
  const nombre = sanitizeText(payload?.nombre, 120);
  const email = typeof payload?.email === 'string' ? payload.email.trim() : '';
  const motivo = sanitizeText(payload?.motivo, 80);
  const mensaje = sanitizeText(payload?.mensaje, 1500);

  if (nombre.length < 2) errors.push('nombre');
  if (!isValidEmail(email)) errors.push('email');
  if (!motivo) errors.push('motivo');
  if (mensaje.length < 10) errors.push('mensaje');
  if (!hasExplicitDoubleConsent(payload)) errors.push('doubleConsent');

  return { ok: errors.length === 0, errors };
}

export function validateSubscriptionDto(payload) {
  const errors = [];
  const email = typeof payload?.email === 'string' ? payload.email.trim() : '';
  if (!isValidEmail(email)) errors.push('email');
  if (!hasExplicitDoubleConsent(payload)) errors.push('doubleConsent');
  return { ok: errors.length === 0, errors };
}
