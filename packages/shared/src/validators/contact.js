export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function sanitizeText(value, maxLen = 1500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

export function maskEmail(email) {
  if (typeof email !== 'string' || !email.includes('@')) return '***';
  const [user, domain] = email.trim().split('@');
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}***@${domain}`;
}

export function maskSensitiveData(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\b(\d{2})\d{4}(\d{2})\b/g, '$1****$2')
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[TARJETA PROTEGIDA]');
}

export function hasExplicitDoubleConsent(payload) {
  return Boolean(payload && payload.acceptTerms === true && payload.acceptPrivacy === true);
}
