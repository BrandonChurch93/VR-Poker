// THE POT'S RAKE SOUNDS WHEN THE HAND MEETS THE PILE (stepRake of src/sound/system.ts; the sound builder, Dec 16, 2026,
// on the lead's B8587: "propose separately an evidence-backed source keyed to the real grab, including
// absent/cut/split pot and two-hand cases"). A PROPOSAL on its own branch: the working line keeps the row on
// `pot_pushed`.
//
// The list: money.rake, "The pot raked in", from "the pot as it is pulled in". The row was written on the tick the
// game says `pot_pushed`; the pot's pieces are drawn standing until the built dealer's hands meet the pile, 24 ticks
// after "pull in the pot" starts and 44 after "push the pot" starts. Now the row is written on that tick.
//
// WHAT IS ASKED:
//   (1) the two steps are the body's own (record.seated.film.json, `handsMeetThePile[0].step` of all six performances);
//   (2) by the rule, on stamps written as the table writes them: a hand at it (pull, push), one hand and two (the
//       same step), a pot shared (one row), a cut before the touch (the tick of the cut, where the table's own reader
//       `placeOnMove` first moves the piece), a cut after it (the touch), no hand at it (the tick the stamp was
//       written), no piece sent (the tick after it was said), stamps never written (one puppet step, then the rule);
//   (3) a night (night.first, seed 2, the built dealer seated from his shipped body, his own giver registered, as the
//       page does): for every pot one row of money.rake, on the tick of the touch the giver itself answers for the
//       pot's pieces; on the tick before every piece stands, on that tick one rides.
// Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Thing, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { forgetNoSteps, forgetSteps, placeOnMove, type HandMove, type HandSteps } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { RAKE_TOUCH_STEPS, rakeDue, soundOfHappening, stepRake } from "../src/sound/system";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const PULL = RAKE_TOUCH_STEPS["pull in the pot"]! * K;
const PUSH = RAKE_TOUCH_STEPS["push the pot"]! * K;
const SAID = 100;
const pot = (to: string[]) => ({ kind: "pot_pushed", tick: SAID, hand: 1, to }) as unknown as GameEvent;

type Stamp = Record<string, unknown>;
/** A piece of the pot as the table stamps it on the tick after the game says the pot (`stampMove`), not yet written by `stampMen`. */
const sent = (id: string, first = SAID + 1): Stamp => ({ id, mvSeat: "Sal", mvKind: "pot", mvFirst: first, mvNth: 0, mvOf: 1 });
/** What `stampMen` writes on it: his action, its start, the tick it was written; or no hand at it. */
const written = (action: string, since: number, known: number, more: Stamp = {}): Stamp => ({ mvAction: action, mvVariant: 0, mvSince: since, mvKnown: known, mvCut: null, ...more });

/** Steps the rake alone from SAID to `to`. `stamps(tick)` gives the pot pieces' data on that tick (the table steps before the sound). */
const heard = (to: number, stamps: (tick: number) => Stamp[], said: Record<number, GameEvent> = { [SAID]: pot(["You"]) }): string[] => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const out: string[] = [];
  for (let tick = SAID; tick <= to; tick++) {
    world.tick = tick;
    world.game.happenings = said[tick] ? [said[tick]!] : [];
    (world.things as { list: unknown[] }).list = stamps(tick).map((data) => ({ id: data.id, kind: "stack", heldBy: null, data }));
    const before = world.sound.events.length;
    stepRake(world, ctx);
    for (const row of world.sound.events.slice(before)) out.push(`${row.tick} ${row.id} ${row.source}`);
  }
  return out;
};
/** Two pieces, stamped on SAID + 1, written on `known` with his action begun on `since`. */
const withHand = (action: string, since: number, known: number, more: (tick: number) => Stamp = () => ({})) => (tick: number): Stamp[] =>
  tick <= SAID ? [] : ["stack.a", "stack.b"].map((id) => ({ ...sent(id), ...(tick >= known ? { ...written(action, since, known), ...more(tick) } : {}) }));

describe("the pot's rake, by the body's record", () => {
  it("the step the hands meet the pile is 6 in every pull and 11 in every push", () => {
    const record = JSON.parse(readFileSync("src/scenes/sal/built/record.seated.film.json", "utf8")) as { actions: { performances: { name: string; handsMeetThePile?: { step: number; nodes: string[] }[] }[] } };
    const of = (prefix: string) => record.actions.performances.filter((p) => p.name.startsWith(prefix));
    const pulls = of("sal.action.pull-in-the-pot.");
    const pushes = of("sal.action.push-the-pot.");
    expect(pulls.length).toBe(3);
    expect(pushes.length).toBe(3);
    for (const p of pulls) expect(p.handsMeetThePile?.[0]?.step, p.name).toBe(RAKE_TOUCH_STEPS["pull in the pot"]);
    for (const p of pushes) expect(p.handsMeetThePile?.[0]?.step, p.name).toBe(RAKE_TOUCH_STEPS["push the pot"]);
    // one hand and two: both are among them, on the same step
    expect([...pulls, ...pushes].map((p) => p.handsMeetThePile![0]!.nodes.length).sort()).toEqual([1, 1, 1, 2, 2, 2]);
    expect(Object.keys(RAKE_TOUCH_STEPS).sort()).toEqual(["pull in the pot", "push the pot"]);
    expect(soundOfHappening(pot(["You"]))).toEqual({ id: "money.rake", source: "table", force: expect.any(Number) });
  });
});

