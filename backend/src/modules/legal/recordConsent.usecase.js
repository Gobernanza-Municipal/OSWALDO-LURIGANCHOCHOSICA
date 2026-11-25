import crypto from 'node:crypto';
import {
  LEGAL_VERSIONS,
  hasExplicitDoubleConsent,
  maskEmail,
  sanitizeText
} from '../../../../packages/shared/src/index.js';
import { appendJsonRecord } from '../../core/storage/jsonLogStore.js';
import { getClientIp, readJsonBody, sendJson } from '../../core/http/json.js';

export async function persistLegalConsent({ email, channel, req }) {
  const record = {
    auditId: `audit_${crypto.randomUUID()}`,
    usuario: email ? maskEmail(email) : 'visitante_anonimo',
    channel: sanitizeText(channel || 'portal', 40),
    ipAddress: getClientIp(req),
    userAgent: sanitizeText(req.headers['user-agent'] || '', 240),
    termsVersion: LEGAL_VERSIONS.terms,
    privacyPolicyVersion: LEGAL_VERSIONS.privacy,
    method: 'explicit_checkbox_consent',
    acceptedAt: new Date().toISOString()
  };
  await appendJsonRecord('legal_consent_audit.json', record);
  return record;
}

export async function recordConsentUseCase(req, res) {
  try {
    const body = await readJsonBody(req);
    if (!hasExplicitDoubleConsent(body)) {
      return sendJson(res, 400, {
        ok: false,
        message: 'Debes aceptar de forma independiente los Términos y Condiciones y la Política de Privacidad.'
      });
    }
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const record = await persistLegalConsent({ email, channel: body.channel, req });
    return sendJson(res, 201, { ok: true, auditId: record.auditId, acceptedAt: record.acceptedAt });
  } catch (err) {
    return sendJson(res, err.status || 500, { ok: false, message: err.message || 'No se pudo registrar el consentimiento.' });
  }
}
