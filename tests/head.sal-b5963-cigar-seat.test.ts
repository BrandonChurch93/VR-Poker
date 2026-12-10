import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B5963 (1:20 PM MT, Dec 10): Sal cigar seat (+Z node move + sal_cigarClench remake) bars over ae31794f1.
// Reads base ae31794f1 strictly via `git cat-file blob` (never scratch paths).

const ROOT = process.cwd();
const BASE_REV = "ae31794f1";
const PROTECTED_ROUGH = [3778, 3779, 3799, 3806, 3760, 3891, 3734];
const LIMITS = { film: 9_500_000, rough: 3_397_200 } as const;

const W_REST: Record<string, number> = {
  eyeLookInLeft: 0.08552324861299636,
  eyeLookUpLeft: 0.24541049838408602,
  eyeLookInRight: 0.08185234886926906,
  eyeLookUpRight: 0.24541049838408602,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  browInnerUp: 0.12,
  browOuterUpLeft: 0.52,
  browOuterUpRight: 0.11,
  cheekSquintLeft: 0.6,
  cheekSquintRight: 0.6,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  sal_cigarClench: 1,
};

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

const W_AA: Record<string, number> = { viseme_aa: 1, sal_cigarClench: 1 };
const W_JAW: Record<string, number> = { jawOpen: 1, sal_cigarClench: 1 };

const EYE_SEAT: [number, number, number] = [0, -0.02, 0.9];
const EYE_FRONT: [number, number, number] = [0, -0.08, 10.0];

type GltfJson = {
  nodes: Array<{ name?: string; mesh?: number; children?: number[]; translation?: number[]; extras?: { rideM?: Record<string, number[]> } }>;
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
    out.set(readTyped(bin, (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), a.componentType, a.count * cn));
  }
  if (a.sparse) {
    const sp = a.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ii = readTyped(bin, (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0), sp.indices.componentType, sp.count);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const vv = readTyped(bin, (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0), a.componentType, sp.count * cn);
    for (let k = 0; k < sp.count; k++) {
      for (let c = 0; c < cn; c++) out[ii[k] * cn + c] = vv[k * cn + c];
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
  const cnode = gltf.nodes.find((n) => n.name === "cigar")!;
  const ctrans = (cnode.translation ?? [0, 0, 0]).slice();
  const rideM = cnode.extras?.rideM ?? {};
  const cmids: number[] = [];
  if (cnode.mesh !== undefined) cmids.push(cnode.mesh);
  for (const ci of cnode.children ?? []) {
    if (gltf.nodes[ci].mesh !== undefined) cmids.push(gltf.nodes[ci].mesh!);
  }
  const cpts: number[] = [];
  for (const mi of cmids) {
    for (const p of gltf.meshes[mi].primitives) {
      const a = readAccFloat(gltf, bin, p.attributes.POSITION);
      for (let i = 0; i < a.length; i++) cpts.push(a[i]);
    }
  }
  // Axis via power iteration on covariance of cigar vertices
  const nc = cpts.length / 3;
  const mean = [0, 0, 0];
  for (let i = 0; i < nc; i++) {
    mean[0] += cpts[3 * i];
    mean[1] += cpts[3 * i + 1];
    mean[2] += cpts[3 * i + 2];
  }
  mean[0] /= nc; mean[1] /= nc; mean[2] /= nc;
  const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < nc; i++) {
    const dx = cpts[3 * i] - mean[0], dy = cpts[3 * i + 1] - mean[1], dz = cpts[3 * i + 2] - mean[2];
    const v = [dx, dy, dz];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cov[r][c] += v[r] * v[c];
  }
  let axis = [0.78, -0.12, 0.61];
  for (let it = 0; it < 30; it++) {
    const nxt = [
      cov[0][0] * axis[0] + cov[0][1] * axis[1] + cov[0][2] * axis[2],
      cov[1][0] * axis[0] + cov[1][1] * axis[1] + cov[1][2] * axis[2],
      cov[2][0] * axis[0] + cov[2][1] * axis[1] + cov[2][2] * axis[2],
    ];
    const ln = Math.hypot(nxt[0], nxt[1], nxt[2]);
    axis = [nxt[0] / ln, nxt[1] / ln, nxt[2] / ln];
  }
  if (axis[2] < 0) axis = [-axis[0], -axis[1], -axis[2]];
  const rs: number[] = [];
  let sMin = Infinity, sMax = -Infinity;
  for (let i = 0; i < nc; i++) {
    const dx = cpts[3 * i] - mean[0], dy = cpts[3 * i + 1] - mean[1], dz = cpts[3 * i + 2] - mean[2];
    const s = dx * axis[0] + dy * axis[1] + dz * axis[2];
    if (s < sMin) sMin = s;
    if (s > sMax) sMax = s;
    const px = dx - s * axis[0], py = dy - s * axis[1], pz = dz - s * axis[2];
    rs.push(Math.hypot(px, py, pz));
  }
  rs.sort((a, b) => a - b);
  const rMed = rs[Math.floor(rs.length / 2)];
  const cigarLen = sMax - sMin;
  const nearLocal = [mean[0] + sMin * axis[0], mean[1] + sMin * axis[1], mean[2] + sMin * axis[2]];
  const farLocal = [mean[0] + sMax * axis[0], mean[1] + sMax * axis[1], mean[2] + sMax * axis[2]];
  return { bytes: buf.length, hpos0, hidx, hpart, tnames, targets, ctrans, rideM, axis, rMed, cigarLen, nearLocal, farLocal };
}

