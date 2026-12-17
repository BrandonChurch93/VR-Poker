// A CHANGE MOST OF WHICH IS THE POT'S, OUT OF A ROLL BROKEN AT THE PLAYER'S PLACE (the lead's B9425, B9442 and
// B9454, Dec 16, 2026; the case found by its input: tests/table.awardride LATEBUY=lighter SEED=2, the break of
// tick 67342, a bet of 4 out of a roll of 5).
//
// MEASURED before in that night: the player's one stack of change had no hand's steps and was laid in his pile 45
// ticks after the break; the pot's four were let go on four ticks, three pairs drawn through one another, one with
// no bone within 60 mm (69.8 mm). Rows here, from the giver's closed form (no night, no drawn body):
//   - with the wad's number written last in the arguments his hold goes out to the player's place: the player's
//     stack is in his hand from the change's touch to the let go and is at its landing there
//   - the pot's stacks ride on it in the table's order, one stack apart, the last of the move the highest, all of
//     them let go on ONE whole step after the touch, the one nearest the pot's middle; no step over the table's bar
//   - with no number written the pot's stack is where it was before this change, the last the lowest
// What is NOT here: the arguments' reading of the table's stamps and the drawn hand (that night's test), a headset.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { FINE, FINE_PIVOTS, ROLL_ACTION, fineAskOf, fineHoldAt, fineRollArgs, fineRoom } from "../src/scenes/sal/built/fine";
import { CHANGE_OUT, ROLL_HOME, makeSalRollHomeGiver, rollBreakHoldIn, rollBreakHoldOnRoll } from "../src/scenes/sal/built/rollbreak";
import { STEPS, type HandMove } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const K = 4;
const HIGH = kindOf("stack").size[1];
const SINCE = 67344;
const UNTIL = SINCE + FINE.rollTicks;
const SEAT = { at: [-0.0018, 0, -0.8591] as Vec3, forward: [0, 0, 1] as Vec3 };
const REST = fineRoom(FINE_PIVOTS.holdRest, SEAT.at, SEAT.forward);
/** MEASURED in the case: the roll, the player's landing (the move's first) and the pot's four, in the move's order. */
const HOME: Vec3 = [-0.165, 0.767, 0.292];
const HIS: Vec3 = [-0.328, 0.743, 0.284];
const POTS: Vec3[] = [[0.021, 0.767, 0.059], [0.049, 0.767, -0.051], [0.034, 0.761, 0.06], [-0.043, 0.761, -0.068]];
const OF = 1 + POTS.length;
/** His hold at the let go: over the player's landing, the pot's four on the one stack that lies there, `wadInM` in the highest. */
const OUT: Vec3 = [HIS[0] - ROLL_HOME.knuckles[0], HIS[1] + HIGH * 0.5 + POTS.length * HIGH - ROLL_HOME.wadInM, HIS[2] - ROLL_HOME.knuckles[1]];
const ARGS14 = fineRollArgs(OF, rollBreakHoldOnRoll(HOME), rollBreakHoldIn(), [OUT[0], OUT[1] + ROLL_HOME.downM, OUT[2]], OUT) as (string | number)[];
const ASK = fineAskOf(ARGS14)!;
const hold = (t: number): Vec3 => fineHoldAt(Math.floor((t - SINCE) / K), FINE.rollTicks, K, ASK, REST).hold;
const move = (to: Vec3, nth: number, args: (string | number)[]): HandMove =>
  ({ seat: "Sal", kind: CHANGE_OUT, thing: `stack.You.${15 + nth}`, thingKind: "stack", first: SINCE - 1, nth, of: OF, from: [0, 0.94, -0.499], to, action: ROLL_ACTION, variant: 0, actionSince: SINCE, actionUntil: UNTIL, cutAt: null, args, fromHand: true }) as unknown as HandMove;

