import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const FRONTEND = path.join(ROOT, 'frontend');
const PAGES = [
  'index.html',
  'legado.html',
  'mapa.html',
  'innovacion.html',
  'trayectoria.html',
  'transparencia.html',
  'contacto.html',
  'legal.html'
];

test('og-cover.jpg existe y no está vacío', () => {
  const ogPath = path.join(FRONTEND, 'assets', 'img', 'og-cover.jpg');
  assert.ok(fs.existsSync(ogPath), 'Falta frontend/assets/img/og-cover.jpg');
  assert.ok(fs.statSync(ogPath).size > 10_000, 'og-cover.jpg demasiado pequeño');
});

for (const page of PAGES) {
  test(`SEO y cumplimiento legal en ${page}`, () => {
    const html = fs.readFileSync(path.join(FRONTEND, page), 'utf8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);

    assert.ok(titleMatch && titleMatch[1].trim().length >= 10, `${page}: falta <title>`);
    assert.ok(descMatch && descMatch[1].trim().length > 20, `${page}: <meta description> <= 20 caracteres`);
    assert.match(html, /<meta\s+name="viewport"/i, `${page}: falta viewport`);
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\//i, `${page}: falta canonical`);
    assert.match(html, /property="og:title"/i, `${page}: falta og:title`);
    assert.match(html, /property="og:image"/i, `${page}: falta og:image`);
    assert.match(html, /name="twitter:card"/i, `${page}: falta twitter:card`);
    assert.match(html, /rel="icon"/i, `${page}: falta favicon`);
    assert.ok(!html.includes('XXXXXXXX'), `${page}: contiene placeholder Formspree XXXXXXXX`);
    assert.ok(!/Ã[¡©­³º±¼]|Â¿|Â·|â€“|â€”/.test(html), `${page}: contiene mojibake UTF-8`);
    assert.ok(html.includes('id="nl-terms"') && html.includes('id="nl-privacy"'), `${page}: falta doble checkbox en newsletter`);
    assert.ok(html.includes('legal.html#terminos') && html.includes('legal.html#privacidad') && html.includes('legal.html#arco'), `${page}: faltan enlaces al Centro Legal`);
  });
}

test('Autoría oficial registrada en todos los package.json', () => {
  const files = [
    'package.json',
    'backend/package.json',
    'frontend/package.json',
    'packages/shared/package.json'
  ];
  for (const rel of files) {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    assert.equal(pkg.author, 'Ricardo Alonso Rodriguez Malaver (DNI: 74909613)', `${rel}: autoría incorrecta`);
  }
});
