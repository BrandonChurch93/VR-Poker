import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const FILM_PATH = resolve(process.cwd(), "public/assets/men/sal-body.film.glb");
const ROUGH_PATH = resolve(process.cwd(), "public/assets/men/sal-body.rough.glb");
// The colour the build painted on the rough tie, written down by `npm run sal:roughcloth` (tools/sal_rough_cloth.mjs)
// from the rough file itself (B2026 (2)). The rough row counts the knot by place and by this colour; no band of
// colour is set by hand in this file.
const ROUGH_CLOTH_PATH = resolve(process.cwd(), "src/scenes/sal/built/rough.cloth.json");
interface RoughCloth {
  from: { file: string; sha256: string };
  tie: { triangles: number; red: [number, number]; greenOverRed: [number, number]; blueOverRed: [number, number] };
}
function readRoughCloth(): RoughCloth {
  if (!existsSync(ROUGH_CLOTH_PATH)) {
    throw new Error("src/scenes/sal/built/rough.cloth.json is not on the disk: run `npm run sal:roughcloth` and commit the file");
  }
  return JSON.parse(readFileSync(ROUGH_CLOTH_PATH, "utf8")) as RoughCloth;
}
const MAX_WING_INNER_GAP_M = 0.010; // 10 mm bar (B1626 (3))
const MAX_WING_POINT_Y_M = 0.9407; // wing points at y <= 0.9407 (B1656 (3))

interface GlbData {
  gltf: {
    meshes: Array<{ name: string; primitives: Array<{ attributes: Record<string, number>; indices: number }> }>;
    accessors: Array<{ bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }>;
    bufferViews: Array<{ byteOffset?: number; byteStride?: number }>;
  };
  readAccessor: (idx: number) => Float32Array | Uint16Array | Uint32Array | Uint8Array;
}

const COMP_SIZE: Record<number, number> = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_CNT: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function parseGlb(path: string): GlbData {
  const buf = readFileSync(path);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
  const binOff = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binOff);
  const binBuf = buf.subarray(binOff + 8, binOff + 8 + binLen);

  const readAccessor = (idx: number): Float32Array | Uint16Array | Uint32Array | Uint8Array => {
    const acc = gltf.accessors[idx];
    const bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const cnt = TYPE_CNT[acc.type];
    const cs = COMP_SIZE[acc.componentType];
    const stride = bv.byteStride ?? cnt * cs;
    const total = acc.count * cnt;
    const out =
      acc.componentType === 5126
        ? new Float32Array(total)
        : acc.componentType === 5121
          ? new Uint8Array(total)
          : acc.componentType === 5123
            ? new Uint16Array(total)
            : new Uint32Array(total);
    for (let i = 0; i < acc.count; i++) {
      const base = off + i * stride;
      for (let c = 0; c < cnt; c++) {
        const p = base + c * cs;
        out[i * cnt + c] =
          acc.componentType === 5126
            ? binBuf.readFloatLE(p)
            : acc.componentType === 5121
              ? binBuf.readUInt8(p)
              : acc.componentType === 5123
                ? binBuf.readUInt16LE(p)
                : binBuf.readUInt32LE(p);
      }
    }
    return out;
  };
  return { gltf, readAccessor };
}

