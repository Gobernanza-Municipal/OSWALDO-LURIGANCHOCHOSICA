// bin/start.js — Arrancador local con pantalla de carga estilo hacker (finta) sobre pasos reales.
// Topología A de servidor único: backend/server.js sirve API + frontend estático.
import { spawn, exec } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHackerLoader } from './lib/hackerLoader.js';
import { fetchBody, waitForHttp, isPortFree, findFreePort, pidOnPort, killTree, getLocalIp } from './lib/net.js';

// ── Configuración del proyecto ──────────────────────────────────────────
const TITLE = 'PORTAL OSWALDO VARGAS · SERVIDOR LOCAL';
const PROJECT_REGEX = /Oswaldo Vargas/i;        // texto que identifica a ESTE proyecto en el HTML
const SHARED_PKG = '@ov/shared';
const SERVER_ENTRY = 'backend/server.js';
const BASE_PORT = Number(process.env.PORT) || 3000;
const HEALTH_PATH = '/';
const SOURCE_DIRS = ['backend/src', 'frontend/src', 'packages/shared/src']; // código para la lluvia
const MIN_NODE = 20;
// ────────────────────────────────────────────────────────────────────────

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loader = createHackerLoader({ title: TITLE, sourceDirs: SOURCE_DIRS.map((d) => path.join(ROOT, d)) });
const logBuffer = [];
let serverProc = null;
const C = { w: '\x1b[97m', c: '\x1b[96m', g: '\x1b[90m', y: '\x1b[93m', r: '\x1b[0m' };

/** Ejecuta un comando en silencio (la salida se guarda para diagnóstico si falla). */
function runQuiet(commandLine) {
  return new Promise((resolve, reject) => {
    const p = spawn(commandLine, { cwd: ROOT, shell: true });
    let log = '';
    p.stdout.on('data', (d) => { log += d; });
    p.stderr.on('data', (d) => { log += d; });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${commandLine} falló (código ${code})\n${log.slice(-1500)}`))));
  });
}

async function prepare() {
  loader.step(`Verificando runtime Node.js ${process.version}`);
  if (Number(process.versions.node.split('.')[0]) < MIN_NODE) throw new Error(`Se requiere Node.js >= ${MIN_NODE}`);

  const nm = path.join(ROOT, 'node_modules');
  if (!fs.existsSync(nm) || !fs.existsSync(path.join(nm, ...SHARED_PKG.split('/')))) {
    loader.step('Instalando dependencias y enlazando workspaces (npm install)');
    await runQuiet('npm install --no-fund --no-audit');
  }
  loader.step(`Workspace ${SHARED_PKG} enlazado`);
}

/** Devuelve { port, reuse }: reutiliza el portal si ya corre, o busca un puerto libre si otro proceso lo ocupa. */
async function resolvePort() {
  loader.step(`Escaneando puerto :${BASE_PORT}`);
  const res = await fetchBody(BASE_PORT, HEALTH_PATH);
  if (res.ok && PROJECT_REGEX.test(res.body)) return { port: BASE_PORT, reuse: true };
  if (await isPortFree(BASE_PORT)) return { port: BASE_PORT, reuse: false };
  const port = await findFreePort(BASE_PORT + 1);
  loader.step(`:${BASE_PORT} ocupado por otro proceso (PID ${pidOnPort(BASE_PORT) ?? '?'}) · usando :${port}`);
  return { port, reuse: false };
}

async function launch(port) {
  loader.step(`Levantando servidor del portal (node ${SERVER_ENTRY})`);
  serverProc = spawn(process.execPath, [SERVER_ENTRY], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), HOST: '0.0.0.0', NO_OPEN: '1' } // 0.0.0.0 → accesible por Wi-Fi
  });
  let exited = false;
  serverProc.on('exit', () => { exited = true; });
  serverProc.stdout.on('data', (d) => logBuffer.push(d.toString()));
  serverProc.stderr.on('data', (d) => logBuffer.push(d.toString()));

  loader.step(`Esperando respuesta HTTP en :${port}`);
  await waitForHttp(port, HEALTH_PATH, { alive: () => !exited });
  loader.step(`Nodo local en línea :${port}`);
}

function shutdown() {
  killTree(serverProc?.pid);
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function main() {
  loader.start();
  await prepare();
  const { port, reuse } = await resolvePort();
  if (reuse) loader.step('El portal ya estaba corriendo · reutilizando');
  else await launch(port);
  await loader.stop('ACCESO CONCEDIDO · PORTAL EN LÍNEA');

  const local = `http://localhost:${port}`;
  console.log(`  ${C.w}LOCAL:${C.r}        ${C.c}${local}${C.r}`);
  if (!reuse) console.log(`  ${C.w}WI-FI LOCAL:${C.r}  ${C.c}http://${getLocalIp()}:${port}${C.r}`);
  if (process.env.NO_OPEN !== '1') exec(`start "" "${local}"`);
  if (reuse) { console.log(`\n  ${C.g}Ya estaba activo en otra ventana; esta puede cerrarse.${C.r}\n`); return; }

  console.log(`\n  ${C.g}Ctrl + C para detener el servidor. Logs en vivo:${C.r}\n`);
  process.stdout.write(logBuffer.join(''));
  serverProc.stdout.removeAllListeners('data');
  serverProc.stderr.removeAllListeners('data');
  serverProc.stdout.on('data', (d) => process.stdout.write(d));
  serverProc.stderr.on('data', (d) => process.stderr.write(d));
  serverProc.on('exit', (code) => { console.log(`\n[!] El servidor se detuvo (código ${code}).`); process.exit(code || 0); });
}

main().catch(async (err) => {
  await loader.stop('FALLO AL ARRANCAR', false);
  console.error(`${C.y}[!] ${err.message}${C.r}`);
  const tail = logBuffer.join('').split(/\r?\n/).filter(Boolean).slice(-25);
  if (tail.length) console.error(`\n${C.g}── últimas líneas del servidor ──${C.r}\n${tail.join('\n')}`);
  killTree(serverProc?.pid);
  process.exit(1);
});
