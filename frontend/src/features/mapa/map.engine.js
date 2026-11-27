import { esc } from '/shared/index.js';
import { MAP_CATS, MAP_CENTRO } from './map.data.js?v=20261126p';
import { loadSectoresGeoJSON, getSectoresList, withSectorHighlight, getSectorBounds, fmtDevengado } from './map.sectores.js?v=20261126n';
import { buildObras3DGeoJSON } from './map.3dmodels.js?v=20261126e';
import { createThreeObrasLayer } from './map.three.layer.js?v=20261126e';
import { createBaseMapStyle } from './map.tiles.js?v=20261126e';

export function createMapEngine({ onSelectObra, onSelectSector, isCoordMode = () => false, tileProvider = 'openfreemap', tileKey = '' } = {}) {
  const map = new maplibregl.Map({
    container: 'map', center: [MAP_CENTRO[1], MAP_CENTRO[0]], zoom: 11.4,
    pitch: 50, bearing: -14, maxPitch: 75, antialias: true, style: createBaseMapStyle(tileProvider, tileKey)
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  let styleReady = false, fellBack = false, pendingItems = null, activePopup = null;
  let orbitRaf = null, is3D = true, showSectores = true, activeSector = null, threeLayer = null, secGeo = null;
  const markers = new Map();
  const sectorMarkers = new Map();

  map.on('error', () => {
    if (!styleReady && !fellBack && tileProvider === 'openfreemap') {
      fellBack = true;
      map.setStyle(createBaseMapStyle('osm'));
    }
  });

  const sync3DVisibility = () => {
    const vis = is3D ? 'visible' : 'none';
    if (map.getLayer('obras-3d-layer')) map.setLayoutProperty('obras-3d-layer', 'visibility', vis);
    if (map.getLayer('obras-three-pbr')) map.setLayoutProperty('obras-three-pbr', 'visibility', vis);
  };

  const applySectoresLayer = async () => {
    try { secGeo = await loadSectoresGeoJSON(); } catch { return; }
    const data = withSectorHighlight(secGeo, activeSector);
    const src = map.getSource('sectores-src');
    if (src) { src.setData(data); return; }
    map.addSource('sectores-src', { type: 'geojson', data });
    map.addLayer({
      id: 'sectores-fill', type: 'fill', source: 'sectores-src',
      paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['case', ['==', ['get', 'active'], 1], 0.24, ['==', ['get', 'dimmed'], 1], 0.03, 0.10] }
    });
    map.addLayer({
      id: 'sectores-casing', type: 'line', source: 'sectores-src',
      layout: { 'line-join': 'miter', 'line-cap': 'square' },
      paint: { 'line-color': '#FFFFFF', 'line-width': ['case', ['==', ['get', 'active'], 1], 5.5, 4], 'line-opacity': ['case', ['==', ['get', 'dimmed'], 1], 0.25, 0.88] }
    });
    map.addLayer({
      id: 'sectores-line', type: 'line', source: 'sectores-src',
      layout: { 'line-join': 'miter', 'line-cap': 'square' },
      paint: { 'line-color': ['get', 'color'], 'line-width': ['case', ['==', ['get', 'active'], 1], 3.2, 2.2], 'line-opacity': ['case', ['==', ['get', 'dimmed'], 1], 0.35, 0.96] }
    });
    map.on('click', 'sectores-fill', (e) => {
      if (isCoordMode()) return;
      const id = e.features?.[0]?.properties?.id;
      if (id && onSelectSector) onSelectSector(id);
    });
    map.on('mouseenter', 'sectores-fill', () => { if (!isCoordMode()) map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'sectores-fill', () => { if (!isCoordMode()) map.getCanvas().style.cursor = ''; });
    mountSectorBadges();
  };

  const mountSectorBadges = () => {
    if (sectorMarkers.size) return;
    getSectoresList().forEach((s) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'sector-pin';
      el.style.setProperty('--sc', s.color);
      el.setAttribute('aria-label', `Sector ${s.nombre}: ${s.obrasCulminadas} obras, ${fmtDevengado(s.devengado)}`);
      el.innerHTML = `<span class="sector-pin-dot"></span><span><strong>Sector ${esc(s.nombre)}</strong> <span class="sector-pin-sub">· ${s.obrasCulminadas} obras</span></span>`;
      el.addEventListener('click', (e) => {
        if (isCoordMode()) return;
        e.stopPropagation();
        if (onSelectSector) onSelectSector(s.id);
      });
      sectorMarkers.set(s.id, new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(s.center).addTo(map));
    });
  };

  const apply3DLayer = (items) => {
    const geojson = buildObras3DGeoJSON(items);
    const hasThree = typeof window !== 'undefined' && Boolean(window.THREE);
    if (hasThree) {
      if (!threeLayer) { threeLayer = createThreeObrasLayer(items); map.addLayer(threeLayer); }
      else { if (!map.getLayer('obras-three-pbr')) map.addLayer(threeLayer); threeLayer.setObras(items); }
    }
    const src = map.getSource('obras-3d-src');
    if (src) { src.setData(geojson); sync3DVisibility(); return; }
    map.addSource('obras-3d-src', { type: 'geojson', data: geojson });
    map.setLight({ anchor: 'viewport', color: '#fff8eb', intensity: 0.48, position: [1.4, 205, 42] });
    map.addLayer({
      id: 'obras-3d-layer', type: 'fill-extrusion', source: 'obras-3d-src',
      paint: { 'fill-extrusion-color': ['get', 'color'], 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-base': ['get', 'base'], 'fill-extrusion-opacity': hasThree ? 0.01 : 0.96, 'fill-extrusion-vertical-gradient': true }
    });
    map.on('click', 'obras-3d-layer', (e) => { if (isCoordMode()) return; const id = e.features?.[0]?.properties?.obraId; if (id && onSelectObra) onSelectObra(Number(id)); });
    map.on('mouseenter', 'obras-3d-layer', () => { if (!isCoordMode()) map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'obras-3d-layer', () => { if (!isCoordMode()) map.getCanvas().style.cursor = ''; });
    sync3DVisibility();
  };

  map.on('style.load', () => { styleReady = true; applySectoresLayer(); if (pendingItems) apply3DLayer(pendingItems); });

  const popupHtml = (o) => {
    const c = MAP_CATS[o.eje], ok = o.estado === 'Entregado';
    const svUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${o.lat},${o.lng}`;
    return `<article><div class="popup-photo" style="background:linear-gradient(135deg, #265813, ${c.color})"><img src="${esc(o.foto)}" alt="${esc(o.nombre)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><span class="popup-status ${ok ? 'ok' : 'wip'}">${esc(o.estado)}</span><span class="popup-vr-badge">✦ ${o.lat.toFixed(4)}, ${o.lng.toFixed(4)}</span></div><div class="popup-body"><p class="popup-eje"><span class="dot" style="background:${c.color}"></span>${esc(c.titulo)}</p><h3>${esc(o.nombre)}</h3><div class="popup-meta-box"><p><strong>📍 Ubicación:</strong> ${esc(o.ubicacionExacta)}</p><p><strong>📅 Hito:</strong> ${esc(o.fechaInauguracion)}</p></div><p class="popup-reason"><strong>Razón:</strong> ${esc(o.razonObra)}</p><div class="popup-actions"><button type="button" class="popup-vr-btn" data-vr-id="${o.id}">✦ Vista 3D / VR</button><a class="popup-link" href="${esc(svUrl)}" target="_blank" rel="noopener noreferrer">Street View ↗</a></div></div></article>`;
  };

  const setActiveSector = (id = null) => {
    activeSector = id;
    if (styleReady && secGeo && map.getSource('sectores-src')) {
      map.getSource('sectores-src').setData(withSectorHighlight(secGeo, activeSector));
    }
    sectorMarkers.forEach((mk, sid) => {
      const el = mk.getElement();
      el.classList.toggle('is-active', sid === id);
      el.classList.toggle('is-dim', Boolean(id) && sid !== id);
    });
  };

  const toggleSectores = () => {
    showSectores = !showSectores;
    const vis = showSectores ? 'visible' : 'none';
    if (map.getLayer('sectores-fill')) map.setLayoutProperty('sectores-fill', 'visibility', vis);
    if (map.getLayer('sectores-casing')) map.setLayoutProperty('sectores-casing', 'visibility', vis);
    if (map.getLayer('sectores-line')) map.setLayoutProperty('sectores-line', 'visibility', vis);
    sectorMarkers.forEach((mk) => { mk.getElement().style.display = showSectores ? '' : 'none'; });
    return showSectores;
  };

  const setMarkers = (items, activeId) => {
    if (styleReady) apply3DLayer(items); else pendingItems = items;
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
      el.addEventListener('click', (e) => { if (isCoordMode()) return; e.stopPropagation(); if (onSelectObra) onSelectObra(o.id); });
      markers.set(o.id, new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([o.lng, o.lat]).addTo(map));
    });
  };

  const openPopup = (o) => { if (activePopup) activePopup.remove(); activePopup = new maplibregl.Popup({ offset: 68, maxWidth: '310px', closeOnClick: false }).setLngLat([o.lng, o.lat]).setHTML(popupHtml(o)).addTo(map); };
  const closePopup = () => { if (activePopup) { activePopup.remove(); activePopup = null; } };
  const stopOrbit = () => { if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = null; } };
  const toggleOrbit = () => { if (orbitRaf) { stopOrbit(); return false; } const step = () => { map.rotateTo((map.getBearing() + 0.35) % 360, { duration: 0 }); orbitRaf = requestAnimationFrame(step); }; orbitRaf = requestAnimationFrame(step); return true; };
  const set3D = (next) => { stopOrbit(); is3D = Boolean(next); sync3DVisibility(); map.easeTo({ pitch: is3D ? 56 : 0, bearing: is3D ? -16 : 0, duration: 650 }); return is3D; };
  const flyToObra = (o, instant = false) => { stopOrbit(); map.flyTo({ center: [o.lng, o.lat], zoom: 17.0, pitch: is3D ? 64 : 0, bearing: is3D ? -20 : 0, duration: instant ? 0 : 1100, essential: true }); openPopup(o); };
  const flyToSector = (s) => { if (!s?.ring) return; stopOrbit(); map.fitBounds(getSectorBounds(s.ring), { padding: 70, maxZoom: 14.2, pitch: is3D ? 48 : 0, duration: 850 }); };
  const fit = (items) => { stopOrbit(); if (!items.length) return; if (items.length === 1) { flyToObra(items[0]); return; } const b = new maplibregl.LngLatBounds(); items.forEach((o) => b.extend([o.lng, o.lat])); map.fitBounds(b, { padding: 70, maxZoom: 14.2, pitch: is3D ? 50 : 0, duration: 900 }); };

  return { map, markers, setMarkers, setActiveSector, toggleSectores, openPopup, closePopup, flyToObra, flyToSector, fit, set3D, toggleOrbit, stopOrbit };
}