function measureCollarWingInnerGap(
  pos: Float32Array,
  idx: Uint16Array | Uint32Array,
  col?: Float32Array,
): { gapM: number; leftInnerX: number; rightInnerX: number; coveredCenterTris: number; minLeftPointY: number; minRightPointY: number } {
  let leftInnerX = -Infinity; // max negative x (closest to 0 from left)
  let rightInnerX = Infinity; // min positive x (closest to 0 from right)
  let coveredCenterTris = 0;
  let minLeftPointY = Infinity;
  let minRightPointY = Infinity;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    const mx = (pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3;
    const my = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3;
    const mz = (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2]) / 3;
    if (col) {
      // On rough sal_body, select shirt-cream collar triangles only (exclude magenta tie)
      const r = (col[a * 3] + col[b * 3] + col[c * 3]) / 3;
      const g = (col[a * 3 + 1] + col[b * 3 + 1] + col[c * 3 + 1]) / 3;
      if (r < 0.30 || g < 0.22) continue;
    }
    // Track elongated collar-wing points standing forward of the shirt front (z >= 0.228) beside the tie knot
    for (const v of [a, b, c]) {
      const vx = pos[v * 3], vy = pos[v * 3 + 1], vz = pos[v * 3 + 2];
      if (vy >= 0.920 && vy <= 1.020 && vz >= 0.228 && Math.abs(vx) >= 0.045 && Math.abs(vx) <= 0.105) {
        if (vx < 0 && vy < minLeftPointY) minLeftPointY = vy;
        if (vx > 0 && vy < minRightPointY) minRightPointY = vy;
      }
    }
    // Collar wing band at/above knot top
    if (my < 1.005 || my > 1.050 || mz < 0.205) continue;
    if (Math.abs(mx) <= 0.045) coveredCenterTris++;
    for (const v of [a, b, c]) {
      const vx = pos[v * 3], vy = pos[v * 3 + 1], vz = pos[v * 3 + 2];
      if (vy < 1.005 || vy > 1.050 || vz < 0.205) continue;
      if (vx < 0 && vx > leftInnerX) leftInnerX = vx;
      if (vx > 0 && vx < rightInnerX) rightInnerX = vx;
    }
  }
  const gapM = Math.max(0, rightInnerX - leftInnerX);
  return { gapM, leftInnerX, rightInnerX, coveredCenterTris, minLeftPointY, minRightPointY };
}

