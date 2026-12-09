import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

function getSalScowlShapes() {
  const w = worldWith(1987, "Sal", null);
  w.men.Sal.temper = config.shop.tempers.steps;
  return faceAt({
    man: "Sal",
    world: w,
    tick: 200,
    seat: SEAT,
    body: { smile: 0, brow: 0, puff: 0 },
    config,
  }).shapes;
}

describe("B2953 (2)/(4): Sal scowl lowers the upper lid on both eyes and both tiers (Copy of F1: 11 -> 9 rows, upper lid cuts top of iris)", () => {
  const shapes = getSalScowlShapes();
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: scowl upper lid lowers >= 0.08 of rest opening on both eyes and total opening stays in [75%, 92%]`, () => {
      const reader = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));
      const pos = deformMesh(reader.head, shapes);
      const eyes = reader.measureBothEyes(pos);

      for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
        const pct = e.ratio * 100;
        console.log(
          `MEASURED B2953 ${tier} scowl eye ${side}: rat=${e.ratio.toFixed(3)} (${pct.toFixed(1)}%) low=${e.lowerRiseFrac.toFixed(3)} up=${e.upperDropFrac.toFixed(3)}`,
        );
        expect(e.upperDropFrac, `${tier} scowl eye ${side} upper-lid drop ${e.upperDropFrac.toFixed(3)} < 0.08`).toBeGreaterThanOrEqual(0.08);
        expect(pct, `${tier} scowl eye ${side} lidOpenPct ${pct.toFixed(1)}% < 75%`).toBeGreaterThanOrEqual(75);
        expect(pct, `${tier} scowl eye ${side} lidOpenPct ${pct.toFixed(1)}% > 92%`).toBeLessThanOrEqual(92);
      }
    });
  }
});
