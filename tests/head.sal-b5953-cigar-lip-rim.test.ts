import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B5953 (12:09 PM MT, Dec 10): Second scratch build bars over ae31794f1.
//   (a) mouthSmileLeft (and every morph target other than sal_cigarClench) byte-for-byte identical to ae31794f1.
//   (b) Split at (6324, 6348) and clench-boundary drop mended; max edge-joined neighbour travel step
//       in the lower-lip/cigar zone <= ae31794f1's own largest at smile (D2.10 f9) and laugh_peak (F1.03 f124).
//   (c) Rim's hold moves points inside the lip zone only (|x| <= 36 mm, y in [-98, -67] mm, z >= 25 mm),
//       0 cheek points changed.

const ROOT = process.cwd();
const BASE_REV = "ae31794f1";

const W_SMILE: Record<string, number> = {
  eyeLookInLeft: 0.08377131855595858,
  eyeLookUpLeft: 0.2642327689534275,
  eyeSquintLeft: 0.425,
  eyeLookInRight: 0.08115574434325558,
  eyeLookUpRight: 0.2642327689534275,
  eyeSquintRight: 0.35,
  jawOpen: 0.39631372549019606,
  mouthSmileLeft: 0.6274509803921569,
  mouthSmileRight: 0.5647058823529412,
  mouthShrugLower: 0.05,
  mouthLowerDownLeft: 0.03137254901960784,
  mouthLowerDownRight: 0.03137254901960784,
  mouthUpperUpLeft: 0.23137254901960785,
  mouthUpperUpRight: 0.16470588235294117,
  browInnerUp: 1,
  browOuterUpLeft: 1,
  browOuterUpRight: 0.76,
  cheekSquintLeft: 1,
  cheekSquintRight: 1,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  sal_cigarClench: 1,
  sal_laughUpperLip: 1,
};

const W_LAUGH: Record<string, number> = {
  eyeLookInLeft: 0.08552324861299636,
  eyeLookUpLeft: 0.24541049838408602,
  eyeLookInRight: 0.08185234886926906,
  eyeLookUpRight: 0.24541049838408602,
  jawOpen: 0.2168178571428572,
  mouthSmileLeft: 0.78,
  mouthSmileRight: 0.78,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  mouthLowerDownLeft: 0.2168178571428572,
  mouthLowerDownRight: 0.24638392857142863,
  mouthUpperUpLeft: 0.49276785714285726,
  mouthUpperUpRight: 0.49276785714285726,
  browInnerUp: 0.12,
  browOuterUpLeft: 0.52,
  browOuterUpRight: 0.11,
  cheekSquintLeft: 0.6,
  cheekSquintRight: 0.6,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  sal_cigarClench: 1,
  sal_laughUpperLip: 0.9949375,
};

type GltfJson = {
  meshes: Array<{
    name?: string;
    extras?: { targetNames?: string[] };
    primitives: Array<{ attributes: Record<string, number>; indices: number; targets?: Array<Record<string, number>> }>;
  }>;
  accessors: Array<{
    bufferView?: number;
    byteOffset?: number;
    componentType: number;
    count: number;
    type: string;
    sparse?: {
      count: number;
      indices: { bufferView: number; byteOffset?: number; componentType: number };
      values: { bufferView: number; byteOffset?: number };
    };
  }>;
  bufferViews: Array<{ byteOffset?: number; byteLength: number }>;
};

function parseGlb(buf: Buffer) {
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as GltfJson;
  const bstart = 20 + jlen;
  const blen = buf.readUInt32LE(bstart);
  const bin = buf.subarray(bstart + 8, bstart + 8 + blen);
  return { gltf, bin };
}

function readTyped(bin: Buffer, off: number, comp: number, count: number) {
  const bpe = comp === 5126 || comp === 5125 ? 4 : comp === 5123 ? 2 : 1;
  const ab = bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + count * bpe);
  if (comp === 5126) return new Float32Array(ab);
  if (comp === 5125) return new Uint32Array(ab);
  if (comp === 5123) return new Uint16Array(ab);
  return new Uint8Array(ab);
}

