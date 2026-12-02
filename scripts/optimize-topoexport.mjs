/* Optimiza los 3 modelos GLB de Topoexport:
   - Elimina el suelo blanco/crema (TPX_Ground) y apoya todas las estructuras a ras del mapa (y = 0)
     restando la altura exacta del terreno por interpolación bilineal O(1).
   - Conserva edificios/casas, pistas asfaltadas, líneas viales, veredas, agua, áreas verdes,
     árboles instanciados y las 39 rutas vehiculares 3D exactas en roads-paths.json. */
import fs from 'node:fs';
import path from 'node:path';

const BASE_DIR = path.resolve('frontend/assets/models/topoexport');
const OUT_DIR = path.join(BASE_DIR, 'optimized');

const TILES = [
  { id: '28DFA6', folder: 'topoexport-28DFA6', outFile: 'huachipa-oeste-28DFA6.glb', nombre: 'Huachipa Oeste · Confluencia Huaycoloro–Rímac', sector: 'Huachipa', sw: [-76.9518, -12.0216], widthM: 1562.11, heightM: 647.7 },
  { id: '5A5592', folder: 'topoexport-5A5592', outFile: 'huachipa-centro-5A5592.glb', nombre: 'Huachipa Centro · Av. Las Torres / Club Huachipa', sector: 'Huachipa', sw: [-76.9374, -12.0206], widthM: 1562.07, heightM: 647.61 },
  { id: 'CFFC6B', folder: 'topoexport-CFFC6B', outFile: 'huachipa-este-CFFC6B.glb', nombre: 'Huachipa Este · Acceso Carapongo / La Capitana', sector: 'Huachipa', sw: [-76.9226, -12.0212], widthM: 1051.6, heightM: 957.41 }
];

