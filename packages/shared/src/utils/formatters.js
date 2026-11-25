export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

export const norm = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const fmtM = (n) =>
  'S/ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' M';

export const fmtFecha = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

export const chipCls = (on) =>
  'rounded-full border px-4 py-2 text-sm font-semibold transition-colors ' +
  (on ? 'border-bosque bg-bosque text-white' : 'border-slate-300 bg-white text-bosque hover:border-bosque');
