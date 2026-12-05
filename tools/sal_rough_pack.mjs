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
// main+shadow = 2*2,600 + 4,700 = ~9,900 <= 10,000 tris, with higher density on collar/lapel for B393 #3).
const TARGET_TRIS = {
  sal_jacket: 2200,
  sal_trousers: 140,
  sal_body: 1200,
  sal_shirt: 1950,
  sal_tie: 360,
  sal_waistcoat: 500,
  sal_pocket_square: 100,
  sal_buttons: 60,
  sal_ring: 64,
  sal_shoes: 48,
};

const CLOTH_GROUP = new Set(["sal_jacket", "sal_trousers"]);

// Pre-read `sal_jacket` positions & normals so we can tuck `sal_shirt` vertices that sit under/along
// the lapel/collar seam inward by 4 mm, eliminating cream specks poking through the dark jacket (B393 #3b).
const jacketMesh = gltf.meshes.find((m) => m.name === "sal_jacket");
const jacketPos = jacketMesh ? readAccessor(jacketMesh.primitives[0].attributes.POSITION) : null;
const jacketNorm = jacketMesh ? readAccessor(jacketMesh.primitives[0].attributes.NORMAL) : null;
const jacketVCount = jacketPos ? jacketPos.length / 3 : 0;

const tuckShirtUnderJacket = (pos, norm) => {
  if (!jacketPos || !jacketNorm) return;
  const vCount = pos.length / 3;
  let tucked = 0;
  for (let i = 0; i < vCount; i++) {
    const sx = pos[i * 3], sy = pos[i * 3 + 1], sz = pos[i * 3 + 2];
    const snx = norm[i * 3], sny = norm[i * 3 + 1], snz = norm[i * 3 + 2];
    let nearestD2 = 0.022 * 0.022;
    let bestJ = -1;
    for (let j = 0; j < jacketVCount; j++) {
      const dx = jacketPos[j * 3] - sx;
      const dy = jacketPos[j * 3 + 1] - sy;
      const dz = jacketPos[j * 3 + 2] - sz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < nearestD2) {
        nearestD2 = d2;
        bestJ = j;
      }
    }
    if (bestJ !== -1) {
      // Only tuck vertices that are tucked near/under the jacket lapel/collar (not the exposed front bib center).
      const jx = jacketPos[bestJ * 3], jy = jacketPos[bestJ * 3 + 1], jz = jacketPos[bestJ * 3 + 2];
      const jnx = jacketNorm[bestJ * 3], jny = jacketNorm[bestJ * 3 + 1], jnz = jacketNorm[bestJ * 3 + 2];
      const signedDist = (sx - jx) * jnx + (sy - jy) * jny + (sz - jz) * jnz;
      if (signedDist < 0.004) {
        const push = 0.0045;
        pos[i * 3] -= snx * push;
        pos[i * 3 + 1] -= sny * push;
        pos[i * 3 + 2] -= snz * push;
        tucked++;
      }
    }
  }
  console.log(`  sal_shirt tucked ${tucked}/${vCount} seam vertices 4.5 mm behind sal_jacket`);
};

const extractAndSimplify = (mesh) => {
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

  if (mesh.name === "sal_shirt") {
    tuckShirtUnderJacket(pos, norm);
  }

  const rawIdx = readAccessor(prim.indices);
  const idx32 = new Uint32Array(rawIdx.length);
  for (let i = 0; i < rawIdx.length; i++) idx32[i] = rawIdx[i];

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

  for (let oldV = 0; oldV < vCount; oldV++) {
    const nv = remap[oldV];
    if (nv === -1) continue;
    outPos[nv * 3] = pos[oldV * 3];
    outPos[nv * 3 + 1] = pos[oldV * 3 + 1];
    outPos[nv * 3 + 2] = pos[oldV * 3 + 2];
    outNorm[nv * 3] = norm[oldV * 3];
    outNorm[nv * 3 + 1] = norm[oldV * 3 + 1];
    outNorm[nv * 3 + 2] = norm[oldV * 3 + 2];
    outUv[nv * 2] = uv[oldV * 2];
    outUv[nv * 2 + 1] = uv[oldV * 2 + 1];
    let cr = origColor ? origColor[oldV * 3] : 1;
    let cg = origColor ? origColor[oldV * 3 + 1] : 1;
    let cb = origColor ? origColor[oldV * 3 + 2] : 1;
    // Compensate for rough-tier `sal_body.castShadow = false` on the shirt collar crease:
    // deepen painted vertex-color shading (COLOR_0 < 1) slightly so the shading between the two collar points matches before.
    if (mesh.name === "sal_shirt" && origColor) {
      cr = Math.pow(cr, 1.45);
      cg = Math.pow(cg, 1.45);
      cb = Math.pow(cb, 1.45);
    }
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
for (const m of gltf.meshes) {
  const part = extractAndSimplify(m);
  if (CLOTH_GROUP.has(m.name)) clothParts.push(part);
  else bodyParts.push(part);
}

const clothMerged = mergeParts(clothParts, false);
const bodyMerged = mergeParts(bodyParts, true);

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
