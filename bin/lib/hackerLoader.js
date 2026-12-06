// bin/lib/hackerLoader.js — Pantalla de carga estilo "película hacker" para la consola.
// La lluvia de código, hex dumps, comandos npm y "ataques" es PURA FINTA (decoración).
// Lo único real: las líneas [*] de step() y el momento en que la barra llega al 100 % (stop()).
// Uso:
//   const loader = createHackerLoader({ title: "MI PROYECTO", sourceDirs: ["backend/src", "frontend/src"] });
//   loader.start();
//   loader.step("Arrancando servidor...");   // paso real resaltado
//   await loader.stop("ACCESO CONCEDIDO");    // completa la barra al 100 %
// Desactivar la animación: HACKER_FX=0 (o salida no-TTY) → solo se imprimen los pasos reales.
import fs from 'node:fs';
import path from 'node:path';

const C = {
  reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m', green: '\x1b[32m', bgreen: '\x1b[92m',
  cyan: '\x1b[96m', yellow: '\x1b[93m', red: '\x1b[91m', gray: '\x1b[90m', white: '\x1b[97m'
};

const FALLBACK_CODE = [
  'const socket = net.connect({ host, port, timeout: 3000 });',
  'for (let i = 0; i < buffer.length; i++) checksum ^= buffer[i];',
  "await crypto.subtle.digest('SHA-256', payload);",
  "if (handshake.status !== 0x16) throw new Error('TLS_FAIL');",
  'export function decrypt(key, iv, data) { return aes.cbc(key, iv).decrypt(data); }',
  'while (!tunnel.ready) await sleep(120);',
  "headers['X-Forwarded-For'] = upstream.remoteAddress;",
  'const frames = stream.pipe(new Transform({ transform: chunk }));',
  'registry.set(node.id, { ttl: 900, route: edge.nearest() });'
];

const STATUS = [
  'Escaneando puertos locales', 'Analizando servicios expuestos', 'Interceptando datos en tránsito',
  'Negociando handshake TLS 1.3', 'Resolviendo DNS en 1.1.1.1 / 8.8.8.8', 'Enumerando subdominios',
  'Fuzzeando rutas ocultas', 'Capturando paquetes del socket', 'Compilando módulos ESM',
  'Inyectando React Refresh runtime', 'Mapeando grafo de dependencias', 'Verificando integridad SHA-256',
  'Sincronizando nodos edge', 'Abriendo socket seguro', 'Desencriptando bundle',
  'Bypass de firewall perimetral', 'Rotando cabeceras y user-agent', 'Escalando privilegios a root'
];

const PKGS = ['express', 'vite', 'react', 'helmet', 'pg', 'zod', 'jsonwebtoken', 'bcrypt', 'cors', 'esbuild', 'rollup', 'ws'];

// Comandos estilo pentest / npm que se "ejecutan" en pantalla mientras carga (finta).
const TOOLS = [
  () => `nmap -sS -sV -p- ${ip()}  →  ${rand(1000) + 20} puertos abiertos`,
  () => `ffuf -w rockyou.txt -u http://${ip()}/FUZZ  →  ${rand(40)} hits (200/301)`,
  () => `gobuster dir -u http://${ip()} -t 60  →  /admin /api /.git`,
  () => `sqlmap -u "http://${ip()}/?id=1" --batch  →  payload inyectado`,
  () => `hydra -l root -P pass.lst ssh://${ip()}  →  ${rand(9000) + 100} intentos`,
  () => `nikto -h http://${ip()}  →  ${rand(30) + 3} findings`,
  () => `masscan ${ip()}/24 --rate 10000  →  escaneando rango`,
  () => `tcpdump -i eth0 port 443  →  capturando ${rand(1400) + 64} bytes`,
  () => `john --wordlist=dict.txt hash.txt  →  cracking ${rand(99)}%`,
  () => `metasploit > exploit  →  session ${rand(9) + 1} opened`,
  () => `npm install ${pick(PKGS)}@latest --save  →  added ${rand(300) + 12} packages in ${rand(9) + 1}s`,
  () => `npm audit --audit-level=high  →  found 0 vulnerabilities`,
  () => `npm run build  →  ✓ ${rand(900) + 100} modules transformed`,
  () => `npm ci --prefer-offline  →  reify:${pick(PKGS)} ${C.dim}timing ${rand(900)}ms`,
  () => `npx vite optimize  →  pre-bundling ${pick(PKGS)}, ${pick(PKGS)}`
];

const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
const hex = (n) => Array.from({ length: n }, () => rand(256).toString(16).padStart(2, '0')).join(' ');
const ip = () => `${rand(223) + 1}.${rand(255)}.${rand(255)}.${rand(255)}`;

/** Lee líneas de código del propio proyecto para la "lluvia de código". */
function collectCodeLines(dirs, limit = 4000) {
  const out = [];
  const walk = (d) => {
    if (out.length >= limit) return;
    let entries = [];
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (out.length >= limit) return;
      if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'dist') continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(jsx?|tsx?|css|mjs|vue|svelte)$/i.test(e.name)) {
        try {
          if (fs.statSync(full).size > 400_000) continue;
          for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
            const t = line.replace(/\t/g, '  ').trimEnd();
            if (t.trim().length > 8) out.push(t);
            if (out.length >= limit) break;
          }
        } catch {}
      }
    }
  };
  dirs.forEach(walk);
  return out.length ? out : FALLBACK_CODE;
}

