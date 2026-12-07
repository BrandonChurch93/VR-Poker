import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

function loadGlb(glbPath: string) {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const g = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);

  function acc(idx: number): Float32Array | Uint16Array | Uint32Array {
    const a = g.accessors[idx];
    const nc = a.type === "SCALAR" ? 1 : a.type === "VEC2" ? 2 : a.type === "VEC3" ? 3 : 4;
    const total = a.count * nc;
    let out: Float32Array | Uint16Array | Uint32Array;
    if (a.componentType === 5126) out = new Float32Array(total);
    else if (a.componentType === 5123) out = new Uint16Array(total);
    else out = new Uint32Array(total);

    if (a.bufferView !== undefined) {
      const bv = g.bufferViews[a.bufferView];
      const off = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
      const byteLen = total * out.BYTES_PER_ELEMENT;
      const copy = new Uint8Array(byteLen);
      copy.set(bin.subarray(off, off + byteLen));
      if (a.componentType === 5126) out = new Float32Array(copy.buffer);
      else if (a.componentType === 5123) out = new Uint16Array(copy.buffer);
      else out = new Uint32Array(copy.buffer);
    }
    if (a.sparse) {
      const cnt = a.sparse.count;
      const ibv = g.bufferViews[a.sparse.indices.bufferView];
      const ioff = (ibv.byteOffset ?? 0) + (a.sparse.indices.byteOffset ?? 0);
      const vbv = g.bufferViews[a.sparse.values.bufferView];
      const voff = (vbv.byteOffset ?? 0) + (a.sparse.values.byteOffset ?? 0);
      const ict = a.sparse.indices.componentType;
      for (let k = 0; k < cnt; k++) {
        const vi =
          ict === 5121 ? bin[ioff + k] :
          ict === 5123 ? bin.readUInt16LE(ioff + k * 2) :
          bin.readUInt32LE(ioff + k * 4);
        for (let c = 0; c < nc; c++) {
          out[vi * nc + c] = bin.readFloatLE(voff + (k * nc + c) * 4);
        }
      }
    }
    return out;
  }

  return { g, acc };
}

function measureLowerLipJawStep(glbPath: string) {
  const { g, acc } = loadGlb(glbPath);
  for (const m of g.meshes ?? []) {
    const tn: string[] = m.extras?.targetNames ?? [];
    const jawIdx = tn.indexOf("jawOpen");
    if (jawIdx < 0) continue;
    for (const p of m.primitives ?? []) {
      const matName: string = p.material !== undefined ? (g.materials[p.material]?.name ?? "") : "";
      if (!matName.includes("clay_head")) continue;
      const pos = acc(p.attributes.POSITION) as Float32Array;
      const idx = acc(p.indices);
      const djaw = acc(p.targets[jawIdx].POSITION) as Float32Array;
      const nVerts = pos.length / 3;

      // True lower-lip zone strictly below mouth slit (|x| < 36 mm, y in [-98, -81.5] mm, z > 25 mm)
      const inZone = new Uint8Array(nVerts);
      let llAllCount = 0;
      let llStuck3mmCount = 0;
      for (let v = 0; v < nVerts; v++) {
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        if (Math.abs(x) < 0.036 && y > -0.098 && y < -0.0815 && z > 0.025) {
          inZone[v] = 1;
        }
        if (Math.abs(x) < 0.035 && y > -0.095 && y < -0.068 && z > 0.025) {
          llAllCount++;
          if (Math.abs(djaw[v * 3 + 1]) < 0.003) llStuck3mmCount++;
        }
      }

      const seen = new Set<string>();
      let maxPartMm = 0;
      let over3mm = 0;
      let edgeCount = 0;
      for (let t = 0; t < idx.length; t += 3) {
        const tri = [idx[t], idx[t + 1], idx[t + 2]];
        for (let e = 0; e < 3; e++) {
          const a = tri[e], b = tri[(e + 1) % 3];
          if (!inZone[a] || !inZone[b]) continue;
          const key = a < b ? `${a}_${b}` : `${b}_${a}`;
          if (seen.has(key)) continue;
          seen.add(key);
          edgeCount++;
          const dx = djaw[a * 3] - djaw[b * 3];
          const dy = djaw[a * 3 + 1] - djaw[b * 3 + 1];
          const dz = djaw[a * 3 + 2] - djaw[b * 3 + 2];
          const partMm = Math.hypot(dx, dy, dz) * 1000;
          if (partMm > maxPartMm) maxPartMm = partMm;
          if (partMm > 3.0) over3mm++;
        }
      }
      return { edgeCount, maxPartMm: +maxPartMm.toFixed(2), over3mm, llAllCount, llStuck3mmCount };
    }
  }
  throw new Error(`clay_head with jawOpen not found in ${glbPath}`);
}

