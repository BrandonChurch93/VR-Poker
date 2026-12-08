// B2735 (3) (Dec 7, 2026): Binding row first for Sal's laugh peak iris visibility on both eyes
// and both tiers (film & rough): at the close sheet size (320x240, 13.3 deg fov, seat eye to Sal),
// both irises must still show 5 to 7 px tall (never wide-open 10-12 px, never squeezed shut < 5 px)
// on both F1.03 (sound laugh) and D2.10 (performance laugh).
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { LAUGH_BEAT_SQUINT_BY_MAN, LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["film", "rough"] as const;
// Close sheet cell (320x240, 13.3 deg fov, seat eye to Sal) measures IOD = 94 px on Sal's head.
const CLOSE_SHEET_IOD_PX = 94;
const MIN_IRIS_PX = 5.0;
const MAX_IRIS_PX = 7.0;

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

describe("B2735 (3): Sal laugh peak shows 5..7 px of iris at close sheet size on both eyes, both tiers", () => {
  // Unmet on current shipped weights (B2735 (3), faces' owner owes the step once the sheet is read:
  // F1.03 is too open at ~9-10 px on cheekSquint 0.6 / eyeSquint 0; D2.10 squeezes shut on cheekSquint 1.0 + eyeSquint 0.39).
  it.fails("F1.03 sound laugh and D2.10 performance laugh keep 5..7 px visible iris height on L and R, film and rough", () => {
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
          console.log(
            `MEASURED B2735 (3) ${tier} ${label} ${side}: heightMm=${res[side].expr.heightMm.toFixed(2)}mm (${px.toFixed(2)}px @320x240, iod=${pair.iodMm.toFixed(1)}mm) irisCov=${res[side].expr.irisCovPct.toFixed(1)}%`,
          );
          if (px < MIN_IRIS_PX || px > MAX_IRIS_PX) {
            outOfBand.push(`${tier} ${label} ${side}: ${px.toFixed(2)}px not in [${MIN_IRIS_PX}, ${MAX_IRIS_PX}]`);
          }
        }
      }
    }
    expect(outOfBand, outOfBand.join("; ")).toEqual([]);
  });
});
