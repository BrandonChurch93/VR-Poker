#!/usr/bin/env node
// Packs public/assets/men/sal-body.rough.glb to B373's rough-tier share:
// - <= 10,000 triangles (even counting main + shadow passes)
// - 2 skinned meshes:
//     1) sal_jacket (sal_jacket + sal_trousers, mat=sal_cloth_pinstripe -> world "wool", castShadow=true)
//     2) sal_body   (sal_body + sal_shirt + sal_tie + sal_waistcoat + sal_pocket_square + sal_buttons + sal_ring + sal_shoes,
//                    mat=sal_clay_skin with baked linear COLOR_0, castShadow=false on rough tier)
// - Preserves all 54 bones, 1 skin, and all 143 animations bit-for-bit.
// Does NOT touch sal-body.film.glb.
import { readFileSync, writeFileSync } from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;

const inPath = process.argv[2] ?? "/tmp/sal-body.rough.before.glb";
const outPath = process.argv[3] ?? "public/assets/men/sal-body.rough.glb";

const raw = readFileSync(inPath);
const magic = raw.toString("ascii", 0, 4);
if (magic !== "glTF") throw new Error("Not a GLB file");
const jsonLen = raw.readUInt32LE(12);
const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
const binHeaderOffset = 20 + jsonLen;
const binLen = raw.readUInt32LE(binHeaderOffset);
const binBuf = raw.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLen);

const COMP_SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_CNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

const readAccessor = (idx) => {
  const acc = gltf.accessors[idx];
  const bv = gltf.bufferViews[acc.bufferView];
  const byteOffset = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const cnt = TYPE_CNT[acc.type];
  const compSize = COMP_SIZE[acc.componentType];
  const stride = bv.byteStride ?? cnt * compSize;
  const total = acc.count * cnt;
  const isFloat = acc.componentType === 5126;
  const isU8 = acc.componentType === 5121;
  const isU16 = acc.componentType === 5123;
  const isU32 = acc.componentType === 5125;
  const out = isFloat ? new Float32Array(total) : isU8 ? new Uint8Array(total) : isU16 ? new Uint16Array(total) : new Uint32Array(total);
  for (let i = 0; i < acc.count; i++) {
    const base = byteOffset + i * stride;
    for (let c = 0; c < cnt; c++) {
      const off = base + c * compSize;
      if (isFloat) out[i * cnt + c] = binBuf.readFloatLE(off);
      else if (isU8) out[i * cnt + c] = binBuf.readUInt8(off);
      else if (isU16) out[i * cnt + c] = binBuf.readUInt16LE(off);
      else if (isU32) out[i * cnt + c] = binBuf.readUInt32LE(off);
    }
  }
  return out;
};

// Target triangle counts per source mesh (kept <= 2,600 for sal_jacket and <= 4,700 for sal_body ->
// main+shadow = 2*2,600 + 4,700 = ~9,900 <= 10,000 tris; B479 #2 culls hidden shirt/waistcoat/body
// behind sal_jacket before thinning so total triangles strictly decrease while keeping V/collar/cuffs crisp).
const TARGET_TRIS = {
  sal_jacket: 2200,
  sal_trousers: 140,
  sal_body: 900,
  sal_shirt: 1200,
  sal_tie: 360,
  sal_waistcoat: 360,
  sal_pocket_square: 100,
  sal_buttons: 60,
  sal_ring: 64,
  sal_shoes: 48,
};

const CLOTH_GROUP = new Set(["sal_jacket", "sal_trousers"]);
const CULL_UNDER_JACKET = new Set(["sal_shirt", "sal_waistcoat", "sal_body"]);

// Build an array of jacket triangles with AABBs and outward-oriented unit face normals.
const buildTriList = (pos, norm, idx) => {
  const count = idx.length / 3;
  const tris = new Array(count);
  for (let t = 0; t < count; t++) {
    const ia = idx[t * 3], ib = idx[t * 3 + 1], ic = idx[t * 3 + 2];
    const ax = pos[ia * 3], ay = pos[ia * 3 + 1], az = pos[ia * 3 + 2];
    const bx = pos[ib * 3], by = pos[ib * 3 + 1], bz = pos[ib * 3 + 2];
    const cx = pos[ic * 3], cy = pos[ic * 3 + 1], cz = pos[ic * 3 + 2];
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-12) {
      nx /= len; ny /= len; nz /= len;
    } else {
      nx = 0; ny = 0; nz = 1;
    }
    const vnx = norm[ia * 3] + norm[ib * 3] + norm[ic * 3];
    const vny = norm[ia * 3 + 1] + norm[ib * 3 + 1] + norm[ic * 3 + 1];
    const vnz = norm[ia * 3 + 2] + norm[ib * 3 + 2] + norm[ic * 3 + 2];
    if (nx * vnx + ny * vny + nz * vnz < 0) {
      nx = -nx; ny = -ny; nz = -nz;
    }
    tris[t] = {
      ax, ay, az, bx, by, bz, cx, cy, cz,
      e1x, e1y, e1z, e2x, e2y, e2z,
      nx, ny, nz,
      minX: Math.min(ax, bx, cx), maxX: Math.max(ax, bx, cx),
      minY: Math.min(ay, by, cy), maxY: Math.max(ay, by, cy),
      minZ: Math.min(az, bz, cz), maxZ: Math.max(az, bz, cz),
    };
  }
  return tris;
};

