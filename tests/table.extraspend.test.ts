// THE PLAYER'S NEXT PAYMENT WHILE HIS EXTRA IS STILL ON ITS WAY BACK (the lead's B8550, Dec 16, 2026: "read the earliest legal
// follow-on payment, including player input or fines. Reproduce if reachable, and only then guard the still-carried
// stack through release, retaining the player's full stake, no lost or deferred legal move, no double payment").
//
// The night of tests/table.extraonce (seed 1, the hands' own push, three stacks beyond the round). The player is
// warned once at the start of the hand (the shop's own `handOnMan`, a fist) and SLAP ticks after the move with the
// extra he slaps Sal: the shop's fine, the game's `money_spent`, a row of owed.ts, Sal's own "take the money".
// Read, world alone (no body drawn):
//   A FINE (and a price: the same rows of owed.ts, the same hand).
//   1. THE BOUND, by construction: the shop begins Sal's answer only when he is in no action (src/shop/laststep.ts,
//      `busyUntil`), so the game's money_spent of a fine is not said inside his own gesture; and the hand that
//      takes what is owed takes a free top only (owed.ts, `liesFree`: no way). Pinned: on every tick a stack of the
//      extra is on its way, none of them is a free top; the spend comes after the last of them lies; the stack
//      the fine takes lay (no way, no hold) on the tick before the touch.
//   2. Each stack of the extra is stamped take_back on one tick only, and lies in a pile of the player's or is the
//      fine's own stack, taken after it lay.
//   3. On every tick: the table's count of each seat and of the pot is the game's of that tick or of the tick
//      before, with what is still owed counted on the player's side; the game's money in all does not change.
//   THE PLAYER'S OWN NEXT PUSH. The game takes his move from stacks that lie past the line (index.ts,
//   `takeWhereItLies`). The earliest it can: 60 ticks (a man's shortest move, gaps.ts) and 72 more (game.commitSeconds)
//   after the move with the extra. A MADE STEP on the real night (not a tick the game reaches here): on the tick the
//   extra is stamped, one more piece of his pile (the first the table reads after the extra: his roll) is laid past
//   the line and the table is told to take its worth.
//   4. It takes the piece that lies, and none of the extra: each stack of the extra stays his, on its one stamp.
//      The same with a second extra (`backWhereItLies`): one more stack laid there and the table told to send one
//      back: the stack that lies goes, and no stack of the first extra is stamped again.
// What it does not show: the dealer's body, a night that reaches the made step by itself, any other seed, a headset
// (UNKNOWN). Ticks are counted; nothing waits on wall time. Env: SLAPS (ticks after the move, a list, "1,40"),
// AFTER (ticks read after the move, 700).
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { backWhereItLies, isPastTheLine, moneyOf, potOf, moneySpotOf, stacksWorth, takeWhereItLies, worthOf } from "../src/scenes/table/money";
import { freeTopsOf, owedStacksOf } from "../src/scenes/table/owed";

vi.setConfig({ testTimeout: 900_000 });
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const AFTER = Number(process.env.AFTER ?? 700);
const SLAPS = (process.env.SLAPS ?? "1,40").split(",").map(Number);

