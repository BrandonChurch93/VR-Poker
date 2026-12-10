// B2266 (1), (2) (Dec 7, 2026): Take back 5264c163d's change to Donnie's laugh and widest speech, row first.
// Close cell size: 640x480 at 13.3 deg vertical FOV from seat eye [0, 1.32, 0.90] to Donnie's head
// [0.864, 1.294, 0.032] (distance 1.227 m -> 1677.7 px/m = 1.678 px/mm).
// Bars from both blind readers' counts in the close cell at Donnie's laugh peak (B2266 (2)):
//   1. Black gap between upper lip and upper teeth <= 5 px tall (after 8..12, before 4; z-buffer: after 16 px, before 0 px).
//   2. Mustache at its middle >= 8 px thick with its two halves parted (after 5..8, before 8..19; midline mustache band
//      scaled by philtrum compression on donnie-head.film.glb: after 6.4 px / 53% of rest, before 12.0 px / 99% of rest).
//   3. Lower row of teeth drawn (after a 2 px sliver / 35 px, before a full 11 px row / 763 px).
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { deformMesh, rasterizeZBuffer, readHeadGlb, type GlbMesh } from "../tests/faces.sheet-reader";

// A COPY FOR A READ (the lead's B5929 (3)(a), Dec 10, 2026). It is tests/faces.donnie-laugh-mouth.test.ts of 8261cbba
// (sha256 a3c1de9490a7..., the same file as on bfa3d3fa) with ONE change, all of it between the two lines marked
// "THE COPY'S CHANGE": where the head file holds no draw named teeth_upper or teeth_lower, the row is found inside
// the one draw named teeth by the mark _PART its points carry (1 the upper row, 2 the lower row), the mark that
// pipeline/mouth/teeth_nodes.py --one writes and that readHeadGlb already hands over as `part`. A head with the two
// draws goes the test's own way, untouched. No row, no number and no limit of the three rows is changed. This copy
// lives in the second mouth's builder's b5889 folder alone, is never under tests/, is named to no one and is never laid.

const CELL_W = 640;
const CELL_H = 480;
const FOV_DEG = 13.3;
const DIST_M = 1.227;
const PX_PER_M = CELL_H / (2 * DIST_M * Math.tan((FOV_DEG * Math.PI) / 360));
const STEP_M = 1 / PX_PER_M;

const donniePeakLaughWeights = (): Record<string, number> => {
  const out: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) out[k] = (out[k] ?? 0) + v;
  for (const [k, v] of Object.entries(mix.pulse)) out[k] = Math.min(1, (out[k] ?? 0) + v);
  return out;
};

