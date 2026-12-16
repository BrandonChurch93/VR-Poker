// SAL CALLS THE ANTE WHOLE, AND IN THE FILE'S THREE WAYS IN TURN (the register's row sal.action.call-the-ante; the
// lead's B8028, Dec 15, 2026: "the next unbuilt thing by npm run parts").
//
// What was so (MEASURED Dec 15, 2026, seed 1987, 23 calls): the file holds three performances of it (pats the felt
// twice; raps his knuckles twice and opens a palm; his finger goes round the table: 33, 40 and 34 puppet steps), the
// puppet had one variant, so number 1 played for every hand; and the game gives the action 6 puppet steps, so he
// was cut to his rest on its step 6 every time, as his hand reached the felt.
//
// Now: the hand's number comes with the event and picks the performance (hand 1 the first, then 2, 3, 1, ...; no
// stream is read), and the performance is played to its last step: the action runs out on the game's own 6 steps
// as before, his rest begins as before, and the steps the performance has left ride that rest (the puppet's
// `rideSteps`, src/scenes/sal/puppet/system.ts): his slice names the call to the performance's end and nothing
// else of the night moves (tests/men.salturns.test.ts steps the same night with it and without). His own ante,
// a business or a reaction of his, when one begins sooner, ends it as a start ends any action.
//
// The rows read ticks and steps only; seconds are printed, never asserted against a wall clock.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { performanceAt, playedFor, WHOLE_ACTIONS, wholeSteps } from "../src/scenes/sal/built/played";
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

  it("plays the file's performance of that number, to its last step: this action and no other of the game's", () => {
    expect(WHOLE_ACTIONS).toEqual([ANTE]);
    for (let v = 0; v < 3; v += 1) {
      const played = playedFor(ANTE, v, NAMES);
      expect(played.kind).toBe("PLAYS");
      expect(played.name).toBe(clipOf(v));
      expect(wholeSteps({ action: ANTE, variant: v }, k)).toBe(STEPS[clipOf(v)]);
    }
    expect([0, 1, 2].map((v) => STEPS[clipOf(v)])).toEqual([33, 40, 34]);
    for (const [name, def] of Object.entries(ACTIONS)) {
      if (name === ANTE) continue;
      for (let v = 0; v < (def.byArgs ?? def.variants); v += 1) expect(wholeSteps({ action: name, variant: v }, k), name).toBeNull();
    }
    // A number the file does not hold: no length of the drawer's, the puppet's own stands.
    expect(wholeSteps({ action: ANTE, variant: 7 }, k)).toBeNull();
  });

  it("in a night: hands 1, 2 and 3 are called the three ways, each drawn step by step to its end or to a start of his, and the game waits its own 6 steps", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const calls: { at: number; variant: number; hand: number; until: number; busy: number | null; whole: number; ended: number; by: string; since: number }[] = [];
    let was = -1;
    let open: (typeof calls)[number] | null = null;
    for (let i = 0; i < 14000 && (calls.length < 3 || open); i += 1) {
      night.engine.step(1);
      const s = world.men.Sal;
      const T = world.tick;
      if (open && s.action === ANTE && s.actionSince === open.at) {
        // Every tick of it: the performance of the hand's number, at the step the ticks give.
        expect(T).toBeLessThan(open.at + STEPS[clipOf(open.variant)]! * k);
        expect(performanceAt(s, T, k, NAMES)).toEqual({ name: clipOf(open.variant), step: Math.floor((T - open.at) / k), as: "PLAYS" });
        // Past the game's seconds his slice names it to the performance's end.
        if (T >= open.until) open.whole = s.actionUntil;
      }
      if (s.actionSince === was) continue;
      was = s.actionSince;
      if (open) {
        open.ended = T;
        open.by = s.action;
        open.since = s.actionSince;
        open = null;
      }
      if (s.action !== ANTE) continue;
      open = { at: T, variant: s.variant, hand: world.game.view!.handNumber, until: s.actionUntil, busy: s.busyUntil, whole: -1, ended: -1, by: "", since: -1 };
      calls.push(open);
    }
    expect(calls.map((c) => c.hand)).toEqual([1, 2, 3]);
    expect(calls.map((c) => c.variant)).toEqual([0, 1, 2]);
    for (const c of calls) {
      const steps = STEPS[clipOf(c.variant)]!;
      const game = Math.max(k, Math.floor((ACTIONS[ANTE]!.seconds([]) * clockNumbers(config).tickHz) / k) * k);
      // The action is given the game's own seconds, and the game is held those and no longer, as before.
      expect(c.until - c.at, `hand ${c.hand}`).toBe(game);
      expect(c.busy! - c.at, `hand ${c.hand}`).toBe(game);
      expect(game).toBeLessThan(steps * k);
      // From there the slice names it to the performance's last step.
      expect(c.whole - c.at, `hand ${c.hand}`).toBe(steps * k);
      // It runs out at its last step, and his rest is the one that began where the game's seconds ended; or a
      // start of his ends it sooner.
      expect(c.ended).toBeLessThanOrEqual(c.at + steps * k);
      if (c.ended === c.at + steps * k && c.by === "idle") expect(c.since).toBe(c.until);
      expect(c.by).not.toBe(ANTE);
      console.log(`hand ${c.hand}: number ${c.variant + 1}, ${steps} steps (${(steps * k / clockNumbers(config).tickHz).toFixed(2)} s) from tick ${c.at}; ended at step ${(c.ended - c.at) / k} by ${c.by}`);
    }
  }, 120_000);
});
