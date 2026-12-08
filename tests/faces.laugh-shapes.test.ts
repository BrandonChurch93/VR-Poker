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
  // B1580 (7)(b) landed Vince laugh jawOpen 0.324 and eyeSquint 0.57 (0.37 hold + 0.20 pulse):
  //   built on 57d1c55d: film L/R ratio 0.407/0.407, rough L/R ratio 0.370/0.407 (rough L 0.370 < 0.382);
  //   film L open/width 0.124 < B1527 (6) 0.1472 (superseded by B1580 (7)(b) eyeSquint 0.57; Vince head/faces).
  it.fails("Vince hits B1231 (1) F2 lower-lid squeeze (ratio 0.382..0.582, lower >= 0.39, upper <= 0.20), open mouth, and neutral brows", () => {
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
        // B1527 (6): laugh eye opening >= 0.80 of F2's (L 0.184 -> 0.1472, R 0.187 -> 0.1496) on both tiers with cheeks raised.
        const f2Min = side === "L" ? 0.80 * 0.184 : 0.80 * 0.187;
        expect(e.expr.openOverWidth, `Vince ${tier} ${side} laugh open/width ${e.expr.openOverWidth.toFixed(3)} < 0.80 of F2 (${f2Min.toFixed(3)})`).toBeGreaterThanOrEqual(f2Min);
      }
      expect(mouth.dMouthOpenIod, `Vince ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD < 0.213`).toBeGreaterThanOrEqual(0.213);
      expect(mouth.mouthGapIod, `Vince ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD < 0.225`).toBeGreaterThanOrEqual(0.225);
    }
    expect(shapes.cheekSquintLeft ?? 0).toBeGreaterThanOrEqual(0.45);
    expect(shapes.cheekSquintRight ?? 0).toBeGreaterThanOrEqual(0.45);
    // B1340 (3): browDown in the laugh is 0 for Sal and Vince.
    expect(shapes.browDownLeft ?? 0).toBe(0);
    expect(shapes.browDownRight ?? 0).toBe(0);
    expect(shapes.browOuterUpLeft ?? 0).toBe(0);
    expect(shapes.browOuterUpRight ?? 0).toBe(0);
    // B1771 (2): Vince's laugh takes browInnerUp 0.90.
    expect(shapes.browInnerUp ?? 0).toBeCloseTo(0.90, 2);
  });

  // B3644 (2): Vince laugh peak opening ceiling against F2 (0.293 IOD); red at the page's jawOpen 0.50
  // (film 0.3649 / rough 0.3893 IOD > 0.330) and green at 0.36 (film 0.2925 / rough 0.3142 IOD).
  it("B3644 (2): Vince laugh peak lip gap stays <= 0.330 IOD and mouth opening delta <= 0.290 IOD on both tiers", () => {
    const shapes = peakLaughShapes("Vince");
    for (const tier of TIERS) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
      const mouth = r.measureMouth(deformMesh(r.head, shapes));
      expect(mouth.mouthGapIod, `Vince ${tier} laugh lip gap ${mouth.mouthGapIod.toFixed(4)} IOD > 0.330`).toBeLessThanOrEqual(0.330);
      expect(mouth.dMouthOpenIod, `Vince ${tier} laugh mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD > 0.290`).toBeLessThanOrEqual(0.290);
    }
  });

  // B1493 (4) & B1550 (3): Vince laugh peak chin drop within 15% of F2's ([0.0806, 0.1091] IOD) and front teeth rows gap within 0.03 of F2's 0.151 ([0.121, 0.181] IOD) on both tiers.
  // B3653 (1) (m227, rq3 & ty8) landed Vince laugh jawOpen 0.36: film chinDrop 0.1255 IOD > 0.1091 (teethGap 0.1582 in band), rough chinDrop 0.1226 IOD > 0.1091 (teethGap 0.1701 in band); Vince head/faces.
  it.fails("Vince laugh peak chin drop and teeth rows gap stand inside their bands on both tiers (B1493 (4), B1550 (3))", () => {
    const shapes = peakLaughShapes("Vince");
    for (const tier of TIERS) {
      const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
      const pos = deformMesh(r.head, shapes);
      const base = r.head.base;
      const part = r.head.part;
      let restMinY = Infinity;
      let exprMinY = Infinity;
      let upMidMinY = Infinity;
      let loMidMaxY = -Infinity;
      for (let i = 0; i < base.length / 3; i++) {
        const p = part ? part[i] : 0;
        const x = base[i * 3]!;
        const y = base[i * 3 + 1]!;
        const z = base[i * 3 + 2]!;
        const py = pos[i * 3 + 1]!;
        if (p === 0 && Math.abs(x) < 0.025 && z > 0.035 && y < -0.05) {
          if (y < restMinY) restMinY = y;
          if (py < exprMinY) exprMinY = py;
        }
        // Vince GLB partNumbers: 1 = teeth_upper, 2 = teeth_lower
        if (p === 1 && Math.abs(x) < 0.015 && py < upMidMinY) upMidMinY = py;
        if (p === 2 && Math.abs(x) < 0.015 && py > loMidMaxY) loMidMaxY = py;
      }
      const chinDropIod = ((restMinY - exprMinY) * 1000) / r.iodMm;
      const teethGapIod = ((upMidMinY - loMidMaxY) * 1000) / r.iodMm;
      expect(chinDropIod, `Vince ${tier} chin drop ${chinDropIod.toFixed(4)} IOD outside [0.0806, 0.1091]`).toBeGreaterThanOrEqual(0.0806);
      expect(chinDropIod, `Vince ${tier} chin drop ${chinDropIod.toFixed(4)} IOD outside [0.0806, 0.1091]`).toBeLessThanOrEqual(0.1091);
      expect(teethGapIod, `Vince ${tier} teeth rows gap ${teethGapIod.toFixed(4)} IOD outside [0.121, 0.181]`).toBeGreaterThanOrEqual(0.121);
      expect(teethGapIod, `Vince ${tier} teeth rows gap ${teethGapIod.toFixed(4)} IOD outside [0.121, 0.181]`).toBeLessThanOrEqual(0.181);
    }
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
  // B1580 (7)(b) landed Vince laugh eyeSquint 0.57: built on 0299cc1f rough laugh L maxH/pupil=1.18 (> 1.15; owed by Vince's head builder if held at 0.57).
  // B2406 (1): Sal's 402ebbc50 pair passes <= 1.15x pupil column on both tiers (film L 1.06/R 1.12, rough L 1.14/R 1.13); flipped from it.fails back to it (laid only together with 402ebbc50).
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    const shapeIt = man === "Vince" ? it.fails : it;
    shapeIt(`${man}: the opening's shape (greatest visible-ball height <= ${OPENING_SHAPE_BAR}x pupil column in laugh and smile, both eyes, both tiers)`, () => {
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

  // B1392 (4) / B1527 (4): Vince's laugh brows NOT MET on either tier (owed by Vince's head builder):
  //   F2 laugh - rest both brows stand in [-0.0935, -0.0535] IOD (B1527 (4));
  //   built 57d1c55d (all points under painted brow, incl. _PART 7, B1527 (3)): L -0.0119 film / -0.0117 rough, R -0.0118 film / -0.0117 rough.
  it.fails("Vince's laugh brows drop into F2's band [-0.0935, -0.0535] IOD on both tiers (B1392 (4) / B1527 (4), owed by Vince's head builder)", () => {
    const shapes = peakLaughShapes("Vince");
    for (const tier of TIERS) {
      const { brows } = measureTier("Vince", tier, shapes);
      for (const [side, b] of [["L", brows.L], ["R", brows.R]] as const) {
        expect(b.mean, `Vince ${tier} laugh ${side} brow ${b.mean.toFixed(4)} outside [-0.0935, -0.0535]`).toBeGreaterThanOrEqual(-0.0935);
        expect(b.mean, `Vince ${tier} laugh ${side} brow ${b.mean.toFixed(4)} outside [-0.0935, -0.0535]`).toBeLessThanOrEqual(-0.0535);
      }
    }
  });
});
