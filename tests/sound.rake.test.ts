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
//       `placeOnMove` first moves the piece), a cut after it (the touch, and no second row), no hand at it (the tick
//       the stamp was written), stamps never written (one puppet step, then the rule);
//   (3) a night (night.first, seed 2, the built dealer seated from his shipped body, his own giver registered, as the
//       page does): for every pot one row of money.rake, on the tick of the touch the giver itself answers for the
//       pot's pieces; on the tick before every piece stands, on that tick one rides.
// AND BY THE LEAD'S B8609 (6:27 AM MST, Dec 16, 2026: "Match the giverless case to actual movement too where
// determinable, and preserve a defined, tested path for an isolated rules pot with no pieces; don't delay a real
// visible rake just to satisfy a synthetic empty event. Confirm no cut, leave/reseat or split causes a second or
// stale sound and include the two mixed-tier cases."):
//   (4) a dealer drawn with no hand (another man has a giver, he has none): the row is on the tick the first piece is
//       first off the place it lay on; by the rule, and in a night with Vince's and Donnie's own reach registered
//       and no giver of the dealer's, where the table's reader answers no hand for every piece;
//   (5) a pot of the rules alone (no money in the middle as it is said): its row on that very tick; money in the
//       middle is waited for one tick and no longer;
//   (6) no second and no stale row: a cut after the row, a giver taken away and put back while the pot waits (a
//       body leaving and seated again), a clock gone back under a waiting pot; in a night: his action cut before
//       the touch (a made cut), a pot shared by two (a made share, the table's own split), the player leaving while
//       the pot waits and the night after it;
//   (7) the two mixed tiers, as I read them (the three men of two different sets of files): the dealer of the film
//       files with Vince and Donnie of the rough ones, and the dealer of the rough files with Vince and Donnie of
//       the film ones, each with all three givers registered.
// Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type Ctx, type System, type Thing, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { reachDonnie } from "../src/scenes/donnie/built/man";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerReach } from "../src/scenes/men/reach";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { forgetNoSteps, forgetSteps, hasGiver, placeOnMove, registerHandSteps, type HandMove, type HandSteps } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { reachVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";
import { RAKE_TOUCH_STEPS, rakeDue, soundOfHappening, stepRake } from "../src/sound/system";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const PULL = RAKE_TOUCH_STEPS["pull in the pot"]! * K;
const PUSH = RAKE_TOUCH_STEPS["push the pot"]! * K;
const SAID = 100;
const pot = (to: string[]) => ({ kind: "pot_pushed", tick: SAID, hand: 1, to }) as unknown as GameEvent;

