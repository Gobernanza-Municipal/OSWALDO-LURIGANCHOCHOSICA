// Orquestador de modelos arquitectónicos 3D detallados (Estadio, Vial, Puentes y Riesgos).
import { box, cyl, tree3D, lamp3D, car3D, house3D, bench3D } from './map.3dgeo.js';
import { buildPuente } from './map.3d.bridges.js';
import { buildBarrera, buildDefensa } from './map.3d.risk.js';

function getKind(o) {
  const n = o.nombre.toLowerCase();
  if (n.includes('puente')) return 'puente';
  if (n.includes('campo deportivo') || n.includes('estadio')) return 'estadio';
  if (n.includes('barrera')) return 'barrera';
  if (n.includes('defensa ribereña') || n.includes('rímac')) return 'defensa';
  return 'vial';
}

function buildEstadio(o) {
  const { id, lat, lng } = o;
  const ang = 8;
  const f = [
    box(id, lat, lng, 0, 0, 130, 96, 0, 3.5, '#475569', ang),
    box(id, lat, lng, 0, 0, 106, 70, 3.5, 4.4, '#334155', ang)
  ];
  // Franjas de grass sintético + líneas reglamentarias completas (áreas, círculo central y 2 arcos huecos)
  for (let i = -4; i <= 4; i += 1) {
    f.push(box(id, lat, lng, i * 10.5, 0, 10.6, 62, 4.4, 5.4, i % 2 === 0 ? '#4D7C0F' : '#65A30D', ang));
  }
  f.push(
    box(id, lat, lng, 0, 0, 1.0, 61, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, 0, 30.5, 95, 1.0, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, 0, -30.5, 95, 1.0, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, -47, 0, 1.0, 61, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, 47, 0, 1.0, 61, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, -36, 0, 1.0, 34, 5.4, 5.9, '#FFFFFF', ang),
    box(id, lat, lng, 36, 0, 1.0, 34, 5.4, 5.9, '#FFFFFF', ang),
    cyl(id, lat, lng, 0, 0, 8.6, 5.4, 5.85, '#FFFFFF', ang, 16),
    cyl(id, lat, lng, 0, 0, 7.4, 5.4, 5.95, '#4D7C0F', ang, 16)
  );
  // Arcos 3D (postes + travesaño) y bancas de suplentes
  [-47.5, 47.5].forEach((gx) => {
    f.push(
      cyl(id, lat, lng, gx, -6.5, 0.45, 5.4, 10.2, '#FFFFFF', ang, 6),
      cyl(id, lat, lng, gx, 6.5, 0.45, 5.4, 10.2, '#FFFFFF', ang, 6),
      box(id, lat, lng, gx, 0, 0.9, 13.8, 9.6, 10.4, '#FFFFFF', ang)
    );
  });
  f.push(
    box(id, lat, lng, -16, -33, 12, 3.2, 4.4, 7.6, '#265813', ang),
    box(id, lat, lng, 16, -33, 12, 3.2, 4.4, 7.6, '#265813', ang)
  );
  // Tribunas de 5 niveles con butacas alternadas verde y oro + techo voladizo + cabina prensa
  for (let t = 0; t < 5; t += 1) {
    const col = t % 2 === 0 ? '#E2E8F0' : '#CBD5E1';
    const seat = t % 2 === 0 ? '#265813' : '#E09F3E';
    f.push(box(id, lat, lng, 0, 35.5 + t * 2.8, 96, 2.9, 3.5, 6.8 + t * 2.7, col, ang));
    f.push(box(id, lat, lng, 0, 35.5 + t * 2.8, 92, 1.3, 6.8 + t * 2.7, 7.8 + t * 2.7, seat, ang));
    f.push(box(id, lat, lng, 0, -35.5 - t * 2.8, 96, 2.9, 3.5, 6.2 + t * 2.2, col, ang));
  }
  f.push(
    box(id, lat, lng, 0, 43, 100, 18, 22, 24.4, '#265813', ang),
    box(id, lat, lng, 0, 46, 24, 6.5, 24.4, 29, '#1E293B', ang)
  );
  [-42, -16, 16, 42].forEach((cx) => f.push(cyl(id, lat, lng, cx, 49, 1.1, 16, 22.5, '#64748B', ang, 6)));
  // Marcador electrónico LED en cabecera este + 4 torres de reflectores
  f.push(
    cyl(id, lat, lng, 59, 0, 1.3, 3.5, 16, '#334155', ang, 6),
    box(id, lat, lng, 59, 0, 2.2, 18, 15, 23, '#0F172A', ang),
    box(id, lat, lng, 58.2, 0, 0.8, 15, 16.5, 21.5, '#22C55E', ang)
  );
  [[-58, 38], [58, 38], [-58, -38], [58, -38]].forEach(([tx, ty]) => {
    f.push(cyl(id, lat, lng, tx, ty, 1.5, 3.5, 35, '#64748B', ang, 8));
    f.push(box(id, lat, lng, tx, ty, 8.2, 3.8, 34, 38.5, '#FEF08A', ang));
  });
  return f;
}

