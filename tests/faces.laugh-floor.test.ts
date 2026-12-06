// B1580 (1), (3), (7)(b): Laugh floor between beats, closed-lip smile ease-out after last beat,
// word-own mouth from 10 ticks before first letter, Sal lower-lid lift at beats, and Vince B1580 (7)(b).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt, readPerformance, valuesAt } from "../src/faces";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { worldWith } from "./faces.helpers";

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

    // From 10 ticks before first letter (150 - 10 = 140): mouth is the word's own (jawOpen <= 0.22 and equals raw file).
    expect(f140.shapes.jawOpen).toBeLessThanOrEqual(0.22);
    expect(f140.shapes.jawOpen).toBeCloseTo(raw140.jawOpen ?? 0, 4);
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

  it("B1633 (3): Vince laugh mix holds jawOpen 0.50 at C6.21 peak and eyeSquint sum 0.57", () => {
    const v = LAUGH_MIX_BY_MAN.Vince;
    expect(v.pulse.jawOpen).toBeCloseTo(0.50, 3);
    expect((v.hold.eyeSquintLeft ?? 0) + (v.pulse.eyeSquintLeft ?? 0)).toBeCloseTo(0.57, 3);
    expect((v.hold.eyeSquintRight ?? 0) + (v.pulse.eyeSquintRight ?? 0)).toBeCloseTo(0.57, 3);
  });
});
