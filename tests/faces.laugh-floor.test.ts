// B1580 (1), (3), (7)(b): Laugh floor between beats, closed-lip smile ease-out after last beat,
// word-own mouth from 10 ticks before first letter, Sal lower-lid lift at beats, and Vince B1580 (7)(b).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt, readPerformance, valuesAt } from "../src/faces";
import { SAL_SPEECH_JAW_SCALE } from "../src/faces/face";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader, measureBrowRidgeMeans } from "./faces.sheet-reader";

const d210Raw = JSON.parse(readFileSync("public/faces/D2.10.json", "utf8")) as unknown;
const d210 = readPerformance(d210Raw)!;

describe("B1580 (1), (3), (7)(b): laugh beat lower lids, between-beat floor, and Vince (b)", () => {
  it("B1580 (3): D2.10 floor holds between beats (tick 84), jaw shuts within 12 ticks after last beat (tick 124 <= 0.05) with closed-lip smile, and mouth is word's own from tick 140 (jaw <= 0.22)", () => {
    const w = worldWith(1987, "Sal", d210, 0);
    const at = (tick: number) => faceAt({ man: "Sal", world: w, tick, performance: d210, stepped: true, config });

    const f84 = at(84);
    const f124 = at(124);
    const f140 = at(140);
    const raw140 = valuesAt(d210, f140.line.frame);

    console.log(
      `MEASURED B1580 (3) D2.10: t84(jaw=${(f84.shapes.jawOpen ?? 0).toFixed(3)}, smL=${(f84.shapes.mouthSmileLeft ?? 0).toFixed(3)}, chkL=${(f84.shapes.cheekSquintLeft ?? 0).toFixed(3)}) ` +
      `t124(jaw=${(f124.shapes.jawOpen ?? 0).toFixed(3)}, smL=${(f124.shapes.mouthSmileLeft ?? 0).toFixed(3)}) ` +
      `t140(jaw=${(f140.shapes.jawOpen ?? 0).toFixed(3)}, rawJaw=${(raw140.jawOpen ?? 0).toFixed(3)}, smL=${(f140.shapes.mouthSmileLeft ?? 0).toFixed(3)})`
    );

    // Between beats (beat 70 .. beat 105): open-mouth laugh floor holds.
    expect(f84.shapes.jawOpen).toBeGreaterThanOrEqual(0.18);
    expect(f84.shapes.mouthSmileLeft).toBeGreaterThanOrEqual(0.40);

    // After last beat (105): jaw shuts within 12 ticks (by tick 117), so at tick 124 jawOpen <= 0.05
    // while closed-lip smile eases out over 40 ticks.
    expect(f124.shapes.jawOpen).toBeLessThanOrEqual(0.05);
    expect(f124.shapes.mouthSmileLeft).toBeGreaterThanOrEqual(0.20);

    // From 10 ticks before first letter (150 - 10 = 140): mouth is the word's own (jawOpen <= 0.22 and equals raw * SAL_SPEECH_JAW_SCALE per B2443 (1)).
    expect(f140.shapes.jawOpen).toBeLessThanOrEqual(0.22);
    expect(f140.shapes.jawOpen).toBeCloseTo((raw140.jawOpen ?? 0) * SAL_SPEECH_JAW_SCALE, 4);
    expect(f140.shapes.mouthSmileLeft).toBeCloseTo(raw140.mouthSmileLeft ?? 0, 4);
  });

  it("B1580 (1): Sal lower lids lift at the laugh beats (ticks 18 and 70 of D2.10)", () => {
    const w = worldWith(1987, "Sal", d210, 0);
    const f18 = faceAt({ man: "Sal", world: w, tick: 18, performance: d210, stepped: true, config });
    const f70 = faceAt({ man: "Sal", world: w, tick: 70, performance: d210, stepped: true, config });
    console.log(
      `MEASURED B1580 (1) D2.10 beats: t18(sqL=${(f18.shapes.eyeSquintLeft ?? 0).toFixed(3)}, sqR=${(f18.shapes.eyeSquintRight ?? 0).toFixed(3)}) ` +
      `t70(sqL=${(f70.shapes.eyeSquintLeft ?? 0).toFixed(3)}, sqR=${(f70.shapes.eyeSquintRight ?? 0).toFixed(3)})`
    );
    expect(f18.shapes.eyeSquintLeft).toBeGreaterThanOrEqual(0.35);
    expect(f18.shapes.eyeSquintRight).toBeGreaterThanOrEqual(0.28);
    expect(f70.shapes.eyeSquintLeft).toBeGreaterThanOrEqual(0.32);
    expect(f70.shapes.eyeSquintRight).toBeGreaterThanOrEqual(0.25);
  });

  it("B3234 (1) / B3670 (2): Vince laugh mix holds V1 peak (jawOpen 0.36, mouthLowerDown 0.20, mouthUpperUp 0.14, mouthStretch 0.45) and eyeSquint sum 0.57", () => {
    const v = LAUGH_MIX_BY_MAN.Vince;
    expect(v.pulse.jawOpen).toBeCloseTo(0.36, 3);
    expect(v.pulse.mouthLowerDownLeft).toBeCloseTo(0.20, 3);
    expect(v.pulse.mouthLowerDownRight).toBeCloseTo(0.20, 3);
    expect(v.pulse.mouthUpperUpLeft).toBeCloseTo(0.14, 3);
    expect(v.pulse.mouthUpperUpRight).toBeCloseTo(0.14, 3);
    expect(v.hold.mouthStretchLeft).toBeCloseTo(0.45, 3);
    expect(v.hold.mouthStretchRight).toBeCloseTo(0.45, 3);
    expect((v.hold.eyeSquintLeft ?? 0) + (v.pulse.eyeSquintLeft ?? 0)).toBeCloseTo(0.57, 3);
    expect((v.hold.eyeSquintRight ?? 0) + (v.pulse.eyeSquintRight ?? 0)).toBeCloseTo(0.57, 3);
  });

  // B3163 (3) (m125 J24) / B3829 (2) (m260) / B4048 / B4661 (1) / B4689 (2) (A1, 1c900686):
  // Sal laugh pulse holds jawOpen 0.22, mouthLowerDownLeft/Right 0.22 / 0.25 (A1 values).
  it("B3163 (3) / B3829 (2) / B4048 / B4661 (1) / B4689 (2): Sal laugh mix holds A1 peak (jawOpen 0.22, mouthLowerDown 0.22/0.25, sal_laughUpperLip sum 1.0)", () => {
    const s = LAUGH_MIX_BY_MAN.Sal;
    expect(s.pulse.jawOpen).toBeCloseTo(0.22, 3);
    expect(s.pulse.mouthLowerDownLeft).toBeCloseTo(0.22, 3);
    expect(s.pulse.mouthLowerDownRight).toBeCloseTo(0.25, 3);
    expect((s.hold.sal_laughUpperLip ?? 0) + (s.pulse.sal_laughUpperLip ?? 0)).toBeCloseTo(1.0, 3);
  });

  // B1667 (2): Sal's D2.10 laugh brows land in the high-arc band (browInnerUp 0.90, browOuterUp L/R 0.65)
  // on both tiers at ticks 18 and 70, with both brows' middles level within 0.015 IOD.
  it("B1667 (2): Sal D2.10 ticks 18 and 70 high-arc brows rise in band and stay level on both tiers", () => {
    const w = worldWith(1987, "Sal", d210, 0);
    const innerBands = {
      film: [0.145, 0.175] as const,
      rough: [0.170, 0.200] as const,
    };
    const midBands = {
      film: [0.160, 0.185] as const,
      rough: [0.170, 0.195] as const,
    };
    for (const tier of ["film", "rough"] as const) {
      const reader = loadHeadPictureReader(resolve(`public/assets/men/sal-head.${tier}.glb`));
      const [inLo, inHi] = innerBands[tier];
      const [midLo, midHi] = midBands[tier];
      for (const tick of [18, 70] as const) {
        const f = faceAt({ man: "Sal", world: w, tick, performance: d210, stepped: true, config });
        const b = measureBrowRidgeMeans(reader, deformMesh(reader.head, f.shapes));
        expect(b.L.inner, `Sal ${tier} t=${tick} L.inner ${b.L.inner.toFixed(4)}`).toBeGreaterThanOrEqual(inLo);
        expect(b.L.inner, `Sal ${tier} t=${tick} L.inner ${b.L.inner.toFixed(4)}`).toBeLessThanOrEqual(inHi);
        expect(b.R.inner, `Sal ${tier} t=${tick} R.inner ${b.R.inner.toFixed(4)}`).toBeGreaterThanOrEqual(inLo);
        expect(b.R.inner, `Sal ${tier} t=${tick} R.inner ${b.R.inner.toFixed(4)}`).toBeLessThanOrEqual(inHi);
        expect(b.L.mid, `Sal ${tier} t=${tick} L.mid ${b.L.mid.toFixed(4)}`).toBeGreaterThanOrEqual(midLo);
        expect(b.L.mid, `Sal ${tier} t=${tick} L.mid ${b.L.mid.toFixed(4)}`).toBeLessThanOrEqual(midHi);
        expect(b.R.mid, `Sal ${tier} t=${tick} R.mid ${b.R.mid.toFixed(4)}`).toBeGreaterThanOrEqual(midLo);
        expect(b.R.mid, `Sal ${tier} t=${tick} R.mid ${b.R.mid.toFixed(4)}`).toBeLessThanOrEqual(midHi);
        expect(Math.abs(b.L.mid - b.R.mid), `Sal ${tier} t=${tick} |L.mid - R.mid|`).toBeLessThanOrEqual(0.015);
      }
    }
  });
});
