import http from 'node:http';
import { serveFileUseCase } from './modules/static/serveFile.usecase.js';
import { recordConsentUseCase } from './modules/legal/recordConsent.usecase.js';
import { submitContactUseCase } from './modules/contacto/submitContact.usecase.js';
import { subscribeCommunityUseCase } from './modules/contacto/subscribeCommunity.usecase.js';
import { checkRateLimit } from './core/middlewares/rateLimit.js';
import { getClientIp, sendJson } from './core/http/json.js';

export function createApp() {
  return http.createServer((req, res) => {
    const ip = getClientIp(req);
    const globalLimit = checkRateLimit(`global:${ip}`, 300);
    if (!globalLimit.allowed) {
      return sendJson(
        res,
        429,
        { ok: false, message: 'Demasiadas solicitudes. Intenta en un minuto.' },
        { 'Retry-After': String(globalLimit.retryAfter) }
      );
    }

    const pathname = (req.url || '/').split('?')[0];

    if (req.method === 'POST' && pathname.startsWith('/api/')) {
      const apiLimit = checkRateLimit(`api:${ip}`, 15);
      if (!apiLimit.allowed) {
        return sendJson(
          res,
          429,
          { ok: false, message: 'Has enviado demasiadas solicitudes. Espera un momento.' },
          { 'Retry-After': String(apiLimit.retryAfter) }
        );
      }

      if (pathname === '/api/legal/consent') return recordConsentUseCase(req, res);
      if (pathname === '/api/contacto') return submitContactUseCase(req, res);
      if (pathname === '/api/newsletter') return subscribeCommunityUseCase(req, res, 'newsletter');
      if (pathname === '/api/comunidad') return subscribeCommunityUseCase(req, res, 'comunidad');
      return sendJson(res, 404, { ok: false, message: 'Ruta no encontrada.' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('405 - Método no permitido');
    }

    serveFileUseCase(req, res);
  });
}
