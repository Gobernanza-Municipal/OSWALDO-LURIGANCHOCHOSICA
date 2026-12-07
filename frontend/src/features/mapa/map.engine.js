// Motor MapLibre GL de alto rendimiento: 2D instantáneo (0 KB de 3D al inicio), reutilización de pines DOM,
// activación lazy de Three.js PBR unificado y soporte para los 3 sectores 3D Topoexport.
import { esc } from '/shared/index.js';
import { MAP_CATS, MAP_CENTRO } from './map.data.js?v=20261202a';
import { loadDistritoGeoJSON, loadSectoresGeoJSON, getSectoresList, getSectorBounds, fmtDevengado } from './map.sectores.js?v=20261202a';
import { createBaseMapStyle } from './map.tiles.js?v=20261126e';
import { loadThree } from './map.three.loader.js?v=20261202a';
import { loadTopoManifest, buildTopoFootprintsGeoJSON } from './map.three.topoexport.js?v=20261202a';

function buildHitboxGeoJSON(items) {
  return {
    type: 'FeatureCollection',
    features: items.map((o) => {
      const dLat = 0.00048;
      const dLng = 0.00055;
      return {
        type: 'Feature',
        properties: { obraId: o.id, color: MAP_CATS[o.eje]?.color || '#1F5216', base: 0, height: 22 },
        geometry: {
          type: 'Polygon',
          coordinates: [[[o.lng - dLng, o.lat - dLat], [o.lng + dLng, o.lat - dLat], [o.lng + dLng, o.lat + dLat], [o.lng - dLng, o.lat + dLat], [o.lng - dLng, o.lat - dLat]]]
        }
      };
    })
  };
}

