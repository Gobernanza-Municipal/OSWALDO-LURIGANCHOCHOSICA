// Tráfico vehicular 3D sobre pistas reales (Topoexport + corredores distritales) y bandadas de aves
// volando sobre el valle del Rímac — 100% GPU InstancedMesh (6 draw calls totales, < 0.3 ms/frame).
const ROADS_URL = 'assets/models/topoexport/roads-paths.json?v=20261202c';

const CAR_COLORS = [0xf8fafc, 0xdc2626, 0x2563eb, 0xf59e0b, 0x1f5216, 0x94a3b8, 0x0ea5e9, 0xea580c];

// Corredores viales principales fuera de los 3 bloques Topoexport ([lng, lat])
const DISTRICT_ROADS = [
  [[-76.912, -12.012], [-76.898, -12.008], [-76.882, -12.004], [-76.866, -11.997], [-76.850, -11.986]], // Carapongo / Carretera Central
  [[-76.842, -11.976], [-76.826, -11.966], [-76.812, -11.958], [-76.794, -11.949]], // Ñaña - Carretera Central
  [[-76.780, -11.944], [-76.762, -11.939], [-76.742, -11.937], [-76.720, -11.940]], // Huampaní
  [[-76.712, -11.942], [-76.698, -11.943], [-76.684, -11.942], [-76.670, -11.938]], // Chosica Centro
  [[-76.892, -11.998], [-76.886, -11.986], [-76.883, -11.972], [-76.882, -11.960]]  // Cajamarquilla - Nievería
];

// Bandadas de aves sobre los principales valles y zonas verdes ([lng, lat, radiusM, altM])
const BIRD_FLOCKS = [
  [-76.944, -12.018, 260, 72], // Huachipa Oeste / Confluencia Rímac
  [-76.930, -12.017, 290, 82], // Huachipa Centro / Club Huachipa
  [-76.917, -12.016, 250, 78], // Huachipa Este / Carapongo
  [-76.882, -12.003, 340, 88], // Carapongo / Río Rímac
  [-76.822, -11.961, 320, 92], // Ñaña
  [-76.697, -11.943, 360, 98]  // Chosica Casco Urbano
];

function buildPolyline(pts) {
  const cum = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1], b = pts[i];
    total += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    cum.push(total);
  }
  return { pts, cum, total };
}

function samplePolyline(poly, dist, laneOffset, out) {
  const { pts, cum, total } = poly;
  const d = ((dist % total) + total) % total;
  let lo = 0, hi = cum.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= d) lo = mid; else hi = mid;
  }
  const segLen = cum[hi] - cum[lo] || 1;
  const f = (d - cum[lo]) / segLen;
  const a = pts[lo], b = pts[hi];
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const hLen = Math.hypot(dx, dz) || 1;
  // Vector perpendicular derecho en el plano XZ (tránsito por la derecha)
  const rx = -dz / hLen, rz = dx / hLen;
  out.x = a[0] + dx * f + rx * laneOffset;
  out.y = a[1] + dy * f;
  out.z = a[2] + dz * f + rz * laneOffset;
  out.yaw = Math.atan2(dx, dz);
  out.pitch = -Math.atan2(dy, hLen);
}

