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
  const nodes: Array<{ name?: string; translation?: [number, number, number] }> = gltf.nodes ?? [];
  const ebL = nodes.find((n) => n.name === "eyeball_L")?.translation ?? [0.04, 0, 0];
  const ebR = nodes.find((n) => n.name === "eyeball_R")?.translation ?? [-ebL[0], ebL[1], ebL[2]];
  const iodMm = Math.hypot(ebL[0] - ebR[0], ebL[1] - ebR[1], ebL[2] - ebR[2]) * 1000;
  return { ...best, eyeCenterL: ebL, iodMm };
}

// B1217 (2): mm bars pinned on the old head (fd6285a4) expressed as fractions of each head's own
// rest inter-eyeball distance (iodMm: Sal 72.0000, Vince 101.6643, Donnie 92.1600) to 4 decimals,
// and Donnie's upper lid drop over his rest eye opening by the laugh-squeeze eye-center reader
// (13.39 mm on fd6285a4 -> 0.5 / 13.39 = 0.037). Ratio bars (lidOpenPct) are untouched.
const BARS_BY_MAN: Record<
  ManName,
  {
    minMouthWIod: number;
    minCornerYIod: number;
    minCheekYIod: number;
    maxScowlCornerYIod: number;
    maxScowlBrowYIod: number;
    maxSmileUpperDropGap0?: number;
    maxSmileBrowYIod?: number;
  }
> = {
  Sal: {
    minMouthWIod: 0.1944, // 14 / 72.0000
    minCornerYIod: 0.1944, // 14 / 72.0000
    minCheekYIod: 0.1111, // 8 / 72.0000
    maxScowlCornerYIod: -0.0625, // -4.5 / 72.0000
    maxScowlBrowYIod: -0.1319, // -9.5 / 72.0000
  },
  Vince: {
    minMouthWIod: 0.1377, // 14 / 101.6643
    minCornerYIod: 0.1377, // 14 / 101.6643
    minCheekYIod: 0.0787, // 8 / 101.6643
    maxScowlCornerYIod: -0.0443, // -4.5 / 101.6643
    maxScowlBrowYIod: -0.0934, // -9.5 / 101.6643
  },
  Donnie: {
    minMouthWIod: 0.1519, // 14 / 92.1600
    minCornerYIod: 0.1519, // 14 / 92.1600
    minCheekYIod: 0.0868, // 8 / 92.1600
    maxScowlCornerYIod: -0.0488, // -4.5 / 92.1600
    maxScowlBrowYIod: -0.1031, // -9.5 / 92.1600
    maxSmileUpperDropGap0: 0.037, // 0.5 / 13.39
    maxSmileBrowYIod: 0.0054, // 0.5 / 92.1600
  },
};