describe("the pot's rake, by the rule", () => {
  it("a hand at it: the row is on the tick of the touch, once; pull and push", () => {
    // his action begins 1 to 4 ticks after the pot is said; the table writes it on the next tick
    for (const d of [1, 2, 3, 4]) {
      expect(heard(SAID + 200, withHand("pull in the pot", SAID + d, SAID + d + 1)), `pull +${d}`).toEqual([`${SAID + d + PULL} money.rake table`]);
      expect(heard(SAID + 200, withHand("push the pot", SAID + d, SAID + d + 1)), `push +${d}`).toEqual([`${SAID + d + PUSH} money.rake table`]);
    }
    expect(PULL).toBe(24);
    expect(PUSH).toBe(44);
    // an action begun before the move's first tick whose step is already past: the move's first tick (the giver's `max(first, ...)`)
    expect(heard(SAID + 200, withHand("pull in the pot", SAID - 60, SAID + 1))).toEqual([`${SAID + 1} money.rake table`]);
  });

  it("a pot shared: one pot said, the pieces of two winners on one action of his, one row", () => {
    const stamps = (tick: number): Stamp[] => (tick <= SAID ? [] : ["stack.You.1", "stack.You.2", "stack.Vince.1", "stack.Vince.2"].map((id) => ({ ...sent(id), ...(tick >= SAID + 3 ? written("push the pot", SAID + 2, SAID + 3) : {}) })));
    expect(heard(SAID + 300, stamps, { [SAID]: pot(["You", "Vince"]) })).toEqual([`${SAID + 2 + PUSH} money.rake table`]);
  });

  it("his action cut before the touch: the tick of the cut, where the table's own reader first moves the piece; cut after it: the touch", () => {
    const since = SAID + 2;
    const touch = since + PUSH;
    const cut = SAID + 20;
    expect(heard(SAID + 200, withHand("push the pot", since, since + 1, (tick) => (tick >= cut ? { mvCut: cut } : {})))).toEqual([`${cut} money.rake table`]);
    expect(heard(SAID + 200, withHand("push the pot", since, since + 1, (tick) => (tick >= touch + 5 ? { mvCut: touch + 5 } : {})))).toEqual([`${touch} money.rake table`]);
    // the table's reader, same numbers: the piece stands to the tick before the cut and goes on it
    const steps: HandSteps = { touch, letGo: touch + 20, holdAt: () => [0, 0.76, 0] };
    const move = (cutAt: number | null): HandMove => ({ seat: "Sal", kind: "pot", thing: "stack.a", thingKind: "stack", first: SAID + 1, nth: 0, of: 1, from: [0, 0.76, 0], to: [0, 0.76, 0.4], action: "push the pot", variant: 0, actionSince: since, cutAt }) as HandMove;
    expect(placeOnMove(move(cut), steps, cut - 1, clock.tickHz).part).toBe("stands");
    expect(placeOnMove(move(cut), steps, cut, clock.tickHz).part).toBe("goes");
    expect(placeOnMove(move(null), steps, touch - 1, clock.tickHz).part).toBe("stands");
    expect(placeOnMove(move(null), steps, touch, clock.tickHz).part).toBe("rides");
  });

  it("no hand at it (he began no pot action within one puppet step): the tick the table wrote it so", () => {
    const known = SAID + 1 + K;
    expect(heard(SAID + 200, withHand("pull in the pot", SAID + 1, known, () => ({ mvAlone: true })))).toEqual([`${known} money.rake table`]);
  });

  it("no piece sent (no table, or nothing in the middle): the rule alone, on the tick after it was said", () => {
    expect(heard(SAID + 200, () => [])).toEqual([`${SAID + 1} money.rake table`]);
    // the stamp of an older pot is not this one's
    expect(heard(SAID + 200, () => [{ ...sent("stack.old", SAID - 300), ...written("push the pot", SAID - 298, SAID - 297) }])).toEqual([`${SAID + 1} money.rake table`]);
  });

  it("pieces sent and never written (no men's engine): one puppet step, then the rule; two pots said: two rows", () => {
    expect(heard(SAID + 200, (tick) => (tick <= SAID ? [] : [sent("stack.a")]))).toEqual([`${SAID + 2 + K} money.rake table`]);
    const two = heard(SAID + 200, withHand("push the pot", SAID + 2, SAID + 3), { [SAID]: pot(["You"]), [SAID + 10]: pot(["You"]) });
    expect(two.length).toBe(2);
    expect(two[0]).toBe(`${SAID + 10} money.rake table`);
  });

  it("the due tick is read and nothing is written by it", () => {
    const world: World = emptyWorld(config, config.seed);
    world.tick = SAID + 5;
    const data = { ...sent("stack.a"), ...written("pull in the pot", SAID + 2, SAID + 3) };
    (world.things as { list: unknown[] }).list = [{ id: "stack.a", kind: "stack", heldBy: null, data }];
    const was = JSON.stringify(world.things.list);
    expect(rakeDue(world, { clock }, SAID)).toBe(SAID + 2 + PULL);
    expect(JSON.stringify(world.things.list)).toBe(was);
    expect(world.sound.events.length).toBe(0);
  });
});