export function createMapEngine({ onSelectObra, onSelectSector, onSelectTopo, isCoordMode = () => false, tileProvider = 'openfreemap', tileKey = '' } = {}) {
  const map = new maplibregl.Map({
    container: 'map', center: [MAP_CENTRO[1], MAP_CENTRO[0]], zoom: 11.4,
    pitch: 0, bearing: 0, maxPitch: 75, antialias: true, style: createBaseMapStyle(tileProvider, tileKey)
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

  let styleReady = false, fellBack = false, activePopup = null, currentItems = [];
  let orbitRaf = null, is3D = false, showTrazado = true, showSectores = true, showNames = true, showTopo = true;
  let showAmbient = typeof window === 'undefined' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let activeSector = null, threeLayer = null, threeInitPromise = null, topoManifest = null;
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
    if (map.getLayer('topo-outline')) map.setLayoutProperty('topo-outline', 'visibility', showTopo ? 'visible' : 'none');
    if (map.getLayer('topo-fill')) map.setLayoutProperty('topo-fill', 'visibility', (!is3D && showTopo) ? 'visible' : 'none');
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
    sectorMarkers.forEach((mk) => { mk.getElement().style.display = (showTrazado && showSectores) ? '' : 'none'; });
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
      el.addEventListener('click', (e) => { if (!isCoordMode()) { e.stopPropagation(); onSelectSector?.(s.id); } });
      sectorMarkers.set(s.id, new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(s.center).addTo(map));
    });
  };

  const applyTopoFootprints = async () => {
    try { topoManifest = await loadTopoManifest(); } catch { return; }
    if (!topoManifest?.tiles?.length || map.getSource('topo-footprints')) return;
    map.addSource('topo-footprints', { type: 'geojson', data: buildTopoFootprintsGeoJSON(topoManifest) });
    map.addLayer({ id: 'topo-fill', type: 'fill', source: 'topo-footprints', paint: { 'fill-color': '#1F5216', 'fill-opacity': 0.14 } });
    map.addLayer({ id: 'topo-outline', type: 'line', source: 'topo-footprints', paint: { 'line-color': '#1F5216', 'line-width': 2, 'line-dasharray': [3, 2], 'line-opacity': 0.8 } });
    map.on('click', 'topo-fill', (e) => {
      if (isCoordMode()) return;
      const tid = e.features?.[0]?.properties?.id;
      if (tid) onSelectTopo?.(tid);
    });
    map.on('mouseenter', 'topo-fill', () => { if (!isCoordMode()) map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'topo-fill', () => { if (!isCoordMode()) map.getCanvas().style.cursor = ''; });
    sync3DVisibility();
  };

  const applyDistritoBoundary = async () => {
    let distGeo = null, secGeo = null;
    try { [distGeo, secGeo] = await Promise.all([loadDistritoGeoJSON(), loadSectoresGeoJSON()]); } catch { return; }
    if (!distGeo) return;
    const src = map.getSource('distrito-src');
    if (src) { src.setData(distGeo); syncTrazadoVisibility(); return; }
    if (secGeo && !map.getSource('sectores-src')) {
      map.addSource('sectores-src', { type: 'geojson', data: secGeo, promoteId: 'id' });
      map.addLayer({ id: 'sectores-fill', type: 'fill', source: 'sectores-src', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['case', ['boolean', ['feature-state', 'active'], false], 0.42, 0.2] } });
      map.addLayer({ id: 'sectores-line', type: 'line', source: 'sectores-src', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [2, 1.5] } });
      map.on('click', 'sectores-fill', (e) => {
        if (isCoordMode() || !onSelectSector) return;
        const hits = map.queryRenderedFeatures(e.point);
        if (hits.some((f) => f.layer.id === 'obras-3d-layer' || f.layer.id === 'topo-fill')) return;
        const id = e.features?.[0]?.properties?.id;
        if (id) onSelectSector(id);
      });
    }
    map.addSource('distrito-src', { type: 'geojson', data: distGeo });
    map.addLayer({ id: 'distrito-fill', type: 'fill', source: 'distrito-src', paint: { 'fill-color': '#EA4335', 'fill-opacity': 0.03 } });
    map.addLayer({ id: 'distrito-casing', type: 'line', source: 'distrito-src', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': 4.5, 'line-opacity': 0.85 } });
    map.addLayer({ id: 'distrito-line', type: 'line', source: 'distrito-src', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#D93025', 'line-width': 2.4, 'line-opacity': 0.95 } });
    mountSectorBadges();
    syncTrazadoVisibility();
    applyTopoFootprints();
  };

  const ensure3DReady = async () => {
    if (threeLayer && map.getLayer('obras-three-pbr')) {
      threeLayer.setObras(currentItems);
      threeLayer.setTopoVisible(showTopo);
      threeLayer.setNamesVisible(showNames);
      const src = map.getSource('obras-3d-src');
      if (src) src.setData(buildHitboxGeoJSON(currentItems));
      return true;
    }
    if (threeInitPromise) return threeInitPromise;
    threeInitPromise = (async () => {
      let hasThree = false;
      try { hasThree = Boolean(await loadThree()); } catch { hasThree = false; }
      if (hasThree) {
        const { createThreeObrasLayer } = await import('./map.three.layer.js?v=20261207a');
        if (!threeLayer) threeLayer = createThreeObrasLayer(currentItems, { topoVisible: showTopo, ambientVisible: showAmbient });
        if (!map.getLayer('obras-three-pbr')) map.addLayer(threeLayer);
        threeLayer.setNamesVisible(showNames);
      }
      const hitboxData = hasThree
        ? buildHitboxGeoJSON(currentItems)
        : (await import('./map.3dmodels.js?v=20261127d')).buildObras3DGeoJSON(currentItems);
      if (!map.getSource('obras-3d-src')) {
        map.addSource('obras-3d-src', { type: 'geojson', data: hitboxData });
        map.addLayer({
          id: 'obras-3d-layer', type: 'fill-extrusion', source: 'obras-3d-src',
          paint: { 'fill-extrusion-color': ['get', 'color'], 'fill-extrusion-height': ['get', 'height'], 'fill-extrusion-base': ['get', 'base'], 'fill-extrusion-opacity': hasThree ? 0.01 : 0.92 }
        });
        map.on('click', 'obras-3d-layer', (e) => { if (!isCoordMode()) { const id = e.features?.[0]?.properties?.obraId; if (id) onSelectObra?.(Number(id)); } });
        map.on('mouseenter', 'obras-3d-layer', () => { if (!isCoordMode()) map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'obras-3d-layer', () => { if (!isCoordMode()) map.getCanvas().style.cursor = ''; });
      } else {
        map.getSource('obras-3d-src').setData(hitboxData);
      }
      return true;
    })().finally(() => { threeInitPromise = null; });
    return threeInitPromise;
  };

  map.on('style.load', () => { styleReady = true; applyDistritoBoundary(); if (is3D) ensure3DReady().then(sync3DVisibility); });

  const popupHtml = (o) => {
    const c = MAP_CATS[o.eje];
    const ok = o.estado === 'Entregado' || o.estado === 'Finalizado';
    const svUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${o.lat},${o.lng}`;
    const srcBtn = o.fuenteUrl
      ? `<a class="popup-link" href="${esc(o.fuenteUrl)}" target="_blank" rel="noopener noreferrer">Ver fuente ↗</a>`
      : `<a class="popup-link" href="${esc(svUrl)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>`;
    return `<article><div class="popup-photo" style="background:linear-gradient(135deg, #265813, ${c.color})"><img src="${esc(o.foto)}" alt="${esc(o.nombre)}" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><span class="popup-status ${ok ? 'ok' : 'wip'}">${esc(o.estado)}</span><span class="popup-vr-badge">✦ ${o.cui ? `CUI ${esc(o.cui)}` : `${o.lat.toFixed(4)}, ${o.lng.toFixed(4)}`}</span></div><div class="popup-body"><p class="popup-eje"><span class="dot" style="background:${c.color}"></span>${esc(c.titulo)} · ${esc(o.sector)}</p><h3>${esc(o.nombre)}</h3><div class="popup-meta-box"><p><strong>📍 Ubicación:</strong> ${esc(o.ubicacionExacta)}</p><p><strong>🏛️ Ejecutor:</strong> ${esc(o.ejecutor || 'MDLC')}</p><p><strong>📅 Estado y fecha:</strong> ${esc(o.fechaInauguracion)}</p>${o.conceptoMonto ? `<p><strong>💰 Monto:</strong> ${esc(o.conceptoMonto)}</p>` : ''}</div><p class="popup-reason"><strong>Detalle:</strong> ${esc(o.razonObra)}</p><div class="popup-actions"><button type="button" class="popup-vr-btn" data-vr-id="${o.id}">✦ Ficha 3D / Fotos</button>${srcBtn}</div></div></article>`;
  };

  const setMarkers = (items, activeId) => {
    currentItems = items;
    if (is3D && threeLayer) {
      threeLayer.setObras(items);
      map.getSource('obras-3d-src')?.setData(buildHitboxGeoJSON(items));
    }
    const nextIds = new Set(items.map((o) => o.id));
    markers.forEach((mk, id) => { if (!nextIds.has(id)) { mk.remove(); markers.delete(id); } });
    items.forEach((o) => {
      const existing = markers.get(o.id);
      if (existing) { existing.getElement().classList.toggle('is-active', activeId === o.id); return; }
      const c = MAP_CATS[o.eje];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `pin3d${activeId === o.id ? ' is-active' : ''}`;
      el.style.setProperty('--c', c.color);
      el.setAttribute('aria-label', `${o.nombre} (${o.sector})`);
      el.setAttribute('title', `${o.nombre} — Sector ${o.sector}`);
      const subTxt = o.cui ? `${o.sector} · CUI ${o.cui}` : `${o.sector} · ${o.estado}`;
      el.innerHTML = `<span class="pin3d-card"><img src="${esc(o.foto)}" alt="" width="28" height="28" loading="lazy" decoding="async"><span class="pin3d-text"><span class="pin3d-label">${esc(o.nombre)}</span><span class="pin3d-sub">${esc(subTxt)}</span></span></span><span class="pin3d-stem"></span><span class="pin3d-dot"></span>`;
      el.addEventListener('click', (e) => { if (!isCoordMode()) { e.stopPropagation(); onSelectObra?.(o.id); } });
      markers.set(o.id, new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([o.lng, o.lat]).addTo(map));
    });
  };

  // Zona del mapa visible en pantalla: recorta el contenedor con la ventana y con las barras fijas
  // superiores (header sticky y pestañas Lista/Mapa en móvil). Si el mapa está fuera de vista,
  // primero desplaza la página para que su borde superior quede justo bajo esas barras.
  const stickyTop = () => {
    let bottom = 0;
    document.querySelectorAll('#site-header, .sticky').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height && r.top <= 1 + bottom && r.bottom > bottom && getComputedStyle(el).position === 'sticky') bottom = r.bottom;
    });
    return bottom;
  };
  const visibleMapBox = () => {
    let top = stickyTop();
    let c = map.getContainer().getBoundingClientRect();
    if (c.top < top - 1 || (c.top > top + 1 && c.bottom > innerHeight)) {
      window.scrollBy({ top: c.top - top, behavior: 'instant' });
      top = stickyTop();
      c = map.getContainer().getBoundingClientRect();
    }
    return { left: Math.max(c.left, 0), right: Math.min(c.right, innerWidth), top: Math.max(c.top, top), bottom: Math.min(c.bottom, innerHeight) };
  };

  const stopOrbit = () => { if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = null; } };
  const set3D = async (next) => {
    stopOrbit();
    is3D = Boolean(next);
    if (is3D && styleReady) await ensure3DReady();
    sync3DVisibility();
    map.easeTo({ pitch: is3D ? 56 : 0, bearing: is3D ? -16 : 0, duration: 600 });
    return is3D;
  };
  const toggleTopo = async () => {
    showTopo = !showTopo;
    threeLayer?.setTopoVisible(showTopo);
    sync3DVisibility();
    if (showTopo && !is3D) await set3D(true);
    return showTopo;
  };
  const flyToTopo = async (tileId = null) => {
    stopOrbit();
    showTopo = true;
    if (!is3D) await set3D(true);
    threeLayer?.setTopoVisible(true);
    sync3DVisibility();
    const manifest = topoManifest || await loadTopoManifest().catch(() => null);
    const tiles = manifest?.tiles || [];
    const target = tileId ? tiles.find((t) => t.id === tileId) : null;
    if (target) {
      map.flyTo({ center: target.center, zoom: 15.6, pitch: 58, bearing: -20, duration: 950, essential: true });
    } else if (tiles.length) {
      const b = new maplibregl.LngLatBounds();
      tiles.forEach((t) => { b.extend(t.sw); b.extend(t.ne); });
      map.fitBounds(b, { padding: 60, maxZoom: 14.8, pitch: 58, bearing: -18, duration: 950 });
    }
  };

  return {
    map, markers, setMarkers, set3D, toggleTopo, flyToTopo, stopOrbit,
    setActiveSector(id = null) {
      if (map.getSource('sectores-src')) {
        if (activeSector) map.setFeatureState({ source: 'sectores-src', id: activeSector }, { active: false });
        if (id) map.setFeatureState({ source: 'sectores-src', id }, { active: true });
      }
      activeSector = id;
      sectorMarkers.forEach((mk, sid) => { const el = mk.getElement(); el.classList.toggle('is-active', sid === id); el.classList.toggle('is-dim', Boolean(id) && sid !== id); });
    },
    toggleTrazado() { showTrazado = !showTrazado; if (!showTrazado) showSectores = false; syncTrazadoVisibility(); return showTrazado; },
    toggleSectores() { showSectores = !showSectores; if (showSectores && !showTrazado) showTrazado = true; syncTrazadoVisibility(); return showSectores; },
    toggleNames() { showNames = !showNames; map.getContainer().classList.toggle('hide-structure-names', !showNames); threeLayer?.setNamesVisible(showNames); map.triggerRepaint(); return showNames; },
    toggleAmbient() { showAmbient = !showAmbient; threeLayer?.setAmbientVisible(showAmbient); map.triggerRepaint(); return showAmbient; },
    isAmbientOn: () => showAmbient,
    toggleOrbit() { if (orbitRaf) { stopOrbit(); return false; } const step = () => { map.rotateTo((map.getBearing() + 0.32) % 360, { duration: 0 }); orbitRaf = requestAnimationFrame(step); }; orbitRaf = requestAnimationFrame(step); return true; },
    openPopup(o) {
      if (activePopup) activePopup.remove();
      const popup = new maplibregl.Popup({ offset: 68, maxWidth: '310px', closeOnClick: false }).setLngLat([o.lng, o.lat]).setHTML(popupHtml(o)).addTo(map);
      activePopup = popup;
      // La ficha nunca debe quedar cortada (ventana al 50 %, 100 % o móvil): se mide la zona del
      // mapa que de verdad se ve (dentro de la ventana y bajo el header/pestañas fijos), se limita
      // el alto de la ficha a esa zona (con scroll interno) y se centra la ficha en ella.
      const content = popup.getElement()?.querySelector('.maplibregl-popup-content');
      const view = visibleMapBox();
      if (content) content.style.maxHeight = `${Math.max(160, Math.round(view.bottom - view.top - 32))}px`;
      const fit = () => {
        if (activePopup !== popup || !popup.getElement()) return;
        const v = visibleMapBox();
        const r = (content || popup.getElement()).getBoundingClientRect();
        const dx = (r.left + r.width / 2) - (v.left + v.right) / 2;
        const dy = (r.top + r.height / 2) - (v.top + v.bottom) / 2;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) map.panBy([dx, dy], { duration: 350 });
      };
      if (map.isMoving()) map.once('moveend', () => requestAnimationFrame(fit));
      else requestAnimationFrame(fit);
    },
    closePopup() { if (activePopup) { activePopup.remove(); activePopup = null; } },
    flyToObra(o, instant = false) {
      stopOrbit();
      // Ubica la obra en la parte baja del mapa para dejar espacio a la ficha que se abre encima.
      const h = map.getContainer().clientHeight;
      map.flyTo({ center: [o.lng, o.lat], offset: [0, Math.round(h * 0.28)], zoom: 16.6, pitch: is3D ? 62 : 0, bearing: is3D ? -20 : 0, duration: instant ? 0 : 950, essential: true });
      this.openPopup(o);
    },
    flyToSector(s) { if (!s?.ring) return; stopOrbit(); map.fitBounds(getSectorBounds(s.ring), { padding: 70, maxZoom: 14.2, pitch: is3D ? 48 : 0, duration: 800 }); },
    fit(items) { stopOrbit(); if (!items.length) return; if (items.length === 1) { this.flyToObra(items[0]); return; } const b = new maplibregl.LngLatBounds(); items.forEach((o) => b.extend([o.lng, o.lat])); map.fitBounds(b, { padding: 70, maxZoom: 14.2, pitch: is3D ? 50 : 0, duration: 800 }); },
    getTopoManifest: () => topoManifest || loadTopoManifest()
  };
}
