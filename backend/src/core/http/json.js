import { applySecurityHeaders } from '../middlewares/securityHeaders.js';

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function sendJson(res, status, payload, extraHeaders = {}) {
  applySecurityHeaders(res, 'api', false);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

export function readJsonBody(req, maxBytes = 16_384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Payload demasiado grande'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8') || '{}';
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(Object.assign(new Error('JSON inválido'), { status: 400 }));
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('JSON mal formado'), { status: 400 }));
      }
    });

    req.on('error', () => reject(Object.assign(new Error('Error de lectura'), { status: 400 })));
  });
}
