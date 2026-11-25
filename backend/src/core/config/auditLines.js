import fs from 'node:fs';
import path from 'node:path';
import { ENV } from './env.js';

const MAX_LINES = 200;
const SKIP_DIRS = new Set(['node_modules', '.git', 'vendor', 'assets']);

function scan(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scan(full, results);
    else if (/\.(js|mjs|css)$/.test(entry.name)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/).length;
      results.push({ file: path.relative(ENV.ROOT_DIR, full), lines });
    }
  }
  return results;
}

const files = scan(ENV.ROOT_DIR).sort((a, b) => b.lines - a.lines);
const violations = files.filter((f) => f.lines > MAX_LINES);
console.log(`Auditoría Zero God-Files (${files.length} archivos JS/CSS):`);
files.forEach((f) => console.log(`  ${String(f.lines).padStart(4)} líneas  ${f.file}`));
if (violations.length) {
  console.error(`\n[ALERTA] ${violations.length} archivo(s) superan ${MAX_LINES} líneas.`);
  process.exit(1);
}
console.log(`\n[OK] Todos los archivos JS/CSS cumplen el límite (<= ${MAX_LINES} líneas).`);
