// B1815 (2): Bake a glTF 2.0 sparse morph target `collarYield` into Sal's rough and film body GLBs
// so the collar wings and tie top yield organically under his jaw/chin when he pitches his head down
// (0.0000 mm at rest, keeping all rest bars, head seat, and eyes' place bit-identical).
//
// Idempotent: strips any existing `collarYield` morph target before baking a fresh one.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";

const CARDS_LOOK_POINT: [number, number, number] = [0, 0.74, -0.30];

interface Tri {
  ax: number; ay: number; az: number;
  bx: number; by: number; bz: number;
  cx: number; cy: number; cz: number;
  nx: number; ny: number; nz: number;
  minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number;
}

function segIntersectsTri(
  p0x: number, p0y: number, p0z: number,
  p1x: number, p1y: number, p1z: number,
  t: Tri,
): boolean {
  const dx = p1x - p0x, dy = p1y - p0y, dz = p1z - p0z;
  const e1x = t.bx - t.ax, e1y = t.by - t.ay, e1z = t.bz - t.az;
  const e2x = t.cx - t.ax, e2y = t.cy - t.ay, e2z = t.cz - t.az;
  const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (det > -1e-10 && det < 1e-10) return false;
  const inv = 1 / det;
  const tx = p0x - t.ax, ty = p0y - t.ay, tz = p0z - t.az;
  const u = (tx * px + ty * py + tz * pz) * inv;
  if (u < 0 || u > 1) return false;
  const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
  const v = (dx * qx + dy * qy + dz * qz) * inv;
  if (v < 0 || u + v > 1) return false;
  const s = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return s >= 0 && s <= 1;
}

function trisIntersect(a: Tri, b: Tri): boolean {
  if (a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY || a.maxZ < b.minZ || a.minZ > b.maxZ) return false;
  return (
    segIntersectsTri(a.ax, a.ay, a.az, a.bx, a.by, a.bz, b) ||
    segIntersectsTri(a.bx, a.by, a.bz, a.cx, a.cy, a.cz, b) ||
    segIntersectsTri(a.cx, a.cy, a.cz, a.ax, a.ay, a.az, b) ||
    segIntersectsTri(b.ax, b.ay, b.az, b.bx, b.by, b.bz, a) ||
    segIntersectsTri(b.bx, b.by, b.bz, b.cx, b.cy, b.cz, a) ||
    segIntersectsTri(b.cx, b.cy, b.cz, b.ax, b.ay, b.az, a)
  );
}

function makeTri(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number): Tri {
  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
  let nx = e1y * e2z - e1z * e2y;
  let ny = e1z * e2x - e1x * e2z;
  let nz = e1x * e2y - e1y * e2x;
  const len = Math.hypot(nx, ny, nz);
  if (len > 1e-12) { nx /= len; ny /= len; nz /= len; }
  return {
    ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz,
    minX: Math.min(ax, bx, cx), maxX: Math.max(ax, bx, cx),
    minY: Math.min(ay, by, cy), maxY: Math.max(ay, by, cy),
    minZ: Math.min(az, bz, cz), maxZ: Math.max(az, bz, cz),
  };
}

function bakeWorldVerts(m: THREE.Mesh, extraLocalDelta?: Float32Array): Float32Array {
  const pos = m.geometry.getAttribute("position");
  const n = pos.count;
  const out = new Float32Array(n * 3);
  const skinned = (m as THREE.SkinnedMesh).isSkinnedMesh && (m as THREE.SkinnedMesh).skeleton;
  if (skinned) (m as THREE.SkinnedMesh).skeleton.update();
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    if (extraLocalDelta) {
      v.x += extraLocalDelta[i * 3]!;
      v.y += extraLocalDelta[i * 3 + 1]!;
      v.z += extraLocalDelta[i * 3 + 2]!;
    }
    if (skinned) (m as THREE.SkinnedMesh).applyBoneTransform(i, v);
    v.applyMatrix4(m.matrixWorld);
    out[i * 3] = v.x;
    out[i * 3 + 1] = v.y;
    out[i * 3 + 2] = v.z;
  }
  return out;
}

