// B3234 (1) / m141, updated B3767 (1) / m251: Vince working laugh mouth lip-gap cap from approved F2 laughing face
// (m251 blind reader ka7 0.283 IOD, own /tmp reading 0.3036 IOD -> cap = max(0.25, min(0.3036, 0.283)) = 0.283 IOD).
// B3670 (m230 2-of-2) Vince upper-line laugh jawOpen 0.36: film mouthGapIod 0.2455, rough 0.2568 (both <= 0.283).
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

describe("B3234 (1) / B3767 (1) / m251: Vince working laugh mouth lip gap vs approved F2 laugh copy (cap 0.283 IOD: m251 ka7 0.283, own 0.3036)", () => {
  it("keeps Vince laugh peak lip gap <= 0.283 IOD (F2 laugh copy, m251 ka7 0.283 / own 0.3036), opening delta <= 0.22 IOD, and mouthStretch >= 0.40 on film and rough", () => {
    const shapes = peakVinceLaughShapes();
    for (const tier of TIERS) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
      const pos = deformMesh(r.head, shapes);
      const m = r.measureMouth(pos);
      console.log(
        `MEASURED B3767 (1) Vince ${tier} laugh peak: gapMm=${m.mouthGapMm.toFixed(2)} gapIod=${m.mouthGapIod.toFixed(4)} (<=0.283) dOpenIod=${m.dMouthOpenIod.toFixed(4)} (<=0.22) stretchL=${(shapes.mouthStretchLeft ?? 0).toFixed(2)} stretchR=${(shapes.mouthStretchRight ?? 0).toFixed(2)}`,
      );
      expect(m.mouthGapIod, `Vince ${tier} laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD > 0.283`).toBeLessThanOrEqual(0.283);
      expect(m.mouthGapIod, `Vince ${tier} laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD < 0.16`).toBeGreaterThanOrEqual(0.16);
      expect(m.dMouthOpenIod, `Vince ${tier} laugh opening delta ${m.dMouthOpenIod.toFixed(4)} IOD > 0.22`).toBeLessThanOrEqual(0.22);
    }
    expect(shapes.mouthStretchLeft ?? 0, "Vince laugh mouthStretchLeft < 0.40").toBeGreaterThanOrEqual(0.40);
    expect(shapes.mouthStretchRight ?? 0, "Vince laugh mouthStretchRight < 0.40").toBeGreaterThanOrEqual(0.40);
  });
});
