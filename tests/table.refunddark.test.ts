// THE DARK SETTLES A GIVEN-BACK PRICE THAT WAITS IN THE DEALER'S HAND, AND ONE IN THE AIR, AND NOTHING STARTS IT
// AGAIN (the lead's B9463, Dec 16, 2026: "dark settles a waiting and an airborne refund without reactivating it in
// 520 more ticks").
// CONSTRUCTED: made things, a made man, the table's own steps in the table's order (index.ts): stepOwed,
// stepOwedBack, stepTerminal, stampMen, holdRollWaysWhileQueued, endChangeWaysWithHand, stepPaths. The settlement
// is the joiner's (terminal.ts, moneyOnWays: a stack on a way of the table's, or waiting in a man's hand for its
// way to begin, is laid where that way ends); this file reads it, with the refund's wait of handsteps.ts before it.
// No giver of the men's is here (tests/men.refund is his). NOT HERE: a played night with the lamp going down on a
// waiting refund. Asserted by ticks, places and the count. Nothing here is read in a headset (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import { stepPaths } from "../src/scenes/table/cards";
import { REFUND_ARG, ROLL_ACTION, stampMen } from "../src/scenes/table/handsteps";
import { moneyOf } from "../src/scenes/table/money";
import { stepOwed } from "../src/scenes/table/owed";
import { owedBackOf, stepOwedBack } from "../src/scenes/table/owedback";
import { endChangeWaysWithHand, holdRollWaysWhileQueued } from "../src/scenes/table/rollways";
import { stepTerminal } from "../src/scenes/table/terminal";
import { makeThing } from "../src/scenes/table/things";

const FELT = config.seat.tableHeightM;
const SV = config.game.stackValue;
const WAIT = 4;
const SAID = 1000;
const TAIL = 520;
const ASK = { action: ROLL_ACTION, args: [REFUND_ARG], look: "You" };
type Ask = { action: string; args: (string | number)[] };
type Man = { action: string; args: (string | number)[]; actionSince: number; inbox?: Ask[] };

// 17 stacks lie; the dealer took three for prices; the game gave two back at the night's end (seat 19, house 1).
// The game is over; the lamp is on until `dark`.
const made = () => {
  const w = emptyWorld(config, 5);
  const clock = clockNumbers();
  for (let i = 0; i < 17; i++) makeThing(w.things, "stack", [-0.26, FELT + 0.003 + i * 0.006, 0.34], { owner: "You", data: { spot: "pile", pile: 0 } });
  const gone = [100, 400, 400].map((spent, i) => makeThing(w.things, "stack", [0, FELT + 0.12, -0.5], {
    owner: "You", where: "away", data: { spot: "gone", pile: -1, owedKind: "purchase", owedRow: 1 + i, owedSpent: spent, owedTick: spent + 122 },
  }));
  (w.game as unknown as { view: unknown }).view = { nightOver: true, nightEndReason: "left", totalDollars: 800, potDollars: 0,
    seats: { You: { dollars: 19 * SV }, Sal: { dollars: 800 - 20 * SV - 400 }, Vince: { dollars: 200 }, Donnie: { dollars: 200 } } };
  (w.game as unknown as { over: boolean }).over = true;
  const back = [gone[1]!, gone[2]!];
  const said: number[] = [], settledOn: number[] = [], miscount: number[] = [];
  const tick = (at: number, man: Man, dark: boolean) => {
    w.tick = at;
    w.room.lamp.on = !dark;
    w.room.lamp.level = dark ? 0 : 1;
    const was = w.things.terminal?.settled ?? null;
    stepOwed(w, at, clock);
    stepOwedBack(w, at, clock);
    stepTerminal(w, at);
    stampMen(w.things.list, { Sal: { variant: 0, actionUntil: man.actionSince + 300, ...man } } as never, at, clock.tickHz, WAIT);
    holdRollWaysWhileQueued(w.things.list, at);
    endChangeWaysWithHand(w.things.list, at, w);
    stepPaths(w.things, at);
    if (w.things.owedBack?.tick === at) said.push(at);
    if (!was && w.things.terminal?.settled) settledOn.push(at);
    if (moneyOf(w.things, "You").length !== 19) miscount.push(at);
  };
  const face = () => JSON.stringify(w.things.list.map((t) => [t.id, t.where, t.owner, t.p, t.q, t.data]));
  return { w, back, kept: gone[0]!, tick, said, settledOn, miscount, face };
};
const taking = (inbox: Ask[] = []): Man => ({ action: "take the money", args: [], actionSince: 900, inbox });
const refunding = (since: number): Man => ({ action: ROLL_ACTION, args: [REFUND_ARG], actionSince: since, inbox: [ASK] });
const lies = (t: Thing) => [t.where, t.data.path === true, t.owner, t.data.spot, t.heldBy, t.data.mvKind, t.data.mvQueued, t.data.mvSince, t.data.mvAlone];
const LYING = ["table", false, "You", "pile", null, undefined, undefined, undefined, undefined];

