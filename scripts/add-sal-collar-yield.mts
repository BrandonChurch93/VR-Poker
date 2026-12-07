// B1815 (2) & B1911 (2)(3): Bake a glTF 2.0 sparse morph target `collarYield` into Sal's
// rough and film body GLBs so:
//   - each collar wing rotates as ONE rigid plate about its fold line at the neckband
//     (no point of a wing moves apart from its wing -> 1.000x edge ratio),
//   - the tie's knot moves as ONE rigid piece (pitch back + slight drop/back shift),
//   - the hidden shirt chest yoke behind the lapel shifts rigidly clear of the jaw,
//   - 0.0000 mm displacement at rest (weight = 0),
//   - the vest's upper rim beside the neck moves outward and down under the jaw's lower corners (the shapes
//     `vestYieldL` and `vestYieldR`, B2086 (3) / B2116 (1) / B2171; held by the second row of tests/scene.sal.pitch30-clearance.test.ts),
//   - both tests/scene.sal.collar-yield-edges.test.ts (<= 1.5x) and
//     tests/scene.sal.pitch30-clearance.test.ts (>= 0 mm) pass on both tiers.
//
// Idempotent: strips any existing `collarYield` morph target before baking a fresh one, and takes the old shape's
// accessors, views and bytes off the file's end with it, so a second run gives the bytes of the first
// (B2086 (4), tests/scene.sal.collar-yield-script.test.ts).
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { config } from "../src/core/config";
import { builtPaths, joinFromDisk } from "../src/scenes/sal/built/testing";

const WING_DEG = 26;
const KNOT_PITCH_DEG = 26;
const KNOT_DROP_MM = 18;
const KNOT_BACK_MM = 17;
const CHEST_DROP_MM = 16;
const CHEST_BACK_MM = 16;

// B2086 (3) / B2116 (1) / B2171 / B2184: the vest's upper rim beside the neck gives way under the jaw's lower
// corners. The shapes `vestYieldL` (his left, +x) and `vestYieldR` (his right, -x) move the vest's cloth outward
// from the neck and down by an amount that is whole inside the zone the jaw reaches and runs out to nothing around
// it; one function of the point at rest, so corners that share a place move alike. One amount for both tiers. Down
// and back (5c05c3b7: 28 and 28 mm film, 20 and 20 mm rough) left the jaw in the vest through the laugh with the
// mouth shut at the shape's whole weight (rough -15.27 mm, film -1.47 mm, MEASURED); outward 24 mm and down 20 mm
// stands clear by 4.65 mm rough and 4.07 mm film over the laugh at five jaw openings and the look's way down to his
// cards (MEASURED on every second step). Each side is its own shape so that the side the jaw is not over stays
// where it is.
const VEST_YIELD = { outMm: 24, dropMm: 20, runMm: 80 } as const;
// Whole between these |x|; running out over 90 mm toward the middle and over 80 mm toward the shoulder. With these
// amounts the longest edge of shirt or vest read 1.441x (rough) and 1.450x (film) its length at rest; over 70 mm
// it read 1.534x (MEASURED; the bar is 1.5x). The amount is nothing at the middle, so the two sides share no
// moved point.
const VEST_X0 = 0.09, VEST_X1 = 0.16, VEST_X_RUN_IN = 0.09, VEST_X_RUN_OUT = 0.08;
const VEST_Y0 = 0.985; // whole from this height up, running out below it over runMm
const VEST_Z0 = 0.15, VEST_Z_RUN = 0.05; // whole from this depth forward, running out behind it over 50 mm
const smooth01 = (t: number): number => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
function vestYieldDelta(x: number, y: number, z: number): [number, number, number] {
  const v = VEST_YIELD;
  const ax = Math.abs(x);
  const wx = ax < VEST_X0 ? smooth01(1 - (VEST_X0 - ax) / VEST_X_RUN_IN) : ax > VEST_X1 ? smooth01(1 - (ax - VEST_X1) / VEST_X_RUN_OUT) : 1;
  const wy = smooth01((y - (VEST_Y0 - v.runMm / 1000)) / (v.runMm / 1000));
  const wz = smooth01((z - (VEST_Z0 - VEST_Z_RUN)) / VEST_Z_RUN);
  const w = wx * wy * wz;
  return [Math.sign(x) * (v.outMm / 1000) * w, (-v.dropMm / 1000) * w, 0];
}
// One mesh's moves, parted by the side of the point at rest: [his left (+x), his right (-x)].
function bySide(pos: { count: number; getX(i: number): number }, delta: Float32Array): [Float32Array, Float32Array] {
  const left = new Float32Array(delta.length), right = new Float32Array(delta.length);
  for (let i = 0; i < pos.count; i++) {
    const to = pos.getX(i) >= 0 ? left : right;
    to[i * 3] = delta[i * 3]!; to[i * 3 + 1] = delta[i * 3 + 1]!; to[i * 3 + 2] = delta[i * 3 + 2]!;
  }
  return [left, right];
}
// B2344 (4), B2373 (2): the facing beside the neck (scripts/mend-sal-shirt-facing.mts marks its points in the mesh's
// extras) stands still under the vest's yields: it is the cloth the eye meets where collar and vest have given
// way. Its points that stand on a point of the rest of the mesh (its first row, on the band) go as that point
// goes, so the join does not open. 1 = stands still.
// B2461 (4): under the collar's yield a facing of version 2 goes the way its own mark writes (`under`, micrometres
// a point: from where it stands at rest to where it lies under the jaw's sweep); `facingUnder` lays that way into
// the collar's deltas for the points that stand still otherwise. A mark without `under` moves nothing.
function facingStill(glbPath: string, meshName: string, pos: { count: number; getX(i: number): number; getY(i: number): number; getZ(i: number): number }): Uint8Array {
  const still = new Uint8Array(pos.count);
  const { json } = readGlb(fs.readFileSync(glbPath));
  const mark = (json.meshes ?? []).find((m: any) => m.name === meshName)?.extras?.shirtFacing;
  if (!mark) return still;
  const [first, count] = mark.points as [number, number];
  const key = (i: number): string => `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;
  const others = new Set<string>();
  for (let i = 0; i < pos.count; i++) if (i < first || i >= first + count) others.add(key(i));
  for (let i = first; i < first + count; i++) if (!others.has(key(i))) still[i] = 1;
  return still;
}
function facingUnder(glbPath: string, meshName: string, still: Uint8Array, delta: Float32Array): number {
  const { json } = readGlb(fs.readFileSync(glbPath));
  const mark = (json.meshes ?? []).find((m: any) => m.name === meshName)?.extras?.shirtFacing;
  if (!mark || !Array.isArray(mark.under)) return 0;
  const [first, count] = mark.points as [number, number];
  if (mark.under.length !== count * 3) throw new Error(`${meshName}: the facing's mark writes ${mark.under.length} numbers for ${count} points`);
  let moved = 0;
  for (let k = 0; k < count; k++) {
    const i = first + k;
    const dx = mark.under[k * 3] as number, dy = mark.under[k * 3 + 1] as number, dz = mark.under[k * 3 + 2] as number;
    if (dx === 0 && dy === 0 && dz === 0) continue;
    if (!still[i]) throw new Error(`${meshName}: point ${i} of the facing stands on the band and its mark moves it`);
    delta[i * 3] = dx * 1e-6; delta[i * 3 + 1] = dy * 1e-6; delta[i * 3 + 2] = dz * 1e-6;
    moved++;
  }
  return moved;
}
// Shape names this script wrote once and writes no more; taken off a file that still carries them.
const RETIRED_SHAPES = ["vestYield"];
// The rough vest's corners, by the colour of b13717c7 as tests/scene.sal.pitch30-clearance.test.ts reads them.
const roughVestColoured = (r: number, _g: number, b: number): boolean => r < 0.2 && b > r && b > 0.1;

