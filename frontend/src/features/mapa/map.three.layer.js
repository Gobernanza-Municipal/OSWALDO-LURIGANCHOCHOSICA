// Capa Three.js PBR unificada en 1 sola pasada de render por frame (60+ FPS) con caché de obras,
// construcción progresiva por RAF, culling por viewport y soporte integrado para Topoexport 3D.
import { MAP_CENTRO } from './map.data.js?v=20261202a';
import { createPalette, getSharedGeos } from './map.three.parts.js?v=20261202a';
import { buildThreeObra, disposeThreeObra } from './map.three.obras.js?v=20261207b';
import { createSkyEnvironment } from './map.three.env.js?v=20261202a';
import { createTopoexportManager } from './map.three.topoexport.js?v=20261202c';
import { createAmbientLifeManager } from './map.three.ambient.js?v=20261202c';

export function createThreeObrasLayer(initialObras = [], { topoVisible = true, ambientVisible = true } = {}) {
  let mapRef = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let palette = null;
  let topoMgr = null;
  let ambientMgr = null;
  let originM = null;
  let originScale = 1;
  let worldMatrix = null;
  let pendingObras = initialObras;
  let activeIds = new Set(initialObras.map((o) => o.id));
  let buildQueue = [];
  let buildRaf = null;
  let lastW = 0;
  let lastH = 0;
  let namesVisible = true;
  let showTopo = Boolean(topoVisible);
  let showAmbient = Boolean(ambientVisible);
  let lastAnimTime = 0;

  const obraCache = new Map();
  const startMs = performance.now();
  const mapMat = new THREE.Matrix4();
  const projMat = new THREE.Matrix4();

  const placeObraEntry = (o) => {
    const localAnims = [];
    const group = buildThreeObra(o, palette, localAnims);
    const m = maplibregl.MercatorCoordinate.fromLngLat([o.lng, o.lat], 0);
    const sRatio = m.meterInMercatorCoordinateUnits() / originScale;
    group.position.set(
      (m.x - originM.x) / originScale,
      0.18,
      (m.y - originM.y) / originScale
    );
    group.scale.setScalar(sRatio);

    let nameplate = null;
    group.traverse((obj) => {
      if (obj.isMesh) obj.frustumCulled = false;
      if (obj.name === 'obra-nameplate') nameplate = obj;
    });
    group.visible = activeIds.has(o.id);
    scene.add(group);
    obraCache.set(o.id, { group, nameplate, anims: localAnims, lng: o.lng, lat: o.lat });
  };

  const pumpBuildQueue = () => {
    buildRaf = null;
    if (!scene || !palette || !buildQueue.length) return;
    const batch = Math.min(6, buildQueue.length);
    for (let i = 0; i < batch; i += 1) {
      const o = buildQueue.shift();
      if (o && !obraCache.has(o.id)) placeObraEntry(o);
    }
    mapRef?.triggerRepaint();
    if (buildQueue.length) buildRaf = requestAnimationFrame(pumpBuildQueue);
  };

  const syncObras = (obras) => {
    pendingObras = obras;
    activeIds = new Set(obras.map((o) => o.id));
    if (!scene || !palette) return;

    obraCache.forEach((entry, id) => {
      entry.group.visible = activeIds.has(id);
    });
    const toBuild = obras.filter((o) => !obraCache.has(o.id));
    if (toBuild.length) {
      buildQueue = toBuild;
      if (!buildRaf) buildRaf = requestAnimationFrame(pumpBuildQueue);
    }
    mapRef?.triggerRepaint();
  };

  const layer = {
    id: 'obras-three-pbr',
    type: 'custom',
    renderingMode: '3d',

    onAdd(map, gl) {
      mapRef = map;
      camera = new THREE.Camera();
      scene = new THREE.Scene();
      palette = createPalette();

      originM = maplibregl.MercatorCoordinate.fromLngLat([MAP_CENTRO[1], MAP_CENTRO[0]], 0);
      originScale = originM.meterInMercatorCoordinateUnits();
      const rotX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);
      worldMatrix = new THREE.Matrix4()
        .makeTranslation(originM.x, originM.y, originM.z)
        .scale(new THREE.Vector3(originScale, -originScale, originScale))
        .multiply(rotX);

      // Iluminación física 3 puntos + IBL cielo andino (sin shadow passes repetidos por obra)
      scene.add(new THREE.HemisphereLight(0xdbeafe, 0x365314, 1.45));
      const sun = new THREE.DirectionalLight(0xfff5db, 2.35);
      sun.position.set(1600, 2600, 1200);
      const fill = new THREE.DirectionalLight(0x93c5fd, 0.85);
      fill.position.set(-1400, 1200, -1100);
      const rim = new THREE.DirectionalLight(0xfde68a, 0.55);
      rim.position.set(0, 900, -1800);
      scene.add(sun, fill, rim);

      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      scene.environment = createSkyEnvironment(renderer);

      topoMgr = createTopoexportManager(scene, originM, originScale, () => mapRef?.triggerRepaint());
      topoMgr.setVisible(showTopo);

      ambientMgr = createAmbientLifeManager(scene, originM, originScale, () => mapRef?.triggerRepaint());
      ambientMgr.setEnabled(showAmbient);

      syncObras(pendingObras);
    },

    render(gl, matrix) {
      if (!renderer || !scene || !camera || !worldMatrix) return;

      const bw = gl.drawingBufferWidth;
      const bh = gl.drawingBufferHeight;
      if (bw !== lastW || bh !== lastH) {
        lastW = bw;
        lastH = bh;
        renderer.setSize(bw, bh, false);
      }
      renderer.setViewport(0, 0, bw, bh);

      const zoom = mapRef.getZoom();
      const bounds = mapRef.getBounds();
      const pad = 0.015;
      const w = bounds.getWest() - pad;
      const e = bounds.getEast() + pad;
      const s = bounds.getSouth() - pad;
      const n = bounds.getNorth() + pad;
      const showPlates = namesVisible && zoom >= 13.6;
      const runObraAnims = zoom >= 14.2;
      const runAmbient = showAmbient && zoom >= 12.6;
      const now = performance.now();
      const t = (now - startMs) * 0.001;
      const shouldTick = (runObraAnims || runAmbient) && (now - lastAnimTime >= 30);
      if (shouldTick) {
        lastAnimTime = now;
        if (palette?.waterTex) palette.waterTex.offset.y = -(t * 0.22) % 1;
        if (runAmbient) ambientMgr?.update(t);
      }

      let hasVisibleAnims = runAmbient;
      obraCache.forEach((entry, id) => {
        const inView = activeIds.has(id) &&
          entry.lng >= w && entry.lng <= e &&
          entry.lat >= s && entry.lat <= n;
        entry.group.visible = inView;
        if (!inView) return;
        if (entry.nameplate) entry.nameplate.visible = showPlates;
        if (runObraAnims && entry.anims.length) {
          hasVisibleAnims = true;
          if (shouldTick) {
            for (let i = 0; i < entry.anims.length; i += 1) entry.anims[i](t);
          }
        }
      });

      mapMat.fromArray(matrix);
      projMat.copy(mapMat).multiply(worldMatrix);
      camera.projectionMatrix.copy(projMat);
      camera.matrixWorldInverse.identity();

      // UNA ÚNICA PASADA DE RENDER POR FRAME para todas las obras + los 3 modelos Topoexport
      renderer.resetState();
      renderer.render(scene, camera);

      if (hasVisibleAnims) mapRef.triggerRepaint();
    },

    onRemove() {
      if (buildRaf) cancelAnimationFrame(buildRaf);
      buildRaf = null;
      ambientMgr?.dispose();
      topoMgr?.dispose();
      obraCache.forEach((entry) => {
        disposeThreeObra(entry.group);
        if (entry.nameplate) {
          entry.nameplate.material.map?.dispose();
          entry.nameplate.material.dispose();
        }
      });
      obraCache.clear();
      getSharedGeos().dispose();
      scene?.environment?.dispose?.();
      renderer?.dispose?.();
    },

    setObras: syncObras,
    setTopoVisible(vis) {
      showTopo = Boolean(vis);
      topoMgr?.setVisible(showTopo);
      mapRef?.triggerRepaint();
    },
    setAmbientVisible(vis) {
      showAmbient = Boolean(vis);
      ambientMgr?.setEnabled(showAmbient);
      mapRef?.triggerRepaint();
    },
    setNamesVisible(vis) {
      namesVisible = Boolean(vis);
      mapRef?.triggerRepaint();
    }
  };

  return layer;
}