// Compute the world->local inverse linear transform for vertex i (bone skinning * matrixWorld)
function computeVertSkinMatrix(m: THREE.SkinnedMesh, i: number, out: THREE.Matrix4): void {
  const skinIndex = m.geometry.getAttribute("skinIndex");
  const skinWeight = m.geometry.getAttribute("skinWeight");
  const skel = m.skeleton;
  const boneMat = new THREE.Matrix4();
  const e = out.elements;
  e.fill(0);
  const idx = [skinIndex.getX(i), skinIndex.getY(i), skinIndex.getZ(i), skinIndex.getW(i)];
  const wgt = [skinWeight.getX(i), skinWeight.getY(i), skinWeight.getZ(i), skinWeight.getW(i)];
  for (let k = 0; k < 4; k++) {
    const w = wgt[k]!;
    if (w <= 0) continue;
    boneMat.multiplyMatrices(skel.bones[idx[k]!]!.matrixWorld, skel.boneInverses[idx[k]!]!);
    const be = boneMat.elements;
    for (let j = 0; j < 16; j++) e[j]! += be[j]! * w;
  }
  out.premultiply(m.matrixWorld);
}

interface FrameSample {
  tag: string;
  jawTris: Tri[];
  jawBBox: [number, number, number, number, number, number];
  // For each target mesh name: world-space bone-skinned base verts + forward & inverse 3x3 skin matrices
  meshWorldVerts: Map<string, Float32Array>;
  meshSkinFwd: Map<string, Float32Array>; // 9 floats (column-major 3x3) mapping local delta -> world delta
  meshSkinInv: Map<string, Float32Array>; // 9 floats (column-major 3x3) mapping world delta -> local delta
}

function buildAdjacency(geom: THREE.BufferGeometry): number[][] {
  const n = geom.getAttribute("position").count;
  const adj: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
  const idx = geom.index;
  const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(n / 3);
  for (let t = 0; t < nTris; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    adj[a]!.add(b); adj[a]!.add(c);
    adj[b]!.add(a); adj[b]!.add(c);
    adj[c]!.add(a); adj[c]!.add(b);
  }
  return adj.map((s) => Array.from(s));
}

function buildVertTris(geom: THREE.BufferGeometry): Array<Array<[number, number, number]>> {
  const n = geom.getAttribute("position").count;
  const vt: Array<Array<[number, number, number]>> = Array.from({ length: n }, () => []);
  const idx = geom.index;
  const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(n / 3);
  for (let t = 0; t < nTris; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const tri: [number, number, number] = [a, b, c];
    vt[a]!.push(tri); vt[b]!.push(tri); vt[c]!.push(tri);
  }
  return vt;
}

function parseGlb(buf: Buffer): { json: any; bin: Buffer } {
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error("Not a GLB");
  const jsonLen = buf.readUInt32LE(12);
  const jsonStr = buf.subarray(20, 20 + jsonLen).toString("utf8");
  const json = JSON.parse(jsonStr);
  const binOff = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binOff);
  const bin = Buffer.from(buf.subarray(binOff + 8, binOff + 8 + binLen));
  return { json, bin };
}

