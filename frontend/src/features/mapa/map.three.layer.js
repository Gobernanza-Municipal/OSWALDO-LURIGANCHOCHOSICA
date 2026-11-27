// Capa personalizada Three.js PBR anclada con precisión milimétrica a la coordenada Mercator exacta de cada obra.
import { createPalette } from './map.three.parts.js?v=20261127c';
import { buildThreeObra } from './map.three.obras.js?v=20261127c';
import { createSkyEnvironment } from './map.three.env.js?v=20261127c';

export function createThreeObrasLayer(initialObras = []) {
  let mapRef = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let palette = null;
  let items3D = [];
  let anims = [];
  let pendingObras = initialObras;
  let lastW = 0;
  let lastH = 0;
  let namesVisible = true;
  const startMs = performance.now();
  const rotX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);

  const populate = (obras) => {
    if (!scene || !palette) {
      pendingObras = obras;
      return;
    }
    items3D.forEach((it) => scene.remove(it.group));
    items3D = [];
    anims = [];

    obras.forEach((o) => {
      const m = maplibregl.MercatorCoordinate.fromLngLat([o.lng, o.lat], 0);
      const s = m.meterInMercatorCoordinateUnits();
      const group = buildThreeObra(o, palette, anims);

      // Plano receptor de sombra real centrado en el origen exacto (0,0,0) de la obra
      const catchPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(230, 190),
        new THREE.ShadowMaterial({ opacity: 0.46 })
      );
      catchPlane.rotation.x = -Math.PI / 2;
      catchPlane.position.y = 0.06;
      catchPlane.receiveShadow = true;
      group.add(catchPlane);
      group.traverse((obj) => {
        if (obj.isMesh) obj.frustumCulled = false;
        if (obj.name === 'obra-nameplate') obj.visible = namesVisible;
      });
      group.visible = false;
      scene.add(group);

      // Matriz local diestra fija en (m.x, m.y, m.z) para esta obra (cero deriva al rotar o mover)
      const modelMatrix = new THREE.Matrix4()
        .makeTranslation(m.x, m.y, m.z)
        .scale(new THREE.Vector3(s, s, s))
        .multiply(rotX);

      items3D.push({ group, modelMatrix, lng: o.lng, lat: o.lat });
    });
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

      // Iluminación física calibrada + IBL de cielo andino para reflejos hiperrealistas
      scene.add(new THREE.HemisphereLight(0xdbeafe, 0x2f4f1c, 1.35));
      const sun = new THREE.DirectionalLight(0xfff5db, 3.1);
      sun.position.set(130, 210, 110);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.28;
      Object.assign(sun.shadow.camera, { left: -145, right: 145, top: 145, bottom: -145, near: 20, far: 520 });
      scene.add(sun, sun.target);
      const fill = new THREE.DirectionalLight(0x93c5fd, 0.95);
      fill.position.set(-120, 110, -100);
      const rim = new THREE.DirectionalLight(0xfde68a, 0.72);
      rim.position.set(0, 95, -150);
      scene.add(fill, rim);

      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
      renderer.physicallyCorrectLights = true;
      scene.environment = createSkyEnvironment(renderer);

      populate(pendingObras);
    },

    render(gl, matrix) {
      if (!renderer || !scene || !camera || !items3D.length) return;
      const t = (performance.now() - startMs) / 1000;
      if (palette?.waterTex) palette.waterTex.offset.y = -(t * 0.24) % 1;
      for (let i = 0; i < anims.length; i += 1) anims[i](t);

      // Sincroniza tamaño real del drawingBuffer (evita desfase en Windows HiDPI o al redimensionar)
      const bw = gl.drawingBufferWidth;
      const bh = gl.drawingBufferHeight;
      if (bw !== lastW || bh !== lastH) {
        lastW = bw;
        lastH = bh;
        renderer.setSize(bw, bh, false);
      }
      renderer.setViewport(0, 0, bw, bh);
      const mapMat = new THREE.Matrix4().fromArray(matrix);
      const bounds = mapRef.getBounds();
      const pad = 0.02;

      for (let i = 0; i < items3D.length; i += 1) {
        const it = items3D[i];
        if (it.lng < bounds.getWest() - pad || it.lng > bounds.getEast() + pad ||
            it.lat < bounds.getSouth() - pad || it.lat > bounds.getNorth() + pad) continue;
        it.group.visible = true;
        camera.projectionMatrix.copy(mapMat).multiply(it.modelMatrix);
        camera.matrixWorldInverse.identity();
        renderer.resetState();
        renderer.render(scene, camera);
        it.group.visible = false;
      }

      if (anims.length && mapRef.getZoom() >= 14.0) mapRef.triggerRepaint();
    },

    setObras: populate,
    setNamesVisible(vis) {
      namesVisible = Boolean(vis);
      items3D.forEach((it) => {
        it.group.traverse((obj) => {
          if (obj.name === 'obra-nameplate') obj.visible = namesVisible;
        });
      });
      mapRef?.triggerRepaint();
    }
  };

  return layer;
}
