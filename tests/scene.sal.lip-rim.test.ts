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