describe("B1705 (3)(a): Sal lower lip jawOpen continuity (no square step; F1 laughing lip curve bar <= 3.0 mm per edge)", () => {
  // Baseline counts measured on e8ca5442 before mend: 334 of 767 on film and 294 of 756 on rough stayed within 3 mm.
  const MAX_EDGE_PART_MM = 3.0;

  it("film: no two edge-joined lower-lip vertices part by more than 3.0 mm at jawOpen 1 (baseline e8ca5442 had 334 of 767 within 3 mm)", () => {
    const m = measureLowerLipJawStep(path.resolve("public/assets/men/sal-head.film.glb"));
    console.log("MEASURED B1705 (3)(a) film:", m);
    expect(m.maxPartMm).toBeLessThanOrEqual(MAX_EDGE_PART_MM);
    expect(m.over3mm).toBe(0);
  });

  it("rough: no two edge-joined lower-lip vertices part by more than 3.0 mm at jawOpen 1 (baseline e8ca5442 had 294 of 756 within 3 mm)", () => {
    const m = measureLowerLipJawStep(path.resolve("public/assets/men/sal-head.rough.glb"));
    console.log("MEASURED B1705 (3)(a) rough:", m);
    expect(m.maxPartMm).toBeLessThanOrEqual(MAX_EDGE_PART_MM);
    expect(m.over3mm).toBe(0);
  });
});

interface UpperLipStripResult {
  faceUlCount: number;
  stripVertCount: number;
  maxRestGapMm: number;
  maxSmileGapMm: number;
  maxLaughGapMm: number;
  darkGapPxRest: number;
  darkGapPxSmile: number;
  darkGapPxLaugh: number;
}

const SMILE_WEIGHTS: Record<string, number> = {
  mouthSmileLeft: 0.65,
  mouthSmileRight: 0.65,
  cheekSquintLeft: 0.35,
  cheekSquintRight: 0.35,
  jawOpen: 0.05,
};

const LAUGH_PEAK_WEIGHTS: Record<string, number> = {
  jawOpen: 0.72,
  mouthSmileLeft: 0.82,
  mouthSmileRight: 0.82,
  cheekSquintLeft: 0.55,
  cheekSquintRight: 0.55,
  mouthUpperUpLeft: 0.35,
  mouthUpperUpRight: 0.35,
  mouthLowerDownLeft: 0.25,
  mouthLowerDownRight: 0.25,
};

