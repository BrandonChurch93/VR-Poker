// THE NIGHT'S END AT THE TABLE (the lead's B9326, Dec 16, 2026; src/scenes/table/terminal.ts): what still stands in
// the dealer's hand and in the rows when the night is over and ended is settled to the game's count once, in the
// dark. MADE worlds only: the shapes are the table builder's (rollways.ts, heldChangeOf: a spent roll still in the
// player's hand with its five held back; a roll that lies, stamped anew, its five waiting), set by hand here; his
// own rows (tests/table.rollbreak 5d, 5d3) reach them through a break and a miss. NOT HERE: a played night's end
// with a held roll (no harness reaches it yet), the hand's own letting go, anything seen or heard.
// ONE PLAYED NIGHT, for what a made world cannot say (the lamp is down when the night has ended; an ordinary leave
// leaves nothing to settle): seed 1987, live, a hairspray pressed on 3940, the leave on 4094 (the played refund's
// night, tests/table.owedback-played), stepped 400 ticks past the night's end.
// THE CONTROLS: the same world with the night not over, over but not ended, ended with the lamp up (it waits, then
// says `lit`), and a second step (nothing more). Ticks are counted; no wall time is read. MEASURED in Node.
import { describe, expect, it } from "vitest";
import { readyForLobby } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type InputSource, type Thing, type World } from "../src/core/world";
import { holdPointOf, pathEnd, startPath, stepPaths } from "../src/scenes/table/cards";
import { qLying } from "../src/scenes/table/kinds";
import { bringStacks, makeMoney, moneyOf, nextPilePlace, worthOf } from "../src/scenes/table/money";
import { oweOf } from "../src/scenes/table/owed";
import { stepOwedBack } from "../src/scenes/table/owedback";
import { heldChangeOf } from "../src/scenes/table/rollways";
import { TERMINAL_DARK_MOST_TICKS, lampDown, stepTerminal } from "../src/scenes/table/terminal";
import { makeThing } from "../src/scenes/table/things";

const F = 5000;
const clock = clockNumbers();
const DEALER = config.game.dealer as "Sal";
const MV = (t: Thing) => Object.keys(t.data).filter((k) => k.startsWith("mv") || k.startsWith("handOff") || k === "brokeAt");
const stacksOf = (w: World, seat: "You" | "Sal" | "Vince" | "Donnie") => moneyOf(w.things, seat).filter((t) => t.kind === "stack");

/** A world at a night's end: the player with `lying` stacks and one roll the game has broken, its five in the dealer's hand. */
const made = (o: { state: "held" | "again" | "pending" | "written" | "none"; lying?: number; over?: boolean; ended?: boolean; lampOn?: boolean }) => {
  const w = emptyWorld(config, 1) as World;
  const things = w.things;
  makeMoney(things, "You", o.lying ?? 6, 1);
  makeMoney(things, "Vince", 4, 0);
  const roll = things.list.find((t) => t.kind === "roll")!;
  const five: Thing[] = [];
  if (o.state !== "none") {
    roll.data.spot = "gone";
    const hold = holdPointOf(DEALER);
    for (let k = 0; k < 5; k++) {
      const place = nextPilePlace(things, "You", k);
      const t = makeThing(things, "stack", [hold[0], hold[1], hold[2]], { id: `stack.You.change.${k}`, owner: "You", where: "man", data: { spot: "pile", pile: place.pile, mvKind: "change_out", mvSeat: DEALER, brokeAt: F, path: true, pathT0: 1e9, pathFly: 10, pathSlide: 5, toX: place.at[0], toZ: place.at[1], toYaw: place.yaw } });
      t.q = qLying(0);
      five.push(t);
    }
    if (o.state === "held") {
      roll.where = "hand";
      roll.heldBy = "right";
      roll.data.handOff = F;
      roll.data.handOffMissed = F + 12;
      for (const t of five) t.data.mvHold = F;
    } else if (o.state === "pending") {
      // broken in his hand, the dealer's touch not come (no `handOffMissed`); two of the five are written on
      roll.where = "hand";
      roll.heldBy = "left";
      roll.data.handOff = F;
      five.slice(0, 2).forEach((t) => Object.assign(t.data, { mvAction: "break a roll", mvSince: F + 3, mvFirst: F }));
    } else if (o.state === "written") {
      // let go, stamped anew, his action written on the roll and on all five (B9401): in his hand's move
      Object.assign(roll.data, { mvKind: "roll_in", mvSeat: DEALER, mvFirst: F + 8, brokeAt: F, mvAction: "break a roll", mvSince: F + 11, mvUntil: F + 411 });
      for (const t of five) Object.assign(t.data, { mvAction: "break a roll", mvSince: F + 11, mvUntil: F + 411, mvFirst: F + 8 });
    } else {
      roll.data.mvKind = "roll_in";
      roll.data.mvSeat = DEALER;
      roll.data.mvAgain = true;
      roll.data.brokeAt = F;
      for (const t of five) t.data.mvAgain = true;
    }
  }
  w.game.view = Object.freeze({ nightOver: o.over !== false, seats: {}, totalDollars: 0, potDollars: 0 }) as never;
  w.game.over = o.ended !== false;
  w.room.lamp.on = o.lampOn === true;
  w.room.lamp.level = o.lampOn === true ? 1 : 0;
  return { w, roll, five };
};
const snap = (w: World) => JSON.stringify(w.things.list.map((t) => [t.id, t.owner, t.where, t.heldBy, t.data.spot, t.p, MV(t)]));

