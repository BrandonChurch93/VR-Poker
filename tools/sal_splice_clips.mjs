#!/usr/bin/env node
// Splices selected animation clips from a newly built Sal GLB into a base Sal GLB,
// preserving all base meshes, materials, skins, node hierarchy, and untouched animations bit-for-bit.
// Usage: node tools/sal_splice_clips.mjs <base.glb> <donor.glb> <out.glb> <prefix1> [prefix2 ...]
import { readFileSync, writeFileSync } from "node:fs";

const [, , basePath, donorPath, outPath, ...prefixes] = process.argv;
if (!basePath || !donorPath || !outPath || prefixes.length === 0) {
  console.error("Usage: node tools/sal_splice_clips.mjs <base.glb> <donor.glb> <out.glb> <prefix1> ...");
  process.exit(1);
}

const parseGlb = (path) => {
  const raw = readFileSync(path);
  if (raw.toString("ascii", 0, 4) !== "glTF") throw new Error(`Not a GLB: ${path}`);
  const jsonLen = raw.readUInt32LE(12);
  const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
  const binOff = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binOff);
  const bin = raw.subarray(binOff + 8, binOff + 8 + binLen);
  return { gltf, bin };
};

const COMP_BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_CNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

const base = parseGlb(basePath);
const donor = parseGlb(donorPath);

const baseNodeByName = new Map();
base.gltf.nodes.forEach((n, i) => {
  if (n.name) baseNodeByName.set(n.name, i);
});

const extraChunks = [];
let binCursor = base.bin.length;
const pad4 = (n) => (4 - (n % 4)) % 4;
if (pad4(binCursor)) {
  extraChunks.push(Buffer.alloc(pad4(binCursor)));
  binCursor += pad4(binCursor);
}

const copyAccessor = (donorAccIdx) => {
  const acc = donor.gltf.accessors[donorAccIdx];
  const bv = donor.gltf.bufferViews[acc.bufferView];
  const elemBytes = COMP_BYTES[acc.componentType] * TYPE_CNT[acc.type];
  const byteLen = acc.count * elemBytes;
  const srcOff = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const slice = Buffer.from(donor.bin.subarray(srcOff, srcOff + byteLen));

  const newBvIdx = base.gltf.bufferViews.length;
  base.gltf.bufferViews.push({
    buffer: 0,
    byteOffset: binCursor,
    byteLength: byteLen,
  });
  extraChunks.push(slice);
  binCursor += byteLen;
  const p = pad4(binCursor);
  if (p) {
    extraChunks.push(Buffer.alloc(p));
    binCursor += p;
  }

  const newAcc = {
    bufferView: newBvIdx,
    componentType: acc.componentType,
    count: acc.count,
    type: acc.type,
  };
  if (acc.min) newAcc.min = acc.min;
  if (acc.max) newAcc.max = acc.max;
  const newAccIdx = base.gltf.accessors.length;
  base.gltf.accessors.push(newAcc);
  return newAccIdx;
};

const matches = (name) => prefixes.some((p) => name.startsWith(p));
const donorClips = (donor.gltf.animations ?? []).filter((a) => matches(a.name));
const accCache = new Map();
const getAcc = (idx) => {
  if (!accCache.has(idx)) accCache.set(idx, copyAccessor(idx));
  return accCache.get(idx);
};

let replaced = 0;
let added = 0;
for (const dAnim of donorClips) {
  const samplers = dAnim.samplers.map((s) => ({
    input: getAcc(s.input),
    interpolation: s.interpolation,
    output: getAcc(s.output),
  }));
  const channels = [];
  for (const ch of dAnim.channels) {
    const donorNode = donor.gltf.nodes[ch.target.node];
    const baseIdx = donorNode?.name ? baseNodeByName.get(donorNode.name) : undefined;
    if (baseIdx === undefined) continue;
    channels.push({
      sampler: ch.sampler,
      target: { node: baseIdx, path: ch.target.path },
    });
  }
  const spliced = { name: dAnim.name, channels, samplers };
  const existingIdx = base.gltf.animations.findIndex((a) => a.name === dAnim.name);
  if (existingIdx >= 0) {
    base.gltf.animations[existingIdx] = spliced;
    replaced++;
  } else {
    base.gltf.animations.push(spliced);
    added++;
  }
}

const finalBin = Buffer.concat([base.bin, ...extraChunks]);
base.gltf.buffers[0].byteLength = finalBin.length;

let jsonBuf = Buffer.from(JSON.stringify(base.gltf), "utf8");
const jsonPad = pad4(jsonBuf.length);
if (jsonPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);

const totalLen = 12 + 8 + jsonBuf.length + 8 + finalBin.length;
const out = Buffer.alloc(totalLen);
out.write("glTF", 0, 4, "ascii");
out.writeUInt32LE(2, 4);
out.writeUInt32LE(totalLen, 8);
out.writeUInt32LE(jsonBuf.length, 12);
out.writeUInt32LE(0x4e4f534a, 16);
jsonBuf.copy(out, 20);
const binHeader = 20 + jsonBuf.length;
out.writeUInt32LE(finalBin.length, binHeader);
out.writeUInt32LE(0x004e4942, binHeader + 4);
finalBin.copy(out, binHeader + 8);

writeFileSync(outPath, out);
console.log(`Spliced ${replaced} replaced + ${added} added clips -> ${outPath} (${(out.length / 1048576).toFixed(2)} MB, ${base.gltf.animations.length} total clips)`);