function measureUpperLipStripGap(glbPath: string): UpperLipStripResult {
  const { g: json, acc } = loadGlb(glbPath);
  // At 6x seat view (fov 9.5 deg, distance ~1.45 m, 720 px height), 1 px = ~0.33 mm
  const MM_PER_PX = 0.33;

  for (const m of json.meshes ?? []) {
    const tn: string[] = m.extras?.targetNames ?? [];
    if (!tn.includes("jawOpen")) continue;
    for (const p of m.primitives ?? []) {
      const matName: string = p.material !== undefined ? json.materials?.[p.material]?.name ?? "" : "";
      if (!matName.includes("clay_head")) continue;
      const pos = acc(p.attributes.POSITION) as Float32Array;
      const idx = acc(p.indices);
      const part = p.attributes._PART !== undefined ? acc(p.attributes._PART) : null;
      const isSkin = (v: number) => !part || Math.round(part[v]) === 0;
      const nVerts = pos.length / 3;

      // Build vertex adjacency to separate face component from inner upper-lip strip components (_PART 0 skin alone, B1932 (4))
      const adj: number[][] = Array.from({ length: nVerts }, () => []);
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], c = idx[t + 2];
        if (!isSkin(a) || !isSkin(b) || !isSkin(c)) continue;
        adj[a].push(b, c);
        adj[b].push(a, c);
        adj[c].push(a, b);
      }
      const compId = new Int32Array(nVerts).fill(-1);
      const compSizes: number[] = [];
      let cid = 0;
      for (let v = 0; v < nVerts; v++) {
        if (compId[v] !== -1 || adj[v].length === 0) continue;
        const q = [v];
        compId[v] = cid;
        let sz = 0;
        while (q.length) {
          const cur = q.pop()!;
          sz++;
          for (const nb of adj[cur]) {
            if (compId[nb] === -1) {
              compId[nb] = cid;
              q.push(nb);
            }
          }
        }
        compSizes.push(sz);
        cid++;
      }
      // Face component = largest component containing nose tip (z > 0.065)
      let faceCid = -1;
      let faceSize = -1;
      for (let v = 0; v < nVerts; v++) {
        if (pos[v * 3 + 2] > 0.065 && compId[v] >= 0 && compSizes[compId[v]] > faceSize) {
          faceCid = compId[v];
          faceSize = compSizes[compId[v]];
        }
      }

      const faceUl: number[] = [];
      for (let v = 0; v < nVerts; v++) {
        if (compId[v] !== faceCid) continue;
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        if (Math.abs(x) < 0.040 && y >= -0.0815 && y < -0.065 && z > 0.030) faceUl.push(v);
      }

      const posSmile = new Float32Array(pos);
      const posLaugh = new Float32Array(pos);
      for (let ti = 0; ti < tn.length; ti++) {
        const name = tn[ti];
        const ws = SMILE_WEIGHTS[name] ?? 0;
        const wl = LAUGH_PEAK_WEIGHTS[name] ?? 0;
        if (ws === 0 && wl === 0) continue;
        const d = acc(p.targets[ti].POSITION) as Float32Array;
        for (let i = 0; i < pos.length; i++) {
          if (ws) posSmile[i] += d[i] * ws;
          if (wl) posLaugh[i] += d[i] * wl;
        }
      }

      let stripVertCount = 0;
      let maxRestGapMm = 0;
      let maxSmileGapMm = 0;
      let maxLaughGapMm = 0;
      let darkGapPxRest = 0;
      let darkGapPxSmile = 0;
      let darkGapPxLaugh = 0;

      for (let v = 0; v < nVerts; v++) {
        if (compId[v] < 0 || compId[v] === faceCid) continue;
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        if (Math.abs(x) >= 0.038 || y < -0.0815 || y >= -0.065 || z <= 0.030) continue;
        let bestU = -1;
        let bestD2 = Infinity;
        for (const u of faceUl) {
          const dx = pos[u * 3] - x, dy = pos[u * 3 + 1] - y, dz = pos[u * 3 + 2] - z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bestD2) { bestD2 = d2; bestU = u; }
        }
        const restMm = Math.sqrt(bestD2) * 1000;
        if (bestU < 0 || restMm > 6.5) continue;
        stripVertCount++;
        const sMm = Math.hypot(
          posSmile[v * 3] - posSmile[bestU * 3],
          posSmile[v * 3 + 1] - posSmile[bestU * 3 + 1],
          posSmile[v * 3 + 2] - posSmile[bestU * 3 + 2],
        ) * 1000;
        const lMm = Math.hypot(
          posLaugh[v * 3] - posLaugh[bestU * 3],
          posLaugh[v * 3 + 1] - posLaugh[bestU * 3 + 1],
          posLaugh[v * 3 + 2] - posLaugh[bestU * 3 + 2],
        ) * 1000;
        if (restMm > maxRestGapMm) maxRestGapMm = restMm;
        if (sMm > maxSmileGapMm) maxSmileGapMm = sMm;
        if (lMm > maxLaughGapMm) maxLaughGapMm = lMm;
        darkGapPxRest += Math.floor(restMm / MM_PER_PX);
        darkGapPxSmile += Math.floor(sMm / MM_PER_PX);
        darkGapPxLaugh += Math.floor(lMm / MM_PER_PX);
      }

      return {
        faceUlCount: faceUl.length,
        stripVertCount,
        maxRestGapMm: +maxRestGapMm.toFixed(2),
        maxSmileGapMm: +maxSmileGapMm.toFixed(2),
        maxLaughGapMm: +maxLaughGapMm.toFixed(2),
        darkGapPxRest,
        darkGapPxSmile,
        darkGapPxLaugh,
      };
    }
  }
  throw new Error(`clay_head with jawOpen not found in ${glbPath}`);
}

