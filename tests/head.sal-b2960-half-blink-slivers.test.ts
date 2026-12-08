import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

describe("B2960 (3) / B2953: Sal half blink has even slivers across both eyes and closes cleanly at 1.0", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: half blink (0.50, 0.75) has even sliver shape (shapeRatio <= 1.10 at 0.50, <= 1.15 at 0.75), L/R match within 0.04, and full blink (1.00) leaves 0 sliver`, () => {
      const reader = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));

      for (const [w, maxSr] of [[0.5, 1.10], [0.75, 1.15]] as const) {
        const pos = deformMesh(reader.head, { eyeBlinkLeft: w, eyeBlinkRight: w });
        const eyes = reader.measureBothEyes(pos);
        const lrDiff = Math.abs(eyes.L.ratio - eyes.R.ratio);
        const srL = eyes.L.expr.shapeRatio ?? 1;
        const srR = eyes.R.expr.shapeRatio ?? 1;
        console.log(
          `MEASURED B2960(3) ${tier} blink=${w.toFixed(2)}: L h=${eyes.L.expr.heightMm.toFixed(1)} maxH=${eyes.L.expr.maxHeightMm.toFixed(1)} sr=${srL.toFixed(2)} rat=${eyes.L.ratio.toFixed(3)} | R h=${eyes.R.expr.heightMm.toFixed(1)} maxH=${eyes.R.expr.maxHeightMm.toFixed(1)} sr=${srR.toFixed(2)} rat=${eyes.R.ratio.toFixed(3)} | |L-R|=${lrDiff.toFixed(3)}`,
        );
        expect(srL, `${tier} blink=${w} L shapeRatio`).toBeLessThanOrEqual(maxSr);
        expect(srR, `${tier} blink=${w} R shapeRatio`).toBeLessThanOrEqual(maxSr);
        expect(lrDiff, `${tier} blink=${w} |L-R| ratio diff`).toBeLessThanOrEqual(0.04);
      }

      const pos1 = deformMesh(reader.head, { eyeBlinkLeft: 1.0, eyeBlinkRight: 1.0 });
      const eyes1 = reader.measureBothEyes(pos1);
      console.log(
        `MEASURED B2960(3) ${tier} blink=1.00: L maxH=${eyes1.L.expr.maxHeightMm.toFixed(1)} w=${eyes1.L.expr.widthMm.toFixed(1)} | R maxH=${eyes1.R.expr.maxHeightMm.toFixed(1)} w=${eyes1.R.expr.widthMm.toFixed(1)}`,
      );
      expect(eyes1.L.expr.maxHeightMm, `${tier} blink=1.0 L maxHeightMm`).toBe(0);
      expect(eyes1.R.expr.maxHeightMm, `${tier} blink=1.0 R maxHeightMm`).toBe(0);
    });
  }
});
