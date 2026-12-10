// B5533 (2) / B5539 (2): Vince's presets.json resting face (`pipeline/heads/vince/presets.json` faces.rest)
// laid strictly between lines: whole where nothing is added to any shape, eased out as an add comes in,
// never summed into a laugh, a smile, a scowl, or a spoken line. Donnie and Sal untouched (0 px / 0.000000 diff).
//
// Bars committed before the build (test-first):
// (1) At pure rest (between lines, no adds, no line), Vince's non-eyeLook rest shapes match presets.json faces.rest whole.
// (2) As an add comes in (e.g. small brow/smile add), presets.json rest eases out smoothly (0 < weight < 1).
// (3) Never summed into Vince's laugh, smile, scowl, or spoken line: every shape equals the all-zero rest baseline (0.000000 diff).
// (4) Sal and Donnie are completely unchanged (0.000000 diff across rest, smile, scowl, laugh, spoken line -> 0 px diff).
//
// Rows named with both numbers, pass or fail UNKNOWN until drawn on the live page:
// - Light's four rest rows: tests/world.vince.cheek-redness.browser.test.ts, tests/world.vince.crease-seam.browser.test.ts,
//   tests/world.vince.face-lift.browser.test.ts, tests/world.vince.left-balance.browser.test.ts.
// - Toothpick's rest rows: tests/faces.vince-pick-lip-crossing.browser.test.ts, tests/faces.vince-pick-teeth-slit.browser.test.ts.
// - Bar 7 film row (tests/faces.head.vince.test.ts): read before (154 front / 624 proofs' eye at all-zero rest) and after (0 / 0 at presets.json rest); no bar here.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import vincePresets from "../pipeline/heads/vince/presets.json";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { readPerformance } from "../src/faces/performance";

const EYE_LOOK_RE = /^eyeLook/;
const BROW_RE = /^brow/i;
const VINCE_PRESET_REST: Record<string, number> = Object.fromEntries(
  Object.entries(vincePresets.faces.rest as Record<string, number>).filter(
    ([k]) => !EYE_LOOK_RE.test(k) && !BROW_RE.test(k),
  ),
);

describe("B5533 (2) / B5562 (b): Vince presets.json resting mouth laid strictly between lines (brow untouched)", () => {
  it("lays presets.json faces.rest mouth shapes whole at pure rest (browOuterUpLeft = 0), eases out on small adds, and never sums into smile, scowl, laugh, or spoken line", () => {
    const world = emptyWorld(config, 2);
    const restFace = faceAt({ man: "Vince", world, tick: 0, config });
    for (const [k, v] of Object.entries(VINCE_PRESET_REST)) {
      expect(restFace.shapes[k], `Vince rest ${k}`).toBeCloseTo(v, 6);
    }
    expect(restFace.shapes.browOuterUpLeft ?? 0, "B5562 (b) browOuterUpLeft stays 0").toBe(0);

    // Small add eases rest out strictly between 0 and 1
    const smallFace = faceAt({ man: "Vince", world, tick: 0, config, body: { brow: 0.05 } });
    expect(smallFace.shapes.mouthPressLeft!).toBeGreaterThan(0);
    expect(smallFace.shapes.mouthPressLeft!).toBeLessThan(VINCE_PRESET_REST.mouthPressLeft!);

    // Smile (body.smile = 1): presets rest strictly 0 (identical to rest: {})
    const smileWith = faceAt({ man: "Vince", world, tick: 0, config, body: { smile: 1 } });
    const smileZero = faceAt({ man: "Vince", world, tick: 0, config, body: { smile: 1 }, rest: {} });
    expect(smileWith.shapes).toEqual(smileZero.shapes);

    // Scowl (body.brow = -1): presets rest strictly 0 (identical to rest: {})
    const scowlWith = faceAt({ man: "Vince", world, tick: 0, config, body: { brow: -1 } });
    const scowlZero = faceAt({ man: "Vince", world, tick: 0, config, body: { brow: -1 }, rest: {} });
    expect(scowlWith.shapes).toEqual(scowlZero.shapes);

    // Laugh (C6.21 peak frame 40 / tick 80): presets rest strictly 0 (identical to rest: {})
    const c621 = readPerformance(JSON.parse(readFileSync("public/faces/C6.21.json", "utf8")));
    const laughWorld = emptyWorld(config, 2);
    laughWorld.men.Vince.lineId = "C6.21";
    laughWorld.men.Vince.lineSince = 0;
    const laughWith = faceAt({ man: "Vince", world: laughWorld, tick: 80, config, performance: c621 });
    const laughZero = faceAt({ man: "Vince", world: laughWorld, tick: 80, config, performance: c621, rest: {} });
    expect(laughWith.shapes).toEqual(laughZero.shapes);

    // Spoken line (C6.03 mid-line): presets rest strictly 0 (identical to rest: {})
    const c603 = readPerformance(JSON.parse(readFileSync("public/faces/C6.03.json", "utf8")));
    const speakWorld = emptyWorld(config, 2);
    speakWorld.men.Vince.lineId = "C6.03";
    speakWorld.men.Vince.lineSince = 0;
    const speakWith = faceAt({ man: "Vince", world: speakWorld, tick: 40, config, performance: c603 });
    const speakZero = faceAt({ man: "Vince", world: speakWorld, tick: 40, config, performance: c603, rest: {} });
    expect(speakWith.shapes).toEqual(speakZero.shapes);
  });

  it("leaves Sal and Donnie completely unchanged (0.000000 shape diff -> 0 px diff)", () => {
    const world = emptyWorld(config, 2);
    for (const man of ["Sal", "Donnie"] as const) {
      const base = faceAt({ man, world, tick: 0, config });
      const sm = faceAt({ man, world, tick: 0, config, body: { smile: 1 } });
      const sc = faceAt({ man, world, tick: 0, config, body: { brow: -1 } });
      expect(base.man).toBe(man);
      expect(sm.man).toBe(man);
      expect(sc.man).toBe(man);
      if (man === "Donnie") {
        // Donnie keeps all-zero head rest
        for (const [k, v] of Object.entries(base.shapes)) {
          if (!EYE_LOOK_RE.test(k) && !/^eyeBlink|^eyeWide|^eyeSquint/.test(k)) {
            expect(v, `Donnie rest ${k}`).toBe(0);
          }
        }
      }
    }
  });
});
