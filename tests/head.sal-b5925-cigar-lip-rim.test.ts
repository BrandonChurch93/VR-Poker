import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B5925 (10:11 AM MT, Dec 10): Trial of a lip rim around Sal's cigar made from existing head points
// (0 new points, 0 new triangles), film and rough, over ae31794f1.
//
// Bars named by the lead (B5925 (3)):
//   - At rest with clench (sal_cigarClench=1.0) and at laugh peak (F1.03 f124), both tiers:
//       * skin (_PART == 0) points inside the cigar = 0
//       * deepest crossing of a skin (_PART == 0) triangle into the cigar <= 1.0 mm
//       * span of the meeting line along the cigar measured and printed (no bar yet)
//   - Counts & bytes:
//       * 0 new points, 0 new triangles vs ae31794f1
//       * rough <= 3,397,200 B, <= 14,000 total triangles, <= 8,000 head vertices
//       * film <= 9,500,000 B
//   - Invariants:
//       * cigar geometry, translation, extras.rideM, and textures unmoved vs ae31794f1
//       * 7 protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} unmoved
//       * _PART 1..5 unmoved (rest and all morph targets)
//       * no skin point away from the mouth's corner (outside corner box) moves

const ROOT = process.cwd();
const BASE_REV = "ae31794f1";
const PROTECTED_ROUGH = new Set([3778, 3779, 3799, 3806, 3760, 3891, 3734]);

const W_REST_CLENCH: Record<string, number> = { sal_cigarClench: 1.0 };
const W_LAUGH_PEAK: Record<string, number> = {
  eyeLookDownLeft: 0.038,
  eyeLookInLeft: 0.034,
  eyeLookDownRight: 0.038,
  eyeLookOutRight: 0.032,
  jawOpen: 0.3,
  mouthSmileLeft: 0.78,
  mouthSmileRight: 0.78,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  mouthLowerDownLeft: 0.08,
  mouthLowerDownRight: 0.08,
  mouthUpperUpLeft: 0.12,
  mouthUpperUpRight: 0.12,
  browInnerUp: 0.12,
  browOuterUpLeft: 0.52,
  browOuterUpRight: 0.11,
  cheekSquintLeft: 0.6,
  cheekSquintRight: 0.6,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  sal_cigarClench: 1.0,
  sal_laughUpperLip: 0.9949375,
  sal_laughLowerRow: 1.0,
};

type GltfJson = {
  nodes: Array<{ name?: string; mesh?: number; children?: number[]; translation?: number[]; extras?: Record<string, unknown> }>;
  meshes: Array<{
    name?: string;
    extras?: { targetNames?: string[] };
    primitives: Array<{ attributes: Record<string, number>; indices: number; material: number; targets?: Array<Record<string, number>> }>;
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

function parseGlb(buf: Buffer): { gltf: GltfJson; bin: Buffer } {
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as GltfJson;
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  return { gltf, bin };
}

function readTyped(bin: Buffer, off: number, comp: number, n: number): Float32Array | Uint32Array | Uint16Array | Uint8Array {
  const ab = bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + n * (comp === 5126 || comp === 5125 ? 4 : comp === 5123 ? 2 : 1));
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
    const src = readTyped(bin, off, a.componentType, a.count * cn);
    out.set(src);
  }
  if (a.sparse) {
    const sp = a.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const ii = readTyped(bin, ioff, sp.indices.componentType, sp.count);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vv = readTyped(bin, voff, a.componentType, sp.count * cn);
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
  const off = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const src = readTyped(bin, off, a.componentType, a.count);
  const out = new Uint32Array(a.count);
  for (let i = 0; i < a.count; i++) out[i] = src[i];
  return out;
}

function loadTier(tier: "film" | "rough", rev?: string) {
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
  const cnode = gltf.nodes.find((n) => n.name === "cigar")!;
  const ctrans0 = (cnode.translation ?? [0, 0, 0]) as [number, number, number];
  const rideM = ((cnode.extras?.rideM as Record<string, [number, number, number]>) ?? {});
  const cMeshIds: number[] = [];
  if (cnode.mesh !== undefined) cMeshIds.push(cnode.mesh);
  for (const ci of cnode.children ?? []) {
    if (gltf.nodes[ci].mesh !== undefined) cMeshIds.push(gltf.nodes[ci].mesh!);
  }
  const cVerts: number[] = [];
  for (const mi of cMeshIds) {
    for (const pr of gltf.meshes[mi].primitives) {
      const vp = readAccFloat(gltf, bin, pr.attributes.POSITION);
      for (let i = 0; i < vp.length; i++) cVerts.push(vp[i]);
    }
  }
  const cposLocal = new Float32Array(cVerts);
  const totalTris = gltf.meshes.reduce((acc, m) => acc + m.primitives.reduce((a, p) => a + gltf.accessors[p.indices].count / 3, 0), 0);
  return { bytes: buf.length, gltf, hm, hpos0, hidx, hpart, tnames, targets, ctrans0, rideM, cposLocal, totalTris };
}

function cigarFrame(cposLocal: Float32Array) {
  const n = cposLocal.length / 3;
  let mx = 0, my = 0, mz = 0;
  for (let i = 0; i < n; i++) {
    mx += cposLocal[3 * i];
    my += cposLocal[3 * i + 1];
    mz += cposLocal[3 * i + 2];
  }
  mx /= n; my /= n; mz /= n;
  // Power iteration for principal axis of cigar cylinder
  let ax = 1, ay = 0, az = 0;
  for (let it = 0; it < 20; it++) {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < n; i++) {
      const dx = cposLocal[3 * i] - mx;
      const dy = cposLocal[3 * i + 1] - my;
      const dz = cposLocal[3 * i + 2] - mz;
      const dot = dx * ax + dy * ay + dz * az;
      nx += dx * dot; ny += dy * dot; nz += dz * dot;
    }
    const len = Math.hypot(nx, ny, nz);
    ax = nx / len; ay = ny / len; az = nz / len;
  }
  if (ax < 0) { ax = -ax; ay = -ay; az = -az; }
  const sArr = new Float32Array(n);
  const rArr = new Float32Array(n);
  let sMin = Infinity, sMax = -Infinity;
  for (let i = 0; i < n; i++) {
    const dx = cposLocal[3 * i] - mx;
    const dy = cposLocal[3 * i + 1] - my;
    const dz = cposLocal[3 * i + 2] - mz;
    const s = dx * ax + dy * ay + dz * az;
    sArr[i] = s;
    rArr[i] = Math.hypot(dx - s * ax, dy - s * ay, dz - s * az);
    if (s < sMin) sMin = s;
    if (s > sMax) sMax = s;
  }
  // Precompute local median radius on 1 mm axial bins
  const nBins = Math.ceil((sMax - sMin) * 1000) + 1;
  const binRadii = new Float32Array(nBins);
  const globalMed = [...rArr].sort((a, b) => a - b)[Math.floor(n / 2)];
  for (let b = 0; b < nBins; b++) {
    const sCenter = sMin + b * 0.001;
    const near: number[] = [];
    for (let i = 0; i < n; i++) if (Math.abs(sArr[i] - sCenter) < 0.003) near.push(rArr[i]);
    near.sort((a, c) => a - c);
    binRadii[b] = near.length ? near[Math.floor(near.length / 2)] : globalMed;
  }
  return { mean: [mx, my, mz] as [number, number, number], axis: [ax, ay, az] as [number, number, number], sMin, sMax, binRadii };
}

