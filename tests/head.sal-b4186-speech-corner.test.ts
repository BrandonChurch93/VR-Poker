import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * Ruling B4186 red row (written before any mend):
 * On the joined line (origin/agent/whole-game-upper @ c003eb87a), the lower-lip
 * left-corner edge near x = +42 mm (x in [40, 44] mm, z > 30 mm, y in [-105, -65] mm)
 * moves by <= 0.2 mm in Y under jawOpen (film v=6426: dy = 0.00 mm, y = -81.64 mm;
 * rough v=1086: dy = +0.16 mm, y = -79.86 mm).
 * Commit 8988bf209ff1ade74d45a9a0a41d8da4b3f612e0 (m228 Row 5 lower-lip right-corner
 * spike mend) unintentionally dropped jawOpen in that band by up to -8.47 mm on film
 * (v=6426 -> y = -90.11 mm) and -5.36 mm on rough (v=1086 -> y = -85.39 mm), opening
 * the corner ~8-10 mm in the widest speech shape.
 */

interface GlbData {
  json: any;
  bin: Buffer;
}

function loadGlb(filePath: string): GlbData {
  const raw = fs.readFileSync(filePath);
  const jsonLen = raw.readUInt32LE(12);
  const json = JSON.parse(raw.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binOff);
  const bin = raw.subarray(binOff + 8, binOff + 8 + binLen);
  return { json, bin };
}

function readAccessorVec3(glb: GlbData, accessorIndex: number): Float32Array {
  const acc = glb.json.accessors[accessorIndex];
  const count = acc.count as number;
  const out = new Float32Array(count * 3);
  if (acc.bufferView !== undefined) {
    const bv = glb.json.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const src = new Float32Array(glb.bin.buffer, glb.bin.byteOffset + off, count * 3);
    out.set(src);
  }
  if (acc.sparse) {
    const sp = acc.sparse;
    const scnt = sp.count as number;
    const ibv = glb.json.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const ct = sp.indices.componentType as number;
    const inds =
      ct === 5121
        ? new Uint8Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt)
        : ct === 5123
        ? new Uint16Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt)
        : new Uint32Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt);
    const vbv = glb.json.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vals = new Float32Array(glb.bin.buffer, glb.bin.byteOffset + voff, scnt * 3);
    for (let i = 0; i < scnt; i++) {
      const idx = inds[i];
      out[idx * 3] = vals[i * 3];
      out[idx * 3 + 1] = vals[i * 3 + 1];
      out[idx * 3 + 2] = vals[i * 3 + 2];
    }
  }
  return out;
}

function maxJawOpenDropMmAtLeftCorner(glbPath: string): {
  minDyMm: number;
  worstVert: number;
  jawOpenYMm: number;
} {
  const glb = loadGlb(glbPath);
  for (const mesh of glb.json.meshes) {
    const prim = mesh.primitives[0];
    if (prim.targets && prim.targets.length > 10) {
      const names: string[] = mesh.extras.targetNames;
      const jawIdx = names.indexOf("jawOpen");
      if (jawIdx < 0) throw new Error("jawOpen morph target not found");
      const pos = readAccessorVec3(glb, prim.attributes.POSITION);
      const jo = readAccessorVec3(glb, prim.targets[jawIdx].POSITION);
      const count = pos.length / 3;
      let minDyMm = Infinity;
      let worstVert = -1;
      let jawOpenYMm = 0;
      for (let i = 0; i < count; i++) {
        const x = pos[i * 3] * 1000;
        const y = pos[i * 3 + 1] * 1000;
        const z = pos[i * 3 + 2] * 1000;
        if (x >= 40 && x <= 44 && z > 35 && y <= -78 && y >= -83) {
          const dyMm = jo[i * 3 + 1] * 1000;
          if (dyMm < minDyMm) {
            minDyMm = dyMm;
            worstVert = i;
            jawOpenYMm = y + dyMm;
          }
        }
      }
      return { minDyMm, worstVert, jawOpenYMm };
    }
  }
  throw new Error("Head morph mesh not found");
}

describe("B4186: lower-lip left-corner edge (x in [40, 44] mm) at jawOpen matches joined line", () => {
  const root = path.resolve(__dirname, "..");

  it("film head: jawOpen Y drop at x in [40, 44] mm stays >= -2.0 mm (joined line c003eb87a = 0.00 mm)", () => {
    const res = maxJawOpenDropMmAtLeftCorner(
      path.join(root, "public/assets/men/sal-head.film.glb"),
    );
    expect(
      res.minDyMm,
      `film v=${res.worstVert} jawOpen dy=${res.minDyMm.toFixed(2)} mm (y=${res.jawOpenYMm.toFixed(2)} mm)`,
    ).toBeGreaterThanOrEqual(-2.0);
  });

  it("rough head: jawOpen Y drop at x in [40, 44] mm stays >= -2.0 mm (joined line c003eb87a = +0.16 mm)", () => {
    const res = maxJawOpenDropMmAtLeftCorner(
      path.join(root, "public/assets/men/sal-head.rough.glb"),
    );
    expect(
      res.minDyMm,
      `rough v=${res.worstVert} jawOpen dy=${res.minDyMm.toFixed(2)} mm (y=${res.jawOpenYMm.toFixed(2)} mm)`,
    ).toBeGreaterThanOrEqual(-2.0);
  });
});
