import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import type { ManName } from "../src/game/events";
import { SEAT, worldWith } from "./faces.helpers";
import {
  deformMesh,
  loadHeadPictureReader,
  OPENING_SHAPE_BAR,
  SPLIT_GIVE_OR_TAKE,
} from "./faces.sheet-reader";

// B686 (3) & B1252: Weights per man, held by a test that reads both eyes' openings on both tiers
// (`film` and `rough`) using the single pupil-column z-buffer picture reader (B1252 (1)),
// opening-shape ratio <= 1.15 (B1252 (2)), lid split with ±0.09 printed (B1252 (3)), and
// middle-column mouth opening (with lips' thickness) / lip gap (with teeth) (B1252 (4)).

const TIERS = ["film", "rough"] as const;

const peakLaughShapes = (man: ManName): Record<string, number> => {
  const world = worldWith(1987, man, null, 100);
  world.talk.speaking.push({
    speaker: man,
    lineId: "F1.03",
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
  const face = faceAt({
    man,
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  });
  return face.shapes;
};

const smileShapes = (man: ManName): Record<string, number> => {
  const world = worldWith(1987, man, null, 100);
  return faceAt({
    man,
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    body: { puff: 0, smile: 1, brow: 0 },
  }).shapes;
};

const measureTier = (man: ManName, tier: "film" | "rough", shapes: Record<string, number>) => {
  const r = loadHeadPictureReader(resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`));
  const pos = deformMesh(r.head, shapes);
  const eyes = r.measureBothEyes(pos);
  const mouth = r.measureMouth(pos);
  return { eyes, mouth };
};

const fmtEye = (tag: string, e: ReturnType<ReturnType<typeof loadHeadPictureReader>["measureBothEyes"]>["L"]) =>
  `${tag}: rat=${e.ratio.toFixed(3)} low=${e.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${e.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${e.expr.shapeRatio.toFixed(2)}@${e.expr.maxOffsetD.toFixed(2)}D`;

describe("B686 (3) / B1252: per-man laugh weights against built film & rough heads (both eyes)", () => {
  // B1232 (2): open B1231 (1)(b) sheet bar on Merge 5 (B1252 picture reader lowerRiseFrac film L 0.343 / R 0.324, rough L 0.353 / R 0.324 < 0.39; owed by Vince head builder).
  it.fails("Vince hits B1231 (1) F2 lower-lid squeeze (ratio 0.382..0.582, lower >= 0.39, upper <= 0.20), open mouth, and lowered brows", () => {
    const shapes = peakLaughShapes("Vince");
    const byTier = TIERS.map((tier) => {
      const m = measureTier("Vince", tier, shapes);
      console.log(`MEASURED B1252 Vince ${tier} laugh | ${fmtEye("L", m.eyes.L)} | ${fmtEye("R", m.eyes.R)} | dMouthOpen=${m.mouth.dMouthOpenIod.toFixed(4)} IOD (${m.mouth.dMouthOpenMm.toFixed(2)}mm) mouthGap=${m.mouth.mouthGapIod.toFixed(4)} IOD (${m.mouth.mouthGapMm.toFixed(2)}mm)`);
      return { tier, ...m };
    });
    for (const { tier, eyes, mouth } of byTier) {
      for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
        expect(e.ratio, `Vince ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.382, 0.582]`).toBeGreaterThanOrEqual(0.382);
        expect(e.ratio, `Vince ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.382, 0.582]`).toBeLessThanOrEqual(0.582);
        expect(e.lowerRiseFrac, `Vince ${tier} ${side} laugh lower-lid rise ${e.lowerRiseFrac.toFixed(3)}±0.09 < 0.39`).toBeGreaterThanOrEqual(0.39);
        expect(e.upperDropFrac, `Vince ${tier} ${side} laugh upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.20`).toBeLessThanOrEqual(0.20);
      }
      expect(mouth.dMouthOpenIod, `Vince ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD < 0.213`).toBeGreaterThanOrEqual(0.213);
      expect(mouth.mouthGapIod, `Vince ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD < 0.225`).toBeGreaterThanOrEqual(0.225);
    }
    expect(shapes.browDownLeft ?? 0).toBeGreaterThan(0);
    expect(shapes.browDownRight ?? 0).toBeGreaterThan(0);
    expect(shapes.browOuterUpLeft ?? 0).toBe(0);
    expect(shapes.browOuterUpRight ?? 0).toBe(0);
    expect(shapes.browInnerUp ?? 0).toBe(0);
  });

  // B1232 (2): open B1231 (3)(b),(c) sheet bar on Merge 5 (B1252 picture reader film L 0.808 / R 0.846, rough L 0.760 / R 0.800 > 0.695; lowerRiseFrac film 0.154 < 0.17; mouthGapIod 0.3115 < 0.326; owed by Donnie head builder / faces weights).
  it.fails("Donnie hits B1231 (3) F3 eye band (0.495..0.695, lower >= 0.17, upper <= 0.27, lower >= upper) and open mouth", () => {
    const shapes = peakLaughShapes("Donnie");
    const byTier = TIERS.map((tier) => {
      const m = measureTier("Donnie", tier, shapes);
      console.log(`MEASURED B1252 Donnie ${tier} laugh | ${fmtEye("L", m.eyes.L)} | ${fmtEye("R", m.eyes.R)} | dMouthOpen=${m.mouth.dMouthOpenIod.toFixed(4)} IOD (${m.mouth.dMouthOpenMm.toFixed(2)}mm) mouthGap=${m.mouth.mouthGapIod.toFixed(4)} IOD (${m.mouth.mouthGapMm.toFixed(2)}mm)`);
      return { tier, ...m };
    });
    for (const { tier, eyes, mouth } of byTier) {
      for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
        expect(e.ratio, `Donnie ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.495, 0.695]`).toBeGreaterThanOrEqual(0.495);
        expect(e.ratio, `Donnie ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.495, 0.695]`).toBeLessThanOrEqual(0.695);
        expect(e.lowerRiseFrac, `Donnie ${tier} ${side} laugh lower-lid rise ${e.lowerRiseFrac.toFixed(3)}±0.09 < 0.17`).toBeGreaterThanOrEqual(0.17);
        expect(e.upperDropFrac, `Donnie ${tier} ${side} laugh upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.27`).toBeLessThanOrEqual(0.27);
        expect(e.lowerRiseFrac, `Donnie ${tier} ${side} laugh lower-lid rise ${e.lowerRiseFrac.toFixed(3)} < upper-lid drop ${e.upperDropFrac.toFixed(3)}`).toBeGreaterThanOrEqual(e.upperDropFrac);
      }
      expect(mouth.dMouthOpenIod, `Donnie ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD < 0.295`).toBeGreaterThanOrEqual(0.295);
      expect(mouth.mouthGapIod, `Donnie ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD < 0.326`).toBeGreaterThanOrEqual(0.326);
    }
  });

  // B1232 (2): open B1230 (1)(b),(c) / B1231 (6) sheet bar on Merge 5 (B1252 picture reader film L 0.857 / R 0.826, rough L 0.810 / R 0.826 > 0.736; lowerRiseFrac 0.095..0.143 < 0.21; dMouthOpenIod 0.1436 < 0.176; mouthGapIod 0.0000 < 0.19; owed by Sal head builder).
  it.fails("Sal hits B1230 (1) / B1231 (6) F1 lower-lid squeeze (ratio 0.536..0.736, lower >= 0.21, upper <= 0.15) and open mouth", () => {
    const shapes = peakLaughShapes("Sal");
    const byTier = TIERS.map((tier) => {
      const m = measureTier("Sal", tier, shapes);
      console.log(`MEASURED B1252 Sal ${tier} laugh | ${fmtEye("L", m.eyes.L)} | ${fmtEye("R", m.eyes.R)} | dMouthOpen=${m.mouth.dMouthOpenIod.toFixed(4)} IOD (${m.mouth.dMouthOpenMm.toFixed(2)}mm) mouthGap=${m.mouth.mouthGapIod.toFixed(4)} IOD (${m.mouth.mouthGapMm.toFixed(2)}mm)`);
      return { tier, ...m };
    });
    for (const { tier, eyes, mouth } of byTier) {
      for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
        expect(e.ratio, `Sal ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.536, 0.736]`).toBeGreaterThanOrEqual(0.536);
        expect(e.ratio, `Sal ${tier} ${side} laugh eye ratio ${e.ratio.toFixed(3)} outside [0.536, 0.736]`).toBeLessThanOrEqual(0.736);
        expect(e.lowerRiseFrac, `Sal ${tier} ${side} laugh lower-lid rise ${e.lowerRiseFrac.toFixed(3)}±0.09 < 0.21`).toBeGreaterThanOrEqual(0.21);
        expect(e.upperDropFrac, `Sal ${tier} ${side} laugh upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.15`).toBeLessThanOrEqual(0.15);
      }
      expect(mouth.dMouthOpenIod, `Sal ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD < 0.176`).toBeGreaterThanOrEqual(0.176);
      expect(mouth.mouthGapIod, `Sal ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD < 0.19`).toBeGreaterThanOrEqual(0.19);
    }
  });

  // B1252 (2): "the opening's shape" sheet row per man (greatest height anywhere <= 1.15x pupil column in laugh and smile, both eyes, both tiers).
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`${man}: the opening's shape (greatest visible-ball height <= ${OPENING_SHAPE_BAR}x pupil column in laugh and smile, both eyes, both tiers)`, () => {
      const laugh = peakLaughShapes(man);
      const smile = smileShapes(man);
      for (const tier of TIERS) {
        for (const [exprName, shapes] of [["laugh", laugh], ["smile", smile]] as const) {
          const { eyes } = measureTier(man, tier, shapes);
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            expect(
              e.expr.shapeRatio,
              `${man} ${tier} ${exprName} ${side}: opening's shape maxH/pupil=${e.expr.shapeRatio.toFixed(2)} (> ${OPENING_SHAPE_BAR}) at offset ${e.expr.maxOffsetD.toFixed(2)}D`,
            ).toBeLessThanOrEqual(OPENING_SHAPE_BAR);
          }
        }
      }
    });
  }
});