function measurePose(man: ManName, weights: Record<string, number>) {
  const file = resolve(`public/assets/men/${man.toLowerCase()}-head.film.glb`);
  const { base, targets, eyeCenterL: ec, iodMm } = readHeadMesh(file);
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
  const lowerLidL = topVerts("eyeSquintLeft", 1, 1, 12, (x) => x > 0.01);
  const cheekL = topVerts("cheekSquintLeft", 1, 1, 15, (x) => x > 0.02);
  const browDownL = topVerts("browDownLeft", 1, -1, 15, (x) => x > 0.005);
  const cornerL = topVerts("mouthSmileLeft", 1, 1, 8, (x) => x > 0.015);
  const cornerR = topVerts("mouthSmileRight", 1, 1, 8, (x) => x < -0.015);

  // Rest eye opening (gap0Mm) by the same eye-center reader as faces.laugh-squeeze.test.ts (13.39 mm on old Donnie).
  const bl = targets.eyeBlinkLeft!;
  const sq = targets.eyeSquintLeft!;
  let minBlY = 0;
  let maxSqY = 0;
  for (let i = 0; i < n; i++) {
    const nearX = Math.abs(base[i * 3]! - ec[0]) < 0.008;
    const front = base[i * 3 + 2]! > ec[2] - 0.015;
    if (nearX && front) {
      if (bl[i * 3 + 1]! < minBlY) minBlY = bl[i * 3 + 1]!;
      if (sq[i * 3 + 1]! > maxSqY) maxSqY = sq[i * 3 + 1]!;
    }
  }
  let u0 = Infinity;
  let l0 = -Infinity;
  for (let i = 0; i < n; i++) {
    const nearX = Math.abs(base[i * 3]! - ec[0]) < 0.008;
    const front = base[i * 3 + 2]! > ec[2] - 0.015;
    const y = base[i * 3 + 1]!;
    if (nearX && front && bl[i * 3 + 1]! < minBlY * 0.65 && y < u0) u0 = y;
    if (nearX && front && y < ec[1] && sq[i * 3 + 1]! > maxSqY * 0.55 && y > l0) l0 = y;
  }
  const gap0Mm = (u0 - l0) * 1000;

  const pos = new Float32Array(base);
  for (const [k, w] of Object.entries(weights)) {
    const t = targets[k];
    if (!t || !w) continue;
    for (let i = 0; i < pos.length; i++) pos[i] += t[i] * w;
  }

  const restOpenMm = (avg(base, upperLidL, 1) - avg(base, lowerLidL, 1)) * 1000;
  const openMm = (avg(pos, upperLidL, 1) - avg(pos, lowerLidL, 1)) * 1000;
  const dMouthWMm = ((avg(pos, cornerL, 0) - avg(pos, cornerR, 0)) - (avg(base, cornerL, 0) - avg(base, cornerR, 0))) * 1000;
  const dCornerYMm =
    0.5 * ((avg(pos, cornerL, 1) + avg(pos, cornerR, 1)) - (avg(base, cornerL, 1) + avg(base, cornerR, 1))) * 1000;
  const dCheekYMm = (avg(pos, cheekL, 1) - avg(base, cheekL, 1)) * 1000;
  const upperDropMm = (avg(base, upperLidL, 1) - avg(pos, upperLidL, 1)) * 1000;
  const dBrowYMm = (avg(pos, browDownL, 1) - avg(base, browDownL, 1)) * 1000;
  return {
    iodMm,
    gap0Mm,
    dMouthWMm,
    dMouthWIod: dMouthWMm / iodMm,
    dCornerYMm,
    dCornerYIod: dCornerYMm / iodMm,
    dCheekYMm,
    dCheekYIod: dCheekYMm / iodMm,
    lidOpenPct: (openMm / restOpenMm) * 100,
    upperDropMm,
    upperDropGap0: upperDropMm / gap0Mm,
    dBrowYMm,
    dBrowYIod: dBrowYMm / iodMm,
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

describe("B718 (d) / B1217 (2): per-man smile and scowl weights on the built film heads", () => {
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    const bars = BARS_BY_MAN[man];
    it(`${man} smile widens mouth, lifts corners & cheeks, narrows lids, and keeps jaw closed`, () => {
      const shapes = sampleSmile(man);
      expect(shapes.jawOpen ?? 0).toBeLessThanOrEqual(0.02);
      const m = measurePose(man, shapes);
      expect(m.dMouthWIod, `${man} dMouthW ${m.dMouthWIod.toFixed(4)} IOD (${m.dMouthWMm.toFixed(2)}mm) < ${bars.minMouthWIod}`).toBeGreaterThanOrEqual(bars.minMouthWIod);
      expect(m.dCornerYIod, `${man} dCornerY ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) < ${bars.minCornerYIod}`).toBeGreaterThanOrEqual(bars.minCornerYIod);
      expect(m.dCheekYIod, `${man} dCheekY ${m.dCheekYIod.toFixed(4)} IOD (${m.dCheekYMm.toFixed(2)}mm) < ${bars.minCheekYIod}`).toBeGreaterThanOrEqual(bars.minCheekYIod);
      expect(m.lidOpenPct).toBeLessThanOrEqual(83);
      expect(m.lidOpenPct).toBeGreaterThanOrEqual(65);
      if (man === "Donnie") {
        // B771 / F3 / B1217 (2): Donnie's upper lid stays at rest (<= 0.037 gap0) and brows do not lift above rest
        expect(m.upperDropGap0, `Donnie upperDrop ${m.upperDropGap0.toFixed(3)} gap0 (${m.upperDropMm.toFixed(2)}mm) > ${bars.maxSmileUpperDropGap0}`).toBeLessThanOrEqual(bars.maxSmileUpperDropGap0!);
        expect(m.dBrowYIod, `Donnie dBrowY ${m.dBrowYIod.toFixed(4)} IOD (${m.dBrowYMm.toFixed(2)}mm) > ${bars.maxSmileBrowYIod}`).toBeLessThanOrEqual(bars.maxSmileBrowYIod!);
      }
    });

    it(`${man} scowl pulls mouth corners DOWN (not up), furrows brows, and narrows lids`, () => {
      const shapes = sampleScowl(man);
      const m = measurePose(man, shapes);
      expect(m.dCornerYIod, `${man} scowl dCornerY ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) > ${bars.maxScowlCornerYIod}`).toBeLessThanOrEqual(bars.maxScowlCornerYIod);
      expect(m.dBrowYIod, `${man} scowl dBrowY ${m.dBrowYIod.toFixed(4)} IOD (${m.dBrowYMm.toFixed(2)}mm) > ${bars.maxScowlBrowYIod}`).toBeLessThanOrEqual(bars.maxScowlBrowYIod);
      expect(m.lidOpenPct).toBeLessThanOrEqual(92);
      expect(m.lidOpenPct).toBeGreaterThanOrEqual(75);
    });
  }
});
