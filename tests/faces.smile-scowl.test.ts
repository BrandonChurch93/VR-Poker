import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { ManName } from "../src/game/events";
import { SEAT, worldWith } from "./faces.helpers";

// B718 (d): Per-man smile and scowl weights in src/faces/live.ts, measured directly
// on the built film heads (public/assets/men/*-head.film.glb) for mouth width,
// corner rise/drop, cheek lift, lid opening, and brow drop.

function readHeadMesh(filePath: string) {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 28 + jsonLen;

  const readVec3 = (accIdx: number): Float32Array => {
    const acc = gltf.accessors[accIdx];
    const count = acc.count * 3;
    const out = new Float32Array(count);
    if (acc.bufferView !== undefined) {
      const bv = gltf.bufferViews[acc.bufferView];
      const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      if (stride === 12) {
        for (let i = 0; i < count; i++) out[i] = buf.readFloatLE(start + i * 4);
      } else {
        for (let v = 0; v < acc.count; v++) {
          const off = start + v * stride;
          out[v * 3] = buf.readFloatLE(off);
          out[v * 3 + 1] = buf.readFloatLE(off + 4);
          out[v * 3 + 2] = buf.readFloatLE(off + 8);
        }
      }
    }
    if (acc.sparse) {
      const sp = acc.sparse;
      const idxBv = gltf.bufferViews[sp.indices.bufferView];
      const idxStart = binOff + (idxBv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const valBv = gltf.bufferViews[sp.values.bufferView];
      const valStart = binOff + (valBv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      const ctype = sp.indices.componentType;
      for (let k = 0; k < sp.count; k++) {
        const idx =
          ctype === 5123
            ? buf.readUInt16LE(idxStart + k * 2)
            : ctype === 5125
              ? buf.readUInt32LE(idxStart + k * 4)
              : buf.readUInt8(idxStart + k);
        const vo = valStart + k * 12;
        out[idx * 3] = buf.readFloatLE(vo);
        out[idx * 3 + 1] = buf.readFloatLE(vo + 4);
        out[idx * 3 + 2] = buf.readFloatLE(vo + 8);
      }
    }
    return out;
  };

  let best: { base: Float32Array; targets: Record<string, Float32Array> } | null = null;
  for (const mesh of gltf.meshes) {
    for (const prim of mesh.primitives) {
      if (prim.targets && prim.targets.length > 20) {
        const names: string[] = mesh.extras?.targetNames ?? prim.extras?.targetNames ?? [];
        const base = readVec3(prim.attributes.POSITION);
        const targets: Record<string, Float32Array> = {};
        for (let i = 0; i < names.length; i++) {
          if (prim.targets[i]?.POSITION !== undefined) {
            targets[names[i]] = readVec3(prim.targets[i].POSITION);
          }
        }
        if (!best || base.length > best.base.length) best = { base, targets };
      }
    }
  }
  if (!best) throw new Error(`No morph head mesh in ${filePath}`);
  return best;
}

function measurePose(man: ManName, weights: Record<string, number>) {
  const file = resolve(`public/assets/men/${man.toLowerCase()}-head.film.glb`);
  const { base, targets } = readHeadMesh(file);
  const n = base.length / 3;
  const topVerts = (shape: string, axis: 0 | 1 | 2, sign: 1 | -1, k = 10, xFilter?: (x: number) => boolean) => {
    const t = targets[shape];
    if (!t) return [];
    const arr: { idx: number; val: number }[] = [];
    for (let i = 0; i < n; i++) {
      if (xFilter && !xFilter(base[i * 3])) continue;
      const v = t[i * 3 + axis] * sign;
      if (v > 1e-4) arr.push({ idx: i, val: v });
    }
    arr.sort((a, b) => b.val - a.val);
    return arr.slice(0, k).map((a) => a.idx);
  };
  const avg = (pos: Float32Array, idxs: number[], axis: 0 | 1 | 2) =>
    idxs.reduce((s, i) => s + pos[i * 3 + axis], 0) / Math.max(1, idxs.length);

  const upperLidL = topVerts("eyeBlinkLeft", 1, -1, 12, (x) => x > 0.01);
  const upperLidR = topVerts("eyeBlinkRight", 1, -1, 12, (x) => x < -0.01);
  const lowerLidL = topVerts("eyeSquintLeft", 1, 1, 12, (x) => x > 0.01);
  const cheekL = topVerts("cheekSquintLeft", 1, 1, 15, (x) => x > 0.02);
  const browDownL = topVerts("browDownLeft", 1, -1, 15, (x) => x > 0.005);
  const cornerL = topVerts("mouthSmileLeft", 1, 1, 8, (x) => x > 0.015);
  const cornerR = topVerts("mouthSmileRight", 1, 1, 8, (x) => x < -0.015);

  const pos = new Float32Array(base);
  for (const [k, w] of Object.entries(weights)) {
    const t = targets[k];
    if (!t || !w) continue;
    for (let i = 0; i < pos.length; i++) pos[i] += t[i] * w;
  }

  const restOpenMm = (avg(base, upperLidL, 1) - avg(base, lowerLidL, 1)) * 1000;
  const openMm = (avg(pos, upperLidL, 1) - avg(pos, lowerLidL, 1)) * 1000;
  return {
    dMouthWMm: ((avg(pos, cornerL, 0) - avg(pos, cornerR, 0)) - (avg(base, cornerL, 0) - avg(base, cornerR, 0))) * 1000,
    dCornerYMm:
      0.5 * ((avg(pos, cornerL, 1) + avg(pos, cornerR, 1)) - (avg(base, cornerL, 1) + avg(base, cornerR, 1))) * 1000,
    dCheekYMm: (avg(pos, cheekL, 1) - avg(base, cheekL, 1)) * 1000,
    lidOpenPct: (openMm / restOpenMm) * 100,
    upperDropMm: (avg(base, upperLidL, 1) - avg(pos, upperLidL, 1)) * 1000,
    dBrowYMm: (avg(pos, browDownL, 1) - avg(base, browDownL, 1)) * 1000,
  };
}

function sampleSmile(man: ManName) {
  const world = worldWith(1987, man, null);
  const f = faceAt({
    man,
    world,
    tick: 200,
    seat: SEAT,
    body: { smile: 1, brow: 0, puff: 0 },
    config,
  });
  return f.shapes;
}

function sampleScowl(man: ManName) {
  const world = worldWith(1987, man, null);
  world.men[man].temper = config.shop.tempers.steps;
  const f = faceAt({
    man,
    world,
    tick: 200,
    seat: SEAT,
    body: { smile: 0, brow: 0, puff: 0 },
    config,
  });
  return f.shapes;
}

describe("B718 (d): per-man smile and scowl weights on the built film heads", () => {
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`${man} smile widens mouth, lifts corners & cheeks, narrows lids, and keeps jaw closed`, () => {
      const shapes = sampleSmile(man);
      expect(shapes.jawOpen ?? 0).toBeLessThanOrEqual(0.02);
      const m = measurePose(man, shapes);
      expect(m.dMouthWMm).toBeGreaterThanOrEqual(14);
      expect(m.dCornerYMm).toBeGreaterThanOrEqual(14);
      expect(m.dCheekYMm).toBeGreaterThanOrEqual(8);
      expect(m.lidOpenPct).toBeLessThanOrEqual(83);
      expect(m.lidOpenPct).toBeGreaterThanOrEqual(65);
      if (man === "Donnie") {
        // B771 / F3: Donnie's upper lid stays at rest and brows do not lift above rest
        expect(m.upperDropMm).toBeLessThanOrEqual(0.5);
        expect(m.dBrowYMm).toBeLessThanOrEqual(0.5);
      }
    });

    it(`${man} scowl pulls mouth corners DOWN (not up), furrows brows, and narrows lids`, () => {
      const shapes = sampleScowl(man);
      const m = measurePose(man, shapes);
      expect(m.dCornerYMm).toBeLessThanOrEqual(-4.5);
      expect(m.dBrowYMm).toBeLessThanOrEqual(-9.5);
      expect(m.lidOpenPct).toBeLessThanOrEqual(92);
      expect(m.lidOpenPct).toBeGreaterThanOrEqual(75);
    });
  }
});
