// A PUSH SQUEEZED INTO A RUN IS DRAWN AS A VARIANT THAT CAN BE DRAWN IN ITS TICKS (the lead's ruling B752,
// Dec 5, 2026). When the game asks one man for two actions on one tick (he tops up, then he raises), the run
// is squeezed into the seconds of the last (src/scenes/sal/puppet/actions.ts, `runMostSeconds`): each gets 28
// ticks, 7 puppet steps. The toss's lift and drop then fall between two drawn steps, and on the tick of the
// release the drawn hand is still over his money: MEASURED 0.2908 m from the table's middle (Donnie, seed 3,
// tick 81,803 on commit 0c520711), the line's ring 0.16 m (tests/men.test.ts, "stacks a man pushes are let go
// past his line").
// This test holds the table the mend reads (`PUSH_LEAST_TICKS`) against the pose itself:
//   - for every man, every push and every variant: at every length from the table's number up to the
//     action's own, the hand is inside the line's ring on the tick of every release;
//   - the number is the least: one tick under it, for at least one of the three men, it is not;
//   - `pushVariantFor` keeps the pick where it can be drawn and gives the next that can where it cannot;
//   - the case that failed: a raise of 28 ticks picked as the toss is drawn as the slide, and its releases
//     are inside the ring for all three men.
// It reads no clock and plays no night.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { ACTIONS, PUSH_LEAST_TICKS, pushVariantFor } from "../src/scenes/sal/puppet/actions";
import { handPoints, marksOf } from "../src/scenes/sal/puppet/api";
import { LINE } from "../src/scenes/table/layout";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const SINCE = 4000;
const hz = config.clock.tickHz;

/** The hand's largest distance from the table's middle on the ticks of the releases of a push of `ticks`, from his rest. Metres. */
const worstRelease = (man: ManName, action: string, variant: number, ticks: number): number => {
  const world = emptyWorld(config, 3);
  const s: ManState = { ...world.men[man], action, variant, args: [], actionSince: SINCE, actionUntil: SINCE + ticks, busyUntil: SINCE + ticks };
  const men = { ...world.men, [man]: s } as Record<ManName, ManState>;
  let worst = 0;
  let releases = 0;
  for (const m of marksOf(s, man)) {
    if (m.mark !== "release") continue;
    releases++;
    const hand = handPoints({ men, tick: m.tick, seed: 3 } as never, man).right;
    worst = Math.max(worst, Math.hypot(hand[0], hand[2]));
  }
  expect(releases, `${man} ${action} variant ${variant}: its releases`).toBeGreaterThan(0);
  return worst;
};
const natural = (action: string): number => Math.round(ACTIONS[action]!.seconds([]) * hz);

describe("a push squeezed into a run (B752)", () => {
  it("the table of least ticks is what the pose gives: inside the line's ring at every release from the number up, and not one tick under it", () => {
    const rows: string[] = [];
    for (const [action, least] of Object.entries(PUSH_LEAST_TICKS)) {
      expect(least.length, `${action}: one number a variant`).toBe(ACTIONS[action]!.variants);
      for (let v = 0; v < least.length; v++) {
        const from = least[v]!;
        expect(from, `${action} variant ${v}: its number is no more than the action's own ticks`).toBeLessThanOrEqual(natural(action));
        for (const man of MEN) for (let n = from; n <= natural(action); n++) expect(worstRelease(man, action, v, n), `${man} ${action} variant ${v} at ${n} ticks`).toBeLessThan(LINE.radius);
        const under = MEN.map((man) => worstRelease(man, action, v, from - 1));
        rows.push(`${action} variant ${v}: least ${from} ticks; one tick under it the hand is ${under.map((x) => x.toFixed(4)).join(" / ")} m (Sal / Vince / Donnie)`);
        // The slide of a single push holds down to one puppet step: nothing under it to show.
        if (from > 8) expect(Math.max(...under), `${action} variant ${v}: at ${from - 1} ticks one man at the least is outside the ring`).toBeGreaterThanOrEqual(LINE.radius);
      }
    }
    console.log(`MEASURED ${rows.join("\nMEASURED ")}`);
  });

  it("the pick stands where it can be drawn; where it cannot, the next variant that can is drawn; no pick is changed at the action's own length", () => {
    for (const [action, least] of Object.entries(PUSH_LEAST_TICKS)) {
      for (let v = 0; v < least.length; v++) {
        expect(pushVariantFor(action, v, natural(action))).toBe(v);
        expect(pushVariantFor(action, v, least[v]!)).toBe(v);
        for (let n = 4; n < least[v]!; n += 4) {
          const got = pushVariantFor(action, v, n);
          if (least.some((x) => n >= x)) expect(n, `${action} picked ${v} at ${n} ticks is drawn as ${got}`).toBeGreaterThanOrEqual(least[got]!);
          else expect(got).toBe(v);
        }
      }
    }
    expect(pushVariantFor("lean back", 1, 4)).toBe(1);
    expect(pushVariantFor("top up", 0, 4)).toBe(0);
  });

  it("the case that failed: a raise of 28 ticks picked as the toss is 0.28 m or more outside for every man; drawn as the variant the mend gives, every release is inside the ring", () => {
    const got = pushVariantFor("raise", 1, 28);
    expect(got).toBe(2);
    for (const man of MEN) {
      const before = worstRelease(man, "raise", 1, 28);
      const after = worstRelease(man, "raise", got, 28);
      console.log(`MEASURED ${man} raise of 28 ticks: the toss ${before.toFixed(4)} m, drawn as variant ${got} ${after.toFixed(4)} m; the ring ${LINE.radius} m`);
      expect(before).toBeGreaterThanOrEqual(0.28);
      expect(after).toBeLessThan(LINE.radius);
    }
  });
});
