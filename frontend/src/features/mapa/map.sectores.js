/* Carga el perímetro administrativo único de Lurigancho-Chosica (623 vértices exteriores
   continuos estilo Google Maps, sin cortes internos en la punta) y los metadatos de los 8 sectores. */

export const SECTORES_TOTAL = { obras: 201, devengado: 119283483 };
export const DISTRITO_URL = 'assets/data/distrito-lurigancho.geojson?v=20261127b';
export const SECTORES_URL = 'assets/data/sectores-lurigancho.geojson?v=20261127b';

let cachedDistrito = null;
let cachedSectores = null;

export async function loadDistritoGeoJSON() {
  if (cachedDistrito) return cachedDistrito;
  const res = await fetch(DISTRITO_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cachedDistrito = await res.json();
  return cachedDistrito;
}

export async function loadSectoresGeoJSON() {
  if (cachedSectores) return cachedSectores;
  const res = await fetch(SECTORES_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cachedSectores = await res.json();
  return cachedSectores;
}

export function getSectoresList() {
  return (cachedSectores?.features || []).map((f) => ({
    ...f.properties,
    ring: f.geometry.coordinates[0]
  }));
}

export function getSectorBounds(ring) {
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  ring.forEach(([lng, lat]) => {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  });
  return [[minLng, minLat], [maxLng, maxLat]];
}

export function fmtDevengado(n) {
  return `S/ ${(n / 1e6).toFixed(2)} M`;
}