function evalCrossing(
  tierData: ReturnType<typeof loadTier>,
  cf: ReturnType<typeof cigarFrame>,
  weights: Record<string, number>,
) {
  const nV = tierData.hpos0.length / 3;
  const hpos = new Float32Array(tierData.hpos0);
  for (const [nm, w] of Object.entries(weights)) {
    const t = tierData.targets.get(nm);
    if (t && w !== 0) {
      for (let i = 0; i < hpos.length; i++) hpos[i] += w * t[i];
    }
  }
  const ctrans = [...tierData.ctrans0] as [number, number, number];
  for (const [nm, w] of Object.entries(weights)) {
    const d = tierData.rideM[nm];
    if (d && w !== 0) {
      ctrans[0] += w * d[0];
      ctrans[1] += w * d[1];
      ctrans[2] += w * d[2];
    }
  }
  const cx = cf.mean[0] + ctrans[0];
  const cy = cf.mean[1] + ctrans[1];
  const cz = cf.mean[2] + ctrans[2];
  const [ax, ay, az] = cf.axis;

  const localPen = (px: number, py: number, pz: number): { penMm: number; sMm: number } | null => {
    const dx = px - cx, dy = py - cy, dz = pz - cz;
    const s = dx * ax + dy * ay + dz * az;
    if (s < cf.sMin || s > cf.sMax) return null;
    const r = Math.hypot(dx - s * ax, dy - s * ay, dz - s * az);
    const bin = Math.max(0, Math.min(cf.binRadii.length - 1, Math.round((s - cf.sMin) * 1000)));
    return { penMm: (cf.binRadii[bin] - r) * 1000, sMm: (s - cf.sMin) * 1000 };
  };

  let vertsInside = 0;
  let maxVertPenMm = 0;
  let meetMinS = Infinity, meetMaxS = -Infinity;
  for (let i = 0; i < nV; i++) {
    if (tierData.hpart[i] !== 0) continue;
    const res = localPen(hpos[3 * i], hpos[3 * i + 1], hpos[3 * i + 2]);
    if (!res) continue;
    if (res.penMm > 0) {
      vertsInside++;
      if (res.penMm > maxVertPenMm) maxVertPenMm = res.penMm;
    }
    if (res.penMm > -1.5) {
      if (res.sMm < meetMinS) meetMinS = res.sMm;
      if (res.sMm > meetMaxS) meetMaxS = res.sMm;
    }
  }

  // Also sample every skin triangle (vertices + 3 edge midpoints + centroid) for deepest triangle penetration into cigar
  let maxTriPenMm = maxVertPenMm;
  const nT = tierData.hidx.length / 3;
  const samples = [
    [0.5, 0.5, 0.0],
    [0.5, 0.0, 0.5],
    [0.0, 0.5, 0.5],
    [1 / 3, 1 / 3, 1 / 3],
  ];
  for (let t = 0; t < nT; t++) {
    const i0 = tierData.hidx[3 * t];
    const i1 = tierData.hidx[3 * t + 1];
    const i2 = tierData.hidx[3 * t + 2];
    if (tierData.hpart[i0] !== 0 && tierData.hpart[i1] !== 0 && tierData.hpart[i2] !== 0) continue;
    for (const [b0, b1, b2] of samples) {
      const px = b0 * hpos[3 * i0] + b1 * hpos[3 * i1] + b2 * hpos[3 * i2];
      const py = b0 * hpos[3 * i0 + 1] + b1 * hpos[3 * i1 + 1] + b2 * hpos[3 * i2 + 1];
      const pz = b0 * hpos[3 * i0 + 2] + b1 * hpos[3 * i1 + 2] + b2 * hpos[3 * i2 + 2];
      const res = localPen(px, py, pz);
      if (res && res.penMm > maxTriPenMm) maxTriPenMm = res.penMm;
    }
  }
  const spanMm = meetMaxS > meetMinS ? meetMaxS - meetMinS : 0;
  return { vertsInside, maxVertPenMm, maxTriPenMm, meetMinS, meetMaxS, spanMm };
}