// Exact closest point on triangle (a, b, c) to point p (Real-Time Collision Detection, Ericson 5.1.5).
const closestPointOnTri = (px, py, pz, tri) => {
  const abx = tri.e1x, aby = tri.e1y, abz = tri.e1z;
  const acx = tri.e2x, acy = tri.e2y, acz = tri.e2z;
  const apx = px - tri.ax, apy = py - tri.ay, apz = pz - tri.az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return [tri.ax, tri.ay, tri.az];

  const bpx = px - tri.bx, bpy = py - tri.by, bpz = pz - tri.bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return [tri.bx, tri.by, tri.bz];

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    return [tri.ax + v * abx, tri.ay + v * aby, tri.az + v * abz];
  }

  const cpx = px - tri.cx, cpy = py - tri.cy, cpz = pz - tri.cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return [tri.cx, tri.cy, tri.cz];

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    return [tri.ax + w * acx, tri.ay + w * acy, tri.az + w * acz];
  }

  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) {
    const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
    return [tri.bx + w * (tri.cx - tri.bx), tri.by + w * (tri.cy - tri.by), tri.bz + w * (tri.cz - tri.bz)];
  }

  const denom = 1 / (va + vb + vc);
  const v = vb * denom;
  const w = vc * denom;
  return [tri.ax + abx * v + acx * w, tri.ay + aby * v + acy * w, tri.az + abz * v + acz * w];
};

// Moller-Trumbore ray-triangle hit for ray p + t*d, returning t or null if no hit in [tMin, tMax].
const rayHitTri = (px, py, pz, dx, dy, dz, tri, tMin, tMax) => {
  const hx = dy * tri.e2z - dz * tri.e2y;
  const hy = dz * tri.e2x - dx * tri.e2z;
  const hz = dx * tri.e2y - dy * tri.e2x;
  const a = tri.e1x * hx + tri.e1y * hy + tri.e1z * hz;
  if (a > -1e-9 && a < 1e-9) return null;
  const f = 1 / a;
  const sx = px - tri.ax, sy = py - tri.ay, sz = pz - tri.az;
  const u = f * (sx * hx + sy * hy + sz * hz);
  if (u < -1e-4 || u > 1 + 1e-4) return null;
  const qx = sy * tri.e1z - sz * tri.e1y;
  const qy = sz * tri.e1x - sx * tri.e1z;
  const qz = sx * tri.e1y - sy * tri.e1x;
  const v = f * (dx * qx + dy * qy + dz * qz);
  if (v < -1e-4 || u + v > 1 + 1e-4) return null;
  const t = f * (tri.e2x * qx + tri.e2y * qy + tri.e2z * qz);
  return t >= tMin && t <= tMax ? t : null;
};

// Test whether a point with outward normal vn is covered by any same-facing triangle in `tris`.
const findCoveringTri = (px, py, pz, vnx, vny, vnz, tris, tMin, tMax, minDot) => {
  const rMinX = px + Math.min(tMin * vnx, tMax * vnx) - 0.002;
  const rMaxX = px + Math.max(tMin * vnx, tMax * vnx) + 0.002;
  const rMinY = py + Math.min(tMin * vny, tMax * vny) - 0.002;
  const rMaxY = py + Math.max(tMin * vny, tMax * vny) + 0.002;
  const rMinZ = pz + Math.min(tMin * vnz, tMax * vnz) - 0.002;
  const rMaxZ = pz + Math.max(tMin * vnz, tMax * vnz) + 0.002;
  let bestTri = null;
  let bestAbsT = Infinity;
  for (let i = 0; i < tris.length; i++) {
    const tri = tris[i];
    if (tri.maxX < rMinX || tri.minX > rMaxX || tri.maxY < rMinY || tri.minY > rMaxY || tri.maxZ < rMinZ || tri.minZ > rMaxZ) continue;
    if (vnx * tri.nx + vny * tri.ny + vnz * tri.nz < minDot) continue;
    const t = rayHitTri(px, py, pz, vnx, vny, vnz, tri, tMin, tMax);
    if (t !== null && Math.abs(t) < bestAbsT) {
      bestAbsT = Math.abs(t);
      bestTri = tri;
    }
  }
  return bestTri;
};