function poseVerts(head: ReturnType<typeof loadHead>, weights: Record<string, number>) {
  const P = new Float64Array(head.hpos0.length);
  for (let i = 0; i < P.length; i++) P[i] = head.hpos0[i];
  for (const [nm, w] of Object.entries(weights)) {
    const t = head.targets.get(nm);
    if (!t || w === 0) continue;
    for (let i = 0; i < P.length; i++) P[i] += w * t[i];
  }
  const ct = head.ctrans.slice();
  for (const [nm, w] of Object.entries(weights)) {
    const rm = head.rideM[nm];
    if (!rm || w === 0) continue;
    ct[0] += w * rm[0]; ct[1] += w * rm[1]; ct[2] += w * rm[2];
  }
  const orig = [head.nearLocal[0] + ct[0], head.nearLocal[1] + ct[1], head.nearLocal[2] + ct[2]];
  const far = [head.farLocal[0] + ct[0], head.farLocal[1] + ct[1], head.farLocal[2] + ct[2]];
  return { P, orig, far };
}

function countSeenPiercingTris(
  head: ReturnType<typeof loadHead>,
  weights: Record<string, number>,
  eye: [number, number, number],
) {
  const { P, orig } = poseVerts(head, weights);
  const [ax, ay, az] = head.axis;
  const rLim = head.rMed - 1e-4;
  let seenTris = 0;
  for (let t = 0; t < head.hidx.length; t += 3) {
    const a = head.hidx[t], b = head.hidx[t + 1], c = head.hidx[t + 2];
    if (head.hpart[a] !== 0 || head.hpart[b] !== 0 || head.hpart[c] !== 0) continue;
    const x0 = P[3 * a], y0 = P[3 * a + 1], z0 = P[3 * a + 2];
    const x1 = P[3 * b], y1 = P[3 * b + 1], z1 = P[3 * b + 2];
    const x2 = P[3 * c], y2 = P[3 * c + 1], z2 = P[3 * c + 2];
    const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
    const rx = cx - orig[0], ry = cy - orig[1], rz = cz - orig[2];
    const s = rx * ax + ry * ay + rz * az;
    if (s < 0 || s > head.cigarLen) continue;
    const apx = orig[0] + s * ax, apy = orig[1] + s * ay, apz = orig[2] + s * az;
    const px = cx - apx, py = cy - apy, pz = cz - apz;
    if (Math.hypot(px, py, pz) >= rLim) continue;
    // Eye-facing half of cylinder
    if (px * (eye[0] - apx) + py * (eye[1] - apy) + pz * (eye[2] - apz) <= 0) continue;
    // Front-facing triangle normal
    const e1x = x1 - x0, e1y = y1 - y0, e1z = z1 - z0;
    const e2x = x2 - x0, e2y = y2 - y0, e2z = z2 - z0;
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    if (nx * (eye[0] - cx) + ny * (eye[1] - cy) + nz * (eye[2] - cz) <= 0) continue;
    seenTris++;
  }
  return seenTris;
}

