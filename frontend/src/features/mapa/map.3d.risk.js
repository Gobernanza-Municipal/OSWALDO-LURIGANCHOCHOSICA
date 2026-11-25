// Modelos 3D detallados de Gestión de Riesgos: Barreras Dinámicas y Defensa Ribereña del Río Rímac.
import { box, cyl, tree3D, lamp3D, bench3D } from './map.3dgeo.js';

export function buildBarrera(o) {
  const { id, lat, lng } = o;
  const ang = -28;
  const f = [
    // Cauce rocoso + laderas escalonadas de quebrada
    box(id, lat, lng, 0, 10, 70, 68, 0, 2.0, '#A8A29E', ang),
    box(id, lat, lng, -42, 8, 24, 64, 0, 15, '#78716C', ang),
    box(id, lat, lng, -48, 8, 16, 58, 15, 29, '#57534E', ang),
    box(id, lat, lng, 42, 8, 24, 64, 0, 15, '#78716C', ang),
    box(id, lat, lng, 48, 8, 16, 58, 15, 29, '#57534E', ang),
    // Bloques de anclaje en concreto a ambos lados de la ladera
    box(id, lat, lng, -36, 0, 8, 9, 14, 21, '#CBD5E1', ang),
    box(id, lat, lng, 36, 0, 8, 9, 14, 21, '#CBD5E1', ang)
  ];

  // 2 barreras escalonadas con postes H, cables tensores horizontales y costillas verticales de malla
  [[0, 22, '#DC2626'], [24, 17, '#991B1B']].forEach(([by, bh, col]) => {
    f.push(
      box(id, lat, lng, 0, by, 66, 2.4, 2, bh, col, ang),
      box(id, lat, lng, 0, by, 68, 3.6, bh, bh + 2.0, '#E09F3E', ang)
    );
    [0.25, 0.5, 0.75].forEach((ratio) => {
      f.push(box(id, lat, lng, 0, by, 67, 3.0, bh * ratio, bh * ratio + 0.9, '#F59E0B', ang));
    });
    for (let px = -30; px <= 30; px += 6) {
      const isPost = px % 12 === 0;
      f.push(cyl(id, lat, lng, px, by, isPost ? 1.3 : 0.45, 2, isPost ? bh + 3.6 : bh, isPost ? '#334155' : '#475569', ang, 6));
    }
  });

  // Rocas y detritos retenidos aguas arriba de las barreras (muestra su función real)
  [[-16, 7, 3.4, 5.2], [-6, 9, 4.2, 6.4], [8, 8, 3.6, 5.5], [19, 6, 3.0, 4.8], [-10, 30, 3.5, 5.0], [11, 31, 4.0, 6.0]].forEach(([rx, ry, rr, rh]) => {
    f.push(cyl(id, lat, lng, rx, ry, rr, 2, 2 + rh, '#6B7280', ang, 7));
  });

  // Estación solar de alerta temprana en la ladera
  f.push(
    cyl(id, lat, lng, -36, -6, 0.6, 14, 26, '#94A3B8', ang, 6),
    box(id, lat, lng, -36, -6, 3.6, 2.4, 25.5, 26.8, '#1D4ED8', ang),
    cyl(id, lat, lng, -36, -6, 0.9, 26.8, 28.2, '#FACC15', ang, 8)
  );
  return f;
}

export function buildDefensa(o) {
  const { id, lat, lng } = o;
  const ang = 10;
  const f = [
    // Río Rímac con corriente central azul claro
    box(id, lat, lng, 0, 0, 124, 28, 0, 1.4, '#0284C7', ang),
    box(id, lat, lng, 0, 0, 120, 10, 1.4, 1.8, '#38BDF8', ang),
    // Enrocado base + muro parapeto con coronación verde en ambas márgenes
    box(id, lat, lng, 0, 18, 124, 10, 0, 6.5, '#78716C', ang),
    box(id, lat, lng, 0, -18, 124, 10, 0, 6.5, '#78716C', ang),
    box(id, lat, lng, 0, 24, 124, 4.5, 0, 11.5, '#CBD5E1', ang),
    box(id, lat, lng, 0, -24, 124, 4.5, 0, 11.5, '#CBD5E1', ang),
    box(id, lat, lng, 0, 24, 124, 5.0, 11.5, 13.0, '#265813', ang),
    box(id, lat, lng, 0, -24, 124, 5.0, 11.5, 13.0, '#265813', ang),
    // Malecón peatonal ribereño
    box(id, lat, lng, 0, 31, 124, 8, 0, 3.2, '#E2E8F0', ang)
  ];

  // Contrafuertes de concreto + piedras individuales de enrocado + árboles y bancas
  for (let x = -52; x <= 52; x += 16) {
    f.push(
      box(id, lat, lng, x, 21.5, 3.2, 4.2, 6.5, 11.5, '#94A3B8', ang),
      box(id, lat, lng, x, -21.5, 3.2, 4.2, 6.5, 11.5, '#94A3B8', ang),
      cyl(id, lat, lng, x + 5, 15.5, 2.8, 1.4, 5.8, '#57534E', ang, 7),
      cyl(id, lat, lng, x - 4, -15.5, 2.6, 1.4, 5.4, '#57534E', ang, 7)
    );
  }
  [-44, -14, 16, 46].forEach((x) => {
    f.push(...tree3D(id, lat, lng, x, 37, 0, ang, 1.05));
    f.push(...lamp3D(id, lat, lng, x + 8, 33, 3.2, ang, 1));
    f.push(...bench3D(id, lat, lng, x - 6, 32, 3.2, ang));
  });

  // Maquinaria amarilla (excavadora) en labor preventiva de descolmatación
  f.push(
    box(id, lat, lng, -8, -11, 7.5, 4.2, 1.5, 3.2, '#1E293B', ang),
    box(id, lat, lng, -8, -11, 6.2, 3.6, 3.2, 6.4, '#F59E0B', ang),
    box(id, lat, lng, -1, -11, 8.5, 1.2, 5.4, 7.2, '#D97706', ang)
  );
  return f;
}
