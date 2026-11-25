import crypto from 'node:crypto';
import {
  hasExplicitDoubleConsent,
  isValidEmail,
  maskEmail,
  maskSensitiveData,
  sanitizeText
} from '../../../../packages/shared/src/index.js';
import { appendJsonRecord } from '../../core/storage/jsonLogStore.js';
import { readJsonBody, sendJson } from '../../core/http/json.js';
import { persistLegalConsent } from '../legal/recordConsent.usecase.js';

export async function submitContactUseCase(req, res) {
  try {
    const body = await readJsonBody(req);
    if (typeof body._gotcha === 'string' && body._gotcha.trim() !== '') {
      return sendJson(res, 200, { ok: true });
    }
    const nombre = sanitizeText(body.nombre, 120);
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const telefono = sanitizeText(body.telefono, 30);
    const motivo = sanitizeText(body.motivo, 80);
    const mensaje = maskSensitiveData(sanitizeText(body.mensaje, 1500));

    if (nombre.length < 2 || !isValidEmail(email) || !motivo || mensaje.length < 10) {
      return sendJson(res, 400, { ok: false, message: 'Revisa los campos obligatorios del formulario.' });
    }
    if (!hasExplicitDoubleConsent(body)) {
      return sendJson(res, 400, {
        ok: false,
        message: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad por separado.'
      });
    }

    const consent = await persistLegalConsent({ email, channel: 'contacto', req });
    await appendJsonRecord('contacto_mensajes.json', {
      id: crypto.randomUUID(),
      auditId: consent.auditId,
      nombre,
      emailMasked: maskEmail(email),
      telefono: telefono ? maskSensitiveData(telefono) : '',
      motivo,
      mensaje,
      createdAt: new Date().toISOString()
    });

    return sendJson(res, 201, { ok: true, auditId: consent.auditId });
  } catch (err) {
    return sendJson(res, err.status || 500, { ok: false, message: 'No se pudo procesar tu mensaje.' });
  }
}