// Closest same-facing jacket triangle within maxDist.
const findClosestSameFacingTri = (px, py, pz, vnx, vny, vnz, tris, maxDist, minDot) => {
  const maxD2 = maxDist * maxDist;
  let bestD2 = maxD2;
  let bestTri = null;
  let bestQ = null;
  for (let i = 0; i < tris.length; i++) {
    const tri = tris[i];
    if (
      px < tri.minX - maxDist || px > tri.maxX + maxDist ||
      py < tri.minY - maxDist || py > tri.maxY + maxDist ||
      pz < tri.minZ - maxDist || pz > tri.maxZ + maxDist
    ) continue;
    if (vnx * tri.nx + vny * tri.ny + vnz * tri.nz < minDot) continue;
    const q = closestPointOnTri(px, py, pz, tri);
    const dx = px - q[0], dy = py - q[1], dz = pz - q[2];
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestTri = tri;
      bestQ = q;
    }
  }
  return bestTri ? { tri: bestTri, q: bestQ, dist: Math.sqrt(bestD2) } : null;
};

// Before thinning: cull triangles of shirt/waistcoat/body that are deeply hidden behind sal_jacket,
// keeping the V opening, collar, cuffs, hands, and an overlap band (20 mm) behind the jacket edge.
const cullHiddenBehindJacket = (meshName, pos, norm, idx32, preJacketTris) => {
  const vCount = pos.length / 3;
  // 0 = EXPOSED, 1 = OVERLAP (covered but within 20 mm of an exposed vertex), 2 = HIDDEN
  const state = new Uint8Array(vCount);
  const exposedIdx = [];
  for (let i = 0; i < vCount; i++) {
    const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
    const vnx = norm[i * 3], vny = norm[i * 3 + 1], vnz = norm[i * 3 + 2];
    // 1) Outward vertex-normal ray test
    let cover = findCoveringTri(px, py, pz, vnx, vny, vnz, preJacketTris, -0.005, 0.075, 0.10);
    // 2) Radial outward from torso/neck centerline (only on torso/collar |px| < 0.32; cuffs use vertex-normal ray only)
    if (!cover && py < 1.135 && Math.abs(px) < 0.32) {
      const rx = px, rz = pz - 0.02;
      const rlen = Math.hypot(rx, rz);
      if (rlen > 1e-4) {
        cover = findCoveringTri(px, py, pz, rx / rlen, 0, rz / rlen, preJacketTris, -0.005, 0.085, 0.15);
      }
    }
    if (cover) {
      state[i] = 2;
    } else {
      state[i] = 0;
      exposedIdx.push(i);
    }
  }

  // Mark any covered vertex within 20 mm of an exposed vertex OR sharing a triangle edge with an exposed vertex as OVERLAP.
  const overlapR = 0.020;
  const overlapR2 = overlapR * overlapR;
  let overlapCount = 0;
  const srcTris = idx32.length / 3;
  for (let t = 0; t < srcTris; t++) {
    const a = idx32[t * 3], b = idx32[t * 3 + 1], c = idx32[t * 3 + 2];
    if (state[a] === 0 || state[b] === 0 || state[c] === 0) {
      if (state[a] === 2) { state[a] = 1; overlapCount++; }
      if (state[b] === 2) { state[b] = 1; overlapCount++; }
      if (state[c] === 2) { state[c] = 1; overlapCount++; }
    }
  }
  for (let i = 0; i < vCount; i++) {
    if (state[i] !== 2) continue;
    const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
    for (let k = 0; k < exposedIdx.length; k++) {
      const e = exposedIdx[k];
      const dx = px - pos[e * 3];
      if (Math.abs(dx) > overlapR) continue;
      const dy = py - pos[e * 3 + 1];
      if (Math.abs(dy) > overlapR) continue;
      const dz = pz - pos[e * 3 + 2];
      if (dx * dx + dy * dy + dz * dz <= overlapR2) {
        state[i] = 1;
        overlapCount++;
        break;
      }
    }
  }

  const kept = [];
  for (let t = 0; t < srcTris; t++) {
    const a = idx32[t * 3], b = idx32[t * 3 + 1], c = idx32[t * 3 + 2];
    if (state[a] === 2 && state[b] === 2 && state[c] === 2) continue;
    kept.push(a, b, c);
  }
  const hiddenCount = vCount - exposedIdx.length - overlapCount;
  console.log(
    `  [B479 cull] ${meshName.padEnd(14)} verts: ${exposedIdx.length} exposed, ${overlapCount} overlap, ${hiddenCount} hidden | tris: ${srcTris} -> ${kept.length / 3}`,
  );
  return { culledIdx: new Uint32Array(kept), vertState: state };
};