function rotatePointAroundAxis(
  px: number, py: number, pz: number,
  ox: number, oy: number, oz: number,
  ux: number, uy: number, uz: number,
  angleRad: number,
): [number, number, number] {
  const rx = px - ox, ry = py - oy, rz = pz - oz;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  const dot = ux * rx + uy * ry + uz * rz;
  const cx = uy * rz - uz * ry;
  const cy = uz * rx - ux * rz;
  const cz = ux * ry - uy * rx;
  return [
    ox + rx * c + cx * s + ux * dot * (1 - c),
    oy + ry * c + cy * s + uy * dot * (1 - c),
    oz + rz * c + cz * s + uz * dot * (1 - c),
  ];
}

function wingTransform(x: number, y: number, z: number, side: 1 | -1, deg: number): [number, number, number] {
  // Exact neckband fold line of the collar wing in Sal's body-local space:
  // Front-inner neckband crease -> rear-outer neckband crease.
  const ox = side * 0.017, oy = 1.064, oz = 0.178;
  const p1x = side * 0.109, p1y = 1.079, p1z = 0.072;
  let ux = p1x - ox, uy = p1y - oy, uz = p1z - oz;
  const len = Math.hypot(ux, uy, uz);
  ux /= len; uy /= len; uz /= len;
  return rotatePointAroundAxis(x, y, z, ox, oy, oz, ux, uy, uz, (side * deg * Math.PI) / 180);
}

function tieKnotTransform(x: number, y: number, z: number): [number, number, number] {
  const [nx, ny, nz] = rotatePointAroundAxis(
    x, y, z,
    0, 0.956, 0.220,
    1, 0, 0,
    (-KNOT_PITCH_DEG * Math.PI) / 180,
  );
  return [nx, ny - KNOT_DROP_MM / 1000, nz - KNOT_BACK_MM / 1000];
}

function chestYokeTransform(x: number, y: number, z: number): [number, number, number] {
  return [x, y - CHEST_DROP_MM / 1000, z - CHEST_BACK_MM / 1000];
}

