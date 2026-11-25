// Primitivas geométricas y mobiliario urbano 3D (GeoJSON fill-extrusion) en metros locales.

function toLngLat(lat, lng, dx, dy, angleDeg) {
  const mLat = 1 / 111320;
  const mLng = 1 / (111320 * Math.cos((lat * Math.PI) / 180));
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  return [lng + rx * mLng, lat + ry * mLat];
}

export function box(obraId, lat, lng, dx, dy, w, h, base, height, color, angle = 0) {
  const hw = w / 2;
  const hh = h / 2;
  const pts = [
    [dx - hw, dy - hh], [dx + hw, dy - hh],
    [dx + hw, dy + hh], [dx - hw, dy + hh], [dx - hw, dy - hh]
  ].map(([x, y]) => toLngLat(lat, lng, x, y, angle));
  return {
    type: 'Feature',
    properties: { obraId, base, height, color },
    geometry: { type: 'Polygon', coordinates: [pts] }
  };
}

export function cyl(obraId, lat, lng, dx, dy, radius, base, height, color, angle = 0, sides = 10) {
  const pts = [];
  for (let i = 0; i <= sides; i += 1) {
    const a = (i / sides) * Math.PI * 2;
    pts.push(toLngLat(lat, lng, dx + Math.cos(a) * radius, dy + Math.sin(a) * radius, angle));
  }
  return {
    type: 'Feature',
    properties: { obraId, base, height, color },
    geometry: { type: 'Polygon', coordinates: [pts] }
  };
}

export function tree3D(id, lat, lng, dx, dy, base, ang, scale = 1, blossom = null) {
  const f = [
    cyl(id, lat, lng, dx, dy, 0.8 * scale, base, base + 4.4 * scale, '#78350F', ang, 6),
    cyl(id, lat, lng, dx, dy, 3.3 * scale, base + 3.6 * scale, base + 6.8 * scale, '#265813', ang, 9),
    cyl(id, lat, lng, dx + 0.6, dy - 0.4, 2.4 * scale, base + 6.5 * scale, base + 8.8 * scale, '#649552', ang, 8)
  ];
  if (blossom) f.push(cyl(id, lat, lng, dx - 0.5, dy + 0.5, 1.5 * scale, base + 7.4 * scale, base + 9.1 * scale, blossom, ang, 7));
  return f;
}

export function lamp3D(id, lat, lng, dx, dy, base, ang, dirY = 1) {
  return [
    cyl(id, lat, lng, dx, dy, 0.42, base, base + 9.4, '#64748B', ang, 6),
    box(id, lat, lng, dx, dy - dirY * 1.4, 0.65, 3.1, base + 9.1, base + 9.7, '#94A3B8', ang),
    box(id, lat, lng, dx, dy - dirY * 2.5, 1.3, 1.7, base + 8.7, base + 9.4, '#FEF08A', ang)
  ];
}

export function car3D(id, lat, lng, dx, dy, base, ang, color = '#EF4444') {
  return [
    box(id, lat, lng, dx, dy, 5.2, 2.4, base + 0.4, base + 1.5, color, ang),
    box(id, lat, lng, dx - 0.2, dy, 2.9, 2.0, base + 1.5, base + 2.4, '#E0F2FE', ang),
    box(id, lat, lng, dx + 2.55, dy, 0.25, 1.9, base + 0.7, base + 1.15, '#FEF08A', ang)
  ];
}

export function bus3D(id, lat, lng, dx, dy, base, ang, color = '#265813') {
  return [
    box(id, lat, lng, dx, dy, 10.8, 3.0, base + 0.5, base + 2.3, color, ang),
    box(id, lat, lng, dx, dy, 10.4, 2.8, base + 2.3, base + 3.6, '#BAE6FD', ang),
    box(id, lat, lng, dx, dy, 10.6, 2.9, base + 3.6, base + 4.1, '#F8FAFC', ang)
  ];
}

export function house3D(id, lat, lng, dx, dy, w, h, z, ang, wallCol, roofCol = '#94A3B8') {
  return [
    box(id, lat, lng, dx, dy, w, h, 0, z, wallCol, ang),
    // Banda de ventanas oscuras en planta alta y baja
    box(id, lat, lng, dx, dy, w + 0.4, h - 3.6, z * 0.55, z * 0.74, '#1E293B', ang),
    box(id, lat, lng, dx, dy, w - 3.6, h + 0.4, z * 0.55, z * 0.74, '#1E293B', ang),
    // Parapeto de azotea + tanque de agua
    box(id, lat, lng, dx, dy, w + 0.6, h + 0.6, z, z + 1.2, roofCol, ang),
    cyl(id, lat, lng, dx + w * 0.22, dy - h * 0.15, 2.0, z + 1.2, z + 4.2, '#0F172A', ang, 8)
  ];
}

export function bench3D(id, lat, lng, dx, dy, base, ang) {
  return [
    box(id, lat, lng, dx, dy, 3.4, 1.1, base + 0.5, base + 1.1, '#92400E', ang),
    box(id, lat, lng, dx, dy + 0.45, 3.4, 0.35, base + 1.1, base + 1.9, '#B45309', ang)
  ];
}