// After thinning: tuck every OVERLAP/COVERED vertex (never exposed V/collar/cuff vertices) inward along the
// POST-THINNED sal_jacket triangle's inward normal (-tri.n), checked against post-thinned jacket triangles.
const tuckOverlapAgainstPostJacket = (meshName, pos, norm, vertState, postJacketTris) => {
  const vCount = pos.length / 3;
  const TARGET_INWARD = 0.008; // 8 mm behind post-thinned jacket triangles
  let totalTucked = 0;

  for (let pass = 0; pass < 6; pass++) {
    let passTucked = 0;
    for (let i = 0; i < vCount; i++) {
      const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
      const vnx = norm[i * 3], vny = norm[i * 3 + 1], vnz = norm[i * 3 + 2];
      const inJacketZone = py >= 0.50 && py <= 1.12 && Math.abs(px) <= 0.42 && !(Math.abs(px) < 0.11 && pz > 0.16 && py < 1.02);
      // Direct poke-through guard against post-thinned jacket triangles for any vertex in the under-jacket torso/shoulder zone.
      if (inJacketZone) {
        const pokeTri = findCoveringTri(px, py, pz, vnx, vny, vnz, postJacketTris, -0.025, -0.0001, 0.20);
        if (pokeTri) {
          const q = closestPointOnTri(px, py, pz, pokeTri);
          const sd = (px - q[0]) * pokeTri.nx + (py - q[1]) * pokeTri.ny + (pz - q[2]) * pokeTri.nz;
          const push = Math.max(0, sd) + TARGET_INWARD;
          pos[i * 3] -= pokeTri.nx * push;
          pos[i * 3 + 1] -= pokeTri.ny * push;
          pos[i * 3 + 2] -= pokeTri.nz * push;
          passTucked++;
          totalTucked++;
          continue;
        }
      }
      if (vertState && vertState[i] === 0) continue; // preserve exposed V opening, collar, and cuffs
      let near = findClosestSameFacingTri(px, py, pz, vnx, vny, vnz, postJacketTris, 0.035, 0.05);
      if (!near && Math.abs(px) < 0.32) {
        const rx = px, rz = pz - 0.02;
        const rlen = Math.hypot(rx, rz);
        if (rlen > 1e-4) {
          near = findClosestSameFacingTri(px, py, pz, rx / rlen, 0, rz / rlen, postJacketTris, 0.035, 0.05);
        }
      }
      if (!near) continue;
      const tri = near.tri;
      const q = near.q;
      const signedDist = (px - q[0]) * tri.nx + (py - q[1]) * tri.ny + (pz - q[2]) * tri.nz;
      if (signedDist > -TARGET_INWARD) {
        const push = signedDist + TARGET_INWARD;
        pos[i * 3] -= tri.nx * push;
        pos[i * 3 + 1] -= tri.ny * push;
        pos[i * 3 + 2] -= tri.nz * push;
        passTucked++;
        totalTucked++;
      }
    }
    if (passTucked === 0) break;
  }

  // Final triangle-level verification against post-thinned jacket triangles.
  let remainingPokes = 0;
  for (let i = 0; i < vCount; i++) {
    if (vertState && vertState[i] === 0) continue;
    const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
    const vnx = norm[i * 3], vny = norm[i * 3 + 1], vnz = norm[i * 3 + 2];
    const near = findClosestSameFacingTri(px, py, pz, vnx, vny, vnz, postJacketTris, 0.035, 0.05);
    if (!near) continue;
    const signedDist = (px - near.q[0]) * near.tri.nx + (py - near.q[1]) * near.tri.ny + (pz - near.q[2]) * near.tri.nz;
    if (signedDist > -0.004) remainingPokes++;
  }
  console.log(
    `  [B479 tuck] ${meshName.padEnd(14)} tucked ${totalTucked} overlap vertex-steps along post-thinned jacket inward normal | remaining pokes (> -4 mm): ${remainingPokes}`,
  );
};

const jacketMesh = gltf.meshes.find((m) => m.name === "sal_jacket");
const preJacketPos = readAccessor(jacketMesh.primitives[0].attributes.POSITION);
const preJacketNorm = readAccessor(jacketMesh.primitives[0].attributes.NORMAL);
const preJacketIdx = readAccessor(jacketMesh.primitives[0].indices);
const preJacketTris = buildTriList(preJacketPos, preJacketNorm, preJacketIdx);

