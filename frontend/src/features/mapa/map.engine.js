import { esc } from '/shared/index.js';
import { MAP_CATS, MAP_CENTRO } from './map.data.js';
import { buildObras3DGeoJSON } from './map.3dmodels.js';
import { createThreeObrasLayer } from './map.three.layer.js';

export function createMapEngine({ onSelectObra } = {}) {
  const map = new maplibregl.Map({
    container: 'map',
    center: [MAP_CENTRO[1], MAP_CENTRO[0]],
    zoom: 12.2,
    pitch: 58,
    bearing: -20,
    maxPitch: 75,
    antialias: true,
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '&copy; OpenStreetMap contributors'
        }
      },
      layers: [{ id: 'osm-base', type: 'raster', source: 'osm' }]
    }
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  let styleReady = false;
  let pendingItems = null;
  let activePopup = null;
  let orbitRaf = null;
  let is3D = true;
  let threeLayer = null;
  const markers = new Map();

  const apply3DLayer = (items) => {
    const geojson = buildObras3DGeoJSON(items);
    const hasThree = typeof window !== 'undefined' && Boolean(window.THREE);
    if (hasThree) {
      if (!threeLayer) {
        threeLayer = createThreeObrasLayer(items);
        map.addLayer(threeLayer);
      } else {
        threeLayer.setObras(items);
      }
    }
    const src = map.getSource('obras-3d-src');
    if (src) {
      src.setData(geojson);
      return;
    }
    map.addSource('obras-3d-src', { type: 'geojson', data: geojson });
    map.setLight({ anchor: 'viewport', color: '#fff8eb', intensity: 0.48, position: [1.4, 205, 42] });
    map.addLayer({
      id: 'obras-3d-layer',
      type: 'fill-extrusion',
      source: 'obras-3d-src',
      paint: {
        'fill-extrusion-color': ['get', 'color'],
        'fill-extrusion-height': ['get', 'height'],
        'fill-extrusion-base': ['get', 'base'],
        'fill-extrusion-opacity': hasThree ? 0.01 : 0.96,
        'fill-extrusion-vertical-gradient': true
      }
    });
    map.on('click', 'obras-3d-layer', (e) => {
      const id = e.features?.[0]?.properties?.obraId;
      if (id && onSelectObra) onSelectObra(Number(id));
    });
    map.on('mouseenter', 'obras-3d-layer', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'obras-3d-layer', () => { map.getCanvas().style.cursor = ''; });
  };

  map.on('load', () => {
    styleReady = true;
    if (pendingItems) apply3DLayer(pendingItems);
  });

  const popupHtml = (o) => {
    const c = MAP_CATS[o.eje];
    const ok = o.estado === 'Entregado';
    const svUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${o.lat},${o.lng}`;
    return `<article>
      <div class="popup-photo" style="background:linear-gradient(135deg, #265813, ${c.color})">
        <img src="${esc(o.foto)}" alt="${esc(o.nombre)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
        <span class="popup-status ${ok ? 'ok' : 'wip'}">${esc(o.estado)}</span>
        <span class="popup-vr-badge">✦ Modelo 3D · ${o.lat.toFixed(4)}, ${o.lng.toFixed(4)}</span>
      </div>
      <div class="popup-body">
        <p class="popup-eje"><span class="dot" style="background:${c.color}"></span>${esc(c.titulo)}</p>
        <h3>${esc(o.nombre)}</h3>
        <div class="popup-meta-box">
          <p><strong>📍 Ubicación exacta:</strong> ${esc(o.ubicacionExacta)}</p>
          <p><strong>📅 Fecha / Hito:</strong> ${esc(o.fechaInauguracion)}</p>
        </div>
        <p class="popup-reason"><strong>Razón de la obra:</strong> ${esc(o.razonObra)}</p>
        <div class="popup-actions">
          <button type="button" class="popup-vr-btn" data-vr-id="${o.id}">✦ Vista 3D / VR</button>
          <a class="popup-link" href="${esc(svUrl)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>
        </div>
      </div></article>`;
  };

  const setMarkers = (items, activeId) => {
    if (styleReady) apply3DLayer(items);
    else pendingItems = items;

    markers.forEach((m) => m.remove());
    markers.clear();

    items.forEach((o) => {
      const c = MAP_CATS[o.eje];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `pin3d${activeId === o.id ? ' is-active' : ''}`;
      el.style.setProperty('--c', c.color);
      el.setAttribute('aria-label', `${o.nombre} (${o.sector})`);
      el.innerHTML = `<span class="pin3d-card"><img src="${esc(o.foto)}" alt="" loading="lazy"><span class="pin3d-label">${esc(o.sector)}</span></span><span class="pin3d-stem"></span><span class="pin3d-dot"></span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onSelectObra) onSelectObra(o.id);
      });
      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([o.lng, o.lat])
        .addTo(map);
      markers.set(o.id, marker);
    });
  };

  const openPopup = (o) => {
    if (activePopup) activePopup.remove();
    activePopup = new maplibregl.Popup({ offset: 68, maxWidth: '310px', closeOnClick: false })
      .setLngLat([o.lng, o.lat])
      .setHTML(popupHtml(o))
      .addTo(map);
  };

  const closePopup = () => { if (activePopup) { activePopup.remove(); activePopup = null; } };

  const stopOrbit = () => {
    if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = null; }
  };

  const toggleOrbit = () => {
    if (orbitRaf) { stopOrbit(); return false; }
    const step = () => {
      map.rotateTo((map.getBearing() + 0.35) % 360, { duration: 0 });
      orbitRaf = requestAnimationFrame(step);
    };
    orbitRaf = requestAnimationFrame(step);
    return true;
  };

  const toggle3D = () => {
    stopOrbit();
    is3D = !is3D;
    map.easeTo({ pitch: is3D ? 60 : 0, bearing: is3D ? -20 : 0, duration: 750 });
    return is3D;
  };

  const flyToObra = (o, instant = false) => {
    stopOrbit();
    map.flyTo({ center: [o.lng, o.lat], zoom: 17.2, pitch: 66, bearing: -24, duration: instant ? 0 : 1200, essential: true });
    openPopup(o);
  };

  const fit = (items) => {
    stopOrbit();
    if (!items.length) return;
    if (items.length === 1) { flyToObra(items[0]); return; }
    const b = new maplibregl.LngLatBounds();
    items.forEach((o) => b.extend([o.lng, o.lat]));
    map.fitBounds(b, { padding: 70, maxZoom: 14.5, pitch: is3D ? 56 : 0, duration: 900 });
  };

  return { map, markers, setMarkers, openPopup, closePopup, flyToObra, fit, toggle3D, toggleOrbit, stopOrbit };
}