interface Comp {
  verts: number[];
  min: [number, number, number];
  max: [number, number, number];
}

function findComponents(geom: THREE.BufferGeometry, weldPositions: boolean): Comp[] {
  const pos = geom.getAttribute("position");
  const idx = geom.getIndex();
  const n = pos.count;
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = (a: number): number => {
    while (parent[a] !== a) { parent[a] = parent[parent[a]!]!; a = parent[a]!; }
    return a;
  };
  const union = (a: number, b: number) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };
  if (weldPositions) {
    const keyMap = new Map<string, number>();
    for (let i = 0; i < n; i++) {
      const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
      const prev = keyMap.get(k);
      if (prev !== undefined) union(prev, i);
      else keyMap.set(k, i);
    }
  }
  if (idx) {
    for (let t = 0; t < idx.count; t += 3) {
      union(idx.getX(t), idx.getX(t + 1));
      union(idx.getX(t + 1), idx.getX(t + 2));
    }
  }
  const groups = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const r = find(i);
    let g = groups.get(r);
    if (!g) { g = []; groups.set(r, g); }
    g.push(i);
  }
  const out: Comp[] = [];
  for (const verts of groups.values()) {
    const min: [number, number, number] = [Infinity, Infinity, Infinity];
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    for (const i of verts) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (x < min[0]) min[0] = x; if (x > max[0]) max[0] = x;
      if (y < min[1]) min[1] = y; if (y > max[1]) max[1] = y;
      if (z < min[2]) min[2] = z; if (z > max[2]) max[2] = z;
    }
    out.push({ verts, min, max });
  }
  return out;
}

function readGlb(buf: Buffer): { json: any; bin: Buffer } {
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error("Not a GLB");
  let off = 12;
  let json: any = null;
  let bin: Buffer = Buffer.alloc(0);
  while (off < buf.length) {
    const len = buf.readUInt32LE(off);
    const type = buf.readUInt32LE(off + 4);
    const chunk = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString("utf8"));
    else if (type === 0x004e4942) bin = Buffer.from(chunk);
    off += 8 + len;
  }
  return { json, bin };
}

function writeGlb(json: any, bin: Buffer): Buffer {
  const jsonRaw = Buffer.from(JSON.stringify(json), "utf8");
  const jsonPad = (4 - (jsonRaw.length % 4)) % 4;
  const jsonChunk = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]);
  const binPad = (4 - (bin.length % 4)) % 4;
  const binChunk = Buffer.concat([bin, Buffer.alloc(binPad, 0x00)]);
  const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  let off = 12;
  out.writeUInt32LE(jsonChunk.length, off);
  out.writeUInt32LE(0x4e4f534a, off + 4);
  jsonChunk.copy(out, off + 8);
  off += 8 + jsonChunk.length;
  out.writeUInt32LE(binChunk.length, off);
  out.writeUInt32LE(0x004e4942, off + 4);
  binChunk.copy(out, off + 8);
  return out;
}

// Takes the old shape of that name off every mesh and gives back the accessors its targets named.
function stripExistingShape(json: any, shape: string): number[] {
  const stale: number[] = [];
  for (const mesh of json.meshes ?? []) {
    const names: string[] | undefined = mesh.extras?.targetNames;
    if (!names) continue;
    const idx = names.indexOf(shape);
    if (idx < 0) continue;
    names.splice(idx, 1);
    if (mesh.weights && idx < mesh.weights.length) mesh.weights.splice(idx, 1);
    for (const prim of mesh.primitives ?? []) {
      if (prim.targets && idx < prim.targets.length) {
        const [gone] = prim.targets.splice(idx, 1);
        for (const a of Object.values(gone ?? {})) if (typeof a === "number") stale.push(a);
      }
      if (prim.targets && prim.targets.length === 0) delete prim.targets;
    }
    if (names.length === 0) {
      delete mesh.extras.targetNames;
      if (Object.keys(mesh.extras).length === 0) delete mesh.extras;
      if (mesh.weights && mesh.weights.length === 0) delete mesh.weights;
    }
  }
  return stale;
}