describe("B5925: Sal lip rim around cigar (0 new verts/tris, film & rough)", () => {
  for (const tier of ["film", "rough"] as const) {
    const cur = loadTier(tier);
    const base = loadTier(tier, BASE_REV);
    const cf = cigarFrame(cur.cposLocal);

    it(`${tier}: 0 new points, 0 new triangles, and byte/geometry budgets held`, () => {
      expect(cur.hpos0.length).toBe(base.hpos0.length);
      expect(cur.hidx.length).toBe(base.hidx.length);
      expect(cur.totalTris).toBe(base.totalTris);
      if (tier === "rough") {
        expect(cur.bytes).toBeLessThanOrEqual(3_397_200);
        expect(cur.totalTris).toBeLessThanOrEqual(14_000);
        expect(cur.hpos0.length / 3).toBeLessThanOrEqual(8_000);
      } else {
        expect(cur.bytes).toBeLessThanOrEqual(9_500_000);
      }
    });

    it(`${tier}: cigar place, rideM, _PART 1..5, protected rough verts, and far skin unmoved`, () => {
      expect(cur.ctrans0).toEqual(base.ctrans0);
      expect(cur.rideM).toEqual(base.rideM);
      expect(cur.cposLocal.length).toBe(base.cposLocal.length);
      for (let i = 0; i < cur.cposLocal.length; i++) {
        expect(cur.cposLocal[i]).toBe(base.cposLocal[i]);
      }
      const nV = cur.hpos0.length / 3;
      const checkUnmoved = (v: number) => {
        const dRest = Math.hypot(
          cur.hpos0[3 * v] - base.hpos0[3 * v],
          cur.hpos0[3 * v + 1] - base.hpos0[3 * v + 1],
          cur.hpos0[3 * v + 2] - base.hpos0[3 * v + 2],
        );
        expect(dRest).toBe(0);
      };
      for (let v = 0; v < nV; v++) {
        if (cur.hpart[v] !== 0) checkUnmoved(v);
        if (tier === "rough" && PROTECTED_ROUGH.has(v)) checkUnmoved(v);
        // Far from mouth corner (x < 0.000 m is right half of face; y > -0.045 m is above nose/upper lip; y < -0.115 m is below chin)
        const bx = base.hpos0[3 * v], by = base.hpos0[3 * v + 1];
        if (cur.hpart[v] === 0 && (bx < 0.0 || by > -0.045 || by < -0.115)) {
          checkUnmoved(v);
        }
      }
    });

    for (const [poseName, weights] of [
      ["rest_clench", W_REST_CLENCH],
      ["laugh_peak", W_LAUGH_PEAK],
    ] as const) {
      it(`${tier} ${poseName}: 0 skin points inside cigar and deepest skin-triangle crossing <= 1.0 mm`, () => {
        const r = evalCrossing(cur, cf, weights);
        console.log(
          `MEASURED B5925 ${tier} ${poseName}: vertsInside=${r.vertsInside}, maxVertPen=${r.maxVertPenMm.toFixed(2)}mm, maxTriPen=${r.maxTriPenMm.toFixed(2)}mm, meetSpan=[${r.meetMinS.toFixed(1)}, ${r.meetMaxS.toFixed(1)}]mm (${r.spanMm.toFixed(1)}mm)`,
        );
        expect(r.vertsInside, `${tier} ${poseName} skin points inside cigar`).toBe(0);
        expect(r.maxTriPenMm, `${tier} ${poseName} deepest skin-triangle crossing (mm)`).toBeLessThanOrEqual(1.0);
      });
    }
  }
});
