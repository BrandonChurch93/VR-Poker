// A COLLECTED PRICE THE GAME GAVE BACK WAITS IN THE DEALER'S HAND FOR HIS OWN GESTURE (the lead's B9457 and B9463,
// Dec 16, 2026: "Bound the wait and retain exact amount in flight unseen during the active take; avoid matching an
// ordinary earlier break or a repeated refund; no newly funded money"; "the 'refund' action and the ordinary roll
// must not consume one another in either order ... Leave the timeout or lost request visibly unassisted as an
// explicit failure").
// CONSTRUCTED: made things, a made man, the table's own steps in the table's order (index.ts): stepOwed,
// stepOwedBack, stampMen, holdRollWaysWhileQueued, endChangeWaysWithHand, stepPaths. No giver of the men's is in
// this file: what his hand does with the stamp is his scene's (tests/men.refund). Asserted by ticks and by the
// count. Nothing here is read in a headset (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import { holdPointOf, stepPaths } from "../src/scenes/table/cards";
import { REFUND_ARG, ROLL_ACTION, ROLL_WAIT_MOST_SECONDS, rollActionToCome, stampMen, stampMove } from "../src/scenes/table/handsteps";
import { moneyOf } from "../src/scenes/table/money";
import { stepOwed } from "../src/scenes/table/owed";
import { stepOwedBack } from "../src/scenes/table/owedback";
import { endChangeWaysWithHand, holdRollWaysWhileQueued } from "../src/scenes/table/rollways";
import { makeThing } from "../src/scenes/table/things";

const FELT = config.seat.tableHeightM;
const SV = config.game.stackValue;
const WAIT = 4;
const MOST = Math.round(ROLL_WAIT_MOST_SECONDS * config.clock.tickHz);
const SAID = 1000;
const ASK = { action: ROLL_ACTION, args: [REFUND_ARG], look: "You" };
type Ask = { action: string; args: (string | number)[] };
type Man = { action: string; args: (string | number)[]; actionSince: number; inbox?: Ask[]; queue?: Ask[] };

// 17 stacks lie; the dealer has taken three for prices (one thing handed over, spent 100; one not, spent 400, two
// stacks). The night is over; the game gave the two back: the seat counts 19, the house keeps 1.
const made = () => {
  const w = emptyWorld(config, 5);
  const clock = clockNumbers();
  for (let i = 0; i < 17; i++) makeThing(w.things, "stack", [-0.26, FELT + 0.003 + i * 0.006, 0.34], { owner: "You", data: { spot: "pile", pile: 0 } });
  const gone = [100, 400, 400].map((spent, i) => makeThing(w.things, "stack", [0, FELT + 0.12, -0.5], {
    owner: "You", where: "away", data: { spot: "gone", pile: -1, owedKind: "purchase", owedRow: 1 + i, owedSpent: spent, owedTick: spent + 122 },
  }));
  (w.game as unknown as { view: unknown }).view = { nightOver: true, nightEndReason: "left", totalDollars: 800, potDollars: 0,
    seats: { You: { dollars: 19 * SV }, Sal: { dollars: 800 - 20 * SV - 400 }, Vince: { dollars: 200 }, Donnie: { dollars: 200 } } };
  const before = w.things.list.filter((t) => t.kind === "stack").map((t) => t.id).sort();
  const back = [gone[1]!, gone[2]!];
  const said: number[] = [];
  const miscount: number[] = [];
  /** One tick of the table, the man as he stands at the tick's start (his scene steps after the table). */
  const tick = (at: number, man: Man) => {
    w.tick = at;
    stepOwed(w, at, clock);
    stepOwedBack(w, at, clock);
    stampMen(w.things.list, { Sal: { variant: 0, actionUntil: man.actionSince + 300, ...man } } as never, at, clock.tickHz, WAIT);
    holdRollWaysWhileQueued(w.things.list, at);
    endChangeWaysWithHand(w.things.list, at, w);
    stepPaths(w.things, at);
    if (w.things.owedBack?.tick === at) said.push(at);
    if (moneyOf(w.things, "You").length !== 19 && at >= SAID) miscount.push(at);
  };
  const inHand = (t: Thing): boolean => {
    const hold = holdPointOf("Sal");
    return t.where === "man" && t.data.path === true && Math.hypot(t.p[0] - hold[0], t.p[1] - hold[1], t.p[2] - hold[2]) < 1e-9;
  };
  return { w, back, kept: gone[0]!, tick, inHand, said, miscount, before };
};
const taking = (inbox: Ask[] = []): Man => ({ action: "take the money", args: [], actionSince: 900, inbox });
const written = (t: Thing) => [t.data.mvAction, t.data.mvSince, t.data.mvArgs, t.data.mvAlone === true, t.data.mvWaitOut];