describe("the pot's rake in a night, against the built dealer's own giver", () => {
  let off: (() => void) | null = null;
  beforeAll(async () => {
    await readTheList();
    const sal = await joinFromDisk("rough");
    seatSal(sal, config);
    off = registerSalHandSteps(sal as BuiltSal, config);
  }, 120000);
  afterAll(() => {
    off?.();
    forgetSteps();
    forgetNoSteps();
  });

  it("night.first, seed 2: every pot's one row is on the tick his hands meet its pieces", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const pots: { said: number; to: string; action: string; touch: number | null; stoodBefore: boolean; ridesOn: boolean; pieces: number }[] = [];
    let open: (typeof pots)[number] | null = null;
    const WANTED = 6;
    for (let n = 0; n < 60000 && (pots.length < WANTED || open !== null); n++) {
      // The step of tick T leaves world.tick at T + 1 (src/core/engine.ts): what is read here is of tick world.tick - 1.
      night.engine.step(1);
      const tick = world.tick - 1;
      const e = (world.game.happenings ?? []).find((h) => h.kind === "pot_pushed") as { to: string[] } | undefined;
      if (e && pots.length < WANTED) {
        open = { said: tick, to: e.to.join("+"), action: "", touch: null, stoodBefore: false, ridesOn: false, pieces: 0 };
        pots.push(open);
      }
      if (!open) continue;
      const list = world.things.list as Thing[];
      const pieces = list.filter((t) => t && t.data.mvKind === "pot" && Number(t.data.mvFirst) > open!.said);
      if (open.touch === null) {
        const answers = pieces.map((t) => stepsOnMove(list, t)).filter((a) => a !== null && a.alone !== true);
        if (answers.length > 0) {
          open.pieces = pieces.length;
          open.touch = Math.min(...answers.map((a) => a!.steps.touch));
          open.action = String(pieces[0]!.data.mvAction);
          // the table's reader, with the giver's own steps: every piece stands on the tick before, one rides on it
          open.stoodBefore = answers.every((a) => placeOnMove(a!.move, a!.steps, open!.touch! - 1, clock.tickHz).part === "stands");
          open.ridesOn = answers.some((a) => placeOnMove(a!.move, a!.steps, open!.touch!, clock.tickHz).part === "rides");
        }
      }
      if (tick > open.said + 300) open = null;
    }
    const rows = world.sound.events.filter((r) => r.id === "money.rake" && r.action === "play").map((r) => r.tick);
    console.log(`MEASURED (night.first, seed 2, the built dealer's giver): ${pots.map((p) => `pot said ${p.said} to ${p.to}, ${p.pieces} pieces, ${p.action}: touch +${(p.touch ?? NaN) - p.said}`).join("; ")}. money.rake on ${rows.map((t, i) => `+${t - (pots[i]?.said ?? NaN)}`).join(", ")}`);
    expect(pots.length).toBe(WANTED);
    expect(rows).toEqual(pots.map((p) => p.touch));
    for (const p of pots) {
      expect(p.pieces, `pot ${p.said}`).toBeGreaterThan(0);
      expect(p.stoodBefore, `pot ${p.said} stands before`).toBe(true);
      expect(p.ridesOn, `pot ${p.said} rides on`).toBe(true);
      expect(p.touch! - p.said, `pot ${p.said}`).toBeGreaterThanOrEqual(p.action === "push the pot" ? PUSH + 1 : PULL + 1);
      expect(p.touch! - p.said, `pot ${p.said}`).toBeLessThanOrEqual((p.action === "push the pot" ? PUSH : PULL) + K);
    }
    // both ways are in it: he pulls his own and pushes another's
    expect(new Set(pots.map((p) => p.action))).toEqual(new Set(["pull in the pot", "push the pot"]));
  }, 240000);
});