const extractAndSimplify = (mesh, postJacketTris = null) => {
  const prim = mesh.primitives[0];
  const mat = gltf.materials[prim.material];
  const bcf = mat?.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1];

  const pos = new Float32Array(readAccessor(prim.attributes.POSITION));
  const norm = readAccessor(prim.attributes.NORMAL);
  const uv = readAccessor(prim.attributes.TEXCOORD_0);
  const joints = readAccessor(prim.attributes.JOINTS_0);
  const weights = readAccessor(prim.attributes.WEIGHTS_0);
  const origColor = prim.attributes.COLOR_0 !== undefined ? readAccessor(prim.attributes.COLOR_0) : null;
  const vCount = pos.length / 3;

  const rawIdx = readAccessor(prim.indices);
  let idx32 = new Uint32Array(rawIdx.length);
  for (let i = 0; i < rawIdx.length; i++) idx32[i] = rawIdx[i];

  let vertState = null;
  if (CULL_UNDER_JACKET.has(mesh.name)) {
    const res = cullHiddenBehindJacket(mesh.name, pos, norm, idx32, preJacketTris);
    idx32 = res.culledIdx;
    vertState = res.vertState;
  }

  const srcTris = idx32.length / 3;
  const targetTris = TARGET_TRIS[mesh.name] ?? srcTris;
  let simplifiedIdx = idx32;
  if (targetTris < srcTris) {
    const targetIndexCount = Math.max(12, Math.floor(targetTris) * 3);
    if (mesh.name === "sal_shirt" || mesh.name === "sal_jacket") {
      // Preserve curved collar/lapel normals and painted COLOR_0 shading on the hero chest/collar pair (B393 #3a).
      const attrs = new Float32Array(vCount * 6);
      for (let i = 0; i < vCount; i++) {
        attrs[i * 6] = norm[i * 3];
        attrs[i * 6 + 1] = norm[i * 3 + 1];
        attrs[i * 6 + 2] = norm[i * 3 + 2];
        attrs[i * 6 + 3] = origColor ? origColor[i * 3] : 1;
        attrs[i * 6 + 4] = origColor ? origColor[i * 3 + 1] : 1;
        attrs[i * 6 + 5] = origColor ? origColor[i * 3 + 2] : 1;
      }
      const attrWeights = [0.6, 0.6, 0.6, 1.0, 1.0, 1.0];
      const [resIdx] = MeshoptSimplifier.simplifyWithAttributes(
        idx32,
        pos,
        3,
        attrs,
        6,
        attrWeights,
        null,
        targetIndexCount,
        0.04,
        ["LockBorder"],
      );
      simplifiedIdx = resIdx;
    } else {
      const [resIdx] = MeshoptSimplifier.simplify(idx32, pos, 3, targetIndexCount, 0.06, ["LockBorder"]);
      simplifiedIdx = resIdx;
    }
  }

  // Compact used vertices
  const remap = new Int32Array(vCount).fill(-1);
  let nextV = 0;
  for (let i = 0; i < simplifiedIdx.length; i++) {
    const v = simplifiedIdx[i];
    if (remap[v] === -1) remap[v] = nextV++;
  }

  const outPos = new Float32Array(nextV * 3);
  const outNorm = new Float32Array(nextV * 3);
  const outUv = new Float32Array(nextV * 2);
  const outCol = new Float32Array(nextV * 3);
  const outJnt = new Uint8Array(nextV * 4);
  const outWgt = new Float32Array(nextV * 4);
  const outState = vertState ? new Uint8Array(nextV) : null;

  for (let oldV = 0; oldV < vCount; oldV++) {
    const nv = remap[oldV];
    if (nv === -1) continue;
    if (outState) outState[nv] = vertState[oldV];
    outPos[nv * 3] = pos[oldV * 3];
    outPos[nv * 3 + 1] = pos[oldV * 3 + 1];
    outPos[nv * 3 + 2] = pos[oldV * 3 + 2];
    outNorm[nv * 3] = norm[oldV * 3];
    outNorm[nv * 3 + 1] = norm[oldV * 3 + 1];
    outNorm[nv * 3 + 2] = norm[oldV * 3 + 2];
    outUv[nv * 2] = uv[oldV * 2];
    outUv[nv * 2 + 1] = uv[oldV * 2 + 1];
    const cr = origColor ? origColor[oldV * 3] : 1;
    const cg = origColor ? origColor[oldV * 3 + 1] : 1;
    const cb = origColor ? origColor[oldV * 3 + 2] : 1;
    outCol[nv * 3] = Math.min(1, cr * bcf[0]);
    outCol[nv * 3 + 1] = Math.min(1, cg * bcf[1]);
    outCol[nv * 3 + 2] = Math.min(1, cb * bcf[2]);
    for (let k = 0; k < 4; k++) {
      outJnt[nv * 4 + k] = joints[oldV * 4 + k];
      outWgt[nv * 4 + k] = weights[oldV * 4 + k];
    }
  }

  const outIdx = new Uint32Array(simplifiedIdx.length);
  for (let i = 0; i < simplifiedIdx.length; i++) outIdx[i] = remap[simplifiedIdx[i]];

  if (CULL_UNDER_JACKET.has(mesh.name) && postJacketTris) {
    tuckOverlapAgainstPostJacket(mesh.name, outPos, outNorm, outState, postJacketTris);
  }

  console.log(`  ${mesh.name.padEnd(18)} ${String(srcTris).padStart(5)} -> ${String(outIdx.length / 3).padStart(5)} tris (${nextV} verts)`);
  return { pos: outPos, norm: outNorm, uv: outUv, col: outCol, jnt: outJnt, wgt: outWgt, idx: outIdx, vCount: nextV };
};