const night = (slap: number | null, push: "" | "take" | "back" = "") => {
  const set = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 1, systems: set.systems });
  const world = engine.world as World;
  const shop = set.shop.engine();
  let pushed = false;
  engine.setSource(
    playerHands(config, tablePort, engine.ctx.random, {
      override: (step, view, tries) => {
        if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
        pushed = true;
        return { do: "push_stacks", stacks: view.betStacks + 3 };
      },
    }),
  );
  let T = -1;
  let fist = -1;
  let slapped = -1;
  let spent = -1;
  let total0 = -1;
  let gameBefore: Record<string, number> | null = null;
  const stamps = new Map<string, Set<number>>();
  const way = new Map<string, [number, number]>();
  const off: string[] = [];
  const moves: string[] = [];
  const acts: string[] = [];
  let lastAct = "";
  let fine: { id: string; tick: number; layBefore: boolean; extra: boolean; extraOnWay: string[] } | null = null;
  const lay = new Map<number, Map<string, boolean>>();
  const freeOnWay: string[] = [];
  let made: { worth: number; extra: string[]; past: boolean[]; laid: string[]; took: number; pots: string[]; firsts: string[]; firsts0: string[] } | null = null;
  for (let i = 0; i < 60_000 && !world.game.over && (T < 0 || world.tick <= T + AFTER); i++) {
    if (slap !== null && fist < 0 && world.game.view && world.game.view.handNumber >= 2) { shop.handOnMan({ kind: "fist", man: "Sal" }); fist = world.tick; }
    if (slap !== null && T >= 0 && slapped < 0 && world.tick >= T + slap - 1) { shop.handOnMan({ kind: "slap", man: "Sal" }); slapped = world.tick; }
    engine.step(1);
    const tick = world.tick;
    const view = world.game.view!;
    const now: Record<string, number> = { pot: view.potStacks };
    for (const s of SEATS) now[s] = view.seats[s].stacks;
    const list = world.things.list as Thing[];
    if (T < 0) {
      const e = (world.game.happenings as GameEvent[]).find((h) => h.kind === "move" && h.seat === "You" && (h as { stacksSlidBack: number }).stacksSlidBack > 0);
      if (e) { T = tick; total0 = Object.values(gameBefore ?? now).reduce((a, b) => a + b, 0); }
    }
    if (T >= 0) {
      for (const h of world.game.happenings as (GameEvent & { tick: number })[]) {
        if (h.kind === "move" && h.tick >= T) { const s = `${h.seat} ${h.move} ${h.stacks} +${h.tick - T}`; if (!moves.includes(s)) moves.push(s); }
        if (h.kind === "money_spent" && spent < 0) spent = h.tick;
      }
      const sal = world.men.Sal!;
      const a = `"${sal.action}" +${sal.actionSince - T}`;
      if (a !== lastAct && sal.action !== "idle") { acts.push(a); lastAct = a; }
      for (const t of list) {
        if (t.kind !== "stack" || t.data.mvKind !== "take_back" || Number(t.data.mvFirst) < T - 1) continue;
        let s = stamps.get(t.id);
        if (!s) stamps.set(t.id, (s = new Set()));
        s.add(Number(t.data.mvFirst));
        if (t.data.path === true) { const w = way.get(t.id); if (w) w[1] = tick; else way.set(t.id, [tick, tick]); }
      }
      const tops = freeTopsOf(world.things).map((t) => t.id);
      for (const t of list) if (stamps.has(t.id) && t.data.path === true && tops.includes(t.id)) freeOnWay.push(`${t.id} +${tick - T}`);
      if (push && stamps.size > 0) {
        // THE MADE STEP: two more of his, the highest that lie in his pile, laid past the line beside the extra.
        const extra = list.filter((t) => stamps.has(t.id));
        // Which piece is the player's own choice: here the first of his the table reads after the extra.
        const his = moneyOf(world.things, "You");
        const after = Math.max(...extra.map((t) => his.indexOf(t)));
        const pile = his.filter((t, n) => (push === "take" ? n > after : !stamps.has(t.id) && t.kind === "stack") && t.where === "table" && t.heldBy === null && t.data.path !== true && !isPastTheLine([t.p[0], t.p[2]])).slice(0, 1);
        const low = extra.reduce((m, t) => (t.p[1] < m.p[1] ? t : m));
        const nearest = extra.reduce((m, t) => (t.p[2] < m.p[2] ? t : m));
        pile.forEach((t) => { t.p = [0, t.kind === "roll" ? t.p[1] : low.p[1], nearest.p[2] - 0.12]; t.v = [0, 0, 0]; });
        const past = [...extra, ...pile].map((t) => isPastTheLine([t.p[0], t.p[2]]));
        const firstOf = () => list.filter((t) => (stamps.has(t.id) || pile.includes(t)) && t.data.mvKind === "take_back").map((t) => `${t.id.replace("stack.", "")} ${Number(t.data.mvFirst) - T}`).sort();
        const firsts0 = firstOf();
        const worth = pile.reduce((sum, t) => sum + stacksWorth(t), 0);
        const took = push === "take" ? takeWhereItLies(world.things, "You", worth) : backWhereItLies(world.things, "You", worth, tick + 1, clockNumbers(config), { seat: "Sal", kind: "take_back", to: "You" });
        made = { worth, firsts: firstOf(), firsts0, extra: extra.map((t) => t.id).sort(), past, laid: pile.map((t) => t.id).sort(), took, pots: list.filter((t) => (stamps.has(t.id) || pile.includes(t)) && t.data.spot === "pot").map((t) => t.id).sort() };
        break;
      }
      const taken = world.things.owedTaken;
      if (!fine && taken && taken.tick >= T && taken.kind === "fine") {
        const id = taken.things[0]!;
        fine = { id, tick: taken.tick, layBefore: lay.get(taken.tick - 1)?.get(id) === true, extra: stamps.has(id), extraOnWay: [...stamps.keys()].filter((x) => list.find((t) => t.id === x)!.data.path === true && x !== id) };
      }
      const owed = owedStacksOf(world.things);
      const table: Record<string, number> = { pot: worthOf(potOf(world.things)) };
      for (const s of SEATS) table[s] = worthOf(moneyOf(world.things, s));
      table.You = table.You! - owed;
      table.Sal = table.Sal! + owed;
      for (const k of Object.keys(now)) if (table[k] !== now[k] && !(gameBefore && table[k] === gameBefore[k])) off.push(`tick +${tick - T} ${k}: table ${table[k]} (owed ${owed}), game ${now[k]}`);
      const total = Object.values(now).reduce((x, y) => x + y, 0);
      if (total !== total0) off.push(`tick +${tick - T}: the game's money in all ${total}, before the move ${total0}`);
    }
    lay.set(tick, new Map(list.filter((t) => t.kind === "stack").map((t) => [t.id, t.where === "table" && t.heldBy === null && t.data.path !== true])));
    lay.delete(tick - 4);
    gameBefore = now;
  }
  const list = world.things.list as Thing[];
  const ids = [...stamps.keys()].sort();
  const end = ids.map((id) => { const t = list.find((x) => x.id === id)!; return `${id.replace("stack.", "")} owner ${String(t.owner)} spot ${String(moneySpotOf(t))} ${t.where === "table" && t.data.path !== true && t.heldBy === null ? "lies" : "does not lie"}`; });
  return { T, fist, slapped, spent, stamps, way, off, freeOnWay, made, moves, acts, fine, ids, end, you: world.game.view!.seats.You.stacks, felt: worthOf(moneyOf(world.things, "You")), owed: owedStacksOf(world.things) };
};

