// B5427 (2) & B5435 (1) (Dec 9, 2026): Ruled two-row iris bar for Sal's laugh peak on both eyes
// and both tiers (film & rough), dark line as lid:
//   Row 1 (opening height): 6.2 to 8.8 px at 94 px inter-ocular distance (IOD)
//     - Derived from the two blind F1 copy readers (dark line as lid):
//       * ka7_m465.txt: laugh iris 14.4, 14.8 px (pupils 187.7 px) -> 7.21, 7.41 px @ 94 px IOD;
//         rest opening 25.0, 22.9 px (pupils 188.1 px).
//       * ty8_m465.txt: laugh iris 15.58, 15.40 px (pupils 187.22 px) -> 7.82, 7.73 px @ 94 px IOD;
//         rest opening 25.00, 22.31 px (pupils 187.87 px).
//       * Span 7.2..7.8 px +/- 1.0 px from the 2 px dark-line edge limit -> 6.2..8.8 px @ 94 px IOD.
//   Row 2 (ratio): visible laugh opening / rest opening in [0.536, 0.736] (B1230 (1) / B1231 (6)).
//   History: old B2735 (3) bar 5.0..7.0 px @ 94 px IOD STRUCK on Dec 9, 2026 (B5421 (3) / B5427 (2));
//     passes or fails no build.
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { LAUGH_BEAT_SQUINT_BY_MAN, LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["film", "rough"] as const;
// Close sheet cell (320x240, 13.3 deg fov, seat eye to Sal) measures IOD = 94 px on Sal's head (B5427 (1)).
const CLOSE_SHEET_IOD_PX = 94;
const MIN_IRIS_PX = 6.2;
const MAX_IRIS_PX = 8.8;
const MIN_RATIO = 0.536;
const MAX_RATIO = 0.736;

const salSoundLaughShapes = (): Record<string, number> => {
  const world = worldWith(1988, "Sal", null, 100);
  world.talk.speaking.push({
    speaker: "Sal",
    lineId: "F1.03",
    startTick: 100,
    endTick: 633,
    cutTick: null,
    what: "sound",
    momentId: null,
  });
  const peakSound: LaughSound = {
    seconds: 8.89,
    bursts: [[0.2, 4.0]],
    level30: new Array(267).fill(-8),
  };
  return faceAt({
    man: "Sal",
    tick: 224,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  }).shapes;
};

const salPerfLaughShapes = (): Record<string, number> => {
  // D2.10 peak combines LAUGH_MIX_BY_MAN.Sal.hold with performance cheekSquint + LAUGH_BEAT_SQUINT_BY_MAN.Sal
  return {
    ...LAUGH_MIX_BY_MAN.Sal.hold,
    cheekSquintLeft: 1.0,
    cheekSquintRight: 1.0,
    eyeSquintLeft: LAUGH_BEAT_SQUINT_BY_MAN.Sal.left,
    eyeSquintRight: LAUGH_BEAT_SQUINT_BY_MAN.Sal.right,
  };
};

describe("B5427 (2) / B5435 (1): Sal laugh peak shows 6.2..8.8 px @ 94 px IOD and ratio 0.536..0.736 on both eyes, both tiers", () => {
  // Unmet on current shipped heads and weights (B5427 (2), B5435 (2)):
  //   - Built numbers on shipped ce45fe8e2 / b0c5eb430:
  //     * film F1.03: L 7.96 px (ratio 0.538), R 9.10 px (> 8.8, ratio 0.615)
  //     * rough F1.03: L 7.74 px (ratio 0.583), R 7.19 px (ratio 0.542)
  //     * film D2.10: L 5.69 px (< 6.2, ratio 0.385), R 7.39 px (ratio 0.500 < 0.536)
  //     * rough D2.10: L 6.63 px (ratio 0.500 < 0.536), R 6.63 px (ratio 0.500 < 0.536)
  //   - Owners per B5435 (2): Sal's head's builder (/root/head_try2_depth_six) owes the rest lower-lid
  //     pass first; faces' owner (/root/faces_owner_nine) owes the laugh weights second once the head's
  //     rest opening stands.
  it.fails("F1.03 sound laugh and D2.10 performance laugh keep 6.2..8.8 px @ 94 px IOD and ratio 0.536..0.736 on L and R, film and rough", () => {
    const f103 = salSoundLaughShapes();
    const d210 = salPerfLaughShapes();
    const outOfBand: string[] = [];
    for (const tier of TIERS) {
      const pair = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));
      const pxPerMm = CLOSE_SHEET_IOD_PX / pair.iodMm;
      for (const [label, shapes] of [
        ["F1.03", f103],
        ["D2.10", d210],
      ] as const) {
        const res = pair.measureBothEyes(deformMesh(pair.head, shapes));
        for (const side of ["L", "R"] as const) {
          const px = res[side].expr.heightMm * pxPerMm;
          const ratio = res[side].ratio;
          console.log(
            `MEASURED B5427 (2) ${tier} ${label} ${side}: heightMm=${res[side].expr.heightMm.toFixed(2)}mm (${px.toFixed(2)}px @94px IOD, iod=${pair.iodMm.toFixed(1)}mm) ratio=${ratio.toFixed(3)} irisCov=${res[side].expr.irisCovPct.toFixed(1)}%`,
          );
          if (px < MIN_IRIS_PX || px > MAX_IRIS_PX) {
            outOfBand.push(`${tier} ${label} ${side}: ${px.toFixed(2)}px not in [${MIN_IRIS_PX}, ${MAX_IRIS_PX}]`);
          }
          if (ratio < MIN_RATIO || ratio > MAX_RATIO) {
            outOfBand.push(`${tier} ${label} ${side}: ratio ${ratio.toFixed(3)} not in [${MIN_RATIO}, ${MAX_RATIO}]`);
          }
        }
      }
    }
    expect(outOfBand, outOfBand.join("; ")).toEqual([]);
  });

  // B5460 (3) (Dec 9, 2026): L/R eye opening difference at the laugh peak with even weights is at most
  // 0.50 mm (one tool step) on both tiers (copy readers put the copy's own difference at 0.20 and 0.09 px @ 94 px).
  // Verified red on shipped base (film F1.03 L 7.00 mm vs R 8.00 mm, diff 1.00 mm > 0.50 mm) and green on
  // Sal's head's builder's scratch pair c1d356cb1 (film 0.00 mm, rough 0.50 mm <= 0.50 mm).
  it("B5460 (3): F1.03 laugh peak L/R eye opening difference is <= 0.50 mm on both tiers with even weights", () => {
    const f103 = salSoundLaughShapes();
    const maxDiffMm = 0.5;
    for (const tier of TIERS) {
      const pair = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));
      const res = pair.measureBothEyes(deformMesh(pair.head, f103));
      const diffMm = Math.abs(res.L.expr.heightMm - res.R.expr.heightMm);
      console.log(
        `MEASURED B5460 (3) ${tier} F1.03 even-weight L/R: L=${res.L.expr.heightMm.toFixed(2)}mm R=${res.R.expr.heightMm.toFixed(2)}mm diff=${diffMm.toFixed(2)}mm (bar <= ${maxDiffMm.toFixed(2)}mm)`,
      );
      expect(diffMm, `${tier} F1.03 L/R opening diff mm (B5460 (3))`).toBeLessThanOrEqual(maxDiffMm);
    }
  });
});
