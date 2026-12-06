// bin/tunnel.js — Enlace público temporal (Cloudflare Quick Tunnel) con pantalla de carga estilo hacker.
// Topología A de servidor único: backend/server.js sirve API + frontend estático.
import { spawn, exec, execSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import dns from 'node:dns';
import { fileURLToPath } from 'node:url';
import { createHackerLoader } from './lib/hackerLoader.js';
import { fetchBody, waitForHttp, findFreePort, killTree, getLocalIp } from './lib/net.js';

// ── Configuración del proyecto ──────────────────────────────────────────
const TITLE = 'PORTAL OSWALDO VARGAS · ENLACE PÚBLICO';
const PROJECT_REGEX = /Oswaldo Vargas/i;        // texto que identifica a ESTE proyecto en el HTML
const SERVER_ENTRY = 'backend/server.js';
const BASE_PORT = Number(process.env.PORT) || 3000;
const HEALTH_PATH = '/';
const SOURCE_DIRS = ['backend/src', 'frontend/src', 'packages/shared/src'];
const MAX_ATTEMPTS = 12;
// ────────────────────────────────────────────────────────────────────────

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN_DIR = path.join(ROOT_DIR, 'bin');
const CLOUDFLARED_BIN = path.join(BIN_DIR, 'cloudflared.exe');
const CLOUDFLARED_URL = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe';
const loader = createHackerLoader({ title: TITLE, sourceDirs: SOURCE_DIRS.map((d) => path.join(ROOT_DIR, d)) });
const childProcs = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Reutiliza el portal si ya corre en :3000; si no, lo levanta en el primer puerto libre (dual-stack). */
async function ensureServer() {
  loader.step(`Escaneando puerto :${BASE_PORT} y servicios locales`);
  const existing = await fetchBody(BASE_PORT, HEALTH_PATH);
  if (existing.ok && PROJECT_REGEX.test(existing.body)) {
    loader.step('Portal ya activo · reutilizando servidor local');
    return BASE_PORT;
  }
  const port = await findFreePort(BASE_PORT);
  loader.step(`Levantando servidor del portal en :${port}`);
  const proc = spawn(process.execPath, [SERVER_ENTRY], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, PORT: String(port), HOST: '0.0.0.0', NO_OPEN: '1' }
  });
  let exited = false;
  proc.on('exit', () => { exited = true; });
  childProcs.push(proc);
  await waitForHttp(port, HEALTH_PATH, { attempts: 60, alive: () => !exited });
  loader.step(`Servidor local comprometido :${port}`);
  return port;
}

/** Lanza cloudflared (http2, sin QUIC/UDP 7844) y resuelve con { proc, url }. */
function openTunnel(port) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    let done = false;
    const proc = spawn(CLOUDFLARED_BIN, ['tunnel', '--url', `http://localhost:${port}`, '--protocol', 'http2', '--no-autoupdate'], { cwd: ROOT_DIR });
    const fail = (msg) => { if (!done) { done = true; reject(Object.assign(new Error(msg), { buffer })); } };
    const onData = (d) => {
      buffer = (buffer + d.toString()).slice(-10000);
      const m = !done && buffer.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
      if (m) { done = true; resolve({ proc, url: m[0] }); }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
    proc.on('error', (err) => fail(err.message));
    proc.on('exit', (code) => fail(`cloudflared se cerró (código ${code})`));
  });
}

/** Anti-NXDOMAIN: consulta directa a 1.1.1.1 / 8.8.8.8 (nunca dns.lookup, que cachea el negativo). */
async function waitForPublicDns(hostname, maxAttempts = 20) {
  const resolver = new dns.promises.Resolver();
  resolver.setServers(['1.1.1.1', '8.8.8.8']);
  for (let i = 0; i < maxAttempts; i += 1) {
    try { if ((await resolver.resolve4(hostname))?.length) return true; } catch {}
    await sleep(1500);
  }
  return false;
}

function copyToClipboard(text) {
  try { const clip = spawn('clip', { stdio: ['pipe', 'ignore', 'ignore'] }); clip.stdin.write(text); clip.stdin.end(); } catch {}
}

const cleanup = () => { childProcs.forEach((p) => killTree(p.pid)); process.exit(0); };
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

async function main() {
  loader.start();
  loader.step('Terminando procesos residuales del túnel');
  try { execSync('taskkill /f /im cloudflared.exe', { stdio: 'ignore' }); } catch {}

  const port = await ensureServer();

  if (!fs.existsSync(CLOUDFLARED_BIN)) {
    loader.step('Descargando binario del túnel cifrado (solo la primera vez)');
    fs.mkdirSync(BIN_DIR, { recursive: true });
    execSync(`curl -sL -o "${CLOUDFLARED_BIN}" ${CLOUDFLARED_URL}`, { stdio: 'ignore' });
  }

  let url = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS && !url; attempt += 1) {
    loader.step(`Perforando túnel cifrado hacia el exterior (intento ${attempt}/${MAX_ATTEMPTS})`);
    try {
      const res = await openTunnel(port);
      childProcs.push(res.proc);
      url = res.url;
    } catch (err) {
      if (attempt === MAX_ATTEMPTS) {
        const last = (err.buffer || '').split(/\r?\n/).filter(Boolean).slice(-3).join('\n');
        throw new Error(`No se pudo crear el enlace tras ${MAX_ATTEMPTS} intentos.\n${last}`);
      }
      const rateLimited = /429|Too Many Requests|1015/i.test(err.buffer || '');
      const waitSec = rateLimited ? Math.min(30 * attempt, 180) : 5;
      loader.step(rateLimited ? `El nodo remoto limitó las peticiones (429). Reintentando en ${waitSec}s` : `Túnel caído. Reinyectando en ${waitSec}s`);
      await sleep(waitSec * 1000);
    }
  }

  loader.step('Propagando rutas DNS por 1.1.1.1 / 8.8.8.8');
  await waitForPublicDns(new URL(url).hostname);
  await sleep(2500);
  try { execSync('ipconfig /flushdns', { stdio: 'ignore' }); } catch {}

  await loader.stop('ACCESO CONCEDIDO · ENLACE PÚBLICO ACTIVO');
  copyToClipboard(url);
  console.log(`  \x1b[97mENLACE PÚBLICO:\x1b[0m \x1b[92m\x1b[1m${url}\x1b[0m`);
  console.log(`  \x1b[97mLOCAL:\x1b[0m          \x1b[96mhttp://localhost:${port}\x1b[0m`);
  console.log(`  \x1b[97mWI-FI LOCAL:\x1b[0m    \x1b[96mhttp://${getLocalIp()}:${port}\x1b[0m`);
  console.log('\n  \x1b[90m(Copiado al portapapeles) No cierres esta ventana: si la cierras, el enlace deja de funcionar.\x1b[0m\n');
  if (process.env.NO_OPEN !== '1') exec(`start "" "${url}"`);
}

main().catch(async (err) => {
  await loader.stop('FALLO EN LA CONEXIÓN', false);
  console.error(`[!] Error: ${err.message}`);
  childProcs.forEach((p) => killTree(p.pid));
  process.exit(1);
});