export function createAmbientLifeManager(scene, originM, originScale, onReady) {
  const root = new THREE.Group();
  root.name = 'ambient-life-root';
  scene.add(root);

  const vehicles = [];
  const birds = [];
  let enabled = true;
  let carBodies = null, carCabins = null, carLights = null;
  let birdBodies = null, birdWingL = null, birdWingR = null;
  const dummy = new THREE.Object3D();
  const sample = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };

  const lngLatToWorld = (lng, lat, altY = 0.35) => {
    const m = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    return [(m.x - originM.x) / originScale, altY, (m.y - originM.y) / originScale];
  };

  // 1. Construye bandadas de aves (36 aves = 3 InstancedMesh ultra-ligeros)
  const birdBodyGeo = new THREE.ConeGeometry(0.42, 2.2, 5);
  birdBodyGeo.rotateX(Math.PI / 2);
  const wingGeo = new THREE.BoxGeometry(2.3, 0.10, 0.72);
  wingGeo.translate(1.15, 0, 0);
  const wingGeoL = new THREE.BoxGeometry(2.3, 0.10, 0.72);
  wingGeoL.translate(-1.15, 0, 0);
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });

  BIRD_FLOCKS.forEach(([lng, lat, rad, alt], fIdx) => {
    const [cx, , cz] = lngLatToWorld(lng, lat, 0);
    for (let i = 0; i < 6; i += 1) {
      birds.push({
        cx, cz,
        rx: rad * (0.82 + (i % 3) * 0.14),
        rz: rad * (0.65 + ((i + 1) % 3) * 0.16),
        alt: alt + (i % 3) * 7 - 5,
        speed: 0.16 + (fIdx % 3) * 0.03 + (i % 2) * 0.015,
        phase: fIdx * 1.1 + i * 0.42,
        flapSpeed: 6.2 + (i % 4) * 0.85,
        scale: 1.05 + (i % 3) * 0.18
      });
    }
  });

  birdBodies = new THREE.InstancedMesh(birdBodyGeo, birdMat, birds.length);
  birdWingL = new THREE.InstancedMesh(wingGeoL, wingMat, birds.length);
  birdWingR = new THREE.InstancedMesh(wingGeo, wingMat, birds.length);
  [birdBodies, birdWingL, birdWingR].forEach((im) => { im.frustumCulled = false; root.add(im); });

  // 2. Construye el sistema de vehículos (se alimenta de pistas Topoexport + corredores distritales)
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
  const cabinGeo = new THREE.BoxGeometry(0.82, 0.65, 0.54);
  const lightGeo = new THREE.BoxGeometry(0.84, 0.22, 0.14);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.30, metalness: 0.35 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.5 });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  const rebuildCarMeshes = () => {
    [carBodies, carCabins, carLights].forEach((m) => { if (m) root.remove(m); });
    if (!vehicles.length) return;
    carBodies = new THREE.InstancedMesh(bodyGeo, bodyMat, vehicles.length);
    carCabins = new THREE.InstancedMesh(cabinGeo, cabinMat, vehicles.length);
    carLights = new THREE.InstancedMesh(lightGeo, lightMat, vehicles.length);
    const col = new THREE.Color();
    vehicles.forEach((v, i) => {
      col.setHex(v.color);
      carBodies.setColorAt(i, col);
    });
    if (carBodies.instanceColor) carBodies.instanceColor.needsUpdate = true;
    [carBodies, carCabins, carLights].forEach((im) => { im.frustumCulled = false; root.add(im); });
  };

  const addRoadVehicles = (poly, hw, countBase) => {
    if (poly.total < 90) return;
    const twoWay = hw >= 2.4;
    const lane = twoWay ? Math.min(1.35, hw * 0.36) : 0;
    const perDir = Math.max(1, Math.min(3, Math.round(poly.total / countBase)));
    const dirs = twoWay ? [1, -1] : [1];
    dirs.forEach((dir) => {
      for (let k = 0; k < perDir; k += 1) {
        const isBus = ((vehicles.length + k) % 6 === 0) && hw >= 2.5;
        vehicles.push({
          poly,
          dir,
          lane: dir * lane,
          offset: (k / perDir) * poly.total + (dir < 0 ? 37 : 0),
          speed: isBus ? 11.5 : 14.5 + (vehicles.length % 5) * 1.8,
          len: isBus ? 8.8 : 4.5,
          wid: isBus ? 2.35 : 1.95,
          h: isBus ? 2.15 : 1.15,
          color: isBus ? 0x1f5216 : CAR_COLORS[vehicles.length % CAR_COLORS.length]
        });
      }
    });
  };

  DISTRICT_ROADS.forEach((coords) => {
    const poly = buildPolyline(coords.map(([lng, lat]) => lngLatToWorld(lng, lat, 0.45)));
    addRoadVehicles(poly, 3.6, 950);
  });
  rebuildCarMeshes();

  // Carga las 39 rutas 3D exactas de las pistas Topoexport
  fetch(ROADS_URL).then((r) => (r.ok ? r.json() : null)).then((data) => {
    if (!data?.tiles) return;
    for (const tile of data.tiles) {
      const m = maplibregl.MercatorCoordinate.fromLngLat(tile.sw, 0);
      const sRatio = m.meterInMercatorCoordinateUnits() / originScale;
      const ox = (m.x - originM.x) / originScale;
      const oz = (m.y - originM.y) / originScale;
      for (const p of tile.paths || []) {
        const worldPts = p.pts.map(([x, y, z]) => [ox + x * sRatio, 0.14 + y * sRatio, oz + z * sRatio]);
        addRoadVehicles(buildPolyline(worldPts), p.hw, 420);
      }
    }
    rebuildCarMeshes();
    onReady?.();
  }).catch(() => {});

  const update = (t) => {
    if (!enabled) return;
    if (carBodies && vehicles.length) {
      for (let i = 0; i < vehicles.length; i += 1) {
        const v = vehicles[i];
        const rawDist = v.dir > 0 ? v.offset + t * v.speed : v.poly.total - ((v.offset + t * v.speed) % v.poly.total);
        samplePolyline(v.poly, rawDist, v.lane, sample);
        const yaw = v.dir > 0 ? sample.yaw : sample.yaw + Math.PI;
        const pitch = v.dir > 0 ? sample.pitch : -sample.pitch;

        dummy.position.set(sample.x, sample.y + v.h * 0.52, sample.z);
        dummy.rotation.set(pitch, yaw, 0, 'YXZ');
        dummy.scale.set(v.wid, v.h, v.len);
        dummy.updateMatrix();
        carBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(sample.x, sample.y + v.h * 1.15, sample.z);
        dummy.scale.set(v.wid, v.h, v.len);
        dummy.updateMatrix();
        carCabins.setMatrixAt(i, dummy.matrix);

        const fx = Math.sin(yaw) * (v.len * 0.48);
        const fz = Math.cos(yaw) * (v.len * 0.48);
        dummy.position.set(sample.x + fx, sample.y + v.h * 0.56, sample.z + fz);
        dummy.scale.set(v.wid, v.h, v.len);
        dummy.updateMatrix();
        carLights.setMatrixAt(i, dummy.matrix);
      }
      carBodies.instanceMatrix.needsUpdate = true;
      carCabins.instanceMatrix.needsUpdate = true;
      carLights.instanceMatrix.needsUpdate = true;
    }

    for (let i = 0; i < birds.length; i += 1) {
      const b = birds[i];
      const a = t * b.speed + b.phase;
      const x = b.cx + Math.cos(a) * b.rx;
      const z = b.cz + Math.sin(a) * b.rz + Math.sin(a * 2) * 28;
      const dx = -Math.sin(a) * b.rx;
      const dz = Math.cos(a) * b.rz + Math.cos(a * 2) * 56;
      const y = b.alt + Math.sin(t * 1.1 + b.phase) * 6;
      const yaw = Math.atan2(dx, dz);
      const flap = Math.sin(t * b.flapSpeed + b.phase) * 0.58;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, yaw, 0, 'YXZ');
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      birdBodies.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, yaw, flap, 'YXZ');
      dummy.updateMatrix();
      birdWingR.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, yaw, -flap, 'YXZ');
      dummy.updateMatrix();
      birdWingL.setMatrixAt(i, dummy.matrix);
    }
    birdBodies.instanceMatrix.needsUpdate = true;
    birdWingL.instanceMatrix.needsUpdate = true;
    birdWingR.instanceMatrix.needsUpdate = true;
  };

  return {
    update,
    setEnabled(next) {
      enabled = Boolean(next);
      root.visible = enabled;
      onReady?.();
    },
    isEnabled: () => enabled,
    dispose() {
      [birdBodyGeo, wingGeo, wingGeoL, bodyGeo, cabinGeo, lightGeo].forEach((g) => g.dispose());
      [birdMat, wingMat, bodyMat, cabinMat, lightMat].forEach((m) => m.dispose());
      scene.remove(root);
    }
  };
}