function readAccessor(buf, binOffset, gltf, accIdx) {
  const acc = gltf.accessors[accIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = binOffset + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const comps = acc.type === 'VEC3' ? 3 : acc.type === 'VEC2' ? 2 : 1;
  const total = acc.count * comps;
  if (acc.componentType === 5126) return new Float32Array(buf.buffer, buf.byteOffset + off, total);
  if (acc.componentType === 5125) return new Uint32Array(buf.buffer, buf.byteOffset + off, total);
  if (acc.componentType === 5123) return new Uint16Array(buf.buffer, buf.byteOffset + off, total);
  return new Uint8Array(buf.buffer, buf.byteOffset + off, total);
}

function buildGroundSampler(buf, binOffset, gltf) {
  const gNode = (gltf.nodes || []).find((n) => n.name === 'TPX_Ground_0' && n.mesh !== undefined);
  if (!gNode) return () => 285.5;
  const pos = readAccessor(buf, binOffset, gltf, gltf.meshes[gNode.mesh].primitives[0].attributes.POSITION);
  const xsSet = new Set(), ysSet = new Set();
  for (let i = 0; i < pos.length; i += 3) {
    xsSet.add(Math.round(pos[i] * 100));
    ysSet.add(Math.round(pos[i + 1] * 100));
  }
  const xs = [...xsSet].sort((a, b) => a - b).map((v) => v / 100);
  const ys = [...ysSet].sort((a, b) => a - b).map((v) => v / 100);
  const nx = xs.length, ny = ys.length;
  const grid = new Float32Array(nx * ny);
  const xMin = xs[0], xMax = xs[nx - 1], yMin = ys[0], yMax = ys[ny - 1];
  const dx = (xMax - xMin) / Math.max(1, nx - 1);
  const dy = (yMax - yMin) / Math.max(1, ny - 1);
  for (let i = 0; i < pos.length; i += 3) {
    const ix = Math.max(0, Math.min(nx - 1, Math.round((pos[i] - xMin) / dx)));
    const iy = Math.max(0, Math.min(ny - 1, Math.round((pos[i + 1] - yMin) / dy)));
    grid[iy * nx + ix] = pos[i + 2];
  }
  return (x, y) => {
    const fx = Math.max(0, Math.min(nx - 1.0001, (x - xMin) / dx));
    const fy = Math.max(0, Math.min(ny - 1.0001, (y - yMin) / dy));
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy;
    const z00 = grid[iy * nx + ix], z10 = grid[iy * nx + ix + 1];
    const z01 = grid[(iy + 1) * nx + ix], z11 = grid[(iy + 1) * nx + ix + 1];
    return (1 - ty) * ((1 - tx) * z00 + tx * z10) + ty * ((1 - tx) * z01 + tx * z11);
  };
}

function addRibbon(bucket, pts, halfW, yVal) {
  if (pts.length < 2) return;
  const baseV = bucket.vCount;
  let valid = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    let dx = next[0] - prev[0], dz = next[2] - prev[2];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    const rx = -dz * halfW, rz = dx * halfW;
    bucket.pos.push(p[0] + rx, yVal, p[2] + rz, p[0] - rx, yVal, p[2] - rz);
    bucket.norm.push(0, 1, 0, 0, 1, 0);
    if (valid > 0) {
      const a = baseV + (valid - 1) * 2;
      bucket.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    valid += 1;
  }
  bucket.vCount += valid * 2;
}

function estimateRoadHalfWidth(roadPts, outlinePos) {
  if (!outlinePos || roadPts.length < 2) return 2.2;
  const mid = roadPts[Math.floor(roadPts.length / 2)];
  let minD = Infinity;
  for (let i = 0; i < outlinePos.length; i += 3) {
    const d = Math.hypot(outlinePos[i] - mid[0], -outlinePos[i + 1] - mid[2]);
    if (d > 0.3 && d < minD) minD = d;
  }
  return Number.isFinite(minD) ? Math.min(4.8, Math.max(1.0, minD)) : 2.2;
}

function optimizeTile(tile) {
  const inPath = path.join(BASE_DIR, tile.folder, 'topoexport_3D_modeling.glb');
  const buf = fs.readFileSync(inPath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
  const binOffset = 20 + jsonLen + 8;
  const sampleGroundZ = buildGroundSampler(buf, binOffset, gltf);

  const buckets = new Map();
  const trees = [];
  const roadPaths = [];
  const outlineMap = new Map();
  const getBucket = (key) => {
    if (!buckets.has(key)) buckets.set(key, { pos: [], norm: [], idx: [], vCount: 0 });
    return buckets.get(key);
  };

  for (const n of gltf.nodes || []) {
    if (n.name?.startsWith('TPX_RoadsOutlines_') && n.mesh !== undefined) {
      const prim = gltf.meshes[n.mesh]?.primitives?.[0];
      if (prim?.attributes?.POSITION !== undefined) {
        outlineMap.set(n.name.replace('TPX_RoadsOutlines_', ''), readAccessor(buf, binOffset, gltf, prim.attributes.POSITION));
      }
    }
  }

  function visit(nodeIdx, tx, ty, tz) {
    const node = gltf.nodes[nodeIdx];
    const t = node.translation || [0, 0, 0];
    const nx = tx + t[0], ny = ty + t[1], nz = tz + t[2];
    // Omite el plano de suelo blanco/crema (TPX_Ground) para dejar ver el mapa real
    if (node.name === 'TPX_Ground' || node.name?.startsWith('TPX_Ground_')) return;

    if (node.name?.startsWith('TPX_Trees_tree_')) {
      let maxH = 7;
      for (const c of node.children || []) {
        const cm = gltf.nodes[c]?.mesh;
        const acc = cm !== undefined ? gltf.accessors[gltf.meshes[cm]?.primitives?.[0]?.attributes?.POSITION] : null;
        if (acc?.max?.[2] > maxH) maxH = acc.max[2];
      }
      trees.push(+nx.toFixed(2), 0, +(-ny).toFixed(2), +Math.max(4, Math.min(20, maxH)).toFixed(1));
      return;
    }

    if (node.mesh !== undefined) {
      const mesh = gltf.meshes[node.mesh];
      const isFlatLayer = node.name?.startsWith('TPX_RoadsOutlines_') || node.name?.startsWith('TPX_GreenAreas_') || node.name?.startsWith('TPX_Waterways');
      const flatY = node.name?.startsWith('TPX_RoadsOutlines_') ? 0.08 : node.name?.startsWith('TPX_GreenAreas_') ? 0.05 : 0.03;

      for (const prim of mesh.primitives || []) {
        if (prim.attributes?.POSITION === undefined) continue;
        if (prim.mode === 3 && node.name?.startsWith('TPX_Roads_')) {
          const rawPos = readAccessor(buf, binOffset, gltf, prim.attributes.POSITION);
          const pts = [];
          let totalLen = 0;
          for (let i = 0; i < rawPos.length; i += 3) {
            const pt = [rawPos[i] + nx, 0.24, -(rawPos[i + 1] + ny)];
            if (pts.length) {
              const prev = pts[pts.length - 1];
              const seg = Math.hypot(pt[0] - prev[0], pt[2] - prev[2]);
              if (seg < 0.4) continue;
              totalLen += seg;
            }
            pts.push(pt);
          }
          if (pts.length >= 2) {
            const rid = node.name.replace('TPX_Roads_', '');
            const hw = estimateRoadHalfWidth(pts, outlineMap.get(rid));
            if (hw >= 1.55) {
              addRibbon(getBucket('asphalt'), pts, hw * 0.72, 0.20);
              if (hw >= 2.5) addRibbon(getBucket('laneMark'), pts, 0.16, 0.25);
            }
            if (hw >= 1.7 && totalLen >= 135) {
              const slim = pts.filter((_, idx) => idx === 0 || idx === pts.length - 1 || idx % 2 === 0)
                .map((p) => [+p[0].toFixed(1), 0.26, +p[2].toFixed(1)]);
              roadPaths.push({ len: Math.round(totalLen), hw: +hw.toFixed(2), pts: slim });
            }
          }
          continue;
        }
        if (prim.mode !== undefined && prim.mode !== 4) continue;
        const matDef = gltf.materials?.[prim.material ?? 0];
        if (matDef?.name === 'Material_0xFAFAE6') continue;

        const b = getBucket(String(prim.material ?? 0));
        const pos = readAccessor(buf, binOffset, gltf, prim.attributes.POSITION);
        const norm = prim.attributes.NORMAL !== undefined ? readAccessor(buf, binOffset, gltf, prim.attributes.NORMAL) : null;
        const indices = prim.indices !== undefined ? readAccessor(buf, binOffset, gltf, prim.indices) : null;
        const baseV = b.vCount;
        const vLen = pos.length / 3;
        // Para cada edificio, calcula su z base mínimo en terreno para que la base quede exacta en y = 0 sin deformar techos
        let bldgBaseZ = null;
        if (!isFlatLayer && vLen > 0) {
          let sumX = 0, sumY = 0, minZ = Infinity;
          for (let i = 0; i < vLen; i += 1) {
            sumX += pos[i * 3] + nx;
            sumY += pos[i * 3 + 1] + ny;
            const vz = pos[i * 3 + 2] + nz;
            if (vz < minZ) minZ = vz;
          }
          bldgBaseZ = Math.min(minZ, sampleGroundZ(sumX / vLen, sumY / vLen));
        }
        for (let i = 0; i < vLen; i += 1) {
          const wx = pos[i * 3] + nx;
          const wy = pos[i * 3 + 1] + ny;
          const wz = pos[i * 3 + 2] + nz;
          const yOut = isFlatLayer ? flatY : Math.max(0, wz - bldgBaseZ);
          b.pos.push(wx, yOut, -wy);
          if (norm) b.norm.push(norm[i * 3], norm[i * 3 + 2], -norm[i * 3 + 1]);
          else b.norm.push(0, 1, 0);
        }
        if (indices) { for (let i = 0; i < indices.length; i += 1) b.idx.push(baseV + indices[i]); }
        else { for (let i = 0; i < vLen; i += 1) b.idx.push(baseV + i); }
        b.vCount += vLen;
      }
    }
    for (const c of node.children || []) visit(c, nx, ny, nz);
  }

  for (const rootIdx of gltf.scenes[gltf.scene || 0].nodes || []) visit(rootIdx, 0, 0, 0);

  const chunks = [];
  let byteOffset = 0;
  const bufferViews = [], accessors = [], primitives = [], materials = [];
  let totalTris = 0;
  const pushBin = (typedArr, target) => {
    const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
    const pad = (4 - (raw.length % 4)) % 4;
    const bvIdx = bufferViews.length;
    bufferViews.push(target ? { buffer: 0, byteOffset, byteLength: raw.length, target } : { buffer: 0, byteOffset, byteLength: raw.length });
    chunks.push(raw);
    if (pad) chunks.push(Buffer.alloc(pad));
    byteOffset += raw.length + pad;
    return bvIdx;
  };

  for (const [key, b] of buckets.entries()) {
    if (!b.idx.length) continue;
    const matIdx = materials.length;
    if (key === 'asphalt') {
      materials.push({ name: 'Material_Asphalt', pbrMetallicRoughness: { baseColorFactor: [0.18, 0.22, 0.28, 1], metallicFactor: 0.05, roughnessFactor: 0.88 } });
    } else if (key === 'laneMark') {
      materials.push({ name: 'Material_LaneMark', pbrMetallicRoughness: { baseColorFactor: [0.98, 0.80, 0.18, 1], metallicFactor: 0.05, roughnessFactor: 0.55 } });
    } else {
      const srcMat = gltf.materials?.[Number(key)] || { name: `Mat_${key}` };
      materials.push({ name: srcMat.name || `Mat_${key}`, pbrMetallicRoughness: { baseColorFactor: srcMat.pbrMetallicRoughness?.baseColorFactor || [0.85, 0.85, 0.85, 1], metallicFactor: 0.06, roughnessFactor: 0.82 } });
    }
    const posArr = new Float32Array(b.pos);
    const normArr = new Float32Array(b.norm);
    const useU32 = b.vCount > 65535;
    const idxArr = useU32 ? new Uint32Array(b.idx) : new Uint16Array(b.idx);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < posArr.length; i += 3) {
      for (let k = 0; k < 3; k += 1) { if (posArr[i + k] < min[k]) min[k] = posArr[i + k]; if (posArr[i + k] > max[k]) max[k] = posArr[i + k]; }
    }
    const posAcc = accessors.push({ bufferView: pushBin(posArr, 34962), componentType: 5126, count: b.vCount, type: 'VEC3', min, max }) - 1;
    const normAcc = accessors.push({ bufferView: pushBin(normArr, 34962), componentType: 5126, count: b.vCount, type: 'VEC3' }) - 1;
    const idxAcc = accessors.push({ bufferView: pushBin(idxArr, 34963), componentType: useU32 ? 5125 : 5123, count: idxArr.length, type: 'SCALAR' }) - 1;
    primitives.push({ attributes: { POSITION: posAcc, NORMAL: normAcc }, indices: idxAcc, material: matIdx, mode: 4 });
    totalTris += idxArr.length / 3;
  }

  let treeAccessor = -1;
  if (trees.length) {
    treeAccessor = accessors.push({ bufferView: pushBin(new Float32Array(trees), 0), componentType: 5126, count: trees.length / 4, type: 'VEC4' }) - 1;
  }

  const outGltf = {
    asset: { version: '2.0', generator: 'OswaldoVargas-TopoexportOptimizer' },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: `Topoexport_${tile.id}`, mesh: 0 }],
    meshes: [{ name: `Topoexport_${tile.id}`, primitives }], materials, accessors, bufferViews,
    buffers: [{ byteLength: byteOffset }], extras: { treeAccessor, treeCount: trees.length / 4 }
  };
  let jsonBuf = Buffer.from(JSON.stringify(outGltf), 'utf8');
  const jPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
  const binBuf = Buffer.concat(chunks);
  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12); header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(totalLen, 8);
  const jHdr = Buffer.alloc(8); jHdr.writeUInt32LE(jsonBuf.length, 0); jHdr.writeUInt32LE(0x4e4f534a, 4);
  const bHdr = Buffer.alloc(8); bHdr.writeUInt32LE(binBuf.length, 0); bHdr.writeUInt32LE(0x004e4942, 4);
  fs.writeFileSync(path.join(OUT_DIR, tile.outFile), Buffer.concat([header, jHdr, jsonBuf, bHdr, binBuf]));

  roadPaths.sort((a, b) => b.len - a.len);
  const topRoads = roadPaths.slice(0, 16);
  const mLat = 110620, mLng = 111320 * Math.cos((tile.sw[1] * Math.PI) / 180);
  const ne = [+(tile.sw[0] + tile.widthM / mLng).toFixed(6), +(tile.sw[1] + tile.heightM / mLat).toFixed(6)];
  console.log(`[OK] ${tile.id} (sin suelo blanco): ${(totalLen / 1e6).toFixed(2)}MB (${primitives.length}+2 draw calls, ${Math.round(totalTris)} tris, ${topRoads.length} rutas)`);
  return {
    tileMeta: {
      id: tile.id, nombre: tile.nombre, sector: tile.sector, url: `assets/models/topoexport/optimized/${tile.outFile}`,
      sw: tile.sw, ne, center: [+((tile.sw[0] + ne[0]) / 2).toFixed(6), +((tile.sw[1] + ne[1]) / 2).toFixed(6)],
      widthM: tile.widthM, heightM: tile.heightM, drawCalls: primitives.length + 2, triangles: Math.round(totalTris), trees: trees.length / 4, bytes: totalLen
    },
    roads: { id: tile.id, sw: tile.sw, paths: topRoads }
  };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const results = TILES.map(optimizeTile);
fs.writeFileSync(path.join(BASE_DIR, 'manifest.json'), JSON.stringify({ baseZ: 0, tiles: results.map((r) => r.tileMeta) }, null, 2));
fs.writeFileSync(path.join(BASE_DIR, 'roads-paths.json'), JSON.stringify({ tiles: results.map((r) => r.roads) }));
console.log('[OK] Manifest y roads-paths.json regenerados sin suelo blanco.');
