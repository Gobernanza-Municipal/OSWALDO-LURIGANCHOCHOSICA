import fs from 'node:fs';
import path from 'node:path';

const FRONTEND = path.resolve(process.cwd(), 'frontend');
const PARTIALS = path.join(FRONTEND, 'partials');
const headerTpl = fs.readFileSync(path.join(PARTIALS, 'header.html'), 'utf8').trim();
const footerTpl = fs.readFileSync(path.join(PARTIALS, 'footer.html'), 'utf8').trim();

const PAGES = fs.readdirSync(FRONTEND).filter((f) => f.endsWith('.html'));

function buildHeaderFor(page) {
  let out = headerTpl.replace(
    new RegExp(`(<a class="nav-link" href="${page}")>`),
    '$1 aria-current="page">'
  );
  out = out.replace(
    new RegExp(`<a class="block rounded-lg px-3 py-3 font-medium hover:bg-mist" href="${page}">`),
    `<a class="block rounded-lg px-3 py-3 font-semibold text-bosque bg-mist" href="${page}" aria-current="page">`
  );
  return out;
}

for (const page of PAGES) {
  const filePath = path.join(FRONTEND, page);
  let html = fs.readFileSync(filePath, 'utf8');
  html = html.replace(
    /(?:[ \t]*<!--\s*=+\s*NAVBAR\s*=+\s*-->\r?\n)?[ \t]*<header id="site-header"[\s\S]*?<\/header>/,
    buildHeaderFor(page)
  );
  html = html.replace(
    /(?:[ \t]*<!--\s*=+\s*FOOTER\s*=+\s*-->\r?\n)?[ \t]*<footer[\s\S]*?<\/footer>/,
    footerTpl
  );
  html = html.replace(
    /[ \t]*<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>\r?\n[ \t]*<script src="src\/core\/tailwind\.config\.js"><\/script>/,
    '  <link rel="stylesheet" href="assets/tailwind.css">'
  );
  fs.writeFileSync(filePath, html, 'utf8');
}

console.log(`[OK] Layout y Tailwind compilado sincronizados en ${PAGES.length} páginas.`);