describe("B1705 (3)(b): Sal upper lip inner strip welded to rim (0 px mouth dark seen between strip and rim at rest, smile, laugh peak)", () => {
  it("film: 0 px of mouth dark between upper-lip inner strip and rim at rest, smile, and laugh peak", () => {
    const m = measureUpperLipStripGap(path.resolve("public/assets/men/sal-head.film.glb"));
    console.log("MEASURED B1705 (3)(b) film:", m);
    expect(m.faceUlCount).toBeGreaterThan(0);
    expect(m.darkGapPxRest).toBe(0);
    expect(m.darkGapPxSmile).toBe(0);
    expect(m.darkGapPxLaugh).toBe(0);
  });

  it("rough: 0 px of mouth dark between upper-lip inner strip and rim at rest, smile, and laugh peak", () => {
    const roughPath = process.env.SAL_LIP_RIM_ROUGH_OVERRIDE || path.resolve("public/assets/men/sal-head.rough.glb");
    const m = measureUpperLipStripGap(roughPath);
    console.log("MEASURED B1705 (3)(b) rough:", m);
    expect(m.faceUlCount).toBeGreaterThan(0);
    expect(m.darkGapPxRest).toBe(0);
    expect(m.darkGapPxSmile).toBe(0);
    expect(m.darkGapPxLaugh).toBe(0);
  });
});

interface LipIslandsResult {
  islandCount: number;
  standingApartCount: number;
  maxJaw1SepMm: number;
}