function buildVial(o) {
  const { id, lat, lng } = o;
  const ang = 14;
  const f = [
    // Calzada asfaltada + sardineles + veredas + áreas verdes ajardinadas
    box(id, lat, lng, 0, 0, 114, 18, 0, 2.2, '#1E293B', ang),
    box(id, lat, lng, 0, 11.6, 114, 5.2, 0, 3.6, '#E2E8F0', ang),
    box(id, lat, lng, 0, -11.6, 114, 5.2, 0, 3.6, '#E2E8F0', ang),
    box(id, lat, lng, 0, 17.5, 114, 6.8, 0, 4.1, '#65A30D', ang),
    box(id, lat, lng, 0, -17.5, 114, 6.8, 0, 4.1, '#65A30D', ang)
  ];
  // Señalización vial + cruces peatonales
  for (let x = -42; x <= 42; x += 14) f.push(box(id, lat, lng, x, 0, 7.6, 1.0, 2.2, 2.7, '#F8FAFC', ang));
  [-50, 50].forEach((cx) => {
    for (let y = -6; y <= 6; y += 3) f.push(box(id, lat, lng, cx, y, 5.5, 1.5, 2.2, 2.7, '#F8FAFC', ang));
  });
  // Árboles con flores amarillas/rojas, farolas LED, bancas y paradero municipal
  [-36, 0, 36].forEach((x, idx) => {
    f.push(...tree3D(id, lat, lng, x, 17.5, 4.1, ang, 1.0, idx === 1 ? '#FACC15' : '#EF4444'));
    f.push(...tree3D(id, lat, lng, x + 12, -17.5, 4.1, ang, 0.92, idx === 0 ? '#FACC15' : null));
    f.push(...lamp3D(id, lat, lng, x - 11, 11.4, 3.6, ang, 1));
    f.push(...bench3D(id, lat, lng, x + 6, 15.8, 4.1, ang));
  });
  // Paradero techado + autos 3D circulando
  f.push(
    box(id, lat, lng, -16, -11.8, 9, 3.4, 3.6, 4.1, '#64748B', ang),
    box(id, lat, lng, -16, -11.8, 9.4, 3.8, 7.2, 8.0, '#265813', ang),
    cyl(id, lat, lng, -20, -11.8, 0.4, 4.1, 7.4, '#475569', ang, 6),
    cyl(id, lat, lng, -12, -11.8, 0.4, 4.1, 7.4, '#475569', ang, 6),
    ...car3D(id, lat, lng, -24, 4.4, 2.2, ang, '#EF4444'),
    ...car3D(id, lat, lng, 18, -4.4, 2.2, ang, '#3B82F6')
  );
  // Viviendas vecinales detalladas con ventanas y tanques en azotea
  [[-34, 31, 20, 14, 15, '#D97706'], [-6, 31, 24, 14, 20, '#F59E0B'], [24, 31, 22, 14, 17, '#E2E8F0'], [-20, -31, 24, 14, 14, '#CBD5E1'], [14, -31, 24, 14, 18, '#D97706']].forEach(([hx, hy, hw, hh, hz, col]) => {
    f.push(...house3D(id, lat, lng, hx, hy, hw, hh, hz, ang, col));
  });
  return f;
}

function buildObra3D(o) {
  const kind = getKind(o);
  if (kind === 'puente') return buildPuente(o);
  if (kind === 'estadio') return buildEstadio(o);
  if (kind === 'barrera') return buildBarrera(o);
  if (kind === 'defensa') return buildDefensa(o);
  return buildVial(o);
}

export function buildObras3DGeoJSON(obras) {
  return { type: 'FeatureCollection', features: obras.flatMap(buildObra3D) };
}
