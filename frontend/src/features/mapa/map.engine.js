import { esc } from '/shared/index.js';
import { MAP_CATS, MAP_CENTRO } from './map.data.js?v=20261127d';
import { loadDistritoGeoJSON, loadSectoresGeoJSON, getSectoresList, getSectorBounds, fmtDevengado } from './map.sectores.js?v=20261127d';
import { buildObras3DGeoJSON } from './map.3dmodels.js?v=20261127d';
import { createThreeObrasLayer } from './map.three.layer.js?v=20261127d';
import { createBaseMapStyle } from './map.tiles.js?v=20261126e';

export function createMapEngine({ onSelectObra, onSelectSector, isCoordMode = () => false, tileProvider = 'openfreemap', tileKey = '' } = {}) {
  // Inicia en Vista 2D por defecto (pitch: 0, bearing: 0, is3D: false)
  const map = new maplibregl.Map({
    container: 'map', center: [MAP_CENTRO[1], MAP_CENTRO[0]], zoom: 11.4,
    pitch: 0, bearing: 0, maxPitch: 75, antialias: true, style: createBaseMapStyle(tileProvider, tileKey)
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  let styleReady = false, fellBack = false, pendingItems = null, activePopup = null;
  let orbitRaf = null, is3D = false, showTrazado = true, showSectores = true, showNames = true, activeSector = null, threeLayer = null;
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

  const syncTrazadoVisibility = () => {
    const vis = showTrazado ? 'visible' : 'none';
    const secVis = (showTrazado && showSectores) ? 'visible' : 'none';
    ['distrito-fill', 'distrito-casing', 'distrito-line'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis);
    });
    ['sectores-fill', 'sectores-line'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', secVis);
    });
    if (map.getLayer('distrito-fill')) map.setPaintProperty('distrito-fill', 'fill-opacity', showSectores ? 0 : 0.03);
    sectorMarkers.forEach((mk) => {
      mk.getElement().style.display = (showTrazado && showSectores) ? '' : 'none';
    });
  };

  const applyDistritoBoundary = async () => {
    let distGeo = null, secGeo = null;
    try {
      [distGeo, secGeo] = await Promise.all([loadDistritoGeoJSON(), loadSectoresGeoJSON()]);
    } catch { return; }
    if (!distGeo) return;
    const src = map.getSource('distrito-src');
    if (src) { src.setData(distGeo); syncTrazadoVisibility(); return; }
    // Sectores coloreados (relleno por color de cada sector, bordes internos suaves)
    if (secGeo && !map.getSource('sectores-src')) {
      map.addSource('sectores-src', { type: 'geojson', data: secGeo, promoteId: 'id' });
      map.addLayer({
        id: 'sectores-fill', type: 'fill', source: 'sectores-src',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': ['case', ['boolean', ['feature-state', 'active'], false], 0.42, 0.2]
        }
      });
      map.addLayer({
        id: 'sectores-line', type: 'line', source: 'sectores-src',
        layout: { 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [2, 1.5] }
      });
      map.on('click', 'sectores-fill', (e) => {
        if (isCoordMode() || !onSelectSector) return;
        if (map.queryRenderedFeatures(e.point).some((f) => f.layer.id === 'obras-3d-layer')) return;
        const id = e.features?.[0]?.properties?.id;
        if (id) onSelectSector(id);
      });
    }
    map.addSource('distrito-src', { type: 'geojson', data: distGeo });
    map.addLayer({
      id: 'distrito-fill', type: 'fill', source: 'distrito-src',
      paint: { 'fill-color': '#EA4335', 'fill-opacity': 0.03 }
    });
    map.addLayer({
      id: 'distrito-casing', type: 'line', source: 'distrito-src',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 4.5, 'line-opacity': 0.85 }
    });
    map.addLayer({
      id: 'distrito-line', type: 'line', source: 'distrito-src',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#D93025', 'line-width': 2.4, 'line-opacity': 0.95 }
    });
    mountSectorBadges();
    syncTrazadoVisibility();
  };

  const mountSectorBadges = () => {
    if (sectorMarkers.size) return;
    getSectoresList().forEach((s) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'sector-pin';
      el.style.setProperty('--sc', s.color);
      el.style.display = (showTrazado && showSectores) ? '' : 'none';
      el.setAttribute('aria-label', `Sector ${s.nombre}: ${s.obrasCulminadas} obras, ${fmtDevengado(s.devengado)}`);
      el.innerHTML = `<span class="sector-pin-dot"></span><span><strong>${esc(s.nombre)}</strong> <span class="sector-pin-sub">· ${s.obrasCulminadas} obras</span></span>`;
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
      threeLayer.setNamesVisible?.(showNames);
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

  map.on('style.load', () => { styleReady = true; applyDistritoBoundary(); if (pendingItems) apply3DLayer(pendingItems); });

  const popupHtml = (o) => {
    const c = MAP_CATS[o.eje];
    const ok = o.estado === 'Entregado' || o.estado === 'Finalizado';
    const svUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${o.lat},${o.lng}`;
    const srcBtn = o.fuenteUrl
      ? `<a class="popup-link" href="${esc(o.fuenteUrl)}" target="_blank" rel="noopener noreferrer">Ver fuente ↗</a>`
      : `<a class="popup-link" href="${esc(svUrl)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>`;
    return `<article><div class="popup-photo" style="background:linear-gradient(135deg, #265813, ${c.color})"><img src="${esc(o.foto)}" alt="${esc(o.nombre)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><span class="popup-status ${ok ? 'ok' : 'wip'}">${esc(o.estado)}</span><span class="popup-vr-badge">✦ ${o.cui ? `CUI ${esc(o.cui)}` : `${o.lat.toFixed(4)}, ${o.lng.toFixed(4)}`}</span></div><div class="popup-body"><p class="popup-eje"><span class="dot" style="background:${c.color}"></span>${esc(c.titulo)} · ${esc(o.sector)}</p><h3>${esc(o.nombre)}</h3><div class="popup-meta-box"><p><strong>📍 Ubicación:</strong> ${esc(o.ubicacionExacta)}</p><p><strong>🏛️ Ejecutor:</strong> ${esc(o.ejecutor || 'MDLC')}</p><p><strong>📅 Estado y fecha:</strong> ${esc(o.fechaInauguracion)}</p>${o.conceptoMonto ? `<p><strong>💰 Monto:</strong> ${esc(o.conceptoMonto)}</p>` : ''}</div><p class="popup-reason"><strong>Detalle:</strong> ${esc(o.razonObra)}</p><div class="popup-actions"><button type="button" class="popup-vr-btn" data-vr-id="${o.id}">✦ Ficha 3D / Fotos</button>${srcBtn}</div></div></article>`;
  };

  const setActiveSector = (id = null) => {
    if (map.getSource('sectores-src')) {
      if (activeSector) map.setFeatureState({ source: 'sectores-src', id: activeSector }, { active: false });
      if (id) map.setFeatureState({ source: 'sectores-src', id }, { active: true });
    }
    activeSector = id;
    sectorMarkers.forEach((mk, sid) => {
      const el = mk.getElement();
      el.classList.toggle('is-active', sid === id);
      el.classList.toggle('is-dim', Boolean(id) && sid !== id);
    });
  };

  const toggleTrazado = () => {
    showTrazado = !showTrazado;
    if (!showTrazado) showSectores = false;
    syncTrazadoVisibility();
    return showTrazado;
  };

  const toggleSectores = () => {
    showSectores = !showSectores;
    if (showSectores && !showTrazado) showTrazado = true;
    syncTrazadoVisibility();
    return showSectores;
  };

  const toggleNames = () => {
    showNames = !showNames;
    map.getContainer().classList.toggle('hide-structure-names', !showNames);
    threeLayer?.setNamesVisible?.(showNames);
    map.triggerRepaint();
    return showNames;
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
      el.setAttribute('title', `${o.nombre} — Sector ${o.sector}`);
      const subTxt = o.cui ? `${o.sector} · CUI ${o.cui}` : `${o.sector} · ${o.estado}`;
      el.innerHTML = `<span class="pin3d-card"><img src="${esc(o.foto)}" alt="" loading="lazy"><span class="pin3d-text"><span class="pin3d-label">${esc(o.nombre)}</span><span class="pin3d-sub">${esc(subTxt)}</span></span></span><span class="pin3d-stem"></span><span class="pin3d-dot"></span>`;
      el.addEventListener('click', (e) => { if (isCoordMode()) return; e.stopPropagation(); if (onSelectObra) onSelectObra(o.id); });
      markers.set(o.id, new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([o.lng, o.lat]).addTo(map));
    });
  };

  const openPopup = (o) => { if (activePopup) activePopup.remove(); activePopup = new maplibregl.Popup({ offset: 68, maxWidth: '310px', closeOnClick: false }).setLngLat([o.lng, o.lat]).setHTML(popupHtml(o)).addTo(map); };
  const closePopup = () => { if (activePopup) { activePopup.remove(); activePopup = null; } };
  const stopOrbit = () => { if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = null; } };
  const toggleOrbit = () => { if (orbitRaf) { stopOrbit(); return false; } const step = () => { map.rotateTo((map.getBearing() + 0.35) % 360, { duration: 0 }); orbitRaf = requestAnimationFrame(step); }; orbitRaf = requestAnimationFrame(step); return true; };
  const set3D = (next) => { stopOrbit(); is3D = Boolean(next); sync3DVisibility(); map.easeTo({ pitch: is3D ? 56 : 0, bearing: is3D ? -16 : 0, duration: 650 }); return is3D; };
  const flyToObra = (o, instant = false) => { stopOrbit(); map.flyTo({ center: [o.lng, o.lat], zoom: 16.6, pitch: is3D ? 64 : 0, bearing: is3D ? -20 : 0, duration: instant ? 0 : 1100, essential: true }); openPopup(o); };
  const flyToSector = (s) => { if (!s?.ring) return; stopOrbit(); map.fitBounds(getSectorBounds(s.ring), { padding: 70, maxZoom: 14.2, pitch: is3D ? 48 : 0, duration: 850 }); };
  const fit = (items) => { stopOrbit(); if (!items.length) return; if (items.length === 1) { flyToObra(items[0]); return; } const b = new maplibregl.LngLatBounds(); items.forEach((o) => b.extend([o.lng, o.lat])); map.fitBounds(b, { padding: 70, maxZoom: 14.2, pitch: is3D ? 50 : 0, duration: 900 }); };

  return { map, markers, setMarkers, setActiveSector, toggleTrazado, toggleSectores, toggleNames, openPopup, closePopup, flyToObra, flyToSector, fit, set3D, toggleOrbit, stopOrbit };
}
