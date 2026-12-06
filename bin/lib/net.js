// bin/lib/net.js — Utilidades de red compartidas por start.js y tunnel.js.
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import { execSync } from 'node:child_process';

export function getLocalIp() {
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const iface of ifaces || []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return '127.0.0.1';
}

/** GET a localhost:port (IPv4 o IPv6) — devuelve estado, cuerpo, bytes, latencia y código de error real. */
export function fetchBody(port, urlPath = '/') {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const done = (r) => resolve({ ms: Date.now() - t0, ...r });
    const req = http.get(`http://localhost:${port}${urlPath}`, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk.toString(); });
      res.on('end', () => done({ ok: true, status: res.statusCode, body, bytes: Buffer.byteLength(body) }));
    });
    req.on('error', (err) => done({ ok: false, status: 0, body: '', error: err.code || err.message }));
    req.setTimeout(1500, () => { req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })); });
  });
}

/** Espera hasta que el puerto responda HTTP. `tick` recibe el estado real de cada intento. */
export async function waitForHttp(port, urlPath = '/', { attempts = 120, delay = 500, tick = () => {}, alive = () => true } = {}) {
  for (let i = 1; i <= attempts; i += 1) {
    if (!alive()) throw new Error('el proceso terminó antes de responder');
    const res = await fetchBody(port, urlPath);
    if (res.ok) return res;
    tick(`intento ${i}/${attempts} · ${res.error}`);
    await new Promise((r) => setTimeout(r, delay));
  }
  throw new Error(`sin respuesta HTTP en :${port}${urlPath}`);
}

/** Dual-stack: sin host explícito detecta también IPv6 (:::puerto). */
function canListen(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => srv.close(() => resolve(true)));
    srv.listen(port);
  });
}

/** true si alguien acepta conexiones en host:port. */
function isListening(host, port) {
  return new Promise((resolve) => {
    const sock = net.connect({ host, port });
    const done = (v) => { sock.destroy(); resolve(v); };
    sock.once('connect', () => done(true));
    sock.once('error', () => done(false));
    sock.setTimeout(500, () => done(false));
  });
}

/** Libre solo si nadie escucha en IPv4 ni IPv6 y además se puede abrir (Windows permite :: aunque ::1 esté tomado). */
export async function isPortFree(port) {
  if (await isListening('127.0.0.1', port)) return false;
  if (await isListening('::1', port)) return false;
  return canListen(port);
}

export async function findFreePort(startPort) {
  for (let p = startPort; p < startPort + 40; p += 1) {
    if (await isPortFree(p)) return p;
  }
  throw new Error(`no hay puerto libre desde ${startPort}`);
}

/** PID que escucha en el puerto (Windows, vía netstat). null si no se puede determinar. */
export function pidOnPort(port) {
  try {
    const rows = execSync('netstat -ano -p tcp', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/);
    const row = rows.find((r) => /LISTEN/i.test(r) && new RegExp(`[:.]${port}\\s`).test(r));
    return row ? row.trim().split(/\s+/).pop() : null;
  } catch { return null; }
}

/** Mata un proceso y todo su árbol (npm → concurrently → node/vite). */
export function killTree(pid) {
  if (!pid) return;
  try { execSync(`taskkill /pid ${pid} /T /F`, { stdio: 'ignore' }); } catch {}
}