describe("B1626 (3) & B1656 (3): Sal collar wings meet over knot (<=10 mm) and point down beside knot (y <= 0.9407)", () => {
  it("film sal_shirt collar wings inner gap <= 10 mm, wing points y <= 0.9407, and tie knot intact", () => {
    const film = parseGlb(FILM_PATH);
    const sp = film.gltf.meshes.find((m) => m.name === "sal_shirt")!.primitives[0];
    const sPos = film.readAccessor(sp.attributes.POSITION) as Float32Array;
    const sIdx = film.readAccessor(sp.indices) as Uint16Array | Uint32Array;
    const { gapM, coveredCenterTris, minLeftPointY, minRightPointY } = measureCollarWingInnerGap(sPos, sIdx);

    const tp = film.gltf.meshes.find((m) => m.name === "sal_tie")!.primitives[0];
    const tPos = film.readAccessor(tp.attributes.POSITION) as Float32Array;
    const tIdx = film.readAccessor(tp.indices) as Uint16Array | Uint32Array;
    let knotTris = 0;
    let knotMaxY = -Infinity;
    for (let t = 0; t < tIdx.length; t += 3) {
      const a = tIdx[t], b = tIdx[t + 1], c = tIdx[t + 2];
      const my = (tPos[a * 3 + 1] + tPos[b * 3 + 1] + tPos[c * 3 + 1]) / 3;
      const mz = (tPos[a * 3 + 2] + tPos[b * 3 + 2] + tPos[c * 3 + 2]) / 3;
      if (my >= 0.96 && mz >= 0.215) {
        knotTris++;
        if (my > knotMaxY) knotMaxY = my;
      }
    }

    console.log(
      `MEASURED B1656 film collar: innerGap=${(gapM * 1000).toFixed(2)} mm (<=10 mm), leftPointY=${minLeftPointY.toFixed(4)}, rightPointY=${minRightPointY.toFixed(4)} (<=${MAX_WING_POINT_Y_M}), coveredCenterTris=${coveredCenterTris}, knotTris=${knotTris}, knotMaxY=${knotMaxY.toFixed(4)}`,
    );
    expect(gapM).toBeLessThanOrEqual(MAX_WING_INNER_GAP_M);
    expect(minLeftPointY).toBeLessThanOrEqual(MAX_WING_POINT_Y_M);
    expect(minRightPointY).toBeLessThanOrEqual(MAX_WING_POINT_Y_M);
    expect(coveredCenterTris).toBeGreaterThanOrEqual(100);
    expect(knotTris).toBeGreaterThanOrEqual(150);
    expect(knotMaxY).toBeGreaterThanOrEqual(1.005);
  });

  it("rough sal_body collar wings inner gap <= 10 mm, wing points y <= 0.9407, and tie knot intact", () => {
    const rough = parseGlb(ROUGH_PATH);
    const bp = rough.gltf.meshes.find((m) => m.name === "sal_body")!.primitives[0];
    const pos = rough.readAccessor(bp.attributes.POSITION) as Float32Array;
    const col = rough.readAccessor(bp.attributes.COLOR_0) as Float32Array;
    const idx = rough.readAccessor(bp.indices) as Uint16Array | Uint32Array;
    const { gapM, coveredCenterTris, minLeftPointY, minRightPointY } = measureCollarWingInnerGap(pos, idx, col);

    // The knot: the triangles at the knot's place (y >= 0.96, z >= 0.205) whose mean corner colour is the tie's
    // as rough.cloth.json holds it: red inside the tie's least and greatest red, green over red and blue over red
    // inside the tie's own least and greatest. The same sum, in the same order, as the tool makes.
    const cloth = readRoughCloth();
    const within = (range: [number, number], v: number): boolean => v >= range[0] && v <= range[1];
    let knotTris = 0;
    let knotMaxY = -Infinity;
    let tieTris = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      const my = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3;
      const mz = (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2]) / 3;
      const r = (col[a * 3] + col[b * 3] + col[c * 3]) / 3;
      const g = (col[a * 3 + 1] + col[b * 3 + 1] + col[c * 3 + 1]) / 3;
      const bl = (col[a * 3 + 2] + col[b * 3 + 2] + col[c * 3 + 2]) / 3;
      const tieColour = r > 0 && within(cloth.tie.red, r) && within(cloth.tie.greenOverRed, g / r) && within(cloth.tie.blueOverRed, bl / r);
      if (!tieColour) continue;
      tieTris++;
      if (my >= 0.96 && mz >= 0.205) {
        knotTris++;
        if (my > knotMaxY) knotMaxY = my;
      }
    }

    console.log(
      `MEASURED B1656 rough collar: innerGap=${(gapM * 1000).toFixed(2)} mm (<=10 mm), leftPointY=${minLeftPointY.toFixed(4)}, rightPointY=${minRightPointY.toFixed(4)} (<=${MAX_WING_POINT_Y_M}), coveredCenterTris=${coveredCenterTris}, knotTris=${knotTris}, knotMaxY=${knotMaxY.toFixed(4)}, tieColourTris=${tieTris} (rough.cloth.json: ${cloth.tie.triangles}; red ${cloth.tie.red.map((v) => v.toFixed(4)).join("..")}, g/r ${cloth.tie.greenOverRed.map((v) => v.toFixed(4)).join("..")}, b/r ${cloth.tie.blueOverRed.map((v) => v.toFixed(4)).join("..")})`,
    );
    expect(gapM).toBeLessThanOrEqual(MAX_WING_INNER_GAP_M);
    expect(minLeftPointY).toBeLessThanOrEqual(MAX_WING_POINT_Y_M);
    expect(minRightPointY).toBeLessThanOrEqual(MAX_WING_POINT_Y_M);
    expect(coveredCenterTris).toBeGreaterThanOrEqual(40);
    expect(knotTris).toBeGreaterThanOrEqual(40);
    expect(knotMaxY).toBeGreaterThanOrEqual(1.005);
  });

  it("rough.cloth.json is made from the rough sal-body file on the disk (B2026 (2))", () => {
    // The tie's colour is only the build's own word while the file it was read from is the file that ships.
    // When the rough file changes (a tune of a colour, a new pack), this row says so in plain words before
    // anyone reads the knot's count: the mend is the command, never an edit of this test.
    const cloth = readRoughCloth();
    const onDisk = createHash("sha256").update(readFileSync(ROUGH_PATH)).digest("hex");
    console.log(`MEASURED B2026 rough.cloth.json: from ${cloth.from.file} sha256=${cloth.from.sha256.slice(0, 12)}; on the disk sha256=${onDisk.slice(0, 12)}`);
    expect(
      onDisk,
      "public/assets/men/sal-body.rough.glb is not the file src/scenes/sal/built/rough.cloth.json was made from: run `npm run sal:roughcloth` and commit rough.cloth.json with the .glb",
    ).toBe(cloth.from.sha256);
  });
});