const mergeParts = (parts, includeColor) => {
  const totalV = parts.reduce((s, p) => s + p.vCount, 0);
  const totalI = parts.reduce((s, p) => s + p.idx.length, 0);
  const pos = new Float32Array(totalV * 3);
  const norm = new Float32Array(totalV * 3);
  const uv = new Float32Array(totalV * 2);
  const col = includeColor ? new Float32Array(totalV * 3) : null;
  const jnt = new Uint8Array(totalV * 4);
  const wgt = new Float32Array(totalV * 4);
  const idx = totalV <= 65535 ? new Uint16Array(totalI) : new Uint32Array(totalI);

  let vOff = 0;
  let iOff = 0;
  for (const p of parts) {
    pos.set(p.pos, vOff * 3);
    norm.set(p.norm, vOff * 3);
    uv.set(p.uv, vOff * 2);
    if (col) col.set(p.col, vOff * 3);
    jnt.set(p.jnt, vOff * 4);
    wgt.set(p.wgt, vOff * 4);
    for (let i = 0; i < p.idx.length; i++) idx[iOff + i] = p.idx[i] + vOff;
    vOff += p.vCount;
    iOff += p.idx.length;
  }
  return { pos, norm, uv, col, jnt, wgt, idx, vCount: totalV };
};

const clothParts = [];
const bodyParts = [];

// First thin sal_jacket so its POST-THINNING triangles govern the overlap tuck of shirt/waistcoat/body (B479 #2).
const jacketPart = extractAndSimplify(jacketMesh);
clothParts.push(jacketPart);
const postJacketTris = buildTriList(jacketPart.pos, jacketPart.norm, jacketPart.idx);

for (const m of gltf.meshes) {
  if (m.name === "sal_jacket") continue;
  const part = extractAndSimplify(m, postJacketTris);
  if (CLOTH_GROUP.has(m.name)) clothParts.push(part);
  else bodyParts.push(part);
}

const clothMerged = mergeParts(clothParts, false);
const bodyMerged = mergeParts(bodyParts, true);

// Final poke-through guard on the merged inner mesh against the merged outer cloth (jacket + trousers),
// preserving exterior pocket square, black jacket buttons, open front V, collar, and cuffs.
const mergedClothTris = buildTriList(clothMerged.pos, clothMerged.norm, clothMerged.idx);
for (let pass = 0; pass < 4; pass++) {
  let fixed = 0;
  for (let i = 0; i < bodyMerged.vCount; i++) {
    const px = bodyMerged.pos[i * 3], py = bodyMerged.pos[i * 3 + 1], pz = bodyMerged.pos[i * 3 + 2];
    if (py < 0.66 || py > 1.07 || Math.abs(px) > 0.33) continue;
    if (px > 0.24 && px < 0.34 && py > 0.90 && py < 0.98 && pz > 0.14) continue;
    if (bodyMerged.col[i * 3] < 0.025 && bodyMerged.col[i * 3 + 1] < 0.025 && bodyMerged.col[i * 3 + 2] < 0.025) continue;
    if (Math.abs(px) < 0.11 && pz > 0.16 && py < 1.02) continue;
    const vnx = bodyMerged.norm[i * 3], vny = bodyMerged.norm[i * 3 + 1], vnz = bodyMerged.norm[i * 3 + 2];
    const pokeTri = findCoveringTri(px, py, pz, vnx, vny, vnz, mergedClothTris, -0.009, -0.0002, 0.20);
    if (pokeTri) {
      const q = closestPointOnTri(px, py, pz, pokeTri);
      const sd = (px - q[0]) * pokeTri.nx + (py - q[1]) * pokeTri.ny + (pz - q[2]) * pokeTri.nz;
      const push = Math.max(0, sd) + 0.008;
      bodyMerged.pos[i * 3] -= pokeTri.nx * push;
      bodyMerged.pos[i * 3 + 1] -= pokeTri.ny * push;
      bodyMerged.pos[i * 3 + 2] -= pokeTri.nz * push;
      fixed++;
    }
  }
  if (fixed === 0) break;
}

