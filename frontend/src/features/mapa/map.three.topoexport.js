// Cargador nativo GLB ultra-rápido para los 3 sectores Topoexport 3D con árboles en GPU InstancedMesh.
const MANIFEST_URL = 'assets/models/topoexport/manifest.json?v=20261202c';

let cachedManifest = null;

export async function loadTopoManifest() {
  if (cachedManifest) return cachedManifest;
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  cachedManifest = await res.json();
  return cachedManifest;
}

export function buildTopoFootprintsGeoJSON(manifest) {
  return {
    type: 'FeatureCollection',
    features: (manifest?.tiles || []).map((t) => ({
      type: 'Feature',
      properties: { id: t.id, nombre: t.nombre, sector: t.sector },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [t.sw[0], t.sw[1]],
          [t.ne[0], t.sw[1]],
          [t.ne[0], t.ne[1]],
          [t.sw[0], t.ne[1]],
          [t.sw[0], t.sw[1]]
        ]]
      }
    }))
  };
}

function readTypedAccessor(buf, binOff, gltf, accIdx) {
  const acc = gltf.accessors[accIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = binOff + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const comps = acc.type === 'VEC4' ? 4 : acc.type === 'VEC3' ? 3 : acc.type === 'VEC2' ? 2 : 1;
  const len = acc.count * comps;
  if (acc.componentType === 5126) return new Float32Array(buf, off, len);
  if (acc.componentType === 5125) return new Uint32Array(buf, off, len);
  if (acc.componentType === 5123) return new Uint16Array(buf, off, len);
  return new Uint8Array(buf, off, len);
}

function makeTopoMaterial(srcMat) {
  const c = srcMat?.pbrMetallicRoughness?.baseColorFactor || [0.85, 0.85, 0.85, 1];
  const name = srcMat?.name || '';
  const isGround = name === 'Material_0xFAFAE6';
  const isWater = name === 'Material_0x98DCFF';
  const isAsphalt = name === 'Material_Asphalt';
  const isLane = name === 'Material_LaneMark';
  const isSidewalk = name === 'Material_0xC8C8C8' || name === 'Material_0x646464';
  const isBuilding = name === 'Material_0xF0F0F0' || name === 'Material_White';
  const isGreen = name === 'Material_0x8AD384';

  const color = new THREE.Color().setRGB(c[0], c[1], c[2]);
  if (isGround) color.setHex(0xe5e0cf);
  if (isWater) color.setHex(0x0ea5e9);
  if (isAsphalt) color.setHex(0x1f2937);
  if (isLane) color.setHex(0xfbbf24);
  if (isSidewalk) color.setHex(0xd6d3cb);
  if (isBuilding) color.setHex(0xf6f2e9);

  return new THREE.MeshStandardMaterial({
    color,
    roughness: isWater ? 0.16 : isAsphalt ? 0.90 : isGround ? 0.94 : isLane ? 0.5 : 0.78,
    metalness: isWater ? 0.28 : 0.05,
    polygonOffset: isGround || isGreen || isSidewalk,
    polygonOffsetFactor: isGround ? 3 : isSidewalk ? 1 : 2,
    polygonOffsetUnits: isGround ? 3 : isSidewalk ? 1 : 2,
    side: isGround || isAsphalt || isLane ? THREE.DoubleSide : THREE.FrontSide
  });
}

function buildTreeInstances(treesArr, sharedTree) {
  const count = Math.floor(treesArr.length / 4);
  if (!count) return [];
  const trunks = new THREE.InstancedMesh(sharedTree.trunkGeo, sharedTree.trunkMat, count);
  const crowns = new THREE.InstancedMesh(sharedTree.crownGeo, sharedTree.crownMat, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i += 1) {
    const x = treesArr[i * 4];
    const y = treesArr[i * 4 + 1];
    const z = treesArr[i * 4 + 2];
    const h = treesArr[i * 4 + 3];
    const trunkH = h * 0.42;
    const crownR = Math.max(1.8, h * 0.36);

    dummy.position.set(x, y + trunkH * 0.5, z);
    dummy.scale.set(0.55, trunkH, 0.55);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + trunkH + crownR * 0.68, z);
    dummy.scale.set(crownR, crownR * 0.92, crownR);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  trunks.frustumCulled = false;
  crowns.frustumCulled = false;
  return [trunks, crowns];
}

function parseOptimizedGlb(arrayBuffer, sharedTree) {
  const view = new DataView(arrayBuffer);
  const jsonLen = view.getUint32(12, true);
  const jsonStr = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, 20, jsonLen));
  const gltf = JSON.parse(jsonStr);
  const binOff = 20 + jsonLen + 8;

  const group = new THREE.Group();
  const materials = (gltf.materials || []).map(makeTopoMaterial);
  const meshDef = gltf.meshes?.[0];

  for (const prim of meshDef?.primitives || []) {
    const geo = new THREE.BufferGeometry();
    const pos = readTypedAccessor(arrayBuffer, binOff, gltf, prim.attributes.POSITION);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (prim.attributes.NORMAL !== undefined) {
      const norm = readTypedAccessor(arrayBuffer, binOff, gltf, prim.attributes.NORMAL);
      geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    } else {
      geo.computeVertexNormals();
    }
    if (prim.indices !== undefined) {
      const idx = readTypedAccessor(arrayBuffer, binOff, gltf, prim.indices);
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
    }
    const mesh = new THREE.Mesh(geo, materials[prim.material ?? 0]);
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  const treeAcc = gltf.extras?.treeAccessor;
  if (treeAcc !== undefined && treeAcc >= 0) {
    const treesArr = readTypedAccessor(arrayBuffer, binOff, gltf, treeAcc);
    buildTreeInstances(treesArr, sharedTree).forEach((im) => group.add(im));
  }
  return group;
}