function readAccFloat(gltf: GltfJson, bin: Buffer, idx: number): Float32Array {
  const a = gltf.accessors[idx];
  const cn = a.type === "VEC3" ? 3 : a.type === "VEC2" ? 2 : a.type === "VEC4" ? 4 : 1;
  const out = new Float32Array(a.count * cn);
  if (a.bufferView !== undefined) {
    const bv = gltf.bufferViews[a.bufferView];
    const off = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    out.set(readTyped(bin, off, a.componentType, a.count * cn));
  }
  if (a.sparse) {
    const sp = a.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ii = readTyped(bin, (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0), sp.indices.componentType, sp.count);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const vv = readTyped(bin, (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0), a.componentType, sp.count * cn);
    for (let k = 0; k < sp.count; k++) {
      const dst = ii[k] * cn;
      const src = k * cn;
      for (let c = 0; c < cn; c++) out[dst + c] = vv[src + c];
    }
  }
  return out;
}

function readAccInt(gltf: GltfJson, bin: Buffer, idx: number): Uint32Array {
  const a = gltf.accessors[idx];
  const bv = gltf.bufferViews[a.bufferView!];
  const src = readTyped(bin, (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), a.componentType, a.count);
  const out = new Uint32Array(a.count);
  for (let i = 0; i < a.count; i++) out[i] = src[i];
  return out;
}

function loadHead(tier: "film" | "rough", rev?: string) {
  const rel = `public/assets/men/sal-head.${tier}.glb`;
  const buf = rev
    ? execFileSync("git", ["-C", ROOT, "cat-file", "blob", `${rev}:${rel}`], { maxBuffer: 16 * 1024 * 1024 })
    : readFileSync(resolve(ROOT, rel));
  const { gltf, bin } = parseGlb(buf);
  const hm = gltf.meshes.find((m) => (m.name ?? "").toLowerCase().includes("head"))!;
  const hp = hm.primitives[0];
  const hpos0 = readAccFloat(gltf, bin, hp.attributes.POSITION);
  const hidx = readAccInt(gltf, bin, hp.indices);
  const hpart = readAccFloat(gltf, bin, hp.attributes._PART);
  const tnames = hm.extras?.targetNames ?? [];
  const targets = new Map<string, Float32Array>();
  for (let i = 0; i < tnames.length; i++) {
    if (hp.targets?.[i]?.POSITION !== undefined) {
      targets.set(tnames[i], readAccFloat(gltf, bin, hp.targets[i].POSITION));
    }
  }
  return { hpos0, hidx, hpart, tnames, targets };
}

function maxNeighbourStep(
  head: ReturnType<typeof loadHead>,
  weights: Record<string, number>,
  edges: Array<[number, number]>,
) {
  const n = head.hpos0.length / 3;
  const travel = new Float64Array(n * 3);
  for (const [nm, w] of Object.entries(weights)) {
    const t = head.targets.get(nm);
    if (!t || w === 0) continue;
    for (let i = 0; i < travel.length; i++) travel[i] += w * t[i];
  }
  let max3d = 0;
  let maxY = 0;
  let pair3d: [number, number] = [0, 0];
  let pairY: [number, number] = [0, 0];
  for (const [u, v] of edges) {
    const dx = (travel[3 * u] - travel[3 * v]) * 1000;
    const dy = (travel[3 * u + 1] - travel[3 * v + 1]) * 1000;
    const dz = (travel[3 * u + 2] - travel[3 * v + 2]) * 1000;
    const d3 = Math.hypot(dx, dy, dz);
    const ay = Math.abs(dy);
    if (d3 > max3d) {
      max3d = d3;
      pair3d = [u, v];
    }
    if (ay > maxY) {
      maxY = ay;
      pairY = [u, v];
    }
  }
  return { max3d, maxY, pair3d, pairY };
}