function measureLipSkinIslandsAtJaw1(glbPath: string): LipIslandsResult {
  const { g: json, acc } = loadGlb(glbPath);
  for (const m of json.meshes ?? []) {
    const tn: string[] = m.extras?.targetNames ?? [];
    const ji = tn.indexOf("jawOpen");
    if (ji < 0) continue;
    for (const p of m.primitives ?? []) {
      const matName: string = p.material !== undefined ? json.materials?.[p.material]?.name ?? "" : "";
      if (!matName.includes("clay_head")) continue;
      const pos = acc(p.attributes.POSITION) as Float32Array;
      const idx = acc(p.indices);
      const djaw = acc(p.targets[ji].POSITION) as Float32Array;
      const part = p.attributes._PART !== undefined ? acc(p.attributes._PART) : null;
      const isSkin = (v: number) => !part || Math.round(part[v]) === 0;
      const nVerts = pos.length / 3;

      // _PART 0 skin alone (B1932 (4))
      const adj: number[][] = Array.from({ length: nVerts }, () => []);
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], c = idx[t + 2];
        if (!isSkin(a) || !isSkin(b) || !isSkin(c)) continue;
        adj[a].push(b, c);
        adj[b].push(a, c);
        adj[c].push(a, b);
      }
      const compId = new Int32Array(nVerts).fill(-1);
      const compVerts: number[][] = [];
      let cid = 0;
      for (let v = 0; v < nVerts; v++) {
        if (compId[v] !== -1 || adj[v].length === 0) continue;
        const q = [v];
        compId[v] = cid;
        const list: number[] = [];
        while (q.length) {
          const cur = q.pop()!;
          list.push(cur);
          for (const nb of adj[cur]) {
            if (compId[nb] === -1) {
              compId[nb] = cid;
              q.push(nb);
            }
          }
        }
        compVerts.push(list);
        cid++;
      }
      let faceCid = -1;
      let faceSize = -1;
      for (let v = 0; v < nVerts; v++) {
        if (pos[v * 3 + 2] > 0.065 && compId[v] >= 0 && compVerts[compId[v]].length > faceSize) {
          faceCid = compId[v];
          faceSize = compVerts[compId[v]].length;
        }
      }

      const faceLip: number[] = [];
      for (const v of compVerts[faceCid]) {
        const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
        if (Math.abs(x) < 0.045 && y > -0.105 && y < -0.062 && z > 0.015) faceLip.push(v);
      }

      let islandCount = 0;
      let standingApartCount = 0;
      let maxJaw1SepMm = 0;

      for (let c = 0; c < compVerts.length; c++) {
        if (c === faceCid || compVerts[c].length > 250) continue;
        const lipVerts = compVerts[c].filter((v) => {
          const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
          return Math.abs(x) < 0.042 && y > -0.100 && y < -0.065 && z > 0.020;
        });
        if (lipVerts.length === 0) continue;
        let minRestMm = Infinity;
        let islandMaxJawMm = 0;
        for (const v of lipVerts) {
          let bestU = -1;
          let bestD2 = Infinity;
          for (const u of faceLip) {
            const dx = pos[u * 3] - pos[v * 3], dy = pos[u * 3 + 1] - pos[v * 3 + 1], dz = pos[u * 3 + 2] - pos[v * 3 + 2];
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < bestD2) { bestD2 = d2; bestU = u; }
          }
          const restMm = Math.sqrt(bestD2) * 1000;
          if (restMm < minRestMm) minRestMm = restMm;
          if (bestU >= 0 && restMm <= 6.5) {
            const jMm = Math.hypot(
              (pos[v * 3] + djaw[v * 3]) - (pos[bestU * 3] + djaw[bestU * 3]),
              (pos[v * 3 + 1] + djaw[v * 3 + 1]) - (pos[bestU * 3 + 1] + djaw[bestU * 3 + 1]),
              (pos[v * 3 + 2] + djaw[v * 3 + 2]) - (pos[bestU * 3 + 2] + djaw[bestU * 3 + 2]),
            ) * 1000;
            if (jMm > islandMaxJawMm) islandMaxJawMm = jMm;
          }
        }
        if (minRestMm <= 6.5) {
          islandCount++;
          if (islandMaxJawMm > maxJaw1SepMm) maxJaw1SepMm = islandMaxJawMm;
          if (islandMaxJawMm > 1.5) standingApartCount++;
        }
      }
      return { islandCount, standingApartCount, maxJaw1SepMm: +maxJaw1SepMm.toFixed(2) };
    }
  }
  throw new Error(`clay_head with jawOpen not found in ${glbPath}`);
}

describe("B1705 (3)(c): Sal mouth corner flaps bound to lip (no island of lip skin stands apart at jawOpen 1)", () => {
  it("film: 0 lip-skin islands stand apart (> 1.5 mm) from lip at jawOpen 1", () => {
    const m = measureLipSkinIslandsAtJaw1(path.resolve("public/assets/men/sal-head.film.glb"));
    console.log("MEASURED B1705 (3)(c) film:", m);
    expect(m.standingApartCount).toBe(0);
    expect(m.maxJaw1SepMm).toBeLessThanOrEqual(1.5);
  });

  it("rough: 0 lip-skin islands stand apart (> 1.5 mm) from lip at jawOpen 1", () => {
    const roughPath = process.env.SAL_LIP_RIM_ROUGH_OVERRIDE || path.resolve("public/assets/men/sal-head.rough.glb");
    const m = measureLipSkinIslandsAtJaw1(roughPath);
    console.log("MEASURED B1705 (3)(c) rough:", m);
    expect(m.standingApartCount).toBe(0);
    expect(m.maxJaw1SepMm).toBeLessThanOrEqual(1.5);
  });
});
