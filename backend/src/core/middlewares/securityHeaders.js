export function applySecurityHeaders(res, ext, isImmutableAsset) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // Archivos estáticos públicos: permitir carga cross-origin.
  // Los <script type="module"> (y fetch de JSON/GeoJSON) siempre exigen CORS; sin esta
  // cabecera, al abrir el sitio desde otro origen (p. ej. el proxy de Motion Studio en
  // localhost:5173) el navegador bloquea el JS y los elementos .reveal quedan con opacity:0.
  if (ext !== 'api') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  if (ext === 'api') {
    res.setHeader('Cache-Control', 'no-store');
  } else if (isImmutableAsset) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (ext === '.html' || ext === '.js' || ext === '.mjs' || ext === '.css') {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=3600');
  }
}
