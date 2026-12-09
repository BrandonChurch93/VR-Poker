import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B4089 (the lead's word, Dec 8, after two readers of sheet m288): the first trial of sal_laughLowerRow shows a lower row,
// but not the copy's band. The readers' numbers on it, set as bars for the second trial:
//   (a) the strip's slant: 10.5 to 11.8 degrees down to the picture's right against the copy's 1.9; at most 4.
//   (b) the top line: one tooth stands 5 to 11 px over its neighbours; the copy's is level within 2 px; steps of at most 3 px.
//   (c) the right end stops in an upright cut of 2 to 4 px; the copy's thins to 1 or 2 px.
//   (d) on film a broken tail left of the tall part, 0.39 to 0.40 of the upper row's width in 3 or 4 pieces; at most 0.15, one piece.
// (The shares of (e) are the rows of tests/head.sal-b4038-laugh-lower-row.test.ts.)
//
// What this row reads: pipeline/mouth/built/sal.laughstrip.json, written by pipeline/mouth/laugh_strip.py from the pair with no
// draw, in the head's own frame, where the upper row's tips lie level (0.0 to 0.4 degrees). In the drawn still of the take the
// whole mouth slants: MEASURED on m288's cells by reader ty8's masks, the upper row's middle line falls 5.1 to 6.0 degrees to
// the right (the copy's 0.8), so of the readers' 10.5 to 11.8 about half is the head's lean in the take and not the row's.
// The bar of (a) is held here on the strip over its own upper row (the copy's: +1.0). 3 px and 2 px are 0.77 and 0.51 mm at
// the film's close cell (0.256 mm a px: the upper row's 69 mm over its 270 px).
//
// What the row cannot say: how the strip looks drawn; the readers decide (B1489).
// MEASURED on the first trial (4a051640f): film slant +5.1 / +4.6, step 1.16 / 1.13 mm, tail 0.370 in 4 pieces, right end
// 0.48 / 0.69 mm; rough slant +4.1 / +3.9, step 0.64 / 0.61 mm, tail 0.113 / 0.104 in 2 pieces, right end 0.90 / 1.09 mm.

const HEAD_DIR = process.env.FACES_HEAD_DIR ? resolve(process.env.FACES_HEAD_DIR) : resolve(process.cwd(), "public/assets/men");
const RECORD = resolve(process.cwd(), "pipeline/mouth/built/sal.laughstrip.json");

type View = { slantDeg?: number; upperTipsSlantDeg?: number; topStepMm?: number; leftTailShare?: number; leftTailPieces?: number; rightEndMm?: number };
type Tier = { sha256: string; views: Record<"level" | "seat", View> };
const record = JSON.parse(readFileSync(RECORD, "utf8")) as { tiers: Record<"film" | "rough", Tier> };

describe("B4089: Sal's lower teeth's strip at the laugh's peak against the readers' bars (a) to (d) (laugh_strip.py's record, no draw)", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: the record speaks of the pair that stands`, () => {
      const sha = createHash("sha256").update(readFileSync(resolve(HEAD_DIR, `sal-head.${tier}.glb`))).digest("hex");
      expect(record.tiers[tier].sha256).toBe(sha);
    });
    for (const view of ["level", "seat"] as const) {
      const v = () => record.tiers[tier].views[view];
      it(`${tier}, ${view}: (a) the strip's middle line slants at most 4 degrees over its own upper row's tips`, () => {
        const s = (v().slantDeg ?? NaN) - (v().upperTipsSlantDeg ?? NaN);
        console.log(`MEASURED B4089 (a) ${tier} ${view}: slant ${s.toFixed(1)} degrees over the upper row's tips (bar at most 4)`);
        expect(Math.abs(s)).toBeLessThanOrEqual(4);
      });
      it(`${tier}, ${view}: (b) the strip's top line steps at most 0.77 mm (3 px) between columns 0.5 mm apart`, () => {
        console.log(`MEASURED B4089 (b) ${tier} ${view}: the top's greatest step ${v().topStepMm} mm (bar at most 0.77)`);
        expect(v().topStepMm ?? NaN).toBeLessThanOrEqual(0.77);
      });
      it(`${tier}, ${view}: (c) the strip's right end is at most 0.51 mm (2 px) tall`, () => {
        console.log(`MEASURED B4089 (c) ${tier} ${view}: the right end ${v().rightEndMm} mm tall (bar at most 0.51)`);
        expect(v().rightEndMm ?? NaN).toBeLessThanOrEqual(0.51);
      });
      it(`${tier}, ${view}: (d) left of the tall part at most 0.15 of the upper row's width, in one piece`, () => {
        console.log(`MEASURED B4089 (d) ${tier} ${view}: left of the tall part ${v().leftTailShare} of the upper row in ${v().leftTailPieces} piece(s) (bar at most 0.15, one piece)`);
        expect(v().leftTailShare ?? NaN).toBeLessThanOrEqual(0.15);
        expect(v().leftTailPieces ?? NaN).toBeLessThanOrEqual(1);
      });
    }
  }
});