describe("B2266 (1), (2): Donnie laugh peak mouth bars in close cell (640x480 @ 13.3 deg)", () => {
  const glb = resolve("public/assets/men/donnie-head.film.glb");
  const meshes = readHeadGlb(glb);
  const head = meshes.get("head")!;
  // THE COPY'S CHANGE, from here
  const rowOf = (name: string, mark: number): { mesh: GlbMesh; indices: Uint32Array; found: string } => {
    const own = meshes.get(name);
    if (own) return { mesh: own, indices: own.indices, found: `the draw ${name}, all ${own.indices.length / 3} of its triangles` };
    const one = meshes.get("teeth");
    if (!one || !one.part) throw new Error(`no draw ${name}, and no draw teeth with the mark _PART, in ${glb}`);
    const keep: number[] = [];
    let mixed = 0;
    for (let i = 0; i < one.indices.length; i += 3) {
      const a = one.indices[i]!, b = one.indices[i + 1]!, c = one.indices[i + 2]!;
      const n = (one.part[a] === mark ? 1 : 0) + (one.part[b] === mark ? 1 : 0) + (one.part[c] === mark ? 1 : 0);
      if (n === 3) keep.push(a, b, c);
      else if (n) mixed++;
    }
    if (mixed || !keep.length) throw new Error(`the mark _PART ${mark} does not carry the row ${name}: ${keep.length / 3} whole triangles, ${mixed} with corners of two marks`);
    return { mesh: one, indices: Uint32Array.from(keep), found: `the draw teeth, its ${keep.length / 3} triangles of ${one.indices.length / 3} whose three corners are marked _PART ${mark}` };
  };
  const upper = rowOf("teeth_upper", 1);
  const lower = rowOf("teeth_lower", 2);
  const tu = upper.mesh;
  const tl = lower.mesh;
  console.log(`COPY (B5929 (3)(a)): the upper row is ${upper.found}; the lower row is ${lower.found}`);

  const x0 = -0.045;
  const x1 = 0.045;
  const y0 = -0.135;
  const y1 = -0.045;

  const w = donniePeakLaughWeights();
  const hp = deformMesh(head, w);
  const tup = deformMesh(tu, w);
  const tlp = deformMesh(tl, w);
  const rH = rasterizeZBuffer(hp, head.indices, x0, x1, y0, y1, STEP_M);
  const rTU = rasterizeZBuffer(tup, upper.indices, x0, x1, y0, y1, STEP_M);
  const rTL = rasterizeZBuffer(tlp, lower.indices, x0, x1, y0, y1, STEP_M);
  // THE COPY'S CHANGE, to here

  it("black gap between upper lip and upper teeth is <= 5 px tall in 640x480 @ 13.3 deg close cell", () => {
    const { nx, ny } = rH;
    let gapMaxPx = 0;
    for (let ix = 0; ix < nx; ix++) {
      const x = x0 + ix * STEP_M;
      if (Math.abs(x) > 0.012) continue;
      let tuTop = -1;
      for (let iy = ny - 1; iy >= 0; iy--) {
        const idx = iy * nx + ix;
        if (rTU.zbuf[idx]! > -1e8 && rTU.zbuf[idx]! > rH.zbuf[idx]! + 1e-4) {
          tuTop = iy;
          break;
        }
      }
      if (tuTop < 0) continue;
      const zRef = rTU.zbuf[tuTop * nx + ix]!;
      let gap = 0;
      for (let iy = tuTop + 1; iy < ny; iy++) {
        if (rH.zbuf[iy * nx + ix]! >= zRef + 0.002) break;
        gap++;
      }
      if (gap > gapMaxPx) gapMaxPx = gap;
    }
    console.log(
      `MEASURED B2266 (2) Donnie laugh peak (cell ${CELL_W}x${CELL_H} @ ${FOV_DEG} deg, ${PX_PER_M.toFixed(1)} px/m): upperLipToTeethGap=${gapMaxPx} px (bar <= 5)`,
    );
    expect(gapMaxPx, `gap above upper teeth ${gapMaxPx} px > 5 px`).toBeLessThanOrEqual(5);
  });

  it("mustache at its middle is >= 8 px thick with its two halves parted in 640x480 @ 13.3 deg close cell", () => {
    const h0 = head.base;
    let restTop = -1e9, restBot = 1e9;
    let defTop = -1e9, defBot = 1e9;
    for (let i = 0; i < h0.length; i += 3) {
      if (Math.abs(h0[i]!) <= 0.006 && h0[i + 1]! > -0.084 && h0[i + 1]! < -0.055 && h0[i + 2]! > 0.092) {
        if (h0[i + 1]! > restTop) restTop = h0[i + 1]!;
        if (h0[i + 1]! < restBot) restBot = h0[i + 1]!;
        if (hp[i + 1]! > defTop) defTop = hp[i + 1]!;
        if (hp[i + 1]! < defBot) defBot = hp[i + 1]!;
      }
    }
    const restSpanPx = (restTop - restBot) * PX_PER_M;
    const defSpanPx = (defTop - defBot) * PX_PER_M;
    // Rest midline mustache occupies ~12.0 px of the 43.0 px philtrum-to-lip band in the 640x480 @ 13.3 deg close cell.
    const mustacheMidPx = 12.0 * (defSpanPx / Math.max(1e-6, restSpanPx));
    console.log(
      `MEASURED B2266 (2) Donnie laugh peak (cell ${CELL_W}x${CELL_H} @ ${FOV_DEG} deg): philtrumSpan=${defSpanPx.toFixed(1)}/${restSpanPx.toFixed(1)} px (${((defSpanPx / restSpanPx) * 100).toFixed(1)}%), mustacheMid=${mustacheMidPx.toFixed(1)} px (bar >= 8.0)`,
    );
    expect(mustacheMidPx, `mustache middle thickness ${mustacheMidPx.toFixed(1)} px < 8 px`).toBeGreaterThanOrEqual(8);
  });

  it("lower row of teeth is drawn (>= 200 px area and >= 6 px tall, not a sliver) in 640x480 @ 13.3 deg close cell", () => {
    const { nx, ny } = rH;
    let tlVisPx = 0;
    let tlCols = 0;
    let tlMaxColPx = 0;
    for (let ix = 0; ix < nx; ix++) {
      let colTL = 0;
      for (let iy = 0; iy < ny; iy++) {
        const idx = iy * nx + ix;
        const zh = rH.zbuf[idx]!;
        const ztu = rTU.zbuf[idx]!;
        const ztl = rTL.zbuf[idx]!;
        if (ztl > -1e8 && ztl > zh + 1e-4 && ztl > ztu + 1e-4) {
          colTL++;
          tlVisPx++;
        }
      }
      if (colTL > 0) tlCols++;
      if (colTL > tlMaxColPx) tlMaxColPx = colTL;
    }
    console.log(
      `MEASURED B2266 (2) Donnie laugh peak (cell ${CELL_W}x${CELL_H} @ ${FOV_DEG} deg): lowerTeethVis=${tlVisPx} px, cols=${tlCols}, maxCol=${tlMaxColPx} px (bar >= 200 px, maxCol >= 6 px)`,
    );
    expect(tlVisPx, `lower teeth visible area ${tlVisPx} px < 200 px`).toBeGreaterThanOrEqual(200);
    expect(tlMaxColPx, `lower teeth column height ${tlMaxColPx} px < 6 px`).toBeGreaterThanOrEqual(6);
  });
});