describe("constructed: a given-back price waits in the dealer's hand for his own gesture (handsteps.ts, NAMED.refund)", () => {
  it("in his take, the ask standing: it waits in his hand, counted, not on the felt; written with the gesture when he begins it; said once, nothing made", () => {
    const m = made();
    const BEGUN = SAID + 120;
    for (let at = SAID; at <= BEGUN; at++) {
      // his scene's ask stands from his first step after the saying (visible to the table a tick later)
      m.tick(at, taking(at >= SAID + 3 ? [ASK] : []));
      for (const t of m.back) {
        expect([at, t.owner, t.data.spot, t.data.mvKind, t.data.mvSince, t.data.mvAlone]).toEqual([at, "You", "pile", "refund", undefined, undefined]);
        expect([at, t.where === "table"]).toEqual([at, false]);
        if (at >= SAID + WAIT) expect([at, t.data.mvQueued, m.inHand(t)]).toEqual([at, at, true]);
      }
    }
    // he begins it on BEGUN (his step, after the table's): the table sees it on the next tick
    const doing: Man = { action: ROLL_ACTION, args: [REFUND_ARG], actionSince: BEGUN };
    m.tick(BEGUN + 1, doing);
    for (const t of m.back) expect(written(t)).toEqual([ROLL_ACTION, BEGUN, JSON.stringify([REFUND_ARG]), false, undefined]);
    for (let at = BEGUN + 2; at <= BEGUN + 200; at++) m.tick(at, doing);
    expect(m.back.map((t) => [t.where, t.data.path === true, t.owner, t.data.spot])).toEqual([["table", false, "You", "pile"], ["table", false, "You", "pile"]]);
    expect(m.said).toEqual([SAID]);
    expect(m.miscount).toEqual([]);
    expect([m.kept.where, m.kept.data.spot]).toEqual(["away", "gone"]);
    expect(m.w.things.list.filter((t) => t.kind === "stack").map((t) => t.id).sort()).toEqual(m.before);
    expect(moneyOf(m.w.things, "You").filter((t) => t.where === "table")).toHaveLength(19);
  });

  it("no ask of his (the request lost, or no hand of his scene's): written ALONE on the usual step, as before: an explicit failure, not covered", () => {
    const m = made();
    for (let at = SAID; at < SAID + WAIT; at++) m.tick(at, taking());
    for (const t of m.back) expect(t.data.mvSince).toBeUndefined();
    m.tick(SAID + WAIT, taking());
    for (const t of m.back) expect(written(t)).toEqual([ROLL_ACTION, SAID, undefined, true, undefined]);
    // an ask that stood and is gone before he begins anything: alone on that tick
    const g = made();
    for (let at = SAID; at <= SAID + 40; at++) g.tick(at, taking([ASK]));
    for (const t of g.back) expect([t.data.mvQueued, t.data.mvSince]).toEqual([SAID + 40, undefined]);
    g.tick(SAID + 41, taking());
    for (const t of g.back) expect(written(t)).toEqual([ROLL_ACTION, SAID, undefined, true, undefined]);
  });

  it("the ask standing and never begun: it waits to the existing limit and no longer, then goes alone with the limit's tick written", () => {
    const m = made();
    for (let at = SAID; at < SAID + MOST; at++) m.tick(at, taking([ASK]));
    for (const t of m.back) expect([t.data.mvQueued, t.data.mvSince, m.inHand(t)]).toEqual([SAID + MOST - 1, undefined, true]);
    m.tick(SAID + MOST, taking([ASK]));
    for (const t of m.back) expect(written(t)).toEqual([ROLL_ACTION, SAID, undefined, true, SAID + MOST]);
    expect(MOST).toBe(600);
    expect(m.miscount).toEqual([]);
  });

  it("an ordinary break of his is not the refund's, earlier or fresh; an earlier refund gesture is not a later refund's", () => {
    // he is in an ordinary break that began before the saying, and in one that begins with it: the refund waits on
    for (const since of [SAID - 30, SAID, SAID + 2]) {
      const m = made();
      const ordinary = (at: number): Man => at > since ? { action: ROLL_ACTION, args: [], actionSince: since, inbox: [ASK] } : taking([ASK]);
      for (let at = SAID; at <= SAID + 60; at++) m.tick(at, ordinary(at));
      for (const t of m.back) expect([since, t.data.mvQueued, t.data.mvSince]).toEqual([since, SAID + 60, undefined]);
      // the standing break's own args (the roll's numbers) are not the refund's either
      const n = made();
      for (let at = SAID; at <= SAID + 60; at++) n.tick(at, { action: ROLL_ACTION, args: ["roll", 1, 2, 3], actionSince: since, inbox: [ASK] });
      for (const t of n.back) expect([since, t.data.mvQueued, t.data.mvSince]).toEqual([since, SAID + 60, undefined]);
    }
    // a refund gesture he was already in before this saying (a repeated refund): not this one's; with no new ask, alone
    const r = made();
    const old: Man = { action: ROLL_ACTION, args: [REFUND_ARG], actionSince: SAID - 20 };
    for (let at = SAID; at <= SAID + WAIT; at++) r.tick(at, old);
    for (const t of r.back) expect(written(t)).toEqual([ROLL_ACTION, SAID, undefined, true, undefined]);
    // with a new ask standing behind it, it waits for the new gesture and is written with that one
    const s = made();
    for (let at = SAID; at <= SAID + 30; at++) s.tick(at, { ...old, queue: [ASK] });
    for (const t of s.back) expect([t.data.mvQueued, t.data.mvSince]).toEqual([SAID + 30, undefined]);
    s.tick(SAID + 31, { action: ROLL_ACTION, args: [REFUND_ARG], actionSince: SAID + 30 });
    for (const t of s.back) expect(written(t)).toEqual([ROLL_ACTION, SAID + 30, JSON.stringify([REFUND_ARG]), false, undefined]);
  });

  it("a roll's piece and the refund never take one another's gesture, in either order", () => {
    const aStack = (id: string): Thing => ({ id, kind: "stack", p: [0.02, 0.773, 0.05], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, owner: "You", asleep: false, data: {} }) as unknown as Thing;
    const piece = (id: string, at: number): Thing => {
      const t = aStack(id);
      stampMove(t, { seat: "Sal", kind: "change_out", nth: 0, of: 1, to: "You" }, at);
      return t;
    };
    const men = (man: Man) => ({ Sal: { variant: 0, actionUntil: man.actionSince + 52, ...man } }) as never;
    const hz = config.clock.tickHz;
    // which asks count for which: a refund ask is no roll's action to come, a roll's ask no refund's
    expect([rollActionToCome({ inbox: [ASK] } as never), rollActionToCome({ inbox: [ASK] } as never, true)]).toEqual([false, true]);
    expect([rollActionToCome({ queue: [{ action: ROLL_ACTION, args: [] }] } as never), rollActionToCome({ queue: [{ action: ROLL_ACTION, args: [] }] } as never, true)]).toEqual([true, false]);
    // THE REFUND'S GESTURE FIRST: a roll broken while he is in it (fresh by its tick) is not written with it; its own
    // break stands in his queue, the piece waits, and is written with that break when he begins it.
    const a = piece("stack.You.31", 2000);
    const refunding: Man = { action: ROLL_ACTION, args: [REFUND_ARG], actionSince: 2000, queue: [{ action: ROLL_ACTION, args: [] }] };
    for (let at = 2000; at <= 2052; at++) stampMen([a], men(refunding), at, hz, WAIT);
    expect([a.data.mvQueued, a.data.mvSince, a.data.mvAlone]).toEqual([2052, undefined, undefined]);
    stampMen([a], men({ action: ROLL_ACTION, args: [], actionSince: 2052 }), 2053, hz, WAIT);
    expect([a.data.mvAction, a.data.mvSince, a.data.mvArgs, a.data.mvAlone]).toEqual([ROLL_ACTION, 2052, "[]", undefined]);
    // THE ROLL'S BREAK FIRST: the refund said while he is in it (fresh by its tick) is not written with it (the case
    // above, since SAID and SAID + 2); and the roll's piece waiting beside a refund is written with the roll's break,
    // the refund with the refund's, each on its own tick.
    const m = made();
    const b = piece("stack.You.32", SAID);
    const both = [...m.w.things.list, b];
    const step = (at: number, man: Man) => { m.tick(at, man); stampMen(both, men(man), at, hz, WAIT); };
    for (let at = SAID; at <= SAID + 20; at++) step(at, taking([{ action: ROLL_ACTION, args: [] }, ASK]));
    expect([b.data.mvQueued, b.data.mvSince, ...m.back.map((t) => t.data.mvSince)]).toEqual([SAID + 20, undefined, undefined, undefined]);
    const breaking: Man = { action: ROLL_ACTION, args: [], actionSince: SAID + 20, inbox: [ASK] };
    for (let at = SAID + 21; at <= SAID + 72; at++) step(at, breaking);
    expect([b.data.mvAction, b.data.mvSince, b.data.mvArgs]).toEqual([ROLL_ACTION, SAID + 20, "[]"]);
    for (const t of m.back) expect([t.data.mvQueued, t.data.mvSince]).toEqual([SAID + 72, undefined]);
    step(SAID + 75, { action: ROLL_ACTION, args: [REFUND_ARG], actionSince: SAID + 74 });
    for (const t of m.back) expect(written(t)).toEqual([ROLL_ACTION, SAID + 74, JSON.stringify([REFUND_ARG]), false, undefined]);
    expect([b.data.mvAction, b.data.mvSince, b.data.mvArgs]).toEqual([ROLL_ACTION, SAID + 20, "[]"]);
  });
});