describe("Sal's change out of a roll broken at the player's place, most of it the pot's: the closed form", () => {
  test("the wad's number is read past the take's arguments and changes nothing in them", () => {
    expect(ARGS14.length).toBe(14);
    expect(fineAskOf([...ARGS14, 1])).toEqual(ASK);
    expect(far(HIS, [OUT[0] + ROLL_HOME.knuckles[0], HIS[1], OUT[2] + ROLL_HOME.knuckles[1]])).toBeLessThan(1e-9);
    for (const p of POTS) expect(Math.hypot(p[0] - HIS[0], p[2] - HIS[2])).toBeGreaterThan(ROLL_HOME.apartMostM);
  });

  test("the player's stack is in his hand to its landing; the pot's ride on it in the table's order and are let go on one step", () => {
    const giver = makeSalRollHomeGiver(config, SEAT);
    const args = [...ARGS14, 1];
    const wad = giver(move(HIS, 0, args))!;
    expect(wad).not.toBeNull();
    expect([wad.touch - SINCE, wad.letGo - SINCE]).toEqual([220, 328]);
    expect(far(wad.holdAt(wad.letGo), HIS)).toBeLessThan(1e-9);
    const pots = POTS.map((to, i) => giver(move(to, 1 + i, args))!);
    for (const p of pots) expect(p).not.toBeNull();
    const letGo = pots[0]!.letGo;
    expect(pots.map((p) => p.letGo), "one let go for the pot's part").toEqual(POTS.map(() => letGo));
    expect(pots.map((p) => p.touch - SINCE)).toEqual(POTS.map(() => 220));
    expect(letGo).toBeGreaterThan(pots[0]!.touch);
    expect(letGo).toBeLessThanOrEqual(wad.letGo);
    expect((letGo - SINCE) % K).toBe(0);
    let mostStep = 0;
    let mostFromHold = 0;
    for (let t = wad.touch; t <= letGo; t++) {
      const all = [wad.holdAt(t), ...pots.map((p) => p.holdAt(t))];
      const h = hold(t);
      all.forEach((p, i) => {
        // One pillar under his knuckles, a stack apart, the move's order upward (the table draws a later one over).
        expect(Math.hypot(p[0] - (h[0] + ROLL_HOME.knuckles[0]), p[2] - (h[2] + ROLL_HOME.knuckles[1])), `tick +${t - SINCE} stack ${i}`).toBeLessThan(1e-9);
        if (i > 0) expect(p[1] - all[i - 1]![1], `tick +${t - SINCE} stack ${i} over ${i - 1}`).toBeCloseTo(HIGH, 9);
        mostFromHold = Math.max(mostFromHold, far(p, [h[0] + ROLL_HOME.knuckles[0], h[1], h[2] + ROLL_HOME.knuckles[1]]));
      });
      // The highest stands `wadInM` under his hold's height with its top: his hold is in it.
      expect(h[1] - (all[OF - 1]![1] + HIGH * 0.5)).toBeCloseTo(-ROLL_HOME.wadInM, 9);
      if (t > wad.touch) for (const s of [wad, ...pots]) mostStep = Math.max(mostStep, far(s.holdAt(t), s.holdAt(t - 1)));
    }
    console.log(`MEASURED the wad with the pot's part on it: pot let go +${letGo - SINCE}, wad let go +${wad.letGo - SINCE}; longest step ${(mostStep * 1000).toFixed(1)} mm; lowest stack's middle ${(mostFromHold * 1000).toFixed(1)} mm under his knuckles' place`);
    expect(mostStep).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(mostFromHold).toBeLessThanOrEqual((OF - 0.5) * HIGH);
    // The let go is the whole step on which his hand is the nearest the pot (measured here to the middle of the
    // four landings: his hand goes away from the pot from the touch on, so it is the first whole step after it).
    const mid = [POTS.reduce((s, p) => s + p[0] / POTS.length, 0), POTS.reduce((s, p) => s + p[2] / POTS.length, 0)];
    const flat = (t: number): number => Math.hypot(hold(t)[0] + ROLL_HOME.knuckles[0] - mid[0]!, hold(t)[2] + ROLL_HOME.knuckles[1] - mid[1]!);
    let least = Infinity;
    for (let t = wad.touch + K; t <= wad.letGo; t += K) least = Math.min(least, flat(t));
    expect(flat(letGo)).toBeLessThanOrEqual(least + 1e-9);
    // After the let go the place given stands (the table has it go on from there); the wad rides on.
    for (const p of pots) expect(far(p.holdAt(letGo + 40), p.holdAt(letGo))).toBeLessThan(1e-9);
    expect(far(wad.holdAt(letGo + K), wad.holdAt(letGo))).toBeGreaterThan(0);
  });

  test("with no number written the pot's stack is as before: by its own landing, the last of the move the lowest", () => {
    const giver = makeSalRollHomeGiver(config, SEAT);
    const a = giver(move(POTS[0]!, 1, ARGS14))!;
    const b = giver(move(POTS[3]!, 4, ARGS14))!;
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    const t = a.touch + 1;
    expect(a.holdAt(t)[1] - hold(t)[1]).toBeCloseTo(-ROLL_HOME.overM + 3.5 * HIGH, 9);
    expect(b.holdAt(t)[1] - hold(t)[1]).toBeCloseTo(-ROLL_HOME.overM + 0.5 * HIGH, 9);
    const nearest = (to: Vec3): number => {
      let at = 0;
      let least = Infinity;
      for (let u = a.touch + K; u <= SINCE + 328; u += K) {
        const d = Math.hypot(hold(u)[0] + ROLL_HOME.knuckles[0] - to[0], hold(u)[2] + ROLL_HOME.knuckles[1] - to[2]);
        if (d < least - 1e-9) [least, at] = [d, u];
      }
      return at;
    };
    expect(a.letGo).toBe(nearest(POTS[0]!));
    expect(b.letGo).toBe(nearest(POTS[3]!));
  });
});
