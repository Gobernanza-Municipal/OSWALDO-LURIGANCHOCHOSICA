/* Carga la sectorización territorial oficial de Lurigancho-Chosica (8 sectores contiguos
   particionados sobre el polígono administrativo real OSM/INEI de 627 vértices). */

export const SECTORES_TOTAL = { obras: 201, devengado: 119283483 };
export const SECTORES_URL = 'assets/data/sectores-lurigancho.geojson?v=20261126n';

let cachedCollection = null;

export async function loadSectoresGeoJSON() {
  if (cachedCollection) return cachedCollection;
  const res = await fetch(SECTORES_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cachedCollection = await res.json();
  return cachedCollection;
}

export function getSectoresList() {
  return (cachedCollection?.features || []).map((f) => ({
    ...f.properties,
    ring: f.geometry.coordinates[0]
  }));
}

export function withSectorHighlight(collection, activeId = null) {
  return {
    type: 'FeatureCollection',
    features: (collection?.features || []).map((f) => ({
      ...f,
      properties: {
        ...f.properties,
        active: activeId === f.properties.id ? 1 : 0,
        dimmed: activeId && activeId !== f.properties.id ? 1 : 0
      }
    }))
  };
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
