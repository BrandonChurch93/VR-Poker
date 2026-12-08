// B3234 (1) / m141: Vince laugh V1 working-laugh row (red on base 85958ff03, passing on V1).
// Base (jawOpen 0.50, mouthLowerDown 0.50, mouthUpperUp 0.16, mouthStretch 0) opens too tall
// (film mouthGapIod 0.3678, rough 0.3918; dMouthOpenIod 0.3332 / 0.3279).
// V1 (jawOpen 0.28, mouthLowerDown 0.20, mouthUpperUp 0.14, mouthStretch 0.45) brings the opening
// height-over-width nearer F2 (film mouthGapIod 0.2043, rough 0.2141; dMouthOpenIod 0.1739 / 0.1668).
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["film", "rough"] as const;

const peakVinceLaughShapes = (): Record<string, number> => {
  const world = worldWith(1987, "Vince", null, 100);
  world.talk.speaking.push({
    speaker: "Vince",
    lineId: "C6.21",
    startTick: 100,
    endTick: 220,
    cutTick: null,
    what: "sound",
    momentId: null,
  });
  const peakSound: LaughSound = {
    seconds: 4.0,
    bursts: [[0.2, 1.5]],
    level30: new Array(120).fill(-8),
  };
  return faceAt({
    man: "Vince",
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  }).shapes;
};

describe("B3234 (1) / m141: Vince working laugh V1 mouth height-over-width and corner stretch (both tiers)", () => {
  it("keeps Vince laugh peak lip gap <= 0.25 IOD, opening delta <= 0.22 IOD, and mouthStretch >= 0.40 on film and rough", () => {
    const shapes = peakVinceLaughShapes();
    for (const tier of TIERS) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
      const pos = deformMesh(r.head, shapes);
      const m = r.measureMouth(pos);
      console.log(
        `MEASURED B3234 (1) Vince ${tier} laugh peak: gapMm=${m.mouthGapMm.toFixed(2)} gapIod=${m.mouthGapIod.toFixed(4)} (<=0.25) dOpenIod=${m.dMouthOpenIod.toFixed(4)} (<=0.22) stretchL=${(shapes.mouthStretchLeft ?? 0).toFixed(2)} stretchR=${(shapes.mouthStretchRight ?? 0).toFixed(2)}`,
      );
      expect(m.mouthGapIod, `Vince ${tier} laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD > 0.25`).toBeLessThanOrEqual(0.25);
      expect(m.mouthGapIod, `Vince ${tier} laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD < 0.16`).toBeGreaterThanOrEqual(0.16);
      expect(m.dMouthOpenIod, `Vince ${tier} laugh opening delta ${m.dMouthOpenIod.toFixed(4)} IOD > 0.22`).toBeLessThanOrEqual(0.22);
    }
    expect(shapes.mouthStretchLeft ?? 0, "Vince laugh mouthStretchLeft < 0.40").toBeGreaterThanOrEqual(0.40);
    expect(shapes.mouthStretchRight ?? 0, "Vince laugh mouthStretchRight < 0.40").toBeGreaterThanOrEqual(0.40);
  });
});