describe("the player's next payment while his extra is on its way back", () => {
  const plain = { r: null as ReturnType<typeof night> | null };
  it("the night with no fine (what the others are read against)", () => {
    const r = (plain.r = night(null));
    console.log(`EXTRASPEND PLAIN: the move on ${r.T}; the extra on its way ${r.ids.map((id) => `${id.replace("stack.", "")} +${r.way.get(id)![0] - r.T} to +${r.way.get(id)![1] - r.T}`).join(", ")}; Sal: ${r.acts.join(", ")}; the game's moves: ${r.moves.join("; ")}; in the end the player ${r.you} in the game, ${r.felt} on the felt, owed ${r.owed}`);
    expect(r.off).toEqual([]);
    expect(r.freeOnWay, "stacks of the extra that are a free top while on their way").toEqual([]);
  });
  it("a made step: one more piece of his laid past the line on the tick the extra is stamped, and the table takes its worth", () => {
    const r = night(null, "take");
    const m = r.made!;
    console.log(`EXTRASPEND PUSH (made, +${0}): the extra ${m.extra.map((x) => x.replace("stack.", "")).join(", ")}; laid past the line ${m.laid.map((x) => x.replace("stack.", "")).join(", ")}; all past the line: ${m.past.every(Boolean) ? "yes" : "NO"}; its worth ${m.worth}, the table took ${m.took}; the pot's of these now: ${m.pots.map((x) => x.replace("stack.", "")).join(", ")}`);
    expect(m.laid.length, "pieces laid").toBe(1);
    expect(m.past.every(Boolean), "the extra and the piece laid are past the line").toBe(true);
    expect(m.took, "the worth the table took").toBe(m.worth);
    // 4. The piece that lies, none of the extra.
    expect(m.pots, "what is the pot's").toEqual(m.laid);
  });
  it("a made step: one more stack of his laid past the line a tick after the extra is stamped, and the table sends one back", () => {
    const r = night(null, "back");
    const m = r.made!;
    console.log(`EXTRASPEND BACK (made): the extra ${m.extra.map((x) => x.replace("stack.", "")).join(", ")}; laid past the line ${m.laid.map((x) => x.replace("stack.", "")).join(", ")}; the table sent ${m.took}; the first tick of each stamp, from the move: before ${m.firsts0.join(", ")}; after ${m.firsts.join(", ")}`);
    expect(m.laid.length, "stacks laid").toBe(1);
    expect(m.past.every(Boolean), "the extra and the stack laid are past the line").toBe(true);
    expect(m.took, "the worth the table sent back").toBe(1);
    // 4. The stack that lies goes back on the new stamp; each of the extra keeps its own.
    const laid = m.laid[0]!.replace("stack.", "");
    expect(m.firsts.filter((f) => !f.startsWith(`${laid} `)), "the stamps of the extra, as before").toEqual(m.firsts0);
    expect(m.firsts.filter((f) => f.startsWith(`${laid} `)).length, "the stack laid is stamped take_back").toBe(1);
  });
  it.each(SLAPS)("a slap %i ticks after the move", (slap) => {
    const r = night(slap);
    const p = plain.r!;
    const wayOf = (id: string) => `${id.replace("stack.", "")} +${r.way.get(id)![0] - r.T} to +${r.way.get(id)![1] - r.T}`;
    console.log(`EXTRASPEND SLAP +${slap}: the move on ${r.T} (plain ${p.T}); the fist on ${r.fist}, the slap +${r.slapped - r.T}, money_spent +${r.spent - r.T}; the extra on its way ${r.ids.map(wayOf).join(", ")}; the fine's stack ${r.fine ? `${r.fine.id.replace("stack.", "")} taken +${r.fine.tick - r.T}, lay the tick before: ${r.fine.layBefore ? "yes" : "NO"}, of the extra: ${r.fine.extra ? "yes" : "no"}, of the extra still on its way then: ${r.fine.extraOnWay.length}` : "NOT TAKEN"}; Sal: ${r.acts.join(", ")}; the game's moves: ${r.moves.join("; ")}; in the end the player ${r.you} in the game, ${r.felt} on the felt, owed ${r.owed}; the extra: ${r.end.join("; ")}`);
    for (const o of r.off.slice(0, 10)) console.log(`EXTRASPEND OFF ${o}`);
    // 1. The bound: no stack of the extra is a free top on its way; the spend is after the last of them lies;
    // the fine's hand takes what lay.
    expect(r.freeOnWay, "stacks of the extra that are a free top while on their way").toEqual([]);
    expect(r.spent, "the game's money_spent").toBeGreaterThan(0);
    const last = Math.max(...r.ids.map((id) => r.way.get(id)![1]));
    expect(r.spent, "the spend is after the last stack of the extra lies").toBeGreaterThan(last);
    expect(r.fine, "the fine is taken in the ticks read").not.toBeNull();
    expect(r.fine!.layBefore, "the fine's stack lay the tick before the touch").toBe(true);
    expect(r.fine!.extraOnWay, "stacks of the extra on their way at the fine's touch").toEqual([]);
    // 2. Stamped once; each lies in the player's pile, or is the fine's own.
    expect(r.ids.filter((id) => r.stamps.get(id)!.size !== 1), "stacks of the extra stamped on more than one tick").toEqual([]);
    expect(r.end.filter((e, i) => r.ids[i] !== r.fine!.id && !e.endsWith("owner You spot pile lies")), "stacks of the extra not in the player's pile").toEqual([]);
    // 3. No second charge, nothing lost: one stack, once.
    expect(r.off, "ticks with a count that is not the game's").toEqual([]);
    expect([r.you, r.felt, r.owed], "the player in the end: the game, the felt, owed").toEqual([p.you - 1, p.felt - 1, 0]);
  });
});