type Stamp = Record<string, unknown>;
/** A piece of the pot as it lies in the middle while the game says the pot (money.ts: `spot` "pot"). */
const lying = (id: string): Stamp => ({ id, spot: "pot" });
/** The same piece as the table sends and stamps it on the tick after (`potTo`, `stampMove`), not yet written by `stampMen`: its own way starts on `t0`. */
const sent = (id: string, first = SAID + 1, t0 = first): Stamp => ({ id, spot: "pile", path: true, pathT0: t0, mvSeat: "Sal", mvKind: "pot", mvFirst: first, mvNth: 0, mvOf: 1 });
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
  tick <= SAID ? ["stack.a", "stack.b"].map(lying) : ["stack.a", "stack.b"].map((id, n) => ({ ...sent(id, SAID + 1, SAID + 1 + 3 * n), ...(tick >= known ? { ...written(action, since, known), ...more(tick) } : {}) }));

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
    const stamps = (tick: number): Stamp[] => (tick <= SAID ? ["stack.You.1", "stack.You.2", "stack.Vince.1", "stack.Vince.2"].map(lying) : ["stack.You.1", "stack.You.2", "stack.Vince.1", "stack.Vince.2"].map((id) => ({ ...sent(id), ...(tick >= SAID + 3 ? written("push the pot", SAID + 2, SAID + 3) : {}) })));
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

  it("B8609, a pot of the rules alone (no money lies in the middle as it is said): its row on that very tick; money there that no table sends: the tick after", () => {
    expect(heard(SAID + 200, () => [])).toEqual([`${SAID} money.rake table`]);
    // the stamp of an older pot is not this one's, and money on a man's pile is not the middle's
    expect(heard(SAID + 200, () => [{ ...sent("stack.old", SAID - 300), ...written("push the pot", SAID - 298, SAID - 297) }])).toEqual([`${SAID} money.rake table`]);
    // money in the middle: the table is waited for one tick (it sends on the next), and no longer
    expect(heard(SAID + 200, () => [lying("stack.a")])).toEqual([`${SAID + 1} money.rake table`]);
    // a real pot is not held for it: with money in the middle and a hand at it the row is the touch's (above), never the tick it is said
    expect(heard(SAID + 200, withHand("pull in the pot", SAID + 2, SAID + 3))).toEqual([`${SAID + 2 + PULL} money.rake table`]);
  });

  it("pieces sent and never written (no men's engine): one puppet step, then the rule; two pots said: two rows, the first no later than the second is said", () => {
    expect(heard(SAID + 200, (tick) => (tick <= SAID ? [lying("stack.a")] : [sent("stack.a")]))).toEqual([`${SAID + 2 + K} money.rake table`]);
    const two = heard(SAID + 200, withHand("push the pot", SAID + 2, SAID + 3), { [SAID]: pot(["You"]), [SAID + 10]: pot(["You"]) });
    expect(two).toEqual([`${SAID + 10} money.rake table`, `${SAID + 10} money.rake table`]);
  });

  it("B8609, a dealer drawn with no hand (another man has a giver of steps, he has none): the tick the first piece is first off its place; with his own giver, and with no giver at all, the hand's tick", () => {
    const stamps = withHand("push the pot", SAID + 2, SAID + 3);
    const touch = `${SAID + 2 + PUSH} money.rake table`;
    expect([hasGiver("Sal"), hasGiver("Vince"), hasGiver("Donnie")]).toEqual([false, false, false]);
    // no body drawn at all (a night in Node, a take): the hand's rule
    expect(heard(SAID + 200, stamps)).toEqual([touch]);
    const offVince = registerHandSteps("Vince", () => null);
    try {
      // the first piece's own way starts on SAID + 1 (the second's three ticks on): it is off its place on SAID + 2
      expect(heard(SAID + 200, stamps)).toEqual([`${SAID + 2} money.rake table`]);
      // no hand at it by the stamp too (`mvAlone`): still where the world has it
      expect(heard(SAID + 200, withHand("pull in the pot", SAID + 1, SAID + 1 + K, () => ({ mvAlone: true })))).toEqual([`${SAID + 2} money.rake table`]);
      const offSal = registerHandSteps("Sal", () => null);
      try {
        expect(heard(SAID + 200, stamps)).toEqual([touch]);
      } finally {
        offSal();
      }
    } finally {
      offVince();
      forgetSteps();
      forgetNoSteps();
    }
    expect([hasGiver("Sal"), hasGiver("Vince")]).toEqual([false, false]);
  });

  it("B8609, no second and no stale row: a cut after the row, a giver taken away and put back while the pot waits, a clock gone back under a waiting pot", () => {
    const since = SAID + 2;
    const touch = since + PUSH;
    // a cut written after the row, and the stamps kept 300 ticks more: the one row
    expect(heard(SAID + 400, withHand("push the pot", since, since + 1, (tick) => (tick >= touch + 1 ? { mvCut: touch + 1 } : {})))).toEqual([`${touch} money.rake table`]);
    // A body leaving and seated again while the pot waits. Steps the rake with givers put on and off by tick.
    const withGivers = (plan: Record<number, () => void>): string[] => {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const stamps = withHand("push the pot", since, since + 1);
      for (let tick = SAID; tick <= SAID + 300; tick++) {
        plan[tick]?.();
        world.tick = tick;
        world.game.happenings = tick === SAID ? [pot(["You"])] : [];
        (world.things as { list: unknown[] }).list = stamps(tick).map((data) => ({ id: data.id, kind: "stack", heldBy: null, data }));
        stepRake(world, ctx);
      }
      return world.sound.events.map((row) => `${row.tick} ${row.id} ${row.source}`);
    };
    const offs: (() => void)[] = [];
    const on = (seat: "Sal" | "Vince") => () => void offs.push(registerHandSteps(seat, () => null));
    const allOff = () => offs.splice(0).forEach((f) => f());
    try {
      // the dealer's giver leaves on SAID + 10 with Vince's still there: his pieces are drawn where the world has
      // them from that tick (they left on SAID + 2): the row is on SAID + 10. He is seated again on SAID + 20: no other.
      on("Vince")();
      on("Sal")();
      expect(withGivers({ [SAID + 10]: () => offs[1]!(), [SAID + 20]: on("Sal") })).toEqual([`${SAID + 10} money.rake table`]);
      allOff();
      // every giver leaves on SAID + 10 and all are back on SAID + 20: nothing is drawn between, the hand's tick, once
      on("Vince")();
      on("Sal")();
      expect(withGivers({ [SAID + 10]: allOff, [SAID + 20]: () => (on("Vince")(), on("Sal")()) })).toEqual([`${since + PUSH} money.rake table`]);
      allOff();
      // the dealer's giver comes after the row was written: no other
      on("Vince")();
      expect(withGivers({ [SAID + 60]: on("Sal"), [SAID + 90]: allOff })).toEqual([`${SAID + 2} money.rake table`]);
    } finally {
      allOff();
      forgetSteps();
      forgetNoSteps();
    }
    // The clock goes back under a waiting pot (the log of a night begun again): the pot is that night's no more.
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const stamps = withHand("push the pot", since, since + 1);
    const at = (tick: number, said: boolean, list: Stamp[]) => {
      world.tick = tick;
      world.game.happenings = said ? [pot(["You"])] : [];
      (world.things as { list: unknown[] }).list = list.map((data) => ({ id: data.id, kind: "stack", heldBy: null, data }));
      stepRake(world, ctx);
    };
    for (let tick = SAID; tick <= SAID + 10; tick++) at(tick, tick === SAID, stamps(tick));
    expect(world.sound.events.length).toBe(0);
    for (let tick = 1; tick <= SAID + 300; tick++) at(tick, false, []);
    expect(world.sound.events.length).toBe(0);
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

// ---- nights ----
interface PotRead {
  said: number;
  to: string;
  action: string;
  pieces: number;
  /** The least touch the dealer's giver answers for the pot's pieces (the table's reader), or null: no hand answered. */
  touch: number | null;
  /** The first tick a piece of it is off the place it lay on as the pot was said (the world's place). */
  off: number | null;
  /** Every piece written and the table's reader gave no hand for any (drawn where the world has it). */
  noHand: boolean;
  stoodBefore: boolean;
  ridesOn: boolean;
  /** The first tick the table wrote a cut on a piece of it, or null. */
  cut: number | null;
  /** As that cut was written, by the table's reader with the giver's steps: every piece stood on the tick before it, one goes alone on it. */
  cutStood: boolean;
  cutGoes: boolean;
}
// Ownership can pass on pot_pushed while the cash is still at rest. Include
// this push's newly assigned pieces as well as any waiting in the middle.
// Compare their actual positions below, not the planned time of the move.
const atPush = (t: Thing, tick: number): boolean =>
  !!t && (t.kind === "stack" || t.kind === "roll") &&
  (t.data.spot === "pot" || (t.data.mvKind === "pot" && t.data.mvFirst === tick + 1));
/** Steps a night until `wanted` pots were said and read (each for `tail` ticks). What is read after a step is of tick world.tick - 1 (src/core/engine.ts). */
const readPots = (world: World, step: () => void, wanted: number, tail = 300): PotRead[] => {
  const pots: PotRead[] = [];
  let open: PotRead | null = null;
  let was = new Map<string, number[]>();
  for (let n = 0; n < 60000 && (pots.length < wanted || open !== null) && !(world.game.over && open === null); n++) {
    step();
    const tick = world.tick - 1;
    const list = world.things.list as Thing[];
    const e = (world.game.happenings ?? []).find((h) => h.kind === "pot_pushed") as { to: string[] } | undefined;
    if (e && pots.length < wanted) {
      open = { said: tick, to: e.to.join("+"), action: "", pieces: 0, touch: null, off: null, noHand: false, stoodBefore: false, ridesOn: false, cut: null, cutStood: false, cutGoes: false };
      was = new Map(list.filter((t) => atPush(t, tick)).map((t) => [t.id, [...t.p]]));
      pots.push(open);
    }
    if (!open) continue;
    const pieces = list.filter((t) => t && t.data.mvKind === "pot" && Number(t.data.mvFirst) > open!.said);
    if (open.off === null && pieces.some((t) => { const q = was.get(t.id); return !!q && Math.hypot(t.p[0] - q[0]!, t.p[1] - q[1]!, t.p[2] - q[2]!) > 1e-9; })) open.off = tick;
    if (open.cut === null && pieces.some((t) => typeof t.data.mvCut === "number")) {
      open.cut = Math.min(...pieces.filter((t) => typeof t.data.mvCut === "number").map((t) => Number(t.data.mvCut)));
      const answers = pieces.map((t) => stepsOnMove(list, t)).filter((a) => a !== null && a.alone !== true);
      open.cutStood = answers.length > 0 && answers.every((a) => placeOnMove(a!.move, a!.steps, open!.cut! - 1, clock.tickHz).part === "stands");
      open.cutGoes = answers.some((a) => a!.move.cutAt === open!.cut && placeOnMove(a!.move, a!.steps, open!.cut!, clock.tickHz).part === "goes");
    }
    if (open.touch === null && pieces.length > 0 && pieces.every((t) => typeof t.data.mvSince === "number")) {
      open.pieces = pieces.length;
      open.action = String(pieces[0]!.data.mvAction);
      const all = pieces.map((t) => stepsOnMove(list, t));
      open.noHand = all.every((a) => a === null);
      const answers = all.filter((a) => a !== null && a.alone !== true);
      if (answers.length > 0) {
        open.touch = Math.min(...answers.map((a) => a!.steps.touch));
        // the table's reader, with the giver's own steps: every piece stands on the tick before, one rides on it
        open.stoodBefore = answers.every((a) => placeOnMove(a!.move, a!.steps, open!.touch! - 1, clock.tickHz).part === "stands");
        open.ridesOn = answers.some((a) => placeOnMove(a!.move, a!.steps, open!.touch!, clock.tickHz).part === "rides");
      }
    }
    if (tick > open.said + tail) open = null;
  }
  return pots;
};
const rakes = (world: World): number[] => world.sound.events.filter((r) => r.id === "money.rake" && r.action === "play").map((r) => r.tick);
const say = (what: string, pots: PotRead[], rows: number[]) =>
  console.log(`MEASURED (night.first, seed 2, ${what}): ${pots.map((p, i) => `pot said ${p.said} to ${p.to}, ${p.pieces} pieces, ${p.action}: touch ${p.touch === null ? "none" : `+${p.touch - p.said}`}, off its place +${(p.off ?? NaN) - p.said}${p.cut === null ? "" : `, cut +${p.cut - p.said}`}, money.rake ${rows[i] === undefined ? "none" : `+${rows[i]! - p.said}`}`).join("; ")}. Rows of money.rake: ${rows.length}.`);
/** Every pot's one row is on the tick the dealer's own giver answers for the touch. */
const heldToTheTouch = (pots: PotRead[], rows: number[], wanted: number) => {
  expect(pots.length).toBe(wanted);
  expect(rows).toEqual(pots.map((p) => p.touch));
  for (const p of pots) {
    expect(p.pieces, `pot ${p.said}`).toBeGreaterThan(0);
    expect(p.stoodBefore, `pot ${p.said} stands before`).toBe(true);
    expect(p.ridesOn, `pot ${p.said} rides on`).toBe(true);
    expect(p.touch! - p.said, `pot ${p.said}`).toBeGreaterThanOrEqual(p.action === "push the pot" ? PUSH + 1 : PULL + 1);
    expect(p.touch! - p.said, `pot ${p.said}`).toBeLessThanOrEqual((p.action === "push the pot" ? PUSH : PULL) + K);
  }
};
const clean = () => {
  forgetSteps();
  forgetNoSteps();
};
/** Vince's and Donnie's own reach of the seated men, registered as the page does; returns what takes both away. */
const reachTwo = (seated: SeatedMen): (() => void) => {
  const rv = reachVince(seated.men.Vince as never, config);
  const rd = reachDonnie(seated.men.Donnie as never, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const offs = [registerReach(rv), registerReach(rd)];
  return () => offs.forEach((f) => f());
};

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
    clean();
  });

  it("night.first, seed 2: every pot's one row is on the tick his hands meet its pieces", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const WANTED = 6;
    const pots = readPots(world, () => night.engine.step(1), WANTED);
    const rows = rakes(world);
    say("the built dealer's giver", pots, rows);
    heldToTheTouch(pots, rows, WANTED);
    // both ways are in it: he pulls his own and pushes another's
    expect(new Set(pots.map((p) => p.action))).toEqual(new Set(["pull in the pot", "push the pot"]));
  }, 240000);

  it("B8609, his action cut before the touch (a made cut on the first pot, the table's own writing of it): one row, on the tick of the cut, where the table's reader first moves a piece; none at the touch that was, none after", () => {
    // Made: 8 ticks into his pot action the test starts it anew (his `actionSince`), which the table reads as a cut
    // of the action the stamp names (handsteps.ts, `stampMen`). Everything else is the night's own.
    let made = -1;
    const cutter: System = {
      name: "test.cut",
      slot: "men",
      init() {},
      step(world, _inputs, tick) {
        const sal = world.men.Sal;
        if (made < 0 && (sal.action === "pull in the pot" || sal.action === "push the pot") && tick === sal.actionSince + 8) {
          sal.actionSince = tick;
          made = tick;
        }
      },
    };
    const engine = createEngine({ seed: 2, mode: "capture", preset: "night.first", config, systems: [...makeSystems().systems, cutter], autoplay: true });
    const world = engine.world as World;
    const pots = readPots(world, () => engine.step(1), 1, 400);
    const rows = rakes(world);
    say("the built dealer's giver, his action cut", pots, rows);
    const p = pots[0]!;
    expect(made).toBeGreaterThan(p.said);
    expect(p.cut, "the table wrote the cut").not.toBeNull();
    expect(p.cut!).toBeGreaterThan(made - 1);
    expect(p.cut!).toBeLessThanOrEqual(made + 1);
    expect(p.touch, "the giver's touch that was").toBeGreaterThan(p.cut!);
    expect(p.cutStood, "every piece stands on the tick before the cut").toBe(true);
    expect(p.cutGoes, "a piece goes alone on the tick of the cut").toBe(true);
    expect(rows).toEqual([p.cut]);
  }, 240000);

  it("B8609, a pot shared by two (a made share of the second pot, the table's own split and the dealer's one push): one row a pot, on the tick of the touch", () => {
    // Made: the second pot the game pushes (the player's) is given a second winner as it is said, after the game and
    // before the men and the table read it (a system of the game's slot). The table splits it (index.ts, pot_pushed),
    // the dealer answers it with one push (respond.ts). The game's own count is as it was: read 400 ticks on.
    let made = "";
    let seen = 0;
    const sharer: System = {
      name: "test.share",
      slot: "game",
      init() {},
      step(world) {
        if (made !== "") return;
        const at = world.game.happenings.findIndex((h) => h.kind === "pot_pushed");
        if (at < 0 || ++seen < 2) return;
        const e = world.game.happenings[at] as unknown as { to: string[] };
        const to = [...e.to, e.to.includes("Vince") ? "Donnie" : "Vince"];
        const list = [...world.game.happenings];
        list[at] = { ...(e as object), to } as never;
        world.game.happenings = list;
        made = to.join("+");
      },
    };
    const engine = createEngine({ seed: 2, mode: "capture", preset: "night.first", config, systems: [...makeSystems().systems, sharer], autoplay: true });
    const world = engine.world as World;
    const pots = readPots(world, () => engine.step(1), 2, 400);
    const rows = rakes(world);
    say("the built dealer's giver, the second pot shared", pots, rows);
    const p = pots[1]!;
    expect(p.to).toBe(made);
    expect(p.to.split("+").length).toBe(2);
    expect(p.action).toBe("push the pot");
    expect(p.pieces).toBeGreaterThan(1);
    expect(p.touch).not.toBeNull();
    expect(rows).toEqual([pots[0]!.touch, p.touch]);
    expect(p.stoodBefore && p.ridesOn).toBe(true);
  }, 240000);

  it("B8609, the player leaves while the first pot waits for the hand, and the night after it: no second row, none after the night is over, none in the next night before its own first pot", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", byHands: true, autoplay: true });
    const world = night.engine.world as World;
    let said = -1;
    let overAt = -1;
    for (let n = 0; n < 60000 && said < 0; n++) {
      night.engine.step(1);
      if (world.game.happenings.some((h) => h.kind === "pot_pushed")) said = world.tick - 1;
    }
    expect(said).toBeGreaterThan(0);
    expect(rakes(world)).toEqual([]);
    world.hands.autoplay = false;
    night.setSource(scriptedSource([{ tick: world.tick + 1, presses: ["watch.leave"] }], config));
    let reason = "";
    for (let n = 0; n < 3000; n++) {
      night.engine.step(1);
      for (const h of world.game.happenings) if (h.kind === "night_ended") reason = String((h as { reason?: string }).reason);
      if (world.game.over && overAt < 0) overAt = world.tick - 1;
    }
    const rows = rakes(world);
    console.log(`MEASURED (night.first, seed 2, by hands, the built dealer's giver): pot said ${said}, watch.leave pressed on ${said + 2}; the night ended "${reason}", over on tick ${overAt}; money.rake on ${rows.map((t) => `+${t - said}`).join(", ") || "no tick"}; read to tick ${world.tick - 1}.`);
    expect(reason).toBe("left");
    expect(rows.length).toBeLessThanOrEqual(1);
    for (const t of rows) {
      expect(t - said).toBeGreaterThanOrEqual(PULL + 1);
      expect(t - said).toBeLessThanOrEqual(PUSH + K);
    }
    // the night after it, seated again: a log of its own, no row before its own first pot is said, then one
    const next = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const w2 = next.engine.world as World;
    expect(w2.sound.events).not.toBe(world.sound.events);
    let said2 = -1;
    for (let n = 0; n < 60000 && said2 < 0; n++) {
      next.engine.step(1);
      if (w2.game.happenings.some((h) => h.kind === "pot_pushed")) said2 = w2.tick - 1;
    }
    expect(rakes(w2)).toEqual([]);
    next.engine.step(120);
    expect(rakes(w2).length).toBe(1);
    expect(rakes(w2)[0]!).toBeGreaterThan(said2);
  }, 240000);
});

