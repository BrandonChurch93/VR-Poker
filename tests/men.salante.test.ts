// SAL CALLS THE ANTE WHOLE, AND IN THE FILE'S THREE WAYS IN TURN (the register's row sal.action.call-the-ante; the
// lead's B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so (MEASURED Dec 15, 2026, seed 1987, 23 calls): the file holds three performances of it (pats the felt
// twice; raps his knuckles twice and opens a palm; his finger goes round the table: 33, 40 and 34 puppet steps), the
// puppet had one variant, so number 1 played for every hand; and the game gives the action 6 puppet steps, so he
// was cut to his rest on its step 6 every time, as his hand reached the felt.
//
// Now: the hand's number comes with the event and picks the performance (hand 1 the first, then 2, 3, 1, ...; no
// stream is read), and the action lasts as long as the performance drawn for it (the puppet's `clipSteps`, as
// Vince's and Donnie's by B520 (2)). The game is not held: `busyUntil` is the game's own 6 steps as before, and
// the night's ticks are the same. His own ante, when it comes sooner, cuts it as any start of the game does.
//
// The rows read ticks and steps only; seconds are printed, never asserted against a wall clock.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { clipSteps, performanceAt, playedFor, WHOLE_ACTIONS } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, ANTE_WAYS } from "../src/scenes/sal/puppet/actions";
import { RESPONSES } from "../src/scenes/sal/puppet/respond";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const ANTE = "call the ante";
const STEPS = seconds.steps as Readonly<Record<string, number>>;
const NAMES = new Set(Object.keys(STEPS));
const clipOf = (variant: number): string => `sal.action.call-the-ante.${variant + 1}`;

describe("Sal's call of the ante", () => {
  it("takes its performance from the hand's number, the file's three in turn, and the puppet draws among one", () => {
    const def = ACTIONS[ANTE]!;
    expect(def.variants).toBe(1);
    expect(ANTE_WAYS).toBe(3);
    expect(def.byArgs).toBe(ANTE_WAYS);
    for (let hand = 1; hand <= 12; hand += 1) {
      expect(def.variantOf!([hand]), `hand ${hand}`).toBe((hand - 1) % 3);
      expect(def.variantOf!([hand])).not.toBe(def.variantOf!([hand + 1]));
    }
    // A start with no event (no number), or a number that is none: the first.
    for (const args of [[], ["You"], [Number.NaN], [Number.POSITIVE_INFINITY]] as const) expect(def.variantOf!(args), JSON.stringify(args)).toBe(0);
    for (const hand of [0, -1, -7, 2.9]) expect([0, 1, 2]).toContain(def.variantOf!([hand]));
    // The game's seconds for it are no performance's: what the game waits for does not move by the pick.
    for (let v = 0; v < 3; v += 1) expect(def.seconds([v + 1], { unit: "sal", variant: v })).toBe(def.seconds([]));
    // The dealer's answer to the call carries the hand; another man only looks at him.
    const event = { kind: "ante_called", tick: 100, hand: 5 } as never;
    const told = { seatsIn: [] } as never;
    expect(RESPONSES.ante_called(event, "Sal", told, config)).toEqual([{ action: ANTE, args: [5], must: true }]);
    expect(RESPONSES.ante_called(event, "Vince", told, config)).toEqual([{ look: "Sal" }]);
  });

  it("plays the file's performance of that number, and lasts its steps: this action and no other of the game's", () => {
    expect(WHOLE_ACTIONS).toEqual([ANTE]);
    for (let v = 0; v < 3; v += 1) {
      const played = playedFor(ANTE, v, NAMES);
      expect(played.kind).toBe("PLAYS");
      expect(played.name).toBe(clipOf(v));
      expect(clipSteps({ action: ANTE, variant: v }, k)).toBe(STEPS[clipOf(v)]);
    }
    expect([0, 1, 2].map((v) => STEPS[clipOf(v)])).toEqual([33, 40, 34]);
    for (const [name, def] of Object.entries(ACTIONS)) {
      if (name === ANTE) continue;
      for (let v = 0; v < (def.byArgs ?? def.variants); v += 1) expect(clipSteps({ action: name, variant: v }, k), name).toBeNull();
    }
    // A number the file does not hold: no length of the drawer's, the puppet's own stands.
    expect(clipSteps({ action: ANTE, variant: 7 }, k)).toBeNull();
  });

  it("in a night: hands 1, 2 and 3 are called the three ways, each drawn step by step to its end or to his own ante, and the game waits its own 6 steps", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const calls: { at: number; variant: number; hand: number; until: number; busy: number | null; ended: number; by: string }[] = [];
    let was = -1;
    let open: (typeof calls)[number] | null = null;
    for (let i = 0; i < 14000 && (calls.length < 3 || open); i += 1) {
      night.engine.step(1);
      const s = world.men.Sal;
      const T = world.tick;
      if (open && T < open.until && s.actionSince === open.at) {
        // Every tick of it: the performance of the hand's number, at the step the ticks give.
        expect(performanceAt(s, T, k, NAMES)).toEqual({ name: clipOf(open.variant), step: Math.floor((T - open.at) / k), as: "PLAYS" });
      }
      if (s.actionSince === was) continue;
      was = s.actionSince;
      if (open) {
        open.ended = T;
        open.by = s.action;
        open = null;
      }
      if (s.action !== ANTE) continue;
      open = { at: T, variant: s.variant, hand: world.game.view!.handNumber, until: s.actionUntil, busy: s.busyUntil, ended: -1, by: "" };
      calls.push(open);
    }
    expect(calls.map((c) => c.hand)).toEqual([1, 2, 3]);
    expect(calls.map((c) => c.variant)).toEqual([0, 1, 2]);
    for (const c of calls) {
      const steps = STEPS[clipOf(c.variant)]!;
      // The action is the performance's length; the game is held the game's own seconds and no longer.
      expect(c.until - c.at, `hand ${c.hand}`).toBe(steps * k);
      expect(c.busy! - c.at, `hand ${c.hand}`).toBe(Math.max(k, Math.floor((ACTIONS[ANTE]!.seconds([]) * clockNumbers(config).tickHz) / k) * k));
      expect(c.busy! - c.at).toBeLessThan(steps * k);
      // It ends in his rest at its last step, or is cut by an action of the game (his own ante) and by nothing else.
      if (c.ended === c.until) expect(c.by).toBe("idle");
      else {
        expect(c.ended).toBeLessThan(c.until);
        expect(ACTIONS[c.by]!.kind, c.by).toBe("game");
      }
      console.log(`hand ${c.hand}: number ${c.variant + 1}, ${steps} steps (${(steps * k / clockNumbers(config).tickHz).toFixed(2)} s) from tick ${c.at}; ended at step ${(c.ended - c.at) / k} by ${c.by}`);
    }
  }, 120_000);
});