export function createHackerLoader({ title = 'SISTEMA', sourceDirs = [], speedMs = 28 } = {}) {
  const fx = Boolean(process.stdout.isTTY) && process.env.HACKER_FX !== '0';
  const codeLines = sourceDirs.length ? collectCodeLines(sourceDirs) : FALLBACK_CODE;
  let timer = null;
  let progress = 0;
  let label = 'Inicializando';
  let tick = 0;
  let codeIdx = rand(codeLines.length);

  const cols = () => Math.max(40, (process.stdout.columns || 100) - 1);
  const clip = (s) => (s.length > cols() ? `${s.slice(0, cols() - 1)}…` : s);
  const write = (s) => process.stdout.write(s);
  const clearLine = () => write('\r\x1b[2K');

  const bar = () => {
    const width = Math.max(10, Math.min(40, cols() - 40));
    const filled = Math.round((progress / 100) * width);
    const spin = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[tick % 10];
    return `${C.bgreen}${spin} ${C.green}[${'█'.repeat(filled)}${C.gray}${'░'.repeat(width - filled)}${C.green}] `
      + `${C.white}${progress.toFixed(0).padStart(3)}%${C.reset} ${C.cyan}${clip(label)}${C.reset}`;
  };

  const noiseLine = () => {
    const r = Math.random();
    if (r < 0.40) { const line = codeLines[codeIdx % codeLines.length]; codeIdx += 1; return `${C.green}${clip(line)}${C.reset}`; }
    if (r < 0.62) return `${C.bgreen}$ ${C.cyan}${clip(pick(TOOLS)())}${C.reset}`;
    if (r < 0.78) return `${C.gray}0x${rand(0xffffff).toString(16).padStart(6, '0').toUpperCase()}${C.reset}  ${C.green}${hex(16)}${C.reset}`;
    if (r < 0.92) {
      const ok = Math.random() > 0.12;
      return `${ok ? `${C.bgreen}[ OK ]` : `${C.yellow}[WAIT]`}${C.reset} ${C.dim}${pick(STATUS)}… ${rand(999)}ms${C.reset}`;
    }
    return `${C.gray}>> ${C.green}pkt ${ip()}:${rand(64000) + 1024} → edge  ttl=${rand(64) + 1}  len=${rand(1400) + 60}${C.reset}`;
  };

  const frame = () => {
    tick += 1;
    progress = Math.min(97, progress + (97 - progress) * 0.012 + 0.03); // asintótico: 100 % solo en stop()
    clearLine();
    const n = 1 + rand(3);
    for (let i = 0; i < n; i += 1) write(`${noiseLine()}\n`);
    write(bar());
  };

  const banner = () => {
    const line = '═'.repeat(Math.min(60, cols() - 2));
    write(`\n${C.bgreen}${line}\n  ▓▓ ${C.bold}${title}${C.reset}${C.bgreen}  ::  acceso al sistema iniciado\n${line}${C.reset}\n\n`);
  };

  return {
    start() {
      if (!fx) { console.log(`[${title}] iniciando...`); return; }
      write('\x1b[?25l'); // oculta cursor
      banner();
      timer = setInterval(frame, speedMs);
    },
    /** Paso REAL: se resalta entre la finta. */
    step(text) {
      label = text;
      if (!fx) { console.log(`[*] ${text}`); return; }
      clearLine();
      write(`${C.cyan}${C.bold}[*] ${text}${C.reset}\n${bar()}`);
    },
    async stop(finalText = 'ACCESO CONCEDIDO', ok = true) {
      if (!fx) { console.log(ok ? `[OK] ${finalText}` : `[!] ${finalText}`); return; }
      clearInterval(timer);
      timer = null;
      while (ok && progress < 100) { // sprint final hasta 100 %
        progress = Math.min(100, progress + 4);
        tick += 1;
        clearLine();
        write(`${noiseLine()}\n${bar()}`);
        await new Promise((r) => setTimeout(r, 18));
      }
      clearLine();
      write(`${bar()}\n\n${ok ? C.bgreen : C.red}${C.bold}  >>> ${finalText} <<<${C.reset}\n\n\x1b[?25h`);
    }
  };
}

// Restaura el cursor si el proceso se cierra en mitad de la animación
process.on('exit', () => { if (process.stdout.isTTY) process.stdout.write('\x1b[?25h\x1b[0m'); });
