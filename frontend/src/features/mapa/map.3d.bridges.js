// Modelos 3D hiperdetallados de puentes (Puente La Capitana en arco + 3 Puentes Modulares de celosía).
import { box, cyl, lamp3D, car3D, bus3D } from './map.3dgeo.js';

export function buildPuente(o) {
  const { id, lat, lng } = o;
  const isCapitana = id === 1 || o.tipo3d === 'puente-arco';
  const ang = isCapitana ? -18 : 22;
  const f = [
    // Cauce con corriente central y enrocado lateral
    box(id, lat, lng, 0, 0, 46, 80, 0, 1.0, '#0284C7', ang),
    box(id, lat, lng, 0, 0, 20, 78, 1.0, 1.35, '#38BDF8', ang),
    box(id, lat, lng, -28, 0, 14, 76, 0, 3.8, '#94A3B8', ang),
    box(id, lat, lng, 28, 0, 14, 76, 0, 3.8, '#94A3B8', ang),
    // Estribos + rampas escalonadas de acceso en ambos extremos
    box(id, lat, lng, -54, 0, 14, 24, 0, 12.2, '#64748B', ang),
    box(id, lat, lng, 54, 0, 14, 24, 0, 12.2, '#64748B', ang),
    box(id, lat, lng, -66, 0, 12, 22, 0, 8.2, '#475569', ang),
    box(id, lat, lng, 66, 0, 12, 22, 0, 8.2, '#475569', ang),
    box(id, lat, lng, -76, 0, 10, 21, 0, 4.2, '#334155', ang),
    box(id, lat, lng, 76, 0, 10, 21, 0, 4.2, '#334155', ang),
    // Tablero vial asfaltado + veredas de 1.80 m + sardineles y barandas
    box(id, lat, lng, 0, 0, 114, 22, 11.5, 14.4, '#1E293B', ang),
    box(id, lat, lng, 0, 9.6, 114, 3.2, 14.4, 15.5, '#E2E8F0', ang),
    box(id, lat, lng, 0, -9.6, 114, 3.2, 14.4, 15.5, '#E2E8F0', ang),
    box(id, lat, lng, 0, 11.1, 112, 1.0, 15.5, 18.0, '#265813', ang),
    box(id, lat, lng, 0, -11.1, 112, 1.0, 15.5, 18.0, '#265813', ang)
  ];

  // Pilotes cilíndricos con zapata sumergida y aisladores sísmicos dorados
  [-26, 0, 26].forEach((px) => {
    [-7.2, 7.2].forEach((py) => {
      f.push(cyl(id, lat, lng, px, py, 3.4, 0, 2.5, '#475569', ang, 8));
      f.push(cyl(id, lat, lng, px, py, 2.2, 2.5, 10.6, '#64748B', ang, 10));
      f.push(cyl(id, lat, lng, px, py, 2.7, 10.6, 11.6, '#E09F3E', ang, 10));
    });
  });

  // Líneas amarillas discontinuas y sumideros laterales
  for (let x = -46; x <= 46; x += 13) {
    f.push(box(id, lat, lng, x, 0, 7.2, 1.0, 14.4, 14.9, '#F59E0B', ang));
    f.push(box(id, lat, lng, x, 7.5, 1.4, 0.9, 14.4, 14.7, '#94A3B8', ang));
    f.push(box(id, lat, lng, x, -7.5, 1.4, 0.9, 14.4, 14.7, '#94A3B8', ang));
  }

  if (isCapitana) {
    // Arco parabólico fino de 15 segmentos + péndolas + arriostres superiores
    for (let i = -7; i <= 7; i += 1) {
      const x = i * 5.8;
      const hArch = 36 - i * i * 0.37;
      f.push(box(id, lat, lng, x, 10.7, 6.2, 1.9, hArch - 2.0, hArch, '#265813', ang));
      f.push(box(id, lat, lng, x, -10.7, 6.2, 1.9, hArch - 2.0, hArch, '#265813', ang));
      if (i % 2 === 0) {
        f.push(cyl(id, lat, lng, x, 10.7, 0.45, 15.5, hArch - 1.8, '#CBD5E1', ang, 6));
        f.push(cyl(id, lat, lng, x, -10.7, 0.45, 15.5, hArch - 1.8, '#CBD5E1', ang, 6));
        if (Math.abs(i) <= 4) {
          f.push(box(id, lat, lng, x, 0, 1.5, 21.6, hArch - 1.6, hArch - 0.2, '#649552', ang));
        }
      }
    }
    // Pórtico de señalización vial en el ingreso
    f.push(
      cyl(id, lat, lng, -52, 10.5, 0.7, 14.4, 24.5, '#64748B', ang, 6),
      cyl(id, lat, lng, -52, -10.5, 0.7, 14.4, 24.5, '#64748B', ang, 6),
      box(id, lat, lng, -52, 0, 1.2, 22, 22.8, 24.4, '#64748B', ang),
      box(id, lat, lng, -52, 0, 1.8, 12, 22.0, 25.4, '#265813', ang)
    );
  } else {
    // Estructura modular tipo Bailey (vigas superiores e inferiores + montantes de celosía)
    f.push(
      box(id, lat, lng, 0, 10.7, 94, 1.8, 25.2, 27.2, '#3B7327', ang),
      box(id, lat, lng, 0, -10.7, 94, 1.8, 25.2, 27.2, '#3B7327', ang)
    );
    for (let x = -42; x <= 42; x += 12) {
      f.push(
        box(id, lat, lng, x, 10.7, 1.6, 1.8, 15.5, 27.2, '#475569', ang),
        box(id, lat, lng, x, -10.7, 1.6, 1.8, 15.5, 27.2, '#475569', ang),
        box(id, lat, lng, x, 0, 1.4, 21.6, 25.8, 27.2, '#649552', ang)
      );
    }
  }

  // Luminarias LED + vehículos 3D circulando en ambos sentidos
  [-38, 0, 38].forEach((x) => {
    f.push(...lamp3D(id, lat, lng, x, 10.2, 15.5, ang, 1));
    f.push(...lamp3D(id, lat, lng, x, -10.2, 15.5, ang, -1));
  });
  f.push(
    ...bus3D(id, lat, lng, -16, 4.2, 14.4, ang, '#265813'),
    ...car3D(id, lat, lng, 22, 4.2, 14.4, ang, '#E09F3E'),
    ...car3D(id, lat, lng, -4, -4.2, 14.4, ang, '#DC2626'),
    ...car3D(id, lat, lng, 34, -4.2, 14.4, ang, '#F8FAFC')
  );
  return f;
}