export function createTopoexportManager(scene, originMercator, originScale, onReady) {
  const root = new THREE.Group();
  root.name = 'topoexport-root';
  root.visible = true;
  scene.add(root);

  const sharedTree = {
    trunkGeo: new THREE.CylinderGeometry(0.45, 0.7, 1, 5),
    crownGeo: new THREE.DodecahedronGeometry(1, 0),
    trunkMat: new THREE.MeshStandardMaterial({ color: 0x6f4b3c, roughness: 0.9 }),
    crownMat: new THREE.MeshStandardMaterial({ color: 0x2d7a2d, roughness: 0.82 })
  };

  let loadingPromise = null;
  let loaded = false;

  const ensureLoaded = () => {
    if (loaded) return Promise.resolve();
    if (loadingPromise) return loadingPromise;

    loadingPromise = loadTopoManifest().then(async (manifest) => {
      await Promise.all(manifest.tiles.map(async (tile) => {
        const res = await fetch(`${tile.url}?v=20261202c`);
        if (!res.ok) return;
        const ab = await res.arrayBuffer();
        const grp = parseOptimizedGlb(ab, sharedTree);
        const m = maplibregl.MercatorCoordinate.fromLngLat(tile.sw, 0);
        const sRatio = m.meterInMercatorCoordinateUnits() / originScale;
        grp.position.set(
          (m.x - originMercator.x) / originScale,
          0.12,
          (m.y - originMercator.y) / originScale
        );
        grp.scale.setScalar(sRatio);
        grp.name = `topo-${tile.id}`;
        root.add(grp);
        onReady?.();
      }));
      loaded = true;
      onReady?.();
    }).catch((err) => {
      loadingPromise = null;
      console.warn('Error cargando Topoexport 3D:', err);
    });

    return loadingPromise;
  };

  return {
    root,
    ensureLoaded,
    setVisible(vis) {
      root.visible = Boolean(vis);
      if (root.visible) ensureLoaded();
      onReady?.();
    },
    dispose() {
      root.traverse((obj) => {
        if (obj.isMesh && obj.geometry && obj.geometry !== sharedTree.trunkGeo && obj.geometry !== sharedTree.crownGeo) {
          obj.geometry.dispose();
        }
        if (obj.isMesh && obj.material && obj.material !== sharedTree.trunkMat && obj.material !== sharedTree.crownMat) {
          obj.material.dispose();
        }
      });
      sharedTree.trunkGeo.dispose();
      sharedTree.crownGeo.dispose();
      sharedTree.trunkMat.dispose();
      sharedTree.crownMat.dispose();
      scene.remove(root);
    }
  };
}
