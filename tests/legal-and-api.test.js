import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  hasExplicitDoubleConsent,
  isValidEmail,
  maskEmail,
  maskSensitiveData,
  validateContactDto,
  validateSubscriptionDto
} from '../packages/shared/src/index.js';
import { createApp } from '../backend/src/app.js';
import { ENV } from '../backend/src/core/config/env.js';

function callApp(server, { method = 'GET', url = '/', body = null }) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { 'user-agent': 'NodeTestRunner/1.0' };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.destroy = () => {};

    const headers = {};
    const chunks = [];
    const res = {
      statusCode: 200,
      setHeader(k, v) { headers[k.toLowerCase()] = v; },
      writeHead(code, extra = {}) {
        this.statusCode = code;
        for (const [k, v] of Object.entries(extra)) headers[k.toLowerCase()] = v;
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        resolve({ status: this.statusCode, headers, text: Buffer.concat(chunks).toString('utf8') });
      }
    };

    server.emit('request', req, res);
    if (body !== null) req.emit('data', Buffer.from(JSON.stringify(body)));
    req.emit('end');
  });
}

test('@shared validadores, enmascaramiento PII y esquemas DTO', () => {
  assert.equal(isValidEmail('vecino@chosica.pe'), true);
  assert.equal(isValidEmail('invalido'), false);
  assert.equal(maskEmail('maria.torres@correo.pe'), 'ma***@correo.pe');
  assert.equal(maskSensitiveData('Mi DNI es 74909613'), 'Mi DNI es 74****13');
  assert.equal(hasExplicitDoubleConsent({ acceptTerms: true, acceptPrivacy: true }), true);
  assert.equal(hasExplicitDoubleConsent({ acceptTerms: 'true', acceptPrivacy: true }), false);
  assert.equal(validateSubscriptionDto({ email: 'a@b.pe', acceptTerms: true, acceptPrivacy: true }).ok, true);
  assert.equal(validateContactDto({ nombre: 'Ana', email: 'a@b.pe', motivo: 'Otro', mensaje: 'Hola mundo test', acceptTerms: true, acceptPrivacy: false }).ok, false);
});

test('Backend sirve /legal.html con HSTS y exige doble consentimiento en /api/*', async () => {
  const server = createApp();
  const legal = await callApp(server, { url: '/legal.html' });
  assert.equal(legal.status, 200);
  assert.match(legal.headers['strict-transport-security'] || '', /max-age=31536000/);

  const rejected = await callApp(server, {
    method: 'POST',
    url: '/api/legal/consent',
    body: { email: 'test@chosica.pe', acceptTerms: true, acceptPrivacy: false }
  });
  assert.equal(rejected.status, 400);

  const ok = await callApp(server, {
    method: 'POST',
    url: '/api/newsletter',
    body: { email: 'vecino@chosica.pe', acceptTerms: true, acceptPrivacy: true }
  });
  assert.equal(ok.status, 201);
  const parsed = JSON.parse(ok.text);
  assert.equal(parsed.ok, true);
  assert.match(parsed.auditId, /^audit_/);

  await fs.rm(path.join(ENV.DATA_DIR, 'legal_consent_audit.json'), { force: true });
  await fs.rm(path.join(ENV.DATA_DIR, 'suscripciones.json'), { force: true });
});