describe("B5963: Sal cigar seat (+Z move + sal_cigarClench remake)", () => {
  for (const tier of ["rough", "film"] as const) {
    const cur = loadHead(tier);
    const base = loadHead(tier, BASE_REV);
    const nV = cur.hpos0.length / 3;

    it(`${tier}: Bar 1 (side) cigar near end 0.67 D to 0.97 D behind lips front plane; length & width untouched`, () => {
      expect(Math.abs(cur.cigarLen - base.cigarLen)).toBeLessThan(1e-4);
      expect(Math.abs(cur.rMed - base.rMed)).toBeLessThan(1e-4);
      const { P, orig, far } = poseVerts(cur, W_REST);
      let zLipFront = -Infinity;
      for (let i = 0; i < nV; i++) {
        if (cur.hpart[i] !== 0) continue;
        const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2];
        if (Math.abs(x) <= 0.015 && y >= -0.095 && y <= -0.068 && z > zLipFront) zLipFront = z;
      }
      const D = 2 * cur.rMed;
      const nearD = (zLipFront - orig[2]) / D;
      const farD = (far[2] - zLipFront) / D;
      console.log(`MEASURED B5963 Bar1-side ${tier}: nearBehind=${nearD.toFixed(2)}D (bar [0.67,0.97]D, copy 0.82D), farInFront=${farD.toFixed(2)}D (copy 2.54D, no bar)`);
      expect(nearD).toBeGreaterThanOrEqual(0.67);
      expect(nearD).toBeLessThanOrEqual(0.97);
    });

    it(`${tier}: Bar 2 (lips at rest) >= 5.0 mm thick and >= 10.0 mm along shaft over & under shaft`, () => {
      const { P, orig } = poseVerts(cur, W_REST);
      const [ax, ay, az] = cur.axis;
      let upYMin = Infinity, upYMax = -Infinity, upSMin = Infinity, upSMax = -Infinity;
      let loYMin = Infinity, loYMax = -Infinity, loSMin = Infinity, loSMax = -Infinity;
      for (let i = 0; i < nV; i++) {
        if (cur.hpart[i] !== 0) continue;
        // Restrict to lip zone
        const x0 = cur.hpos0[3 * i], y0 = cur.hpos0[3 * i + 1], z0 = cur.hpos0[3 * i + 2];
        if (Math.abs(x0) > 0.036 || y0 < -0.098 || y0 > -0.067 || z0 < 0.025) continue;
        const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2];
        const rx = x - orig[0], ry = y - orig[1], rz = z - orig[2];
        const s = rx * ax + ry * ay + rz * az;
        if (s < 0 || s > cur.cigarLen) continue;
        const apx = orig[0] + s * ax, apy = orig[1] + s * ay, apz = orig[2] + s * az;
        const r = Math.hypot(x - apx, y - apy, z - apz);
        // Must sit outside shaft (not piercing) and horizontally over/under shaft cross-section
        if (r < cur.rMed - 0.0005) continue;
        if (Math.abs(x - apx) > cur.rMed + 0.003) continue;
        if (z < apz - 0.006) continue;
        if (y > apy + cur.rMed * 0.5 && y0 >= -0.080) {
          if (y < upYMin) upYMin = y;
          if (y > upYMax) upYMax = y;
          if (s < upSMin) upSMin = s;
          if (s > upSMax) upSMax = s;
        }
        if (y < apy - cur.rMed * 0.5 && y0 < -0.080) {
          if (y < loYMin) loYMin = y;
          if (y > loYMax) loYMax = y;
          if (s < loSMin) loSMin = s;
          if (s > loSMax) loSMax = s;
        }
      }
      const upThick = upYMax > upYMin ? (upYMax - upYMin) * 1000 : 0;
      const upSpan = upSMax > upSMin ? (upSMax - upSMin) * 1000 : 0;
      const loThick = loYMax > loYMin ? (loYMax - loYMin) * 1000 : 0;
      const loSpan = loSMax > loSMin ? (loSMax - loSMin) * 1000 : 0;
      console.log(
        `MEASURED B5963 Bar2-lips ${tier}: upper=${upThick.toFixed(1)}mm thick x ${upSpan.toFixed(1)}mm along shaft | ` +
        `lower=${loThick.toFixed(1)}mm thick x ${loSpan.toFixed(1)}mm along shaft (bar >= 5.0mm x 10.0mm)`,
      );
      expect(upThick).toBeGreaterThanOrEqual(5.0);
      expect(upSpan).toBeGreaterThanOrEqual(10.0);
      expect(loThick).toBeGreaterThanOrEqual(5.0);
      expect(loSpan).toBeGreaterThanOrEqual(10.0);
    });

    it(`${tier}: Bar 3 (seen skin tris piercing exterior of shaft) 0 at rest, <= base at smile/laugh/viseme_aa/jawOpen`, () => {
      for (const [ename, eye] of [["seat", EYE_SEAT], ["front", EYE_FRONT]] as const) {
        const restCur = countSeenPiercingTris(cur, W_REST, eye);
        console.log(`MEASURED B5963 Bar3 ${tier} ${ename} rest: ${restCur} (bar 0)`);
        expect(restCur, `${tier} ${ename} rest`).toBe(0);
        for (const [plabel, w] of [["smile", W_SMILE], ["laugh", W_LAUGH], ["viseme_aa", W_AA], ["jawOpen", W_JAW]] as const) {
          const bCnt = countSeenPiercingTris(base, w, eye);
          const cCnt = countSeenPiercingTris(cur, w, eye);
          console.log(`MEASURED B5963 Bar3 ${tier} ${ename} ${plabel}: ${cCnt} (bar <= base ${bCnt})`);
          expect(cCnt, `${tier} ${ename} ${plabel}`).toBeLessThanOrEqual(bCnt);
        }
      }
    });

    it(`${tier}: Bar 4 invariants (hpos0, non-clench targets, budgets, protected verts, _PART 1..5, neighbour step)`, () => {
      expect(cur.hpos0.length).toBe(base.hpos0.length);
      expect(cur.hidx.length).toBe(base.hidx.length);
      expect(cur.bytes).toBeLessThanOrEqual(LIMITS[tier]);
      expect(Buffer.from(cur.hpos0.buffer, cur.hpos0.byteOffset, cur.hpos0.byteLength).equals(
        Buffer.from(base.hpos0.buffer, base.hpos0.byteOffset, base.hpos0.byteLength),
      )).toBe(true);
      expect(cur.tnames).toEqual(base.tnames);
      for (const nm of cur.tnames) {
        if (nm === "sal_cigarClench") continue;
        const a = cur.targets.get(nm)!, b = base.targets.get(nm)!;
        expect(Buffer.from(a.buffer, a.byteOffset, a.byteLength).equals(
          Buffer.from(b.buffer, b.byteOffset, b.byteLength),
        ), `${tier} target ${nm}`).toBe(true);
      }
      const c1 = cur.targets.get("sal_cigarClench")!;
      const c0 = base.targets.get("sal_cigarClench")!;
      for (let i = 0; i < nV; i++) {
        if (cur.hpart[i] !== 0) {
          expect(c1[3 * i]).toBe(c0[3 * i]);
          expect(c1[3 * i + 1]).toBe(c0[3 * i + 1]);
          expect(c1[3 * i + 2]).toBe(c0[3 * i + 2]);
        }
      }
      if (tier === "rough") {
        for (const pv of PROTECTED_ROUGH) {
          expect(c1[3 * pv]).toBe(c0[3 * pv]);
          expect(c1[3 * pv + 1]).toBe(c0[3 * pv + 1]);
          expect(c1[3 * pv + 2]).toBe(c0[3 * pv + 2]);
        }
      }
      // Neighbour step bar in lower-lip/cigar zone at smile and laugh
      const inZone = new Uint8Array(nV);
      for (let i = 0; i < nV; i++) {
        if (cur.hpart[i] !== 0) continue;
        const x = cur.hpos0[3 * i], y = cur.hpos0[3 * i + 1], z = cur.hpos0[3 * i + 2];
        if (x >= 0.012 && x <= 0.046 && y >= -0.100 && y <= -0.076 && z >= 0.025) inZone[i] = 1;
      }
      const edges: Array<[number, number]> = [];
      const seen = new Set<string>();
      for (let t = 0; t < cur.hidx.length; t += 3) {
        const a = cur.hidx[t], b = cur.hidx[t + 1], c = cur.hidx[t + 2];
        for (const [u0, v0] of [[a, b], [b, c], [c, a]]) {
          if (!inZone[u0] || !inZone[v0]) continue;
          const u = Math.min(u0, v0), v = Math.max(u0, v0);
          const k = `${u},${v}`;
          if (!seen.has(k)) { seen.add(k); edges.push([u, v]); }
        }
      }
      const maxStep = (h: ReturnType<typeof loadHead>, w: Record<string, number>) => {
        const tr = new Float64Array(nV * 3);
        for (const [nm, val] of Object.entries(w)) {
          const t = h.targets.get(nm);
          if (!t || val === 0) continue;
          for (let i = 0; i < tr.length; i++) tr[i] += val * t[i];
        }
        let m3 = 0, my = 0;
        for (const [u, v] of edges) {
          const dx = (tr[3 * u] - tr[3 * v]) * 1000;
          const dy = (tr[3 * u + 1] - tr[3 * v + 1]) * 1000;
          const dz = (tr[3 * u + 2] - tr[3 * v + 2]) * 1000;
          m3 = Math.max(m3, Math.hypot(dx, dy, dz));
          my = Math.max(my, Math.abs(dy));
        }
        return { m3, my };
      };
      for (const [label, w] of [["smile", W_SMILE], ["laugh", W_LAUGH]] as const) {
        const bS = maxStep(base, w);
        const cS = maxStep(cur, w);
        console.log(`MEASURED B5963 Bar4-step ${tier} ${label}: 3D=${cS.m3.toFixed(2)}/${bS.m3.toFixed(2)}mm, Y=${cS.my.toFixed(2)}/${bS.my.toFixed(2)}mm`);
        expect(cS.m3).toBeLessThanOrEqual(bS.m3 + 1e-3);
        expect(cS.my).toBeLessThanOrEqual(bS.my + 1e-3);
      }
    });
  }
});