describe("B5953 (3)(a)-(c): Sal cigar lip rim second scratch build invariants", () => {
  for (const tier of ["film", "rough"] as const) {
    const cur = loadHead(tier);
    const base = loadHead(tier, BASE_REV);
    const nV = cur.hpos0.length / 3;

    // Lower-lip / cigar zone skin edges (same zone as B5947 Read one)
    const inZone = new Uint8Array(nV);
    for (let i = 0; i < nV; i++) {
      if (cur.hpart[i] !== 0) continue;
      const x = cur.hpos0[3 * i];
      const y = cur.hpos0[3 * i + 1];
      const z = cur.hpos0[3 * i + 2];
      if (x >= 0.012 && x <= 0.046 && y >= -0.100 && y <= -0.076 && z >= 0.025) {
        inZone[i] = 1;
      }
    }
    const edgeSet = new Set<string>();
    const zEdges: Array<[number, number]> = [];
    for (let t = 0; t < cur.hidx.length; t += 3) {
      const a = cur.hidx[t], b = cur.hidx[t + 1], c = cur.hidx[t + 2];
      for (const [u0, v0] of [[a, b], [b, c], [c, a]]) {
        if (!inZone[u0] || !inZone[v0]) continue;
        const u = Math.min(u0, v0), v = Math.max(u0, v0);
        const key = `${u},${v}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          zEdges.push([u, v]);
        }
      }
    }

    it(`${tier}: (3)(a) mouthSmileLeft and all non-clench morph targets byte-for-byte identical to ae31794f1`, () => {
      expect(cur.tnames).toEqual(base.tnames);
      for (const nm of cur.tnames) {
        if (nm === "sal_cigarClench") continue;
        const a = cur.targets.get(nm)!;
        const b = base.targets.get(nm)!;
        expect(Buffer.from(a.buffer, a.byteOffset, a.byteLength).equals(Buffer.from(b.buffer, b.byteOffset, b.byteLength)), `${tier} target ${nm}`).toBe(true);
      }
    });

    it(`${tier}: (3)(c) sal_cigarClench changes lie strictly inside lip zone (0 cheek points changed)`, () => {
      const c1 = cur.targets.get("sal_cigarClench")!;
      const c0 = base.targets.get("sal_cigarClench")!;
      let movedLip = 0;
      let movedCheek = 0;
      for (let i = 0; i < nV; i++) {
        const d = Math.hypot(c1[3 * i] - c0[3 * i], c1[3 * i + 1] - c0[3 * i + 1], c1[3 * i + 2] - c0[3 * i + 2]);
        if (d > 1e-6) {
          const x = cur.hpos0[3 * i];
          const y = cur.hpos0[3 * i + 1];
          const z = cur.hpos0[3 * i + 2];
          const isLip = cur.hpart[i] === 0 && Math.abs(x) <= 0.036 && y >= -0.098 && y <= -0.067 && z >= 0.025;
          if (isLip) movedLip++;
          else movedCheek++;
        }
      }
      console.log(`MEASURED B5953(3)(c) ${tier}: movedLip=${movedLip}, movedCheek=${movedCheek}`);
      expect(movedCheek).toBe(0);
    });

    it(`${tier}: (3)(b) max neighbour travel step at smile and laugh_peak <= ae31794f1's own largest`, () => {
      for (const [label, w] of [["smile", W_SMILE], ["laugh_peak", W_LAUGH]] as const) {
        const bRes = maxNeighbourStep(base, w, zEdges);
        const cRes = maxNeighbourStep(cur, w, zEdges);
        console.log(
          `MEASURED B5953(3)(b) ${tier} ${label}: 3D=${cRes.max3d.toFixed(2)}mm (bar <= ${bRes.max3d.toFixed(2)}mm, pair=${cRes.pair3d}), ` +
          `Y=${cRes.maxY.toFixed(2)}mm (bar <= ${bRes.maxY.toFixed(2)}mm, pair=${cRes.pairY})`,
        );
        expect(cRes.max3d).toBeLessThanOrEqual(bRes.max3d + 1e-3);
        expect(cRes.maxY).toBeLessThanOrEqual(bRes.maxY + 1e-3);
      }
    });
  }
});
