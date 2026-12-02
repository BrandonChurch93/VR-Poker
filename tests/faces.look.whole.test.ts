// THE THREE FROM-POINTS OF A LOOK ARE WRITTEN WHOLE (src/faces/CONTRACT.md, section 7).
//
// When a new look begins, the engine writes where the eyes, the head and the shoulders aim at that tick
// (`lookFromNow`) as the new look's three from-points. This test holds the rule that they are written as
// `lookFromNow` gives them, not rounded. It needs no engine: it makes the two slices itself.
//
// Why: on the scene's branch (`agent/scene-sal` 8dfbd86d, Dec 2, 2026) the engine rounded the three points to a
// tenth of a millimetre, and `tests/faces.look.night.test.ts` failed at seed 1987: Sal, tick 53292, a look that
// began 20 ticks into the look before, when the head is at its fastest. The look's own step was 3.69821 mm of
// the 3.73696 mm its seconds allow; the rounding moved the from-point 0.04854 mm more; the head's aim point went
// 3.74459 mm in that tick. The second test here is that tick, made again from its own numbers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { liveOf, lookFromNow } from "../src/faces";
import type { FaceWorld } from "../src/faces";

const hz = config.clock.tickHz;
const L = liveOf(config);
// As in tests/faces.look.night.test.ts: the steepest a smooth ease climbs is 1.5 times its mean.
const shareATick = (seconds: number) => 1.5 / (seconds * hz);
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// The engine's rounding of a place (src/scenes/sal/puppet/vec.ts, `tidy`): a tenth of a millimetre.
const tenth = (p: Vec3): Vec3 => [Math.round(p[0] * 10000) / 10000, Math.round(p[1] * 10000) / 10000, Math.round(p[2] * 10000) / 10000];
const whole = (p: Vec3): Vec3 => [p[0], p[1], p[2]];

interface Slice { lookPoint: Vec3; lookFromPoint: Vec3; lookSince: number; lookFromEyes: Vec3; lookFromShoulders: Vec3 }
const worldOf = (m: Slice): FaceWorld => ({ seed: 1987, men: { Sal: m } }) as unknown as FaceWorld;
const PARTS = [["eyes", L.eyeSeconds], ["head", L.headSeconds], ["shoulders", L.shoulderSeconds]] as const;

/**
 * A look from `from` to `to` begins at tick 0. A second look, to `next`, begins `after` ticks later, its three
 * from-points written by `write`. Gives, for each part, how far its aim point went in the tick the second look
 * began, over what its seconds allow on the longer of the two looks' lines (the night test's own measure).
 */
const overAtTheStart = (from: Vec3, to: Vec3, next: Vec3, after: number, write: (p: Vec3) => Vec3): Record<string, number> => {
  const before: Slice = { lookPoint: to, lookFromPoint: from, lookSince: 0, lookFromEyes: from, lookFromShoulders: from };
  const was = lookFromNow(worldOf(before), "Sal", after - 1, config);
  const now = lookFromNow(worldOf(before), "Sal", after, config);
  const second: Slice = { lookPoint: next, lookFromPoint: write(now.head), lookSince: after, lookFromEyes: write(now.eyes), lookFromShoulders: write(now.shoulders) };
  const aims = lookFromNow(worldOf(second), "Sal", after, config);
  const over: Record<string, number> = {};
  for (const [part, seconds] of PARTS) {
    const key = part === "head" ? "lookFromPoint" : part === "eyes" ? "lookFromEyes" : "lookFromShoulders";
    const allowed = Math.max(dist(before[key], to), dist(second[key], next)) * shareATick(seconds);
    over[part] = dist(aims[part], was[part]) - allowed;
  }
  return over;
};

// The look of the night of seed 1987 that failed: Sal's head from the deck to the table, then back to the deck.
const FROM: Vec3 = [-0.027, 0.76, -0.367];
const TO: Vec3 = [-0.0006, 0.74, -0.3];
const NEXT: Vec3 = [-0.0151, 0.7284, -0.3125];

describe("the three from-points of a look are written whole, not rounded", () => {
  it("written as lookFromNow gives them: no part's aim point outruns its seconds in the tick a look begins, whenever it begins", () => {
    let most = -Infinity;
    const lines: [Vec3, Vec3, Vec3][] = [[FROM, TO, NEXT], [[0.31, 0.92, -0.4], [-0.52, 0.71, 0.18], [0.05, 1.1, 0.6]], [[0, 0.75, -0.3], [0.004, 0.752, -0.297], [0.3, 0.8, 0.1]]];
    for (const [from, to, next] of lines) {
      for (let after = 1; after <= 90; after++) {
        const over = overAtTheStart(from, to, next, after, whole);
        for (const [part] of PARTS) {
          most = Math.max(most, over[part]!);
          // A thousandth of a millimetre for the sums, as the night test has it.
          expect(over[part], `${part}, a look begun ${after} ticks into the look before`).toBeLessThanOrEqual(1e-6);
        }
      }
    }
    console.log(`faces: from-points written whole: an aim point past its seconds by at most ${Math.round(Math.max(0, most) * 1e6) / 1000} mm`);
  });

  it("rounded to a tenth of a millimetre, the head's aim point outruns its seconds: the scene's night of seed 1987, tick 53292, made again", () => {
    const whole20 = overAtTheStart(FROM, TO, NEXT, 20, whole);
    const tenth20 = overAtTheStart(FROM, TO, NEXT, 20, tenth);
    console.log(`faces: a look begun 20 ticks into the look before: the head's aim point over its seconds by ${Math.round(whole20.head! * 1e6) / 1000} mm written whole, by ${Math.round(tenth20.head! * 1e6) / 1000} mm rounded to a tenth of a millimetre`);
    expect(whole20.head).toBeLessThanOrEqual(1e-6);
    // The night measured 0.0076 mm over. The rounding is the only thing that differs between the two.
    expect(tenth20.head).toBeGreaterThan(1e-6);
    expect(tenth20.head).toBeGreaterThan(0.000005);
    expect(tenth20.head).toBeLessThan(0.00001);
  });
});