console.log(`MERGED sal_jacket: ${clothMerged.idx.length / 3} tris (${clothMerged.vCount} verts)`);
console.log(`MERGED sal_body:   ${bodyMerged.idx.length / 3} tris (${bodyMerged.vCount} verts)`);
console.log(`TOTAL GEOMETRY:    ${(clothMerged.idx.length + bodyMerged.idx.length) / 3} tris`);
console.log(`MAIN + SHADOW:     ${(2 * clothMerged.idx.length + bodyMerged.idx.length) / 3} tris`);

// Rebuild binary buffer: copy ONLY non-mesh accessors (skin inverseBindMatrices + animations) cleanly, then append our 2 meshes!
// First collect which accessors are referenced by skins and animations.
const usedAcc = new Set();
for (const sk of gltf.skins ?? []) {
  if (sk.inverseBindMatrices !== undefined) usedAcc.add(sk.inverseBindMatrices);
}
for (const anim of gltf.animations ?? []) {
  for (const s of anim.samplers) {
    usedAcc.add(s.input);
    usedAcc.add(s.output);
  }
}

const chunks = [];
let byteCursor = 0;
const appendBytes = (buf) => {
  const pad = (4 - (byteCursor % 4)) % 4;
  if (pad > 0) {
    chunks.push(Buffer.alloc(pad));
    byteCursor += pad;
  }
  const offset = byteCursor;
  chunks.push(buf);
  byteCursor += buf.length;
  return offset;
};

const newBufferViews = [];
const newAccessors = [];
const accRemap = new Map();