describe("B8609: the pot's rake in a night with the dealer drawn with no hand, and with the men of two tiers", () => {
  let offs: (() => void)[] = [];
  beforeAll(async () => {
    await readTheList();
  }, 120000);
  afterEach(() => {
    offs.splice(0).forEach((f) => f());
    offs = [];
    clean();
  });

  it("Vince's and Donnie's reach registered and no giver of the dealer's: the table's reader gives no hand for any piece, and every pot's one row is on the tick its first piece is first off its place, two after the pot is said", async () => {
    const seated = await seatThree("rough", false);
    offs.push(reachTwo(seated));
    expect([hasGiver("Sal"), hasGiver("Vince"), hasGiver("Donnie")]).toEqual([false, true, true]);
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const WANTED = 3;
    const pots = readPots(world, () => night.engine.step(1), WANTED);
    const rows = rakes(world);
    say("Vince's and Donnie's reach, no giver of the dealer's", pots, rows);
    expect(pots.length).toBe(WANTED);
    for (const p of pots) {
      expect(p.pieces, `pot ${p.said}`).toBeGreaterThan(0);
      expect(p.noHand, `pot ${p.said}: no hand answered`).toBe(true);
      expect(p.touch, `pot ${p.said}`).toBeNull();
      expect(p.off, `pot ${p.said}`).toBe(p.said + 2);
    }
    expect(rows).toEqual(pots.map((p) => p.off));
  }, 240000);

  for (const [dealer, others] of [["film", "rough"], ["rough", "film"]] as const) {
    it(`mixed tiers: the dealer of the ${dealer} files with his giver, Vince and Donnie of the ${others} files with their reach: every pot's one row is on the tick his hands meet its pieces`, async () => {
      const sal = await joinFromDisk(dealer);
      seatSal(sal, config);
      const seated = await seatThree(others, false);
      offs.push(reachTwo(seated));
      offs.push(registerSalHandSteps(sal as BuiltSal, config));
      expect([hasGiver("Sal"), hasGiver("Vince"), hasGiver("Donnie")]).toEqual([true, true, true]);
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const WANTED = 3;
      const pots = readPots(world, () => night.engine.step(1), WANTED);
      const rows = rakes(world);
      say(`the dealer of the ${dealer} files, Vince and Donnie of the ${others} files, three givers`, pots, rows);
      heldToTheTouch(pots, rows, WANTED);
    }, 240000);
  }
});