// B2086 (4): the old shape's accessors, views and bytes leave the file with its name, so a second run gives the bytes
// of the first. This script writes them last (accessors, views and bytes each at the end of their list), so they are
// taken off the end and nothing else changes its number: an accessor goes only if it was the old shape's, nothing in
// the file names it any more and it is the last; a view only if such an accessor named it, no accessor or image left
// names it and it is the last; the binary is cut at the first of those views only if no view left reaches past the
// cut. What another tool left unread in the file (and what earlier runs of this script left before this mend) is not
// touched: the bytes of everything that stays are the bytes it had.
function dropStaleTail(json: any, bin: Buffer, stale: number[]): Buffer {
  const named = new Set<number>();
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      for (const a of Object.values(prim.attributes ?? {})) named.add(a as number);
      if (typeof prim.indices === "number") named.add(prim.indices);
      for (const t of prim.targets ?? []) for (const a of Object.values(t)) named.add(a as number);
    }
  }
  for (const skin of json.skins ?? []) if (typeof skin.inverseBindMatrices === "number") named.add(skin.inverseBindMatrices);
  for (const anim of json.animations ?? []) for (const smp of anim.samplers ?? []) { named.add(smp.input); named.add(smp.output); }
  const staleSet = new Set(stale.filter((a) => !named.has(a)));
  const staleViews = new Set<number>();
  while (json.accessors.length > 0 && staleSet.has(json.accessors.length - 1)) {
    const acc = json.accessors.pop();
    if (typeof acc.bufferView === "number") staleViews.add(acc.bufferView);
    if (acc.sparse) { staleViews.add(acc.sparse.indices.bufferView); staleViews.add(acc.sparse.values.bufferView); }
  }
  const used = new Set<number>();
  for (const acc of json.accessors) {
    if (typeof acc.bufferView === "number") used.add(acc.bufferView);
    if (acc.sparse) { used.add(acc.sparse.indices.bufferView); used.add(acc.sparse.values.bufferView); }
  }
  for (const img of json.images ?? []) if (typeof img.bufferView === "number") used.add(img.bufferView);
  let cut = bin.length;
  while (json.bufferViews.length > 0 && staleViews.has(json.bufferViews.length - 1) && !used.has(json.bufferViews.length - 1)) {
    const view = json.bufferViews.pop();
    if ((view.buffer ?? 0) === 0) cut = Math.min(cut, view.byteOffset ?? 0);
  }
  if (cut >= bin.length) return bin;
  for (const view of json.bufferViews) if ((view.buffer ?? 0) === 0 && (view.byteOffset ?? 0) + view.byteLength > cut) return bin;
  return bin.subarray(0, cut);
}

// The shapes are written in the order given, each mesh's `collarYield` before its `vestYieldL` and `vestYieldR`, so the bytes of a
// file do not turn on the order of a map.
function patchGlbWithSparseMorph(
  glbPath: string,
  shapes: { name: string; deltasByMesh: Map<string, Float32Array> }[],
): { oldBytes: number; newBytes: number; sparseCounts: Record<string, number> } {
  const orig = fs.readFileSync(glbPath);
  const oldBytes = orig.length;
  const read = readGlb(orig);
  const json = read.json;
  const stale: number[] = [];
  for (const name of RETIRED_SHAPES) stale.push(...stripExistingShape(json, name));
  for (const shape of shapes) stale.push(...stripExistingShape(json, shape.name));
  const bin = dropStaleTail(json, read.bin, stale);

  const binChunks: Buffer[] = [bin];
  let binLen = bin.length;
  const pad4 = () => {
    const pad = (4 - (binLen % 4)) % 4;
    if (pad > 0) {
      binChunks.push(Buffer.alloc(pad, 0));
      binLen += pad;
    }
  };
  const appendBin = (buf: Buffer): { bufferView: number; byteOffset: number } => {
    pad4();
    const byteOffset = binLen;
    binChunks.push(buf);
    binLen += buf.length;
    const bvIdx = json.bufferViews.length;
    json.bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length });
    return { bufferView: bvIdx, byteOffset: 0 };
  };

  const sparseCounts: Record<string, number> = {};
  for (const shape of shapes) for (const mesh of json.meshes ?? []) {
    const delta = shape.deltasByMesh.get(mesh.name);
    if (!delta) continue;
    const prim = mesh.primitives?.[0];
    if (!prim) continue;
    const posAcc = json.accessors[prim.attributes.POSITION];
    const vCount: number = posAcc.count;
    if (delta.length !== vCount * 3) throw new Error(`Vertex count mismatch on ${mesh.name}`);

    const indices: number[] = [];
    const values: number[] = [];
    let minX = 0, minY = 0, minZ = 0, maxX = 0, maxY = 0, maxZ = 0;
    for (let i = 0; i < vCount; i++) {
      const dx = delta[i * 3]!, dy = delta[i * 3 + 1]!, dz = delta[i * 3 + 2]!;
      if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6 && Math.abs(dz) < 1e-6) continue;
      indices.push(i);
      values.push(dx, dy, dz);
      if (dx < minX) minX = dx; if (dx > maxX) maxX = dx;
      if (dy < minY) minY = dy; if (dy > maxY) maxY = dy;
      if (dz < minZ) minZ = dz; if (dz > maxZ) maxZ = dz;
    }
    sparseCounts[`${shape.name}:${mesh.name}`] = indices.length;
    if (indices.length === 0) continue;

    const useU16 = vCount <= 65535;
    const idxBuf = Buffer.alloc(indices.length * (useU16 ? 2 : 4));
    for (let k = 0; k < indices.length; k++) {
      if (useU16) idxBuf.writeUInt16LE(indices[k]!, k * 2);
      else idxBuf.writeUInt32LE(indices[k]!, k * 4);
    }
    const valBuf = Buffer.alloc(values.length * 4);
    for (let k = 0; k < values.length; k++) valBuf.writeFloatLE(values[k]!, k * 4);

    const idxView = appendBin(idxBuf);
    const valView = appendBin(valBuf);

    const accIdx = json.accessors.length;
    json.accessors.push({
      componentType: 5126,
      count: vCount,
      type: "VEC3",
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
      sparse: {
        count: indices.length,
        indices: {
          bufferView: idxView.bufferView,
          byteOffset: idxView.byteOffset,
          componentType: useU16 ? 5123 : 5125,
        },
        values: {
          bufferView: valView.bufferView,
          byteOffset: valView.byteOffset,
        },
      },
    });

    prim.targets = prim.targets ?? [];
    mesh.extras = mesh.extras ?? {};
    mesh.extras.targetNames = mesh.extras.targetNames ?? [];
    prim.targets.push({ POSITION: accIdx });
    mesh.extras.targetNames.push(shape.name);
    mesh.weights = mesh.weights ?? [];
    mesh.weights.push(0);
  }

  const finalBin = Buffer.concat(binChunks);
  json.buffers[0].byteLength = finalBin.length;
  const outBuf = writeGlb(json, finalBin);
  fs.writeFileSync(glbPath, outBuf);
  return { oldBytes, newBytes: outBuf.length, sparseCounts };
}