function writeGlb(json: any, bin: Buffer): Buffer {
  const jsonBuf0 = Buffer.from(JSON.stringify(json), "utf8");
  const jsonPad = (4 - (jsonBuf0.length % 4)) % 4;
  const jsonBuf = jsonPad ? Buffer.concat([jsonBuf0, Buffer.alloc(jsonPad, 0x20)]) : jsonBuf0;
  const binPad = (4 - (bin.length % 4)) % 4;
  const binBuf = binPad ? Buffer.concat([bin, Buffer.alloc(binPad, 0x00)]) : bin;
  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const out = Buffer.alloc(totalLen);
  out.writeUInt32LE(0x46546c67, 0); // glTF
  out.writeUInt32LE(2, 4);          // version 2
  out.writeUInt32LE(totalLen, 8);
  out.writeUInt32LE(jsonBuf.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16); // JSON
  jsonBuf.copy(out, 20);
  const binStart = 20 + jsonBuf.length;
  out.writeUInt32LE(binBuf.length, binStart);
  out.writeUInt32LE(0x004e4942, binStart + 4); // BIN
  binBuf.copy(out, binStart + 8);
  return out;
}

function addSparseMorphTarget(
  glbPath: string,
  deltasByMesh: Map<string, Float32Array>,
): { oldBytes: number; newBytes: number; sparseCounts: Record<string, number> } {
  const origBuf = fs.readFileSync(glbPath);
  const oldBytes = origBuf.length;
  const { json, bin } = parseGlb(origBuf);
  const binChunks: Buffer[] = [bin];
  let binByteOffset = bin.length;

  const appendBin = (data: Buffer): { bufferView: number; byteOffset: number } => {
    const pad = (4 - (binByteOffset % 4)) % 4;
    if (pad) {
      binChunks.push(Buffer.alloc(pad, 0));
      binByteOffset += pad;
    }
    const bvIdx = json.bufferViews.length;
    json.bufferViews.push({
      buffer: 0,
      byteOffset: binByteOffset,
      byteLength: data.length,
    });
    binChunks.push(data);
    binByteOffset += data.length;
    return { bufferView: bvIdx, byteOffset: 0 };
  };

  const sparseCounts: Record<string, number> = {};

  for (const mesh of json.meshes ?? []) {
    const delta = deltasByMesh.get(mesh.name);
    if (!delta) continue;
    const prim = mesh.primitives[0];
    const posAcc = json.accessors[prim.attributes.POSITION];
    const vCount = posAcc.count as number;
    if (delta.length !== vCount * 3) {
      throw new Error(`${mesh.name}: delta length ${delta.length / 3} != GLB vert count ${vCount}`);
    }

    // Collect sparse entries with |delta| > 0.05 mm
    const indices: number[] = [];
    const values: number[] = [];
    let minX = 0, minY = 0, minZ = 0, maxX = 0, maxY = 0, maxZ = 0;
    for (let i = 0; i < vCount; i++) {
      const dx = delta[i * 3]!, dy = delta[i * 3 + 1]!, dz = delta[i * 3 + 2]!;
      if (Math.hypot(dx, dy, dz) > 0.00005) {
        indices.push(i);
        values.push(dx, dy, dz);
        if (dx < minX) minX = dx; if (dx > maxX) maxX = dx;
        if (dy < minY) minY = dy; if (dy > maxY) maxY = dy;
        if (dz < minZ) minZ = dz; if (dz > maxZ) maxZ = dz;
      }
    }
    sparseCounts[mesh.name] = indices.length;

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
      componentType: 5126, // FLOAT
      count: vCount,
      type: "VEC3",
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
      sparse: {
        count: indices.length,
        indices: {
          bufferView: idxView.bufferView,
          byteOffset: idxView.byteOffset,
          componentType: useU16 ? 5123 : 5125, // UNSIGNED_SHORT or UNSIGNED_INT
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
    const existingIdx = (mesh.extras.targetNames as string[]).indexOf("collarYield");
    if (existingIdx >= 0) {
      prim.targets[existingIdx] = { POSITION: accIdx };
    } else {
      prim.targets.push({ POSITION: accIdx });
      mesh.extras.targetNames.push("collarYield");
      mesh.weights = mesh.weights ?? [];
      mesh.weights.push(0);
    }
  }

  const finalBin = Buffer.concat(binChunks);
  json.buffers[0].byteLength = finalBin.length;
  const outBuf = writeGlb(json, finalBin);
  fs.writeFileSync(glbPath, outBuf);
  return { oldBytes, newBytes: outBuf.length, sparseCounts };
}

async function computeTier(tier: "rough" | "film") {
  const glbPath = path.resolve(`public/assets/men/sal-body.${tier}.glb`);
  const man = await joinFromDisk(tier, config);
  seatSal(man, config);

  let headMesh: THREE.Mesh | null = null;
  const bodyMeshes: Record<string, THREE.Mesh> = {};
  man.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    if (m.morphTargetDictionary && "jawOpen" in m.morphTargetDictionary && !headMesh) headMesh = m;
    if (m.name.startsWith("sal_")) bodyMeshes[m.name] = m;
  });
  if (!headMesh) throw new Error("No head mesh");

  const hPos = headMesh.geometry.getAttribute("position");
  const jawIdx = headMesh.morphTargetDictionary!["jawOpen"]!;
  const jawAttr = headMesh.geometry.morphAttributes.position![jawIdx]!;
  const isJawVert = new Uint8Array(hPos.count);
  for (let i = 0; i < hPos.count; i++) {
    const y = hPos.getY(i), z = hPos.getZ(i);
    const d = Math.hypot(jawAttr.getX(i), jawAttr.getY(i), jawAttr.getZ(i));
    if (d > 0.008 && y >= -0.145 && y <= -0.055 && z >= -0.035) isJawVert[i] = 1;
  }

  const targetNames = tier === "rough" ? ["sal_body"] : ["sal_shirt", "sal_tie"];
  const frames: FrameSample[] = [];
  const tmpMat = new THREE.Matrix4();
  const tmpMat3 = new THREE.Matrix3();

  for (let vIdx = 0; vIdx < 3; vIdx++) {
    const clipName = `sal.action.look-at-his-cards.${vIdx + 1}`;
    const clip = man.clips.get(clipName)!;
    const world = emptyWorld(config, 1988);
    world.men.Sal.action = "look at his cards";
    world.men.Sal.variant = vIdx;
    world.men.Sal.actionSince = 0;
    world.men.Sal.actionUntil = clip.steps * 4 + 10;
    world.men.Sal.lookPoint = CARDS_LOOK_POINT;
    world.men.Sal.lookFromPoint = CARDS_LOOK_POINT;
    world.men.Sal.lookFromEyes = CARDS_LOOK_POINT;
    world.men.Sal.lookFromShoulders = CARDS_LOOK_POINT;
    world.men.Sal.lookFromStand = CARDS_LOOK_POINT;
    world.men.Sal.lookSince = -120;

    // Sample all test steps (stepInc) across look-at-his-cards.1..3
    const stepInc = Math.max(1, Math.floor(clip.steps / 8));
    for (let s = 0; s < clip.steps; s += stepInc) {
      man.drawAt(world, s * 4, { play: { name: clipName, step: s } });
      man.root.updateMatrixWorld(true);
      const hv = bakeWorldVerts(headMesh);
      const hIdx = headMesh.geometry.index;
      const nTris = hIdx ? Math.floor(hIdx.count / 3) : Math.floor(hv.length / 9);
      const jawTris: Tri[] = [];
      let jMinX = 1e9, jMaxX = -1e9, jMinY = 1e9, jMaxY = -1e9, jMinZ = 1e9, jMaxZ = -1e9;
      for (let t = 0; t < nTris; t++) {
        const a = hIdx ? hIdx.getX(t * 3) : t * 3;
        const b = hIdx ? hIdx.getX(t * 3 + 1) : t * 3 + 1;
        const c = hIdx ? hIdx.getX(t * 3 + 2) : t * 3 + 2;
        if (!(isJawVert[a] && isJawVert[b] && isJawVert[c])) continue;
        const tri = makeTri(
          hv[a * 3]!, hv[a * 3 + 1]!, hv[a * 3 + 2]!,
          hv[b * 3]!, hv[b * 3 + 1]!, hv[b * 3 + 2]!,
          hv[c * 3]!, hv[c * 3 + 1]!, hv[c * 3 + 2]!,
        );
        jawTris.push(tri);
        if (tri.minX < jMinX) jMinX = tri.minX; if (tri.maxX > jMaxX) jMaxX = tri.maxX;
        if (tri.minY < jMinY) jMinY = tri.minY; if (tri.maxY > jMaxY) jMaxY = tri.maxY;
        if (tri.minZ < jMinZ) jMinZ = tri.minZ; if (tri.maxZ > jMaxZ) jMaxZ = tri.maxZ;
      }

      const meshWorldVerts = new Map<string, Float32Array>();
      const meshSkinFwd = new Map<string, Float32Array>();
      const meshSkinInv = new Map<string, Float32Array>();
      for (const mName of targetNames) {
        const bm = bodyMeshes[mName] as THREE.SkinnedMesh;
        meshWorldVerts.set(mName, bakeWorldVerts(bm));
        const nV = bm.geometry.getAttribute("position").count;
        const fwdArr = new Float32Array(nV * 9);
        const invArr = new Float32Array(nV * 9);
        for (let i = 0; i < nV; i++) {
          computeVertSkinMatrix(bm, i, tmpMat);
          tmpMat3.setFromMatrix4(tmpMat);
          fwdArr.set(tmpMat3.elements, i * 9);
          tmpMat3.invert();
          invArr.set(tmpMat3.elements, i * 9);
        }
        meshSkinFwd.set(mName, fwdArr);
        meshSkinInv.set(mName, invArr);
      }
      frames.push({
        tag: `${clipName}@s${s}`,
        jawTris,
        jawBBox: [jMinX, jMaxX, jMinY, jMaxY, jMinZ, jMaxZ],
        meshWorldVerts,
        meshSkinFwd,
        meshSkinInv,
      });
    }
  }

  const deltasByMesh = new Map<string, Float32Array>();

  for (const mName of targetNames) {
    const bm = bodyMeshes[mName]!;
    const nV = bm.geometry.getAttribute("position").count;
    const adj = buildAdjacency(bm.geometry);
    const colAttr = bm.geometry.getAttribute("color");
    const idx = bm.geometry.index;
    const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(nV / 3);

    // Restrict which vertices may yield (only collar wings & tie top, never vest/jacket/skin!)
    const allowed = new Uint8Array(nV);
    const refWorld = frames[0]!.meshWorldVerts.get(mName)!;
    for (let i = 0; i < nV; i++) {
      const wx = refWorld[i * 3]!, wy = refWorld[i * 3 + 1]!, wz = refWorld[i * 3 + 2]!;
      if (mName === "sal_tie") {
        if (wy >= 0.90 && wz >= -0.70) allowed[i] = 1;
      } else if (mName === "sal_shirt") {
        if (wy >= 0.90 && wz >= -0.68) allowed[i] = 1;
      } else {
        // rough sal_body: collar or tie vertices only (by vertex color & region)
        if (wy >= 0.88 && wz >= -0.70 && Math.abs(wx) <= 0.14 && colAttr) {
          const r = colAttr.getX(i), g = colAttr.getY(i), bl = colAttr.getZ(i);
          const isCollar = r >= 0.30 && g >= 0.22;
          const isTie = (r > g + 0.04 && r < 0.65) || (r > 0.85 && g > 0.85 && bl > 0.85 && Math.abs(wx) < 0.08 && wy < 1.04);
          if (isCollar || isTie) allowed[i] = 1;
        }
      }
    }

    // Optimize `localDelta` directly in bind-pose space, testing intersections through EACH frame's
    // exact forward skinning matrix (`fr.meshSkinFwd`) so every torso lean (.1/.2/.3) clears with 0 hits.
    const localDelta = new Float32Array(nV * 3);
    const hitMask = new Uint8Array(nV);
    const inv0 = frames[0]!.meshSkinInv.get(mName)!;

    // Per-vertex cloth-yield direction (in world space, mapped to local bind-pose via inv0):
    // - Front collar wings (z >= -0.59, visible over the purple vest): glide DOWN + slightly forward (0, -0.985, +0.16)
    //   so the collar stays cleanly in front of the vest with zero vest poke-through.
    // - Inner/back collar stand (z <= -0.63, tucked inside the neck behind the jaw): compress down-back (0, -0.55, -0.84)
    //   for minimal displacement.
    // - Tie top (sal_tie): compress down-inward (0, -0.75, -0.66) cleanly under the chin.
    const localDir = (i: number): [number, number, number] => {
      let dy: number, dz: number;
      if (mName === "sal_tie") {
        dy = -0.75; dz = -0.6614378;
      } else {
        const wz = refWorld[i * 3 + 2]!;
        const t = Math.max(0, Math.min(1, (wz - (-0.63)) / 0.04));
        const s = t * t * (3 - 2 * t);
        dy = -0.55 * (1 - s) + -0.987 * s;
        dz = -0.835 * (1 - s) + 0.16 * s;
        const len = Math.hypot(dy, dz) || 1;
        dy /= len; dz /= len;
      }
      const o = i * 9;
      return [
        inv0[o + 3]! * dy + inv0[o + 6]! * dz,
        inv0[o + 4]! * dy + inv0[o + 7]! * dz,
        inv0[o + 5]! * dy + inv0[o + 8]! * dz,
      ];
    };

    // Exact triangle filter matching tests/scene.sal.pitch30-clearance.test.ts
    const triInRegion = (a: number, b: number, c: number, mx: number, my: number, mz: number): boolean => {
      if (mName === "sal_tie") return true;
      if (mName === "sal_shirt") return my >= 0.90 && mz >= -0.68;
      if (!colAttr) return false;
      const r = (colAttr.getX(a) + colAttr.getX(b) + colAttr.getX(c)) / 3;
      const g = (colAttr.getY(a) + colAttr.getY(b) + colAttr.getY(c)) / 3;
      const bl = (colAttr.getZ(a) + colAttr.getZ(b) + colAttr.getZ(c)) / 3;
      const isCollar = my >= 0.90 && mz >= -0.68 && r >= 0.30 && g >= 0.22;
      const isTie =
        my >= 0.78 &&
        mz >= -0.70 &&
        Math.abs(mx) <= 0.11 &&
        ((r > g + 0.04 && r < 0.65) || (r > 0.85 && g > 0.85 && bl > 0.85 && Math.abs(mx) < 0.08 && my < 1.04));
      return isCollar || isTie;
    };

    const findHitVerts = (lDelta: Float32Array): Set<number> => {
      const hits = new Set<number>();
      for (const fr of frames) {
        const wv = fr.meshWorldVerts.get(mName)!;
        const fwd = fr.meshSkinFwd.get(mName)!;
        const [jMinX, jMaxX, jMinY, jMaxY, jMinZ, jMaxZ] = fr.jawBBox;
        for (let t = 0; t < nTris; t++) {
          const a = idx ? idx.getX(t * 3) : t * 3;
          const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
          const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          const oa = a * 9, ob = b * 9, oc = c * 9;
          const lax = lDelta[a * 3]!, lay = lDelta[a * 3 + 1]!, laz = lDelta[a * 3 + 2]!;
          const lbx = lDelta[b * 3]!, lby = lDelta[b * 3 + 1]!, lbz = lDelta[b * 3 + 2]!;
          const lcx = lDelta[c * 3]!, lcy = lDelta[c * 3 + 1]!, lcz = lDelta[c * 3 + 2]!;
          const ax = wv[a * 3]! + fwd[oa]! * lax + fwd[oa + 3]! * lay + fwd[oa + 6]! * laz;
          const ay = wv[a * 3 + 1]! + fwd[oa + 1]! * lax + fwd[oa + 4]! * lay + fwd[oa + 7]! * laz;
          const az = wv[a * 3 + 2]! + fwd[oa + 2]! * lax + fwd[oa + 5]! * lay + fwd[oa + 8]! * laz;
          const bx = wv[b * 3]! + fwd[ob]! * lbx + fwd[ob + 3]! * lby + fwd[ob + 6]! * lbz;
          const by = wv[b * 3 + 1]! + fwd[ob + 1]! * lbx + fwd[ob + 4]! * lby + fwd[ob + 7]! * lbz;
          const bz = wv[b * 3 + 2]! + fwd[ob + 2]! * lbx + fwd[ob + 5]! * lby + fwd[ob + 8]! * lbz;
          const cx = wv[c * 3]! + fwd[oc]! * lcx + fwd[oc + 3]! * lcy + fwd[oc + 6]! * lcz;
          const cy = wv[c * 3 + 1]! + fwd[oc + 1]! * lcx + fwd[oc + 4]! * lcy + fwd[oc + 7]! * lcz;
          const cz = wv[c * 3 + 2]! + fwd[oc + 2]! * lcx + fwd[oc + 5]! * lcy + fwd[oc + 8]! * lcz;
          if (Math.max(ax, bx, cx) < jMinX || Math.min(ax, bx, cx) > jMaxX) continue;
          if (Math.max(ay, by, cy) < jMinY || Math.min(ay, by, cy) > jMaxY) continue;
          if (Math.max(az, bz, cz) < jMinZ || Math.min(az, bz, cz) > jMaxZ) continue;
          const mx = (ax + bx + cx) / 3, my = (ay + by + cy) / 3, mz = (az + bz + cz) / 3;
          if (!triInRegion(a, b, c, mx, my, mz)) continue;
          const tri = makeTri(ax, ay, az, bx, by, bz, cx, cy, cz);
          for (const jt of fr.jawTris) {
            if (trisIntersect(tri, jt)) {
              hits.add(a); hits.add(b); hits.add(c);
              break;
            }
          }
        }
      }
      return hits;
    };

    // Iteratively push ONLY intersecting vertices in 1.0 mm steps until EXACT 0 hits on every skinned frame
    const STEP_M = 0.0010;
    for (let iter = 0; iter < 55; iter++) {
      const hits = findHitVerts(localDelta);
      if (hits.size === 0) {
        console.log(`[${tier} ${mName}] cleared at iter ${iter}!`);
        break;
      }
      for (const v of hits) {
        hitMask[v] = 1;
        const [dx, dy, dz] = localDir(v);
        localDelta[v * 3]! += dx * STEP_M;
        localDelta[v * 3 + 1]! += dy * STEP_M;
        localDelta[v * 3 + 2]! += dz * STEP_M;
      }
    }

    // Add 1.5 mm safety margin on hit vertices
    for (let i = 0; i < nV; i++) {
      if (!hitMask[i]) continue;
      const [dx, dy, dz] = localDir(i);
      localDelta[i * 3]! += dx * 0.0015;
      localDelta[i * 3 + 1]! += dy * 0.0015;
      localDelta[i * 3 + 2]! += dz * 0.0015;
    }

    // Smooth Laplacian cloth drape over 5-ring halo around hit vertices (never shrinking hit vertices!)
    const minLocalMag = new Float32Array(nV);
    for (let i = 0; i < nV; i++) {
      minLocalMag[i] = Math.hypot(localDelta[i * 3]!, localDelta[i * 3 + 1]!, localDelta[i * 3 + 2]!);
    }
    const halo = new Uint8Array(hitMask);
    for (let ring = 0; ring < 5; ring++) {
      const next = new Uint8Array(halo);
      for (let i = 0; i < nV; i++) {
        if (!halo[i]) continue;
        for (const nb of adj[i]!) if (allowed[nb]) next[nb] = 1;
      }
      halo.set(next);
    }
    for (let pass = 0; pass < 6; pass++) {
      const nextD = new Float32Array(localDelta);
      for (let i = 0; i < nV; i++) {
        if (!halo[i]) continue;
        const nbs = adj[i]!;
        if (nbs.length === 0) continue;
        let sx = 0, sy = 0, sz = 0;
        for (const nb of nbs) {
          sx += localDelta[nb * 3]!;
          sy += localDelta[nb * 3 + 1]!;
          sz += localDelta[nb * 3 + 2]!;
        }
        const ax = sx / nbs.length, ay = sy / nbs.length, az = sz / nbs.length;
        const nx = localDelta[i * 3]! * 0.5 + ax * 0.5;
        const ny = localDelta[i * 3 + 1]! * 0.5 + ay * 0.5;
        const nz = localDelta[i * 3 + 2]! * 0.5 + az * 0.5;
        const newMag = Math.hypot(nx, ny, nz);
        if (hitMask[i] && newMag < minLocalMag[i]! && newMag > 1e-8) {
          const sc = minLocalMag[i]! / newMag;
          nextD[i * 3] = nx * sc; nextD[i * 3 + 1] = ny * sc; nextD[i * 3 + 2] = nz * sc;
        } else {
          nextD[i * 3] = nx; nextD[i * 3 + 1] = ny; nextD[i * 3 + 2] = nz;
        }
      }
      localDelta.set(nextD);
    }

    // Final exact skinned clearance polish after smoothing
    for (let iter = 0; iter < 15; iter++) {
      const hits = findHitVerts(localDelta);
      if (hits.size === 0) break;
      for (const v of hits) {
        const [dx, dy, dz] = localDir(v);
        localDelta[v * 3]! += dx * STEP_M;
        localDelta[v * 3 + 1]! += dy * STEP_M;
        localDelta[v * 3 + 2]! += dz * STEP_M;
      }
    }

    const fwd0 = frames[0]!.meshSkinFwd.get(mName)!;
    const magsMm: number[] = [];
    for (let i = 0; i < nV; i++) {
      const lx = localDelta[i * 3]!, ly = localDelta[i * 3 + 1]!, lz = localDelta[i * 3 + 2]!;
      const o = i * 9;
      const wx = fwd0[o]! * lx + fwd0[o + 3]! * ly + fwd0[o + 6]! * lz;
      const wy = fwd0[o + 1]! * lx + fwd0[o + 4]! * ly + fwd0[o + 7]! * lz;
      const wz = fwd0[o + 2]! * lx + fwd0[o + 5]! * ly + fwd0[o + 8]! * lz;
      const mag = Math.hypot(wx, wy, wz);
      if (mag <= 0.00005) continue;
      magsMm.push(mag * 1000);
    }
    magsMm.sort((a, b) => a - b);
    const maxMm = magsMm.length ? magsMm[magsMm.length - 1]! : 0;
    const p95Mm = magsMm.length ? magsMm[Math.floor(magsMm.length * 0.95)]! : 0;
    console.log(`[${tier} ${mName}] moved=${magsMm.length} verts, max=${maxMm.toFixed(2)}mm, p95=${p95Mm.toFixed(2)}mm`);
    deltasByMesh.set(mName, localDelta);
  }

  const res = addSparseMorphTarget(glbPath, deltasByMesh);
  console.log(`[${tier}] GLB bytes: ${res.oldBytes} -> ${res.newBytes} (+${res.newBytes - res.oldBytes} B), sparse=`, res.sparseCounts);
}

(async () => {
  const arg = process.argv[2];
  if (!arg || arg === "rough") await computeTier("rough");
  if (!arg || arg === "film") await computeTier("film");
})();