describe("the night's end settles what still stands, once, in the dark (B9326)", () => {
  it("a spent roll still in his hand, its five in the dealer's hand, three of a price still owed: the five are laid on his pile, three of his stacks are the house's, the row is gone, nothing is made or charged", () => {
    const { w, roll, five } = made({ state: "held" });
    const row = oweOf(w.things, { to: "house", stacks: 3, what: "extinguisher", tick: F + 20 }, F + 20)!;
    expect(heldChangeOf(w)).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "held", rollHeldBy: "right", stacks: five.map((t) => t.id) }]);
    const all = w.things.list.length;
    // the table's count before: his pile (the six that lie and the five in the hand) less the three owed
    const before = worthOf(stacksOf(w, "You")) - 3;
    expect(before).toBe(8);
    stepTerminal(w, 9000);
    const s = w.things.terminal!.settled!;
    console.log(`MEASURED terminal, held: settled on ${s.tick}, lit ${s.lit}; change ${JSON.stringify(s.change)}; rows ${JSON.stringify(s.rows)}; his stacks after ${stacksOf(w, "You").length}, out of the game for the price ${w.things.list.filter((t) => t.data.owedTerminal === 9000).length}`);
    expect([s.tick, s.lit]).toEqual([9000, false]);
    expect(s.change).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "held", stacks: five.map((t) => t.id), rollInHand: "right" }]);
    expect(heldChangeOf(w)).toEqual([]);
    // the five: none in the dealer's hand, none on a way, none stamped; each laid at the end of its own way, the
    // player's; the three that lay highest of all his stacks then paid the row (below), the other two lie his
    const paid = new Set(s.rows.flatMap((r) => r.things));
    expect(five.filter((t) => paid.has(t.id)).length).toBe(3);
    for (const t of five) {
      expect([t.owner, t.heldBy, t.data.path, MV(t)]).toEqual(["You", null, false, []]);
      expect([t.p[0], t.p[2]]).toEqual([t.data.toX, t.data.toZ]);
      expect([t.where, t.data.spot]).toEqual(paid.has(t.id) ? ["away", "gone"] : ["table", "pile"]);
    }
    expect(w.things.list.filter((t) => t.where === "man").length).toBe(0);
    // the row: three of his lying stacks are the house's, as a take leaves them; no row is left
    expect(s.rows.map((r) => [r.n, r.kind, r.to, r.what, r.things.length, r.short])).toEqual([[row.n, "purchase", "house", "extinguisher", 3, 0]]);
    expect(w.things.owed ?? []).toEqual([]);
    for (const id of s.rows[0]!.things) {
      const t = w.things.list.find((x) => x.id === id)!;
      expect([t.where, t.data.spot, t.data.owedRow, t.data.owedKind, t.data.owedSpent, t.data.owedTick]).toEqual(["away", "gone", row.n, "purchase", F + 20, 9000]);
    }
    // the count: what lies of his is what the table counted before (pile less owed); nothing made, nothing removed
    expect(stacksOf(w, "You").length).toBe(before);
    expect(stacksOf(w, "You").every((t) => t.where === "table")).toBe(true);
    expect(w.things.list.length).toBe(all);
    // the roll: spent, still in his hand (the hand is not opened here), no stamp
    expect([roll.where, roll.heldBy, roll.data.spot, MV(roll)]).toEqual(["hand", "right", "gone", []]);
    expect(s.rolls).toEqual([]);
    // ONCE: a second step, and a later one, change nothing
    const after = snap(w);
    stepTerminal(w, 9001);
    stepTerminal(w, 9700);
    expect(snap(w)).toBe(after);
    expect(w.things.terminal!.settled).toBe(s);
    // LET GO AFTER THE SETTLEMENT (the hands open the grip at the game's end; either order must do): away on that tick
    roll.heldBy = null;
    roll.where = "air";
    stepTerminal(w, 9701);
    expect([roll.where, roll.heldBy, roll.data.spot]).toEqual(["away", null, "gone"]);
    expect(s.rolls).toEqual([roll.id]);
    const last = snap(w);
    stepTerminal(w, 9702);
    expect(snap(w)).toBe(last);
    expect(s.rolls).toEqual([roll.id]);
  });

  it("a spent roll in no hand and in no break's list (its change long out), still in the air: put away at the settlement and said; a roll that is not spent is not touched", () => {
    // MEASURED by the wrist guide's builder on 3ea6f867de (tracked hands, debit 6151, leave 6311, over 7037, let go
    // 7038): on 7073 the spent roll was still in the air and the record's change was [].
    const { w, roll } = made({ state: "none" });
    roll.data.spot = "gone";
    roll.where = "air";
    roll.p = [roll.p[0], roll.p[1] + 0.2, roll.p[2]];
    const other = made({ state: "none" });
    other.roll.where = "air";
    const before = snap(other.w);
    expect(heldChangeOf(w)).toEqual([]);
    stepTerminal(w, 9000);
    stepTerminal(other.w, 9000);
    expect(w.things.terminal!.settled).toEqual({ tick: 9000, lit: false, rolls: [roll.id], change: [], rows: [], ways: [] });
    expect([roll.where, roll.heldBy, roll.data.spot]).toEqual(["away", null, "gone"]);
    expect(other.w.things.terminal!.settled).toEqual({ tick: 9000, lit: false, rolls: [], change: [], rows: [], ways: [] });
    expect(snap(other.w)).toBe(before);
    // ON A WAY, written alone, as it was on the lobby's tick of his run (7072): away, no way, no stamp
    const way = made({ state: "none" });
    Object.assign(way.roll.data, { spot: "gone", path: true, pathT0: 8990, pathFly: 29, pathSlide: 17, pathThen: "away", mvSeat: DEALER, mvKind: "roll_in", mvFirst: 8985, mvSince: 8985, mvAlone: true });
    way.roll.where = "air";
    stepTerminal(way.w, 9000);
    expect(way.w.things.terminal!.settled!.rolls).toEqual([way.roll.id]);
    expect([way.roll.where, way.roll.data.path, way.roll.data.spot, MV(way.roll)]).toEqual(["away", false, "gone", []]);
  });

  it("a roll that lies, stamped anew, its five waiting: the five lie on his pile and the spent roll is put away", () => {
    const { w, roll, five } = made({ state: "again" });
    expect(heldChangeOf(w).map((e) => [e.state, e.stacks.length, e.rollHeldBy])).toEqual([["again", 5, null]]);
    stepTerminal(w, 9000);
    const s = w.things.terminal!.settled!;
    expect(s.change.map((c) => [c.state, c.stacks.length, c.rollInHand])).toEqual([["again", 5, null]]);
    expect([roll.where, roll.data.spot, MV(roll)]).toEqual(["away", "gone", []]);
    expect(s.rolls).toEqual([roll.id]);
    expect(five.map((t) => t.where)).toEqual(["table", "table", "table", "table", "table"]);
    expect(stacksOf(w, "You").length).toBe(11);
    expect(heldChangeOf(w)).toEqual([]);
  });

  it("a roll broken in his hand that the dealer's hand never came to (pending), two of its five written on: all five lie on his pile once; the roll in his hand is left to it, and is put away on the tick it is let go", () => {
    const { w, roll, five } = made({ state: "pending" });
    expect(heldChangeOf(w).map((e) => [e.state, e.stacks.length, e.rollHeldBy])).toEqual([["pending", 5, "left"]]);
    stepTerminal(w, 9000);
    const s = w.things.terminal!.settled!;
    expect(s.change.map((c) => [c.state, c.stacks, c.rollInHand])).toEqual([["pending", five.map((t) => t.id), "left"]]);
    expect(five.map((t) => [t.where, t.data.path === true, MV(t).length])).toEqual(Array.from({ length: 5 }, () => ["table", false, 0]));
    expect(stacksOf(w, "You").length).toBe(11);
    expect([roll.where, roll.heldBy, s.rolls]).toEqual(["hand", "left", []]);
    expect(heldChangeOf(w)).toEqual([]);
    const before = five.map((t) => t.p.join());
    stepTerminal(w, 9001);
    expect(five.map((t) => t.p.join())).toEqual(before);
    expect(stacksOf(w, "You").length).toBe(11);
    // let go (the hands' release after the game's end): away on that tick, said once
    roll.heldBy = null;
    roll.where = "air";
    stepTerminal(w, 9002);
    expect([roll.where, w.things.terminal!.settled!.rolls]).toEqual(["away", [roll.id]]);
    // let go BEFORE the settlement, as on the lead's 77c7e3e698: closed and away on the settlement's tick
    const b = made({ state: "pending" });
    b.roll.heldBy = null;
    b.roll.where = "air";
    stepTerminal(b.w, 9000);
    const sb = b.w.things.terminal!.settled!;
    expect([sb.change.map((c) => [c.state, c.stacks.length, c.rollInHand]), sb.rolls, b.roll.where]).toEqual([[["pending", 5, null]], [b.roll.id], "away"]);
    expect(b.five.map((t) => t.where)).toEqual(["table", "table", "table", "table", "table"]);
  });

  it("a break the dealer's action is written on and not done at the first dark tick (B9401): not listed by the plain reading; the five lie on his pile, the roll is away, and 520 ticks on nothing of it has moved or is listed", () => {
    const { w, roll, five } = made({ state: "written" });
    expect(heldChangeOf(w)).toEqual([]);
    expect(heldChangeOf(w, { written: true }).map((e) => [e.state, e.stacks.length, e.rollHeldBy])).toEqual([["written", 5, null]]);
    stepTerminal(w, 9000);
    const s = w.things.terminal!.settled!;
    expect(s.change.map((c) => [c.state, c.stacks, c.rollInHand])).toEqual([["written", five.map((t) => t.id), null]]);
    expect(s.rolls).toEqual([roll.id]);
    expect([roll.where, roll.data.path === true, MV(roll)]).toEqual(["away", false, []]);
    expect(five.map((t) => [t.where, t.data.path === true, MV(t).length])).toEqual(Array.from({ length: 5 }, () => ["table", false, 0]));
    expect(stacksOf(w, "You").length).toBe(11);
    expect(w.things.list.filter((t) => t.where === "man" && t.kind === "stack")).toEqual([]);
    const before = snap(w);
    for (let k = 1; k <= 520; k++) stepTerminal(w, 9000 + k);
    expect(snap(w)).toBe(before);
    expect(heldChangeOf(w, { written: true })).toEqual([]);
    // LIT: the same break before the lamp is down is his hand's move; nothing of it is touched
    const lit = made({ state: "written", lampOn: true });
    const was = snap(lit.w);
    stepTerminal(lit.w, 9000);
    expect(lit.w.things.terminal!.settled).toBeNull();
    expect(snap(lit.w)).toBe(was);
    expect(lit.five.map((t) => t.where)).toEqual(["man", "man", "man", "man", "man"]);
  });

  // B9420, B9430: MONEY ON A WAY. The ways are made by the table's own bringStacks and startPath (as breakRoll makes
  // them) and stepped by its stepPaths; the places asked are those the SAME ways reach when they are left to run.
  const STAMP = (t: Thing) => Object.keys(t.data).filter((k) => k.startsWith("mv"));
  const mm = (t: Thing) => t.p.map((q) => Math.round(q * 1e4));
  const lit = (w: World) => { w.room.lamp.on = true; w.room.lamp.level = 1; };
  const dark = (w: World) => { w.room.lamp.on = false; w.room.lamp.level = 0; };

  it("the change already let go of and on its way at the first dark tick, one stack of it not yet begun (B9420): each lies where its own way ends, in its pile's order, nothing in the air or in a hand; 520 ticks on nothing differs", () => {
    const mk = () => {
      const { w, roll } = made({ state: "none" });
      roll.data.spot = "gone";
      roll.data.brokeAt = 8900;
      roll.where = "away";
      const five = bringStacks(w.things, "You", DEALER, 5, 8900, clock, { seat: DEALER, kind: "change_out" });
      for (const t of five) t.data.brokeAt = 8900;
      for (let tick = 8901; tick <= 8916; tick++) stepPaths(w.things, tick);
      return { w, five };
    };
    // left to run: where each comes to lie
    const ran = mk();
    for (let tick = 8917; tick <= 9100; tick++) stepPaths(ran.w.things, tick);
    expect(ran.five.map((t) => [t.where, t.data.path === true])).toEqual(Array.from({ length: 5 }, () => ["table", false]));
    // the shape on the first dark tick: some in the air on their ways, one still in his hand, its way not begun
    const a = mk();
    expect(a.five.map((t) => t.where)).toEqual(["air", "air", "air", "air", "man"]);
    expect(a.five.every((t) => t.data.path === true)).toBe(true);
    expect(heldChangeOf(a.w, { written: true })).toEqual([{ roll: a.w.things.list.find((t) => t.kind === "roll")!.id, owner: "You", brokeAt: 8900, state: "written", rollHeldBy: null, stacks: [a.five[4].id] }]);
    stepTerminal(a.w, 8916);
    const s = a.w.things.terminal!.settled!;
    expect(s.change.map((c) => [c.state, c.stacks])).toEqual([["written", [a.five[4].id]]]);
    expect(s.ways).toEqual(a.five.slice(0, 4).map((t) => t.id));
    expect(a.five.map((t) => [t.where, t.data.path === true, t.heldBy, STAMP(t).length])).toEqual(Array.from({ length: 5 }, () => ["table", false, null, 0]));
    expect(a.five.map(mm)).toEqual(ran.five.map(mm));
    expect(stacksOf(a.w, "You").filter((t) => t.where === "table").length).toBe(11);
    const before = snap(a.w);
    for (let k = 1; k <= 520; k++) { stepPaths(a.w.things, 8916 + k); stepTerminal(a.w, 8916 + k); }
    expect(snap(a.w)).toBe(before);
    // LIT: the same ways with the lamp up are not touched
    const b = mk();
    lit(b.w);
    b.w.things.terminal = undefined;
    const was = snap(b.w);
    stepTerminal(b.w, 8916);
    expect(b.w.things.terminal!.settled).toBeNull();
    expect(snap(b.w)).toBe(was);
    dark(b.w);
  });

  it("a man's own break for a push still under way at the first dark tick (mvOwn, B9420; a MADE shape: no played night reaches it): no reading of a break lists it; his spent roll is away and each stack of his change lies on his pile where its way ends; 520 ticks on nothing differs", () => {
    const mk = () => {
      const w = emptyWorld(config, 1) as World;
      const things = w.things;
      makeMoney(things, "You", 6, 0);
      makeMoney(things, "Vince", 2, 1);
      const roll = moneyOf(things, "Vince").find((t) => t.kind === "roll")!;
      const lay: [number, number, number] = [roll.p[0], roll.p[1], roll.p[2]];
      const hold = holdPointOf("Vince");
      // as money.ts, breakRoll, makes a registered own break: the roll his own "roll_in", the stacks from where it lay
      roll.data.spot = "gone";
      startPath(roll, [hold[0], hold[2]], qLying(0), 8900, clock, { then: "away", delayTicks: 30, by: { seat: "Vince", kind: "roll_in", nth: 0, of: 1 } });
      const own = bringStacks(things, "Vince", "Vince", 5, 8900, clock, { seat: "Vince", kind: "change_out" }, lay);
      for (const t of [roll, ...own]) Object.assign(t.data, { mvOwn: 8900, mvOwnX: lay[0], mvOwnY: lay[1], mvOwnZ: lay[2], mvOwnLying: 2, brokeAt: 8900 });
      w.game.view = Object.freeze({ nightOver: true, seats: {}, totalDollars: 0, potDollars: 0 }) as never;
      w.game.over = true;
      dark(w);
      for (let tick = 8901; tick <= 8912; tick++) stepPaths(things, tick);
      return { w, roll, own };
    };
    const ran = mk();
    for (let tick = 8913; tick <= 9100; tick++) stepPaths(ran.w.things, tick);
    expect([ran.roll.where, ran.own.map((t) => t.where)]).toEqual(["away", ["table", "table", "table", "table", "table"]]);
    const a = mk();
    expect(a.own.filter((t) => t.where === "air").length).toBeGreaterThan(0);
    expect(a.own.filter((t) => t.where === "man").length).toBeGreaterThan(0);
    expect(a.roll.where).not.toBe("away");
    expect(heldChangeOf(a.w, { written: true })).toEqual([]);
    stepTerminal(a.w, 8912);
    const s = a.w.things.terminal!.settled!;
    expect([s.rolls, s.change, [...s.ways].sort()]).toEqual([[a.roll.id], [], a.own.map((t) => t.id).sort()]);
    expect([a.roll.where, a.roll.data.path === true, MV(a.roll)]).toEqual(["away", false, ["brokeAt"]]);
    expect(a.own.map((t) => [t.where, t.owner, t.data.spot, t.data.path === true, STAMP(t).length])).toEqual(Array.from({ length: 5 }, () => ["table", "Vince", "pile", false, 0]));
    expect(a.own.map(mm)).toEqual(ran.own.map(mm));
    expect(stacksOf(a.w, "Vince").filter((t) => t.where === "table").length).toBe(7);
    const before = snap(a.w);
    for (let k = 1; k <= 520; k++) { stepPaths(a.w.things, 8912 + k); stepTerminal(a.w, 8912 + k); }
    expect(snap(a.w)).toBe(before);
  });

  // The checkpoints are events of the way back, found in the lit run on the tick each first holds (the lead's
  // B9514: "event-defined checkpoints (refund waits in hand, airborne, landed)"); no count of ticks is written here.
  it.each([["all three wait in his hand", ["man", "man", "man"]], ["the first is in the air, two wait in his hand", ["air", "man", "man"]], ["two are in the air, the last waits in his hand", ["air", "air", "man"]], ["the first has landed, two are in the air", ["table", "air", "air"]], ["two have landed, the last is in the air", ["table", "table", "air"]]] as const)("a collected price given back, three stacks, %s on the first dark tick (B9453, B9514; a MADE shape): said once; each lies on his pile where its way ends; 520 ticks on nothing differs and nothing is said again", (_what, shape) => {
    const T = 8900;
    const mk = () => {
      const { w } = made({ state: "none" });
      const hold = holdPointOf(DEALER);
      const price = [0, 1, 2].map((k) => makeThing(w.things, "stack", [hold[0], hold[1], hold[2]], { id: `stack.You.price.${k}`, owner: "house", where: "away", data: { spot: "gone", owedKind: "purchase", owedRow: 1, owedSpent: T - 300, owedTick: T - 200 + k } }));
      // the game's count: the house keeps none of it (every dollar is a seat's), so all three are given back
      w.game.view = Object.freeze({ nightOver: true, seats: { You: { dollars: 190 } }, totalDollars: 190, potDollars: 0 }) as never;
      const step = (tick: number) => { stepOwedBack(w, tick, clock); stepTerminal(w, tick); stepPaths(w.things, tick); };
      return { w, price, step };
    };
    // left to run with the lamp up: said once, where each comes to lie
    const ran = mk();
    lit(ran.w);
    // the first tick after whose step the three, in the order said, are as the checkpoint names them
    let into = -1;
    for (let tick = T; tick <= T + 300; tick++) {
      ran.step(tick);
      const said = ran.w.things.owedBack?.things.map((id) => ran.price.find((t) => t.id === id)!.where);
      if (into < 0 && JSON.stringify(said) === JSON.stringify(shape)) into = tick - T + 1;
    }
    expect(into, "the lit way back comes to this checkpoint").toBeGreaterThan(0);
    expect(ran.w.things.owedBack).toEqual({ tick: T, hand: DEALER, to: "You", things: ran.w.things.owedBack!.things, stacks: 3 });
    expect(ran.w.things.terminal!.settled).toBeNull();
    expect(ran.price.map((t) => [t.owner, t.where, t.data.path === true, t.data.spot])).toEqual(Array.from({ length: 3 }, () => ["You", "table", false, "pile"]));
    // the same, the lamp down on the tick after the one the checkpoint first held
    const a = mk();
    lit(a.w);
    for (let tick = T; tick < T + into; tick++) a.step(tick);
    const byWay = a.w.things.owedBack!.things.map((id) => a.price.find((t) => t.id === id)!);
    expect(byWay.map((t) => t.where)).toEqual(shape);
    expect(a.w.things.terminal!.settled).toBeNull();
    const onWay = byWay.filter((t) => t.data.path === true).map((t) => t.id);
    dark(a.w);
    a.step(T + into);
    const s = a.w.things.terminal!.settled!;
    expect([s.tick, s.lit, s.rolls, s.change, s.rows]).toEqual([T + into, false, [], [], []]);
    expect([...s.ways].sort()).toEqual([...onWay].sort());
    expect(a.price.map((t) => [t.owner, t.where, t.data.path === true, t.heldBy, t.data.spot])).toEqual(Array.from({ length: 3 }, () => ["You", "table", false, null, "pile"]));
    // the stamp is taken off the ones the settlement laid (one that had landed lit keeps its own, as on any tick)
    expect(a.price.filter((t) => onWay.includes(t.id)).map((t) => STAMP(t).length)).toEqual(onWay.map(() => 0));
    expect(a.price.map(mm)).toEqual(ran.price.map(mm));
    expect(stacksOf(a.w, "You").filter((t) => t.where === "table").length).toBe(9);
    const said = JSON.stringify([a.w.things.owedBack, a.w.things.terminal]);
    const before = snap(a.w);
    let differ = 0;
    for (let k = 1; k <= 520; k++) { a.step(T + into + k); if (snap(a.w) !== before || JSON.stringify([a.w.things.owedBack, a.w.things.terminal]) !== said) differ++; }
    expect(differ).toBe(0);
    expect(a.w.things.owedBack!.tick).toBe(T);
  });

  it("a fine still owed to a man: his stacks are the man's, laid on the man's pile; a row with too few lying stacks keeps the rest and says how many", () => {
    const { w } = made({ state: "none", lying: 2 });
    const fine = oweOf(w.things, { to: "Vince", stacks: 1, what: "fine", tick: 100 }, 100)!;
    const price = oweOf(w.things, { to: "house", stacks: 3, what: "camera", tick: 200 }, 200)!;
    stepTerminal(w, 9000);
    const s = w.things.terminal!.settled!;
    console.log(`MEASURED terminal, rows: ${JSON.stringify(s.rows)}; rows left ${JSON.stringify((w.things.owed ?? []).map((r) => [r.n, r.stacks]))}`);
    expect(s.rows.map((r) => [r.n, r.to, r.things.length, r.short])).toEqual([[fine.n, "Vince", 1, 0], [price.n, "house", 1, 2]]);
    expect(stacksOf(w, "Vince").length).toBe(5);
    expect(stacksOf(w, "You").length).toBe(0);
    expect((w.things.owed ?? []).map((r) => [r.n, r.stacks])).toEqual([[price.n, 2]]);
  });

  describe("THE CONTROLS: it is the night's end alone, and the dark", () => {
    it("the night not over (a hand's end is no terminal): nothing is settled, nothing is written", () => {
      const { w } = made({ state: "held", over: false, ended: false });
      oweOf(w.things, { to: "house", stacks: 3, what: "extinguisher", tick: F + 20 }, F + 20);
      const before = snap(w);
      for (let t = 9000; t < 9000 + 2 * TERMINAL_DARK_MOST_TICKS; t += 50) stepTerminal(w, t);
      expect(w.things.terminal).toBeUndefined();
      expect(snap(w)).toBe(before);
      expect(heldChangeOf(w).length).toBe(1);
      expect((w.things.owed ?? []).map((r) => r.stacks)).toEqual([3]);
    });
    it("over but not ended (the farewell, the table lit): it waits", () => {
      const { w } = made({ state: "held", ended: false, lampOn: true });
      const before = snap(w);
      for (let t = 9000; t < 9000 + 2 * TERMINAL_DARK_MOST_TICKS; t += 50) stepTerminal(w, t);
      expect(w.things.terminal).toEqual({ over: 9000, ended: null, lampWas: 1, settled: null });
      expect(snap(w)).toBe(before);
    });
    it("ended with the lamp up: it waits for the lamp; it settles on the tick the room's own step brings the lamp to 0 (the table steps before the room), not one tick after; never down, it settles at the limit and says lit", () => {
      const a = made({ state: "held", lampOn: true });
      expect(lampDown(a.w)).toBe(false);
      const before = snap(a.w);
      stepTerminal(a.w, 9000);
      stepTerminal(a.w, 9030);
      expect(a.w.things.terminal).toEqual({ over: 9000, ended: 9000, lampWas: 1, settled: null });
      expect(snap(a.w)).toBe(before);
      // The room's dim, as room.ts steps it: off, 1/36 a tick. The table on tick 9031 + k reads the level the room
      // left on 9030 + k, (35 - k) / 36; the room's step on 9031 + k leaves (34 - k) / 36: 0 on tick 9065.
      a.w.room.lamp.on = false;
      for (let k = 0; k < 34; k++) {
        a.w.room.lamp.level = (35 - k) / 36;
        stepTerminal(a.w, 9031 + k);
        expect(a.w.things.terminal!.settled, `tick ${9031 + k}`).toBeNull();
      }
      a.w.room.lamp.level = 1 / 36;
      stepTerminal(a.w, 9065);
      expect([a.w.things.terminal!.settled!.tick, a.w.things.terminal!.settled!.lit]).toEqual([9065, false]);
      // a lamp that stands part down and falls no further is not down: it waits
      const c = made({ state: "held", lampOn: true });
      stepTerminal(c.w, 9000);
      c.w.room.lamp.on = false;
      c.w.room.lamp.level = 0.9;
      stepTerminal(c.w, 9001);
      stepTerminal(c.w, 9002);
      expect(c.w.things.terminal!.settled).toBeNull();
      c.w.room.lamp.level = 0;
      stepTerminal(c.w, 9003);
      expect([c.w.things.terminal!.settled!.tick, c.w.things.terminal!.settled!.lit]).toEqual([9003, false]);
      const b = made({ state: "held", lampOn: true });
      stepTerminal(b.w, 9000);
      stepTerminal(b.w, 9000 + TERMINAL_DARK_MOST_TICKS - 1);
      expect(b.w.things.terminal!.settled).toBeNull();
      stepTerminal(b.w, 9000 + TERMINAL_DARK_MOST_TICKS);
      expect([b.w.things.terminal!.settled!.tick, b.w.things.terminal!.settled!.lit]).toEqual([9000 + TERMINAL_DARK_MOST_TICKS, true]);
    });
    it("nothing standing: it is said settled with nothing in it, and nothing moves", () => {
      const { w } = made({ state: "none" });
      const before = snap(w);
      stepTerminal(w, 9000);
      expect(w.things.terminal!.settled).toEqual({ tick: 9000, lit: false, rolls: [], change: [], rows: [], ways: [] });
      expect(snap(w)).toBe(before);
    });
  });

  it("PLAYED, seed 1987, a leave with a price paid and nothing handed over: the night ends, the lamp goes down, it is said settled in the dark with nothing in it, his pile is the game's count", () => {
    const night = startNight({ preset: "night.first", mode: "live", seed: 1987, autoplay: true });
    const w: World = night.engine.world;
    const waiting: string[] = [];
    const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
    night.setSource(source);
    let left: number | null = null;
    let ended: number | null = null;
    let firstOver: number | null = null;
    let settledSeen: number | null = null;
    let levelAtSettle = -1;
    let readyAt: number | null = null;
    let settledAtReady: boolean | null = null;
    while (w.tick < 9000 && (ended === null || w.tick < ended + 400)) {
      if (w.tick === 3940) waiting.push("shop.buy:hairspray");
      if (w.tick === 4094) waiting.push('move:{"do":"leave"}');
      night.engine.step(1);
      for (const h of w.game.happenings) if (h.kind === "player_left") left = w.tick - 1;
      if (firstOver === null && w.game.view?.nightOver) firstOver = w.tick - 1;
      if (ended === null && w.game.over) ended = w.tick - 1;
      if (settledSeen === null && w.things.terminal?.settled) { settledSeen = w.tick - 1; levelAtSettle = w.room.lamp.level; }
      // the first tick the page may stop on (capture/remember.ts): what the table has settled by then
      if (readyAt === null && readyForLobby(w, false)) {
        readyAt = w.tick - 1;
        settledAtReady = !!w.things.terminal?.settled;
        const going = w.things.list.filter((t) => t.where !== "away" && (t.data.path === true || t.where === "air" || t.heldBy !== null || t.where === "man"));
        console.log(`MEASURED terminal, played seed 1987, on the lobby's tick ${readyAt}: things on a way, in the air, in a hand or in a man's hand ${going.length}: ${going.map((t) => `${t.id} ${t.where}${t.data.path === true ? " way" : ""}${t.heldBy ? " " + t.heldBy : ""}`).join("; ") || "-"}`);
      }
    }
    const term = w.things.terminal;
    const pile = worthOf(moneyOf(w.things, "You"));
    const game = (w.game.view as unknown as { seats: { You: { stacks: number } } }).seats.You.stacks;
    console.log(`MEASURED terminal, played seed 1987: player_left ${left}, night over first seen ${firstOver}, ended ${ended}; the table's record ${JSON.stringify(term)}; the lamp's level on the tick it settled ${levelAtSettle}; first ready for the lobby ${readyAt}, settled then ${settledAtReady}, settled first seen ${settledSeen}; his pile ${pile}, the game's count ${game}; rows left ${(w.things.owed ?? []).length}; run to ${w.tick}`);
    expect(left).not.toBeNull();
    expect(ended).not.toBeNull();
    expect(term?.settled).toEqual({ tick: term!.settled!.tick, lit: false, rolls: [], change: [], rows: [], ways: [] });
    expect(term!.settled!.tick).toBeGreaterThan(ended!);
    // ready for the lobby on the tick the lamp reaches 0: settled on that very tick, not one after
    expect([readyAt, settledAtReady]).toEqual([settledSeen, true]);
    expect(term!.settled!.tick - ended!).toBeLessThan(TERMINAL_DARK_MOST_TICKS);
    expect(levelAtSettle).toBe(0);
    expect(pile).toBe(game);
    expect(w.things.owed ?? []).toEqual([]);
  });
});