for (const oldIdx of [...usedAcc].sort((a, b) => a - b)) {
  const acc = gltf.accessors[oldIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const compSize = COMP_SIZE[acc.componentType];
  const cnt = TYPE_CNT[acc.type];
  const elemBytes = compSize * cnt;
  const stride = bv.byteStride ?? elemBytes;
  const start = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const packed = Buffer.alloc(acc.count * elemBytes);
  for (let i = 0; i < acc.count; i++) {
    binBuf.copy(packed, i * elemBytes, start + i * stride, start + i * stride + elemBytes);
  }
  const offset = appendBytes(packed);
  const newBvIdx = newBufferViews.length;
  newBufferViews.push({ buffer: 0, byteOffset: offset, byteLength: packed.length });
  const newAccIdx = newAccessors.length;
  const cloned = { ...acc, bufferView: newBvIdx };
  delete cloned.byteOffset;
  newAccessors.push(cloned);
  accRemap.set(oldIdx, newAccIdx);
}

// Remap skins & animations to new accessor indices
for (const sk of gltf.skins ?? []) {
  if (sk.inverseBindMatrices !== undefined) sk.inverseBindMatrices = accRemap.get(sk.inverseBindMatrices);
}
for (const anim of gltf.animations ?? []) {
  for (const s of anim.samplers) {
    s.input = accRemap.get(s.input);
    s.output = accRemap.get(s.output);
  }
}

const addTypedAccessor = (arr, componentType, type, target, computeMinMax = false) => {
  const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
  const offset = appendBytes(buf);
  const bvIdx = newBufferViews.length;
  const bv = { buffer: 0, byteOffset: offset, byteLength: buf.length };
  if (target !== undefined) bv.target = target;
  newBufferViews.push(bv);
  const cnt = TYPE_CNT[type];
  const acc = { bufferView: bvIdx, componentType, count: arr.length / cnt, type };
  if (computeMinMax) {
    const mn = Array(cnt).fill(Infinity);
    const mx = Array(cnt).fill(-Infinity);
    for (let i = 0; i < arr.length; i += cnt) {
      for (let c = 0; c < cnt; c++) {
        const v = arr[i + c];
        if (v < mn[c]) mn[c] = v;
        if (v > mx[c]) mx[c] = v;
      }
    }
    acc.min = mn;
    acc.max = mx;
  }
  const accIdx = newAccessors.length;
  newAccessors.push(acc);
  return accIdx;
};

const buildMeshEntry = (name, merged, matIdx) => {
  const attrs = {
    POSITION: addTypedAccessor(merged.pos, 5126, "VEC3", 34962, true),
    NORMAL: addTypedAccessor(merged.norm, 5126, "VEC3", 34962),
    TEXCOORD_0: addTypedAccessor(merged.uv, 5126, "VEC2", 34962),
    JOINTS_0: addTypedAccessor(merged.jnt, 5121, "VEC4", 34962),
    WEIGHTS_0: addTypedAccessor(merged.wgt, 5126, "VEC4", 34962),
  };
  if (merged.col) attrs.COLOR_0 = addTypedAccessor(merged.col, 5126, "VEC3", 34962);
  const idxComp = merged.idx instanceof Uint16Array ? 5123 : 5125;
  const indices = addTypedAccessor(merged.idx, idxComp, "SCALAR", 34963);
  return { name, primitives: [{ attributes: attrs, indices, material: matIdx }] };
};

const newMaterials = [
  {
    name: "sal_cloth_pinstripe",
    pbrMetallicRoughness: {
      baseColorFactor: [0.09462962299585342, 0.059253521263599396, 0.0889815241098404, 1],
      metallicFactor: 0,
      roughnessFactor: 0.85,
    },
  },
  {
    name: "sal_clay_skin",
    pbrMetallicRoughness: {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0,
      roughnessFactor: 0.80,
    },
  },
];

const newMeshes = [
  buildMeshEntry("sal_jacket", clothMerged, 0),
  buildMeshEntry("sal_body", bodyMerged, 1),
];

// Keep bone nodes 0..53 untouched; keep ONLY node 54 (sal_body -> mesh 1) and node 56 (sal_jacket -> mesh 0)
// and keep node 64 (sal_skeleton) at index 64 so every index in skins/animations stays unchanged.
// Wait: we can keep nodes 0..53 + node 54 (sal_jacket, mesh 0) + node 55 (sal_body, mesh 1) + node 56 (sal_skeleton)!
// Check if any skin/animation references node >= 54:
for (const sk of gltf.skins ?? []) {
  if (sk.joints.some((j) => j >= 54)) throw new Error("Skin references node >= 54");
  if (sk.skeleton !== undefined && sk.skeleton >= 54) throw new Error("Skin skeleton >= 54");
}
for (const anim of gltf.animations ?? []) {
  for (const ch of anim.channels) {
    if (ch.target.node >= 54) throw new Error(`Anim references node ${ch.target.node}`);
  }
}

const boneNodes = gltf.nodes.slice(0, 54);
const oldSkelNode = gltf.nodes[64];
const skelChildrenNonMesh = (oldSkelNode.children ?? []).filter((c) => c < 54);
const newNodes = [
  ...boneNodes,
  { name: "sal_jacket", mesh: 0, skin: 0 },
  { name: "sal_body", mesh: 1, skin: 0 },
  { ...oldSkelNode, children: [...skelChildrenNonMesh, 54, 55] },
];

const pad4 = (4 - (byteCursor % 4)) % 4;
if (pad4 > 0) {
  chunks.push(Buffer.alloc(pad4));
  byteCursor += pad4;
}
const finalBin = Buffer.concat(chunks);

const outGltf = {
  asset: gltf.asset,
  scene: 0,
  scenes: [{ name: "Scene", nodes: [56] }],
  nodes: newNodes,
  materials: newMaterials,
  meshes: newMeshes,
  skins: gltf.skins,
  animations: gltf.animations,
  accessors: newAccessors,
  bufferViews: newBufferViews,
  buffers: [{ byteLength: finalBin.length }],
};

let jsonBuf = Buffer.from(JSON.stringify(outGltf), "utf8");
const jPad = (4 - (jsonBuf.length % 4)) % 4;
if (jPad > 0) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);

const totalLen = 12 + 8 + jsonBuf.length + 8 + finalBin.length;
const header = Buffer.alloc(12);
header.write("glTF", 0, 4, "ascii");
header.writeUInt32LE(2, 4);
header.writeUInt32LE(totalLen, 8);

const jHdr = Buffer.alloc(8);
jHdr.writeUInt32LE(jsonBuf.length, 0);
jHdr.write("JSON", 4, 4, "ascii");

const bHdr = Buffer.alloc(8);
bHdr.writeUInt32LE(finalBin.length, 0);
bHdr.write("BIN\0", 4, 4, "ascii");

const outGlb = Buffer.concat([header, jHdr, jsonBuf, bHdr, finalBin]);
writeFileSync(outPath, outGlb);
console.log(`Wrote ${outPath} (${(outGlb.length / 1024 / 1024).toFixed(2)} MB)`);
