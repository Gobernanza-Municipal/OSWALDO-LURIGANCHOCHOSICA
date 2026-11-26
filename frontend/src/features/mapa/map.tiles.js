/* Proveedor de mosaicos para MapLibre GL sin API key requerida.
   Usa OpenFreeMap (vectorial gratuito y sin límites) por defecto, con respaldo
   automático a OpenStreetMap raster. Desde fines de agosto 2026 CARTO exige
   API key, por lo que carto / maptiler / mapbox solo se usan si se provee clave. */

const RASTER_PROVIDERS = {
  osm: () => ({
    tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    tileSize: 256,
    attribution: '&copy; OpenStreetMap contributors'
  }),
  carto: (key) => ({
    tiles: [
      `https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`,
      `https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`,
      `https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`,
      `https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`
    ],
    tileSize: 256,
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
  }),
  maptiler: (key) => ({
    tiles: [`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(key)}`],
    tileSize: 512,
    attribution: '&copy; MapTiler &copy; OpenStreetMap contributors'
  }),
  mapbox: (key) => ({
    tiles: [`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${encodeURIComponent(key)}`],
    tileSize: 512,
    attribution: '&copy; Mapbox &copy; OpenStreetMap contributors'
  })
};

export const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export function createBaseMapStyle(provider = 'openfreemap', apiKey = '') {
  const hasKey = Boolean(apiKey && String(apiKey).trim());
  if ((provider === 'carto' || provider === 'maptiler' || provider === 'mapbox') && hasKey) {
    const src = RASTER_PROVIDERS[provider](apiKey.trim());
    return { version: 8, sources: { basemap: { type: 'raster', ...src } }, layers: [{ id: 'basemap-layer', type: 'raster', source: 'basemap' }] };
  }
  if (provider === 'osm') {
    const src = RASTER_PROVIDERS.osm();
    return { version: 8, sources: { basemap: { type: 'raster', ...src } }, layers: [{ id: 'basemap-layer', type: 'raster', source: 'basemap' }] };
  }
  return OPENFREEMAP_STYLE;
}