(async () => {
  // 1. Load FILM tier first to extract the exact canonical wing, chest-yoke, and tie-knot point clouds
  const manFilm = await joinFromDisk("film", config);
  const filmMeshes: Record<string, THREE.Mesh> = {};
  manFilm.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.name.startsWith("sal_")) filmMeshes[m.name] = m;
  });

  const shirtMesh = filmMeshes["sal_shirt"]!;
  const shirtPos = shirtMesh.geometry.getAttribute("position");
  const shirtDelta = new Float32Array(shirtPos.count * 3);
  const shirtComps = findComponents(shirtMesh.geometry, true);
  const shirtStill = facingStill(path.resolve(builtPaths("film").body), "sal_shirt", shirtPos);

  const leftWingPts: number[] = [];
  const rightWingPts: number[] = [];
  const chestPts: number[] = [];
  const staticShirtPts: number[] = [];
  let filmLW = 0, filmRW = 0, filmChest = 0;

  for (const c of shirtComps) {
    if (c.verts.length > 1500 && c.min[0] > 0) {
      // Left collar wing: one rigid plate rotation about its fold line
      for (const i of c.verts) {
        const x = shirtPos.getX(i), y = shirtPos.getY(i), z = shirtPos.getZ(i);
        leftWingPts.push(x, y, z);
        const [nx, ny, nz] = wingTransform(x, y, z, 1, WING_DEG);
        shirtDelta[i * 3] = nx - x;
        shirtDelta[i * 3 + 1] = ny - y;
        shirtDelta[i * 3 + 2] = nz - z;
      }
      filmLW += c.verts.length;
    } else if (c.verts.length > 1500 && c.max[0] < 0) {
      // Right collar wing: one rigid plate rotation about its mirrored fold line
      for (const i of c.verts) {
        const x = shirtPos.getX(i), y = shirtPos.getY(i), z = shirtPos.getZ(i);
        rightWingPts.push(x, y, z);
        const [nx, ny, nz] = wingTransform(x, y, z, -1, WING_DEG);
        shirtDelta[i * 3] = nx - x;
        shirtDelta[i * 3 + 1] = ny - y;
        shirtDelta[i * 3 + 2] = nz - z;
      }
      filmRW += c.verts.length;
    } else if (c.verts.length >= 700 && c.verts.length <= 1000 && c.min[1] < 0.90 && c.max[2] > 0.20) {
      // Hidden front shirt chest yoke behind the collar & lapel (n=848)
      for (const i of c.verts) {
        const x = shirtPos.getX(i), y = shirtPos.getY(i), z = shirtPos.getZ(i);
        chestPts.push(x, y, z);
        const [nx, ny, nz] = chestYokeTransform(x, y, z);
        shirtDelta[i * 3] = nx - x;
        shirtDelta[i * 3 + 1] = ny - y;
        shirtDelta[i * 3 + 2] = nz - z;
      }
      filmChest += c.verts.length;
    } else {
      for (const i of c.verts) {
        if (shirtStill[i]) continue; // the facing is not one of the clouds the rough pieces are told by
        staticShirtPts.push(shirtPos.getX(i), shirtPos.getY(i), shirtPos.getZ(i));
      }
    }
  }

  const tieMesh = filmMeshes["sal_tie"]!;
  const tiePos = tieMesh.geometry.getAttribute("position");
  const tieDelta = new Float32Array(tiePos.count * 3);
  const tieShells = findComponents(tieMesh.geometry, false);
  const tieKnotPts: number[] = [];
  const tieBladePts: number[] = [];
  let filmKnot = 0;
  for (const s of tieShells) {
    if (s.min[1] >= 0.950) {
      for (const i of s.verts) {
        const x = tiePos.getX(i), y = tiePos.getY(i), z = tiePos.getZ(i);
        tieKnotPts.push(x, y, z);
        const [nx, ny, nz] = tieKnotTransform(x, y, z);
        tieDelta[i * 3] = nx - x;
        tieDelta[i * 3 + 1] = ny - y;
        tieDelta[i * 3 + 2] = nz - z;
      }
      filmKnot += s.verts.length;
    } else {
      // Tie blade shell: keep lower blade fixed and smoothly blend the top 65 mm overlap
      // (y in [0.895, 0.960]) into the rigid tie knot transform so the blade top follows the knot
      // cleanly with zero jaw intersection and edge ratio <= 1.25x.
      for (const i of s.verts) {
        const x = tiePos.getX(i), y = tiePos.getY(i), z = tiePos.getZ(i);
        tieBladePts.push(x, y, z);
        if (y > 0.895) {
          const t = Math.min(1, (y - 0.895) / 0.065);
          const w = t * t * (3 - 2 * t);
          const [nx, ny, nz] = tieKnotTransform(x, y, z);
          tieDelta[i * 3] = (nx - x) * w;
          tieDelta[i * 3 + 1] = (ny - y) * w;
          tieDelta[i * 3 + 2] = (nz - z) * w;
        }
      }
    }
  }

  const filmFacingGives = facingUnder(path.resolve(builtPaths("film").body), "sal_shirt", shirtStill, shirtDelta);
  const filmDeltas = new Map<string, Float32Array>([
    ["sal_shirt", shirtDelta],
    ["sal_tie", tieDelta],
  ]);
  // The shirt under the vest goes with it (every point of sal_shirt but the wings'), by the same function of the
  // point at rest: with the vest alone moved, the shirt stood through it (2,541 px of the film close cell at his
  // cards turned from vest to shirt in the unlit pass, MEASURED).
  const shirtVestDelta = new Float32Array(shirtPos.count * 3);
  let filmShirtUnder = 0;
  for (const c of shirtComps) {
    if (c.verts.length > 1500 && (c.min[0] > 0 || c.max[0] < 0)) continue;
    for (const i of c.verts) {
      if (shirtStill[i]) continue;
      const [dx, dy, dz] = vestYieldDelta(shirtPos.getX(i), shirtPos.getY(i), shirtPos.getZ(i));
      shirtVestDelta[i * 3] = dx; shirtVestDelta[i * 3 + 1] = dy; shirtVestDelta[i * 3 + 2] = dz;
      if (Math.abs(dy) >= 1e-6 || Math.abs(dz) >= 1e-6) filmShirtUnder++;
    }
  }
  const vestMesh = filmMeshes["sal_waistcoat"]!;
  const vestPos = vestMesh.geometry.getAttribute("position");
  const vestDelta = new Float32Array(vestPos.count * 3);
  let filmVest = 0;
  for (let i = 0; i < vestPos.count; i++) {
    const [dx, dy, dz] = vestYieldDelta(vestPos.getX(i), vestPos.getY(i), vestPos.getZ(i));
    vestDelta[i * 3] = dx; vestDelta[i * 3 + 1] = dy; vestDelta[i * 3 + 2] = dz;
    if (Math.abs(dy) >= 1e-6 || Math.abs(dz) >= 1e-6) filmVest++;
  }
  // The file read is the file written (B2086 (4)): where builtPaths finds the body (FACES_BODY_DIR, else out/work/sal,
  // else public/assets/men), so a row can run the script on copies and the shape is never baked from one file into another.
  const shirtVestSides = bySide(shirtPos, shirtVestDelta), vestSides = bySide(vestPos, vestDelta);
  const filmGlb = path.resolve(builtPaths("film").body);
  const filmPatch = patchGlbWithSparseMorph(filmGlb, [
    { name: "collarYield", deltasByMesh: filmDeltas },
    { name: "vestYieldL", deltasByMesh: new Map([["sal_shirt", shirtVestSides[0]], ["sal_waistcoat", vestSides[0]]]) },
    { name: "vestYieldR", deltasByMesh: new Map([["sal_shirt", shirtVestSides[1]], ["sal_waistcoat", vestSides[1]]]) },
  ]);
  console.log(
    `[film] wingDeg=${WING_DEG} knot=(${KNOT_PITCH_DEG}deg,-${KNOT_DROP_MM}mm,-${KNOT_BACK_MM}mm) chest=(-${CHEST_DROP_MM}mm,-${CHEST_BACK_MM}mm) | verts={LW:${filmLW},RW:${filmRW},chest:${filmChest},knot:${filmKnot}} vest=(out ${VEST_YIELD.outMm}mm, down ${VEST_YIELD.dropMm}mm over ${VEST_YIELD.runMm}mm, a shape a side; verts ${filmVest}, shirt under it ${filmShirtUnder}) facing=(${filmFacingGives} points give way with the collar) | ${filmPatch.oldBytes} -> ${filmPatch.newBytes} B`,
  );

  // 2. Patch ROUGH tier: classify every collar/shirt/tie index-connected component in sal_body
  //    using nearest film reference cloud so every rigid piece moves as ONE plate with zero tearing!
  const minDist2 = (x: number, y: number, z: number, cloud: number[]): number => {
    let best = Infinity;
    for (let k = 0; k < cloud.length; k += 3) {
      const dx = x - cloud[k]!, dy = y - cloud[k + 1]!, dz = z - cloud[k + 2]!;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < best) best = d2;
    }
    return best;
  };

  const manRough = await joinFromDisk("rough", config);
  let roughBody: THREE.Mesh | null = null;
  manRough.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.name === "sal_body") roughBody = m;
  });
  if (!roughBody) throw new Error("No rough sal_body");
  const rPos = roughBody.geometry.getAttribute("position");
  const rCol = roughBody.geometry.getAttribute("color");
  const rDelta = new Float32Array(rPos.count * 3);
  const rComps = findComponents(roughBody.geometry, false);

  let rLW = 0, rRW = 0, rChest = 0, rKnot = 0;
  const rShirtUnder = new Uint8Array(rPos.count);
  const rStill = facingStill(path.resolve(builtPaths("rough").body), "sal_body", rPos);
  const rMark = (readGlb(fs.readFileSync(path.resolve(builtPaths("rough").body))).json.meshes ?? []).find((m: any) => m.name === "sal_body")?.extras?.shirtFacing;
  const rFacing = (i: number): boolean => !!rMark && i >= rMark.points[0] && i < rMark.points[0] + rMark.points[1];
  for (const c of rComps) {
    // The facing's own pieces are told by the mark, not by colour and nearness: still, but for the corners on the band.
    if (c.verts.every(rFacing)) {
      for (const i of c.verts) if (!rStill[i]) rShirtUnder[i] = 1;
      continue;
    }
    // Only inspect components in the upper chest / collar / tie zone
    if (c.max[1] < 0.80 || c.max[2] < 0.06 || c.min[0] > 0.34 || c.max[0] < -0.34) continue;

    // Check if this component is tie-coloured (either dark plum tie or white tie corner)
    const isTieColor = (() => {
      let tieCount = 0;
      for (const i of c.verts) {
        const r = rCol.getX(i), g = rCol.getY(i), bl = rCol.getZ(i);
        // The gate as it read on the rough colours before b13717c7 (B1915 (5) / B1922 (2)): the wine tie AND the
        // collar's wings near the middle line, which then go with the knot as one piece. On the colours of
        // b13717c7 the wings are (0.700, 0.452, 0.310), the vest (0.128, 0.087, 0.165) and the cream shirt
        // (0.65 to 0.71, 0.55 to 0.60, 0.33 to 0.37): red over green by more than 0.06 leaves the vest out
        // (0.041), and a red of 0.65 or more is taken only when it stands 0.2 over green (wings 0.248, cream
        // 0.105 to 0.108). Held by the compare of the baked points against aa358037's (0 of 22,803 differ).
        if ((r > g + 0.06 && (r < 0.65 || r - g > 0.2)) || (r > 0.85 && g > 0.85 && bl > 0.85)) tieCount++;
      }
      return tieCount >= c.verts.length * 0.5 && c.min[0] >= -0.09 && c.max[0] <= 0.09 && c.min[2] >= 0.16;
    })();

    if (isTieColor && c.max[1] >= 0.90) {
      if (c.min[1] >= 0.950) {
        // Pure tie knot shell: move rigidly as ONE piece
        for (const i of c.verts) {
          const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
          const [nx, ny, nz] = tieKnotTransform(x, y, z);
          rDelta[i * 3] = nx - x;
          rDelta[i * 3 + 1] = ny - y;
          rDelta[i * 3 + 2] = nz - z;
        }
        rKnot += c.verts.length;
      } else {
        // Unified rough tie component: rigid knot (y >= 0.956) + smooth blend over y in [0.895, 0.956]
        for (const i of c.verts) {
          const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
          if (y <= 0.895) continue;
          const t = y >= 0.956 ? 1 : (y - 0.895) / 0.061;
          const w = t * t * (3 - 2 * t);
          const [nx, ny, nz] = tieKnotTransform(x, y, z);
          rDelta[i * 3] = (nx - x) * w;
          rDelta[i * 3 + 1] = (ny - y) * w;
          rDelta[i * 3 + 2] = (nz - z) * w;
          rKnot++;
        }
      }
      continue;
    }

    // Check if this component is collar/shirt coloured (cream shirt/collar)
    let shirtCount = 0;
    for (const i of c.verts) {
      if (rCol.getX(i) >= 0.30 && rCol.getY(i) >= 0.22) shirtCount++;
    }
    if (shirtCount < c.verts.length * 0.5) continue;

    // Classify the whole index-connected component by majority vote against film's exact shells
    let vLW = 0, vRW = 0, vChest = 0, vStatic = 0;
    for (const i of c.verts) {
      const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
      const dLW = minDist2(x, y, z, leftWingPts);
      const dRW = minDist2(x, y, z, rightWingPts);
      const dCh = minDist2(x, y, z, chestPts);
      const dSt = minDist2(x, y, z, staticShirtPts);
      const m = Math.min(dLW, dRW, dCh, dSt);
      if (m > 0.025 * 0.025) { vStatic++; continue; }
      if (m === dLW) vLW++;
      else if (m === dRW) vRW++;
      else if (m === dCh) vChest++;
      else vStatic++;
    }

    const best = Math.max(vLW, vRW, vChest, vStatic);
    // The rough shirt under the vest: every shirt-coloured piece that is not a wing goes with the vest's shape.
    if (best !== vLW && best !== vRW) for (const i of c.verts) rShirtUnder[i] = 1;
    if (best === vStatic) {
      // Catch front chest-yoke fragments (z >= 0.16, y in [0.90, 1.05]) whose decimated faces sit slightly
      // further from the film chest cloud
      if (c.min[2] >= 0.16 && c.min[1] >= 0.88 && c.max[1] <= 1.055 && c.min[0] >= -0.24 && c.max[0] <= 0.24) {
        for (const i of c.verts) {
          const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
          const [nx, ny, nz] = chestYokeTransform(x, y, z);
          rDelta[i * 3] = nx - x;
          rDelta[i * 3 + 1] = ny - y;
          rDelta[i * 3 + 2] = nz - z;
        }
        rChest += c.verts.length;
      }
      continue;
    }
    if (best === vLW) {
      for (const i of c.verts) {
        const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
        const [nx, ny, nz] = wingTransform(x, y, z, 1, WING_DEG);
        rDelta[i * 3] = nx - x;
        rDelta[i * 3 + 1] = ny - y;
        rDelta[i * 3 + 2] = nz - z;
      }
      rLW += c.verts.length;
    } else if (best === vRW) {
      for (const i of c.verts) {
        const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
        const [nx, ny, nz] = wingTransform(x, y, z, -1, WING_DEG);
        rDelta[i * 3] = nx - x;
        rDelta[i * 3 + 1] = ny - y;
        rDelta[i * 3 + 2] = nz - z;
      }
      rRW += c.verts.length;
    } else if (best === vChest) {
      for (const i of c.verts) {
        const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
        const [nx, ny, nz] = chestYokeTransform(x, y, z);
        rDelta[i * 3] = nx - x;
        rDelta[i * 3 + 1] = ny - y;
        rDelta[i * 3 + 2] = nz - z;
      }
      rChest += c.verts.length;
    }
  }

  const roughGlb = path.resolve(builtPaths("rough").body);
  const rFacingGives = facingUnder(roughGlb, "sal_body", rStill, rDelta);
  const rVestDelta = new Float32Array(rPos.count * 3);
  let rVest = 0;
  for (let i = 0; i < rPos.count; i++) {
    if (!roughVestColoured(rCol.getX(i), rCol.getY(i), rCol.getZ(i)) && !rShirtUnder[i]) continue;
    const [dx, dy, dz] = vestYieldDelta(rPos.getX(i), rPos.getY(i), rPos.getZ(i));
    rVestDelta[i * 3] = dx; rVestDelta[i * 3 + 1] = dy; rVestDelta[i * 3 + 2] = dz;
    if (Math.abs(dy) >= 1e-6 || Math.abs(dz) >= 1e-6) rVest++;
  }
  const rVestSides = bySide(rPos, rVestDelta);
  const roughPatch = patchGlbWithSparseMorph(roughGlb, [
    { name: "collarYield", deltasByMesh: new Map([["sal_body", rDelta]]) },
    { name: "vestYieldL", deltasByMesh: new Map([["sal_body", rVestSides[0]]]) },
    { name: "vestYieldR", deltasByMesh: new Map([["sal_body", rVestSides[1]]]) },
  ]);
  console.log(
    `[rough] wingDeg=${WING_DEG} knot=(${KNOT_PITCH_DEG}deg,-${KNOT_DROP_MM}mm,-${KNOT_BACK_MM}mm) chest=(-${CHEST_DROP_MM}mm,-${CHEST_BACK_MM}mm) | verts={LW:${rLW},RW:${rRW},chest:${rChest},knot:${rKnot}} vest=(out ${VEST_YIELD.outMm}mm, down ${VEST_YIELD.dropMm}mm over ${VEST_YIELD.runMm}mm, a shape a side; verts ${rVest}) facing=(${rFacingGives} points give way with the collar) | ${roughPatch.oldBytes} -> ${roughPatch.newBytes} B`,
  );
})();
