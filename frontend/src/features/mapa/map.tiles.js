/* Proveedor de mosaicos escalable para MapLibre GL.
   Usa CARTO Voyager Retina CDN (multi-subdominio a/b/c/d) por defecto.
   Para tráfico masivo, configura MAP_TILE_PROVIDER ('maptiler' | 'mapbox' | 'carto' | 'osm')
   y MAP_TILE_KEY antes de cargar el mapa. */

const PROVIDERS = {
  carto: () => ({
    tiles: [
      'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
      'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
      'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
      'https://d.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png'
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
  }),
  osm: () => ({
    tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    tileSize: 256,
    attribution: '&copy; OpenStreetMap contributors'
  })
};

export function createBaseMapStyle(provider = 'carto', apiKey = '') {
  const useKeyed = (provider === 'maptiler' || provider === 'mapbox') && Boolean(apiKey);
  const resolved = useKeyed ? provider : (provider === 'osm' ? 'osm' : 'carto');
  const src = PROVIDERS[resolved](apiKey);
  return {
    version: 8,
    sources: { basemap: { type: 'raster', ...src } },
    layers: [{ id: 'basemap-layer', type: 'raster', source: 'basemap' }]
  };
}
