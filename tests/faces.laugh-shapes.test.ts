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
  measureBrowRidgeMeans,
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
  const brows = measureBrowRidgeMeans(r, pos);
  return { eyes, mouth, brows };
};

const fmtEye = (tag: string, e: ReturnType<ReturnType<typeof loadHeadPictureReader>["measureBothEyes"]>["L"]) =>
  `${tag}: rat=${e.ratio.toFixed(3)} low=${e.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${e.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${e.expr.shapeRatio.toFixed(2)}@${e.expr.maxOffsetD.toFixed(2)}D`;

describe("B686 (3) / B1252: per-man laugh weights against built film & rough heads (both eyes)", () => {
  // B1312 (2): Vince closed in Merge 8 by 9262cd92; B1340 (3): browDown = 0 in the laugh.
  it("Vince hits B1231 (1) F2 lower-lid squeeze (ratio 0.382..0.582, lower >= 0.39, upper <= 0.20), open mouth, and neutral brows", () => {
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
    // B1340 (3): browDown in the laugh is 0 for Sal and Vince.
    expect(shapes.browDownLeft ?? 0).toBe(0);
    expect(shapes.browDownRight ?? 0).toBe(0);
    expect(shapes.browOuterUpLeft ?? 0).toBe(0);
    expect(shapes.browOuterUpRight ?? 0).toBe(0);
    expect(shapes.browInnerUp ?? 0).toBe(0);
  });

  // B1300 (1): Donnie closed in Merge 7 by 3d07821d.
  it("Donnie hits B1231 (3) F3 eye band (0.495..0.695, lower >= 0.17, upper <= 0.27, lower >= upper) and open mouth", () => {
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

  // B1303 (3): Sal closed in Merge 7 by 5a3e7e62.
  it("Sal hits B1230 (1) / B1231 (6) F1 lower-lid squeeze (ratio 0.536..0.736, lower >= 0.21, upper <= 0.15) and open mouth", () => {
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

  // B1252 (2) / B1442 (1): "the opening's shape" sheet row per man (greatest height anywhere <= 1.15x pupil column in laugh and smile, both eyes, both tiers).
  // All three men MET on Merge 20 (Vince 793a1ba6 closed Row 1 per B1442 (1)).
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

  // B1392 (3): Donnie's laugh brows MET on both tiers against F3 laugh vs rest:
  //   F3 laugh - rest lower-edge mean: Donnie R +0.0853 IOD (band [0.0653, 0.1053]), Donnie L +0.0656 IOD (band [0.0456, 0.0856]).
  it("Donnie's laugh brows rise into F3's band on both tiers (B1392 (3))", () => {
    const shapes = peakLaughShapes("Donnie");
    for (const tier of TIERS) {
      const { brows } = measureTier("Donnie", tier, shapes);
      expect(brows.R.mean, `Donnie ${tier} laugh R brow ${brows.R.mean.toFixed(4)} outside [0.0653, 0.1053]`).toBeGreaterThanOrEqual(0.0653);
      expect(brows.R.mean, `Donnie ${tier} laugh R brow ${brows.R.mean.toFixed(4)} outside [0.0653, 0.1053]`).toBeLessThanOrEqual(0.1053);
      expect(brows.L.mean, `Donnie ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [0.0456, 0.0856]`).toBeGreaterThanOrEqual(0.0456);
      expect(brows.L.mean, `Donnie ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [0.0456, 0.0856]`).toBeLessThanOrEqual(0.0856);
    }
  });

  // B1438 (4): Sal's laugh brows rise into F1's band (L +0.086 ± 0.02, R +0.024 ± 0.02) on both tiers.
  it("Sal's laugh brows rise into F1's band on both tiers (B1438 (4))", () => {
    const shapes = peakLaughShapes("Sal");
    for (const tier of TIERS) {
      const { brows } = measureTier("Sal", tier, shapes);
      expect(brows.L.mean, `Sal ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [0.066, 0.106]`).toBeGreaterThanOrEqual(0.066);
      expect(brows.L.mean, `Sal ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [0.066, 0.106]`).toBeLessThanOrEqual(0.106);
      expect(brows.R.mean, `Sal ${tier} laugh R brow ${brows.R.mean.toFixed(4)} outside [0.004, 0.044]`).toBeGreaterThanOrEqual(0.004);
      expect(brows.R.mean, `Sal ${tier} laugh R brow ${brows.R.mean.toFixed(4)} outside [0.004, 0.044]`).toBeLessThanOrEqual(0.044);
    }
  });

  // B1392 (4): Vince's left brow in laugh NOT MET on either tier (owed by Vince's head builder):
  //   F2 laugh - rest lower-edge mean: Vince L -0.0735 IOD (band [-0.0935, -0.0535]);
  //   built e8fd48ec2: lower-edge +0.0008 film / +0.0015 rough (ridge mean -0.0075 film / -0.0085 rough); browDownLeft=1.0 caps at -0.0306/-0.0394.
  it.fails("Vince's left brow in laugh drops into F2's band [-0.0935, -0.0535] IOD on both tiers (B1392 (4), owed by Vince's head builder)", () => {
    const shapes = peakLaughShapes("Vince");
    for (const tier of TIERS) {
      const { brows } = measureTier("Vince", tier, shapes);
      expect(brows.L.mean, `Vince ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [-0.0935, -0.0535]`).toBeGreaterThanOrEqual(-0.0935);
      expect(brows.L.mean, `Vince ${tier} laugh L brow ${brows.L.mean.toFixed(4)} outside [-0.0935, -0.0535]`).toBeLessThanOrEqual(-0.0535);
    }
  });
});
