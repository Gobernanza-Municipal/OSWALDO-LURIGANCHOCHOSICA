import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ENV } from '../../core/config/env.js';
import { MIME_TYPES, COMPRESSIBLE_EXTS } from '../../core/config/mime.js';
import { applySecurityHeaders } from '../../core/middlewares/securityHeaders.js';

function resolveTargetPath(rawUrl) {
  const cleanUrl = (rawUrl || '/').split('?')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(cleanUrl);
  } catch {
    return null;
  }

  const isShared = decoded.startsWith('/shared/');
  const baseDir = isShared ? ENV.SHARED_DIR : ENV.FRONTEND_DIR;
  const relPath = isShared
    ? decoded.slice('/shared/'.length)
    : (decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, ''));

  const fullPath = path.resolve(baseDir, relPath);
  if (!fullPath.startsWith(baseDir)) return null;
  return { fullPath, isAsset: decoded.startsWith('/assets/') || decoded.startsWith('/vendor/') };
}

export function serveFileUseCase(req, res) {
  const target = resolveTargetPath(req.url);
  if (!target) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 - Acceso denegado');
  }

  fs.readFile(target.fullPath, (err, content) => {
    if (err) {
      const code = err.code === 'ENOENT' ? 404 : 500;
      res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(code === 404 ? '404 - Recurso no encontrado' : '500 - Error interno');
    }

    const ext = path.extname(target.fullPath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    applySecurityHeaders(res, ext, target.isAsset);

    const acceptsGzip = (req.headers['accept-encoding'] || '').includes('gzip');
    if (acceptsGzip && COMPRESSIBLE_EXTS.has(ext) && content.length > 1024) {
      zlib.gzip(content, (zErr, gz) => {
        if (zErr) {
          res.writeHead(200, { 'Content-Type': mime });
          return res.end(content);
        }
        res.writeHead(200, { 'Content-Type': mime, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
        res.end(gz);
      });
      return;
    }

    res.writeHead(200, { 'Content-Type': mime });
    res.end(content);
  });
}