/** The same price with the lamp left on and his gesture begun at once: where each stack comes to lie by its own way. */
const litEnd = () => {
  const m = made();
  for (let at = SAID; at <= SAID + 300; at++) m.tick(at, at > SAID + 2 ? refunding(SAID + 2) : taking(), false);
  expect(m.back.map(lies)).toEqual([LYING.map((v, i) => (i === 5 ? "refund" : i === 7 ? SAID + 2 : v)), LYING.map((v, i) => (i === 5 ? "refund" : i === 7 ? SAID + 2 : v))]);
  return m.back.map((t) => [t.id, t.p.map((v) => Math.round(v * 1e6))]);
};

describe("constructed: the dark settles a given-back price in his hand or in the air, once, and nothing starts it again", () => {
  it("WAITING at the dark: laid where its way was to end, its stamp off; 520 ticks more with his gesture begun and his ask standing change nothing", () => {
    const m = made();
    const DARK = SAID + 100;
    for (let at = SAID; at < DARK; at++) m.tick(at, taking(at >= SAID + 3 ? [ASK] : []), false);
    for (const t of m.back) expect([t.where, t.data.path, t.data.mvKind, t.data.mvQueued, t.data.mvSince]).toEqual(["man", true, "refund", DARK - 1, undefined]);
    expect(m.w.things.terminal?.settled ?? null).toBeNull();
    m.tick(DARK, taking([ASK]), true);
    expect(m.settledOn).toEqual([DARK]);
    expect(m.w.things.terminal!.settled!.ways.slice().sort()).toEqual(m.back.map((t) => t.id).sort());
    expect(m.back.map(lies)).toEqual([LYING, LYING]);
    expect(m.back.map((t) => [t.id, t.p.map((v) => Math.round(v * 1e6))])).toEqual(litEnd());
    const face = m.face();
    // he begins the gesture after the dark and his ask still stands: nothing of the table's answers it
    for (let at = DARK + 1; at <= DARK + TAIL; at++) {
      m.tick(at, at > DARK + 4 ? refunding(DARK + 4) : taking([ASK]), true);
      expect([at, m.face() === face]).toEqual([at, true]);
    }
    expect([m.said, m.settledOn, m.miscount, owedBackOf(m.w).length]).toEqual([[SAID], [DARK], [], 0]);
    expect([m.kept.where, m.kept.data.spot]).toEqual(["away", "gone"]);
    expect(moneyOf(m.w.things, "You").filter((t) => t.where === "table" && t.data.path !== true)).toHaveLength(19);
  });

  it("IN THE AIR at the dark (written with his gesture, on its way): laid where its way was to end; 520 ticks more change nothing", () => {
    const m = made();
    const BEGUN = SAID + 2;
    let DARK = -1;
    for (let at = SAID; at <= SAID + 200 && DARK < 0; at++) {
      m.tick(at, at > BEGUN ? refunding(BEGUN) : taking(), false);
      // the first tick on which one is in the air and the other not lying yet
      if (m.back.some((t) => t.where === "air") && m.back.every((t) => t.data.path === true)) DARK = at + 1;
    }
    expect(DARK).toBeGreaterThan(SAID + WAIT);
    expect(m.back.map((t) => [t.data.mvSince, t.data.mvAlone, t.data.path])).toEqual([[BEGUN, undefined, true], [BEGUN, undefined, true]]);
    const inAir = m.back.map((t) => t.where);
    m.tick(DARK, refunding(BEGUN), true);
    expect(m.settledOn).toEqual([DARK]);
    expect(m.w.things.terminal!.settled!.ways.slice().sort()).toEqual(m.back.map((t) => t.id).sort());
    expect(m.back.map(lies)).toEqual([LYING, LYING]);
    expect(m.back.map((t) => [t.id, t.p.map((v) => Math.round(v * 1e6))])).toEqual(litEnd());
    const face = m.face();
    for (let at = DARK + 1; at <= DARK + TAIL; at++) {
      m.tick(at, refunding(BEGUN), true);
      expect([at, m.face() === face]).toEqual([at, true]);
    }
    expect([m.said, m.settledOn, m.miscount, owedBackOf(m.w).length]).toEqual([[SAID], [DARK], [], 0]);
    expect(moneyOf(m.w.things, "You").filter((t) => t.where === "table" && t.data.path !== true)).toHaveLength(19);
    console.log(`MEASURED constructed: the dark on ${DARK} with the two ${inAir.join(" and ")}; settled once on ${m.settledOn.join(",")}; ${TAIL} ticks more: no change`);
  });
});
