import crypto from 'node:crypto';
import {
  hasExplicitDoubleConsent,
  isValidEmail,
  maskEmail,
  sanitizeText
} from '../../../../packages/shared/src/index.js';
import { appendJsonRecord } from '../../core/storage/jsonLogStore.js';
import { readJsonBody, sendJson } from '../../core/http/json.js';
import { persistLegalConsent } from '../legal/recordConsent.usecase.js';

export async function subscribeCommunityUseCase(req, res, channel = 'newsletter') {
  try {
    const body = await readJsonBody(req);
    if (typeof body._gotcha === 'string' && body._gotcha.trim() !== '') {
      return sendJson(res, 200, { ok: true });
    }
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const nombre = sanitizeText(body.nombre, 120);
    const intereses = Array.isArray(body.intereses)
      ? body.intereses.map((item) => sanitizeText(item, 60)).filter(Boolean).slice(0, 8)
      : [];

    if (!isValidEmail(email)) {
      return sendJson(res, 400, { ok: false, message: 'Ingresa un correo electrónico válido.' });
    }
    if (!hasExplicitDoubleConsent(body)) {
      return sendJson(res, 400, {
        ok: false,
        message: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad por separado.'
      });
    }

    const consent = await persistLegalConsent({ email, channel, req });
    await appendJsonRecord('suscripciones.json', {
      id: crypto.randomUUID(),
      auditId: consent.auditId,
      channel,
      nombre,
      emailMasked: maskEmail(email),
      intereses,
      createdAt: new Date().toISOString()
    });

    return sendJson(res, 201, { ok: true, auditId: consent.auditId });
  } catch (err) {
    return sendJson(res, err.status || 500, { ok: false, message: 'No se pudo completar la suscripción.' });
  }
}
