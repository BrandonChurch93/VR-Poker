// THE POT'S PIECES GO ONE AFTER ANOTHER, NOT ALL ON ONE TICK, WHEN NO HAND HAS THEM (the lead's B8026 item 4
// (iii), Dec 15, 2026: "the pot's push and gather in step with the hands that move it").
//
// MEASURED on ba229385, night.first of seed 2 with the three men built, as drawn (a probe): a pot whose
// winner's hand has no steps for it went alone with EVERY piece first moved on ONE tick (34 pieces on tick
// 15666 to the player, 14 on 22657 to Donnie, 17 on 39449 to Vince), no hand bone within 400 mm. The world
// itself sends them three ticks apart, the highest first (money.ts, potTo); the drawing that goes alone from
// the tick the man's action is written (handsteps.ts, aloneSteps) left that out.
//
// What is read: where every piece of a pot's move is drawn on every tick of hand.whole (`drawnOnMove` of
// src/scenes/table/onmove.ts where it says a place, the world's own where it says none). No scene is built: the
// giver of steps is MADE UP here and has NO steps for a pot (as Donnie's and Vince's have none), so these rows
// hold the table's reader, not a man's road. hand.whole ends before its pot is pushed, so the pot is pushed
// here, on the first tick six pieces lie in it at rest, as index.ts does on "pot_pushed": in one night to the
// player by the dealer's stamp, in another to Vince by his own. The man is doing no action of the pot's on
// that tick, so the stamp is written late and with no hand.
//   1. no two pieces of one move first leave where they lay on the same tick;
//   2. they leave in the order the world sends them (the highest first);
//   3. none leaves before the tick the world starts its way;
//   4. none goes further than 60 mm in a tick while it goes alone (STEPS.stepMostM);
//   5. each is drawn where the world has it when the move is over.
//
// AND THEY GO OVER WHAT STANDS ON THE FELT (the same item, and item 4 (i) for the pot's pieces). MEASURED on
// cbd3891a with the same made-up giver (a probe, seeds 2, 5, 9): the six pieces of a pot pushed to the player
// went through his ashtray (33 to 39 piece-ticks, to 15.8 mm deep) and a die; one or two of Vince's through it
// too (to 10.8 mm). Each tick a piece is on its way, 35 points of its underside, turned as it is drawn, are
// asked against every thing that stands at rest on the table and is no money, card, bill or card of words. A
// point is IN a thing when it is inside the thing's outline seen from above and under its top.
//   6. no piece of the pot on its way is over 1 mm in such a thing.
//
// AND WHAT STANDS ONE STEP FROM THE POT, AND WHAT THEY CANNOT GET OVER (the same item; seen on a trial join with
// the first table's four piles of the pot, 727536b9, where rows of 6 went red: a piece was 6.5 mm in the
// ashtray on its first step, and in night.first of seed 2 a piece bound for Donnie was drawn 184.0 mm over its
// straight way beside his whiskey bottle, 280 mm high, and was still under its top). Two more nights a seed,
// the pot pushed to the player, a thing set down by this file on the tick of the push:
//   7. the ashtray, on the pieces' way, as near the pot as it stands 2 mm clear of every piece that lies in
//      it: no piece on its way is over 1 mm in it or in any thing;
//   8. the whiskey bottle, beside the way, 2 mm clear of every place a piece is drawn at on a night without
//      it: every piece is drawn on every tick where it is drawn on the night without it (it is not thrown up
//      at what it cannot get over), and none is over 1 mm in a thing.
//
// AND OVER THE CARDS THAT LIE UNDER THEM (the same item, and the lead's B8040 (3), Dec 15, 2026: "then (iii) the
// pot"). MEASURED on a trial join of 9a1aa417 with the first table's 7df684ca (the pot on four piles apart),
// night.first of seed 2 with the three men built, as drawn (a probe): 70 times a piece of a pot Sal's hand
// pulled to its winner was drawn through a given-up card that lay on the felt (65 while it rode his hand, 5
// as it went on), to 6.78 mm. A card is 0.3 mm thick, so rows 6 to 8 do not ask it. Three cards are laid by
// this file one on another on the pieces' way:
//   9. the cards 2 mm clear of every piece that lies in the pot; a made-up hand pulls each piece 0.7 of its way
//      and lets it go (its action for the move is written by this file on the tick of the push, as
//      handsteps.ts writes it for a man who is doing it): on every tick a piece is drawn with a
//      point of its underside over a laid card, that point is no lower than the card's top; a piece the hand
//      has that is drawn higher than it lay is no higher than 5 mm over the top card; none steps over 60 mm;
//  10. the same with the cards laid 0.85 of the way along, past where the hand lets go (the pieces go on).
//
// AND THE DEALER'S PUSH IS THE POT'S OWN ACTION (the same item). MEASURED on a trial join of 89fe9c0b with the
// first table's f11bb5f5, night.first of seed 2 to tick 50,000 with the three men built (a probe): 8 pots; in
// none did a piece move while Sal played "push the pot" (136 ticks from the game's pot_ended): his push had
// ended 12 to 1,033 ticks before the first piece moved (the game's pot_pushed), and the 34 pieces of the pot
// pushed to the player (the dealer's stamp, first tick 15661) went alone, Sal idle. A pot's stamp was written
// "pull in the pot" whatever its man did, and one who was pushing it was not doing the pot's action.
//  11. a pot stamped to a man who is doing "push the pot", begun before the move's first tick or within the
//      puppet step after it: the stamp is written with that action, its variant and its start, a hand at it;
//      his giver is asked for "push the pot"; his next action cuts it. One who does neither of the pot's
//      actions for the whole wait: "pull in the pot", alone, as before.
//
// AND THE PIECES DO NOT GO THROUGH MONEY (the same item, and (i): "any thing on the felt"). 3d36a079 lifted a
// piece over what stands and left money out ("not lifted over money"). MEASURED on a trial join of 1e901f58
// with the first table's f11bb5f5, night.first of seed 5 with the three men built, as drawn (a probe, each
// stack that goes against each stack drawn at rest, over 2 mm in from above and over 1 mm in height): 1,770
// pair-ticks, 892 pairs in the night; 605 pair-ticks in the pile the piece goes to (it comes up its way
// evenly, so it meets the upper pieces of its own pile side on) and 438 beside its end (the pile next to it).
//  12. the pot pushed with no hand at it: no piece on its way is over 1 mm inside a piece of money that is
//      drawn at rest (where it is drawn: one that waits to go where it lay, one that has landed where it
//      lands), and none steps over 60 mm.
// WHAT ROW 12 DOES NOT SHOW: a piece a hand carries (it is drawn at the man's hold: the men's); a piece a hand
// lets go already inside a pile; a pile the piece cannot get over (it is not thrown up at it: B8040 (2)); a
// piece that slides late on a push's clock (its step is 50 mm across and may be no longer: tests/table.touchlate).
//
// WHAT ROW 11 DOES NOT SHOW: that Sal pushes when the pot goes. When he plays "push the pot" is his puppet's
// (src/scenes/sal/puppet/respond.ts, on pot_ended), not the table's; until that is on pot_pushed, row 11's
// first case does not come up in the game.
// Ticks are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, registerHandSteps, stampMen, stampMove, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { potOf, potTo, stacksWorth } from "../src/scenes/table/money";
import { kindOf, qLying, qTurn, qUnit } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { groundAt } from "../src/scenes/table/things";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const RIDE = 10;
/** The made-up giver: no steps for a pot; any other thing it carries half its way, a little above. */
const madeUp: StepsGiver = (move) => {
  if (move.kind === "pot") return null;
  const touch = move.first + 2 + 4 * (move.nth % 5);
  const from = move.from;
  const to: Vec3 = [from[0] + (move.to[0] - from[0]) * 0.5, from[1] + 0.05, from[2] + (move.to[2] - from[2]) * 0.5];
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u];
    },
  };
};

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

/** Deeper than this inside a thing is a pass through it, metres. */
const INSIDE_M = 0.001;
/** 35 points of a piece's underside, at `p`, turned by `q`. */
const pointsOf = (t: Thing, p: Vec3, q: Thing["q"]): Vec3[] => {
  const K = kindOf(t.kind);
  const out: Vec3[] = [];
  const u = qUnit(q);
  for (let a = 0; a <= 6; a++)
    for (let b = 0; b <= 4; b++) {
      const l = qTurn(u, [K.size[0] * (a / 6 - 0.5), -K.size[1] / 2, K.size[2] * (b / 4 - 0.5)]);
      out.push([p[0] + l[0], p[1] + l[1], p[2] + l[2]]);
    }
  return out;
};
/** How deep the deepest of the points lies in `g`: inside its outline seen from above and under its top, metres (0 or less: none). */
const deepIn = (pts: readonly Vec3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Thing["q"] = [-q[0], -q[1], -q[2], q[3]];
  let deep = -Infinity;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const under = K.size[1] / 2 - l[1];
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    deep = Math.max(deep, Math.min(under, side));
  }
  return deep;
};
/** A thing that stands at rest on the table and is no money, card, bill or card of words. */
const stands = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data.path && g.kind !== "card" && g.kind !== "stack" && g.kind !== "roll" && !(kindOf(g.kind).flat && kindOf(g.kind).size[1] < 0.002);

interface Piece { nth: number; t0: number; left: number; alone: boolean; last: Vec3; ended: boolean }
interface Move { key: string; first: number; pieces: Map<string, Piece> }
interface Read { inMoney: string[]; deepestMoney: number; moves: Move[]; over: string[]; longest: number; notLanded: string[]; pushedAt: number; inside: string[]; deepest: number; deepestIn: string; wayTicks: number; highest: number; drawn: Map<string, Vec3>; under: [number, number][]; setAt: string }
/** A thing this file sets down on the tick of the push: the ashtray one step from the pot, or the whiskey bottle at a place given. */
type SetDown = { ashtray: true } | { bottleAt: [number, number] };
/** Sets a thing that stands at rest down at (x, z) on the top there, at rest. */
const setDown = (g: Thing, x: number, z: number) => {
  g.p = [x, groundAt(x, z).y + kindOf(g.kind).size[1] / 2, z];
  g.q = [0, 0, 0, 1];
  g.v = [0, 0, 0];
  g.w = [0, 0, 0];
  g.asleep = true;
  g.where = "table";
  g.heldBy = null;
};

const readNight = (seed: number, to: "You" | "Vince", set?: SetDown): Read => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const moves = new Map<string, Move>();
  const r: Read = { inMoney: [], deepestMoney: 0, moves: [], over: [], longest: 0, notLanded: [], pushedAt: -1, inside: [], deepest: 0, deepestIn: "", wayTicks: 0, highest: 0, drawn: new Map(), under: [], setAt: "" };
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = world.things.list as Thing[];
    if (r.pushedAt < 0) {
      const pot = potOf(world.things);
      if (pot.length >= 6 && pot.every((t) => t.where === "table" && t.heldBy === null && !t.data.path)) {
        potTo(world.things, to, pot.reduce((sum, t) => sum + stacksWorth(t), 0), tick, clock, { seat: to === "You" ? (config.game.dealer as ManName) : to, kind: "pot" });
        r.pushedAt = tick;
        if (set && "ashtray" in set) {
          // On the pieces' way (from the middle of where they lie toward the middle of where they go), as near
          // as its outline is 2 mm clear of every point of every piece where it lies.
          const g = list.find((x) => x.kind === "ashtray")!;
          const cx = pot.reduce((sum, t) => sum + t.p[0], 0) / pot.length;
          const cz = pot.reduce((sum, t) => sum + t.p[2], 0) / pot.length;
          const lx = pot.reduce((sum, t) => sum + Number(t.data.toX), 0) / pot.length;
          const lz = pot.reduce((sum, t) => sum + Number(t.data.toZ), 0) / pot.length;
          const len = Math.hypot(lx - cx, lz - cz);
          const pts = pot.flatMap((t) => pointsOf(t, t.p, t.q));
          const radius = kindOf("ashtray").size[0] / 2;
          for (let d = 0.03; d < len; d += 0.001) {
            const x = cx + ((lx - cx) / len) * d;
            const z = cz + ((lz - cz) / len) * d;
            if (pts.every((p) => Math.hypot(p[0] - x, p[2] - z) >= radius + 0.002)) {
              setDown(g, x, z);
              r.setAt = `the ashtray ${(d * 1000).toFixed(0)} mm from the middle of the pot's pieces`;
              break;
            }
          }
        } else if (set) {
          setDown(list.find((x) => x.kind === "whiskey_bottle")!, set.bottleAt[0], set.bottleAt[1]);
          r.setAt = `the whiskey bottle at ${(set.bottleAt[0] * 1000).toFixed(0)}, ${(set.bottleAt[1] * 1000).toFixed(0)} mm`;
        }
      }
    } else if (tick > r.pushedAt + 400) break;
    for (const t of list) {
      if (t.data.mvKind !== "pot" || typeof t.data.mvSeat !== "string") continue;
      const key = `${String(t.data.mvSeat)}|${Number(t.data.mvFirst)}`;
      let m = moves.get(key);
      if (!m) { m = { key, first: Number(t.data.mvFirst), pieces: new Map() }; moves.set(key, m); }
      const lay: Vec3 = [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)];
      let piece = m.pieces.get(t.id);
      if (!piece) { piece = { nth: Number(t.data.mvNth), t0: Number(t.data.pathT0), left: -1, alone: false, last: lay, ended: false }; m.pieces.set(t.id, piece); }
      const d = t.heldBy === null ? drawnOnMove(world, t, tick) : null;
      const p: Vec3 = d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]];
      if (piece.left < 0 && Math.hypot(p[0] - lay[0], p[1] - lay[1], p[2] - lay[2]) > 1e-9) {
        piece.left = tick;
        piece.alone = !!d;
      }
      const step = Math.hypot(p[0] - piece.last[0], p[1] - piece.last[1], p[2] - piece.last[2]);
      if (d && d.part === "goes") {
        if (step > r.longest) r.longest = step;
        if (step > STEPS.stepMostM + 1e-9) r.over.push(`${t.id} of ${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
      }
      piece.last = p;
      // On its way: the reader says it goes, or the world has it on its path and the reader says nothing.
      if (d ? d.part === "goes" : t.data.path === true && tick > Number(t.data.pathT0)) {
        r.wayTicks++;
        r.highest = Math.max(r.highest, p[1] - TABLE.feltY);
        const pts = pointsOf(t, p, d ? d.q : t.q);
        r.drawn.set(`${t.id} ${tick - r.pushedAt}`, p);
        for (const point of pts) r.under.push([point[0], point[2]]);
        for (const g of list) {
          if (!stands(g) || Math.hypot(g.p[0] - p[0], g.p[2] - p[2]) > 0.3) continue;
          const deep = deepIn(pts, g);
          if (deep > r.deepest) { r.deepest = deep; r.deepestIn = `${g.id} at tick ${tick} (${t.id})`; }
          if (deep > INSIDE_M) r.inside.push(`${t.id} of ${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
        }
        // Row 12: against every piece of money as it is drawn at rest (the points drawn in 1 mm from its edge: two pieces of one pile lie edge on edge).
        if (d && d.part === "goes") {
          const inner = pts.map((point): Vec3 => [p[0] + (point[0] - p[0]) * 0.97, point[1], p[2] + (point[2] - p[2]) * 0.97]);
          for (const g of list) {
            if (g === t || (g.kind !== "stack" && g.kind !== "roll") || g.where !== "table" || g.heldBy !== null) continue;
            const dg = drawnOnMove(world, g, tick);
            if (dg ? dg.hidden || (dg.part !== "stands" && dg.part !== "landed") : g.data.path === true) continue;
            const at: Thing = dg ? ({ ...g, p: dg.p, q: dg.q } as Thing) : g;
            if (Math.hypot(at.p[0] - p[0], at.p[2] - p[2]) > 0.2) continue;
            const deep = deepIn(inner, at);
            if (deep > r.deepestMoney) r.deepestMoney = deep;
            if (deep > INSIDE_M) r.inMoney.push(`${t.id} of ${key} in ${g.id} at tick ${tick} (${tick - r.pushedAt} after the push): ${(deep * 1000).toFixed(2)} mm, drawn at ${p.map((x) => (x * 1000).toFixed(1)).join(", ")}, it at ${at.p.map((x) => (x * 1000).toFixed(1)).join(", ")}`);
          }
        }
      }
      // The move is over for this piece: the world has it at rest and the reader says nothing or that it has landed.
      const over = !t.data.path && t.where === "table" && (!d || d.part === "landed");
      if (over && !piece.ended) {
        piece.ended = true;
        if (Math.hypot(p[0] - t.p[0], p[1] - t.p[1], p[2] - t.p[2]) > 1e-9) r.notLanded.push(`${t.id} of ${key} at tick ${tick}`);
      }
    }
  }
  r.moves = [...moves.values()];
  return r;
};

describe("the pot's pieces go one after another when no hand has them (B8026, 4 iii)", () => {
  for (const seed of [2, 5, 9]) {
    for (const to of ["You", "Vince"] as const) {
      const which = to === "You" ? "the pot pushed to the player by the dealer's stamp" : "the pot pushed to Vince by his own stamp";
      it(`hand.whole, seed ${seed}, a made-up giver with no steps for a pot, ${which}: no two pieces of one pot first leave on one tick, they leave in the world's order and not before the world starts them, none steps over 60 mm, each ends where the world has it`, () => {
        const r = readNight(seed, to);
        const together: string[] = [];
        const order: string[] = [];
        const early: string[] = [];
        const said: string[] = [];
        let pieces = 0;
        let never = 0;
        for (const m of r.moves) {
          const list = [...m.pieces.entries()].map(([id, p]) => ({ id, ...p })).sort((a, b) => a.nth - b.nth);
          pieces += list.length;
          const byTick = new Map<number, number>();
          for (const p of list) {
            if (p.left < 0) { never++; continue; }
            byTick.set(p.left, (byTick.get(p.left) ?? 0) + 1);
            if (p.left <= p.t0) early.push(`${p.id} of ${m.key}: left on tick ${p.left}, the world starts it after ${p.t0}`);
          }
          const most = Math.max(0, ...byTick.values());
          if (most > 1) together.push(`${m.key}: ${most} of ${list.length} pieces first left on one tick`);
          for (let i = 1; i < list.length; i++) {
            const a = list[i - 1]!, b = list[i]!;
            if (a.left >= 0 && b.left >= 0 && b.left <= a.left) order.push(`${m.key}: piece ${b.nth} left on tick ${b.left}, piece ${a.nth} on ${a.left}`);
          }
          const left = list.filter((p) => p.left >= 0);
          said.push(`${m.key}: ${list.length} pieces, ${left.filter((p) => p.alone).length} by the reader, first left ${left.length ? Math.min(...left.map((p) => p.left)) - m.first : "never"} ticks after the move's first tick, last ${left.length ? Math.max(...left.map((p) => p.left)) - m.first : "never"}, most on one tick ${most}`);
        }
        console.log(`MEASURED hand.whole, seed ${seed}, made-up giver with no steps for a pot, ${which} (pushed on tick ${r.pushedAt}): ${r.moves.length} pot moves, ${pieces} pieces (${never} never left where they lay); ${said.join("; ")}; ${together.length} moves with pieces that first left on one tick; ${order.length} out of the world's order; ${early.length} before the world starts them; longest step going alone ${(r.longest * 1000).toFixed(2)} mm; ${r.notLanded.length} not where the world has them at the end.`);
        expect(pieces, "pieces of a pot's move read").toBeGreaterThan(1);
        expect(never, "pieces that never left where they lay").toBe(0);
        expect(together, "pieces of one move that first left on one tick").toEqual([]);
        expect(order.slice(0, 8), "pieces out of the world's order").toEqual([]);
        expect(early.slice(0, 8), "pieces that left before the world starts them").toEqual([]);
        expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
        expect(r.notLanded.slice(0, 8), "pieces not where the world has them at the end").toEqual([]);
      });
    }
  }
});

describe("the pot's pieces go over what stands on the felt (B8026, 4 iii)", () => {
  for (const seed of [2, 5, 9]) {
    for (const to of ["You", "Vince"] as const) {
      const which = to === "You" ? "the pot pushed to the player by the dealer's stamp" : "the pot pushed to Vince by his own stamp";
      it(`hand.whole, seed ${seed}, a made-up giver with no steps for a pot, ${which}: no piece on its way is over 1 mm in a thing that stands at rest on the table, and none steps over 60 mm in a tick`, () => {
        const r = readNight(seed, to);
        const things = new Set(r.inside.map((s) => s.split(" in ")[1]!.split(" at ")[0]));
        console.log(`MEASURED hand.whole, seed ${seed}, made-up giver with no steps for a pot, ${which} (pushed on tick ${r.pushedAt}): ${r.wayTicks} piece-ticks on the way; ${r.inside.length} piece-ticks over 1 mm in a thing (${[...things].join(", ") || "none"}); deepest ${(r.deepest * 1000).toFixed(2)} mm${r.deepestIn ? ` in ${r.deepestIn}` : ""}; highest over the felt as it goes ${(r.highest * 1000).toFixed(1)} mm; longest step ${(r.longest * 1000).toFixed(2)} mm.`);
        expect(r.wayTicks, "piece-ticks read").toBeGreaterThan(6);
        expect(r.inside.slice(0, 8), "piece-ticks in a thing on the way").toEqual([]);
        expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
      });
    }
  }
});

describe("the pot's pieces do not go through money (B8026, 4 i and iii)", () => {
  for (const seed of [2, 5, 9]) {
    for (const to of ["You", "Vince"] as const) {
      const which = to === "You" ? "the pot pushed to the player by the dealer's stamp" : "the pot pushed to Vince by his own stamp";
      it(`12. hand.whole, seed ${seed}, a made-up giver with no steps for a pot, ${which}: no piece on its way is over 1 mm inside a piece of money drawn at rest, and none steps over 60 mm in a tick`, () => {
        const r = readNight(seed, to);
        console.log(`MEASURED hand.whole, seed ${seed}, made-up giver with no steps for a pot, ${which} (pushed on tick ${r.pushedAt}): ${r.wayTicks} piece-ticks on the way; ${r.inMoney.length} over 1 mm inside a piece of money drawn at rest, deepest ${(r.deepestMoney * 1000).toFixed(2)} mm; highest over the felt ${(r.highest * 1000).toFixed(1)} mm; longest step ${(r.longest * 1000).toFixed(2)} mm. ${r.inMoney.slice(0, 3).join(" | ")}`);
        expect(r.wayTicks, "piece-ticks read").toBeGreaterThan(6);
        expect(r.inMoney.slice(0, 8), "piece-ticks inside money on the way").toEqual([]);
        expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
      });
    }
  }
});

describe("the pot's pieces by what stands one step from the pot and by what they cannot get over (B8026, 4 iii)", () => {
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, a made-up giver with no steps for a pot, the pot pushed to the player, the ashtray set down on the pieces' way 2 mm clear of the pieces that lie in the pot: no piece on its way is over 1 mm in a thing, and none steps over 60 mm in a tick`, () => {
      const r = readNight(seed, "You", { ashtray: true });
      const things = new Set(r.inside.map((s) => s.split(" in ")[1]!.split(" at ")[0]));
      console.log(`MEASURED hand.whole, seed ${seed}, the pot pushed to the player on tick ${r.pushedAt}, ${r.setAt}: ${r.wayTicks} piece-ticks on the way; ${r.inside.length} piece-ticks over 1 mm in a thing (${[...things].join(", ") || "none"}); deepest ${(r.deepest * 1000).toFixed(2)} mm${r.deepestIn ? ` in ${r.deepestIn}` : ""}; longest step ${(r.longest * 1000).toFixed(2)} mm; highest over the felt ${(r.highest * 1000).toFixed(1)} mm`);
      expect(r.setAt, "the ashtray was set down").not.toBe("");
      expect(r.wayTicks, "piece-ticks read").toBeGreaterThan(6);
      expect(r.inside.slice(0, 8), "piece-ticks in a thing on the way").toEqual([]);
      expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
    it(`hand.whole, seed ${seed}, a made-up giver with no steps for a pot, the pot pushed to the player, the whiskey bottle set down beside the way 2 mm clear of every place a piece is drawn at without it: every piece is drawn where it is drawn without the bottle, and none is over 1 mm in a thing`, () => {
      const without = readNight(seed, "You");
      while (takeAway.length) takeAway.pop()!();
      forgetNoSteps();
      // Beside the middle of the longest way, on its left, as near as the bottle's outline is 2 mm clear of every point of every piece on every tick.
      const ids = [...new Set([...without.drawn.keys()].map((k) => k.split(" ")[0]!))];
      let best: Vec3[] = [];
      for (const id of ids) {
        const way = [...without.drawn.entries()].filter(([k]) => k.split(" ")[0] === id).sort((a, b) => Number(a[0].split(" ")[1]) - Number(b[0].split(" ")[1])).map(([, p]) => p);
        if (way.length > 1 && (best.length < 2 || Math.hypot(way[way.length - 1]![0] - way[0]![0], way[way.length - 1]![2] - way[0]![2]) > Math.hypot(best[best.length - 1]![0] - best[0]![0], best[best.length - 1]![2] - best[0]![2]))) best = way;
      }
      expect(best.length, "ticks of the longest way").toBeGreaterThan(3);
      const a = best[0]!, b = best[best.length - 1]!;
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const mid: [number, number] = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
      const side: [number, number] = [-(b[2] - a[2]) / len, (b[0] - a[0]) / len];
      const radius = kindOf("whiskey_bottle").size[0] / 2;
      let at: [number, number] | null = null;
      for (let d = 0.02; d < 0.4 && !at; d += 0.001) {
        const x = mid[0] + side[0] * d;
        const z = mid[1] + side[1] * d;
        if (without.under.every((p) => Math.hypot(p[0] - x, p[1] - z) >= radius + 0.002)) at = [x, z];
      }
      expect(at, "a place for the bottle beside the way").not.toBeNull();
      const r = readNight(seed, "You", { bottleAt: at! });
      const moved: string[] = [];
      let most = 0;
      for (const [key, p] of r.drawn) {
        const was = without.drawn.get(key);
        const off = was ? Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]) : Infinity;
        if (off > most) most = off;
        if (off > 1e-9) moved.push(`${key.split(" ")[0]} at tick ${r.pushedAt + Number(key.split(" ")[1])}: ${Number.isFinite(off) ? (off * 1000).toFixed(2) + " mm from where it is drawn without the bottle" : "not on its way without the bottle"}`);
      }
      console.log(`MEASURED hand.whole, seed ${seed}, the pot pushed to the player on tick ${r.pushedAt}, ${r.setAt} (${(Math.min(...without.under.map((p) => Math.hypot(p[0] - at![0], p[1] - at![1]))) * 1000 - radius * 1000).toFixed(2)} mm clear of the nearest place a piece is drawn at): ${r.drawn.size} piece-ticks on the way, ${without.drawn.size} without the bottle; ${moved.length} drawn elsewhere than without it, the furthest ${Number.isFinite(most) ? (most * 1000).toFixed(2) : "-"} mm; highest over the felt ${(r.highest * 1000).toFixed(1)} mm, without the bottle ${(without.highest * 1000).toFixed(1)} mm; ${r.inside.length} piece-ticks over 1 mm in a thing; longest step ${(r.longest * 1000).toFixed(2)} mm`);
      expect(r.pushedAt, "the tick of the push").toBe(without.pushedAt);
      expect(r.drawn.size, "piece-ticks on the way").toBe(without.drawn.size);
      expect(moved.slice(0, 8), "pieces drawn elsewhere than without the bottle").toEqual([]);
      expect(r.inside.slice(0, 8), "piece-ticks in a thing on the way").toEqual([]);
      expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
  }
});

/** A made-up hand for a pot: it is at each piece two ticks after the piece's own first, pulls it 0.7 of its way in `RIDE` ticks at the height it lay, and lets it go. */
const pulls: StepsGiver = (move) => {
  if (move.kind !== "pot") return madeUp(move);
  const touch = move.first + 2;
  const from = move.from;
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE)) * 0.7;
      return [from[0] + (move.to[0] - from[0]) * u, from[1], from[2] + (move.to[2] - from[2]) * u];
    },
  };
};
/** How many cards this file lays, and how they are turned, radians. */
const LAID = 3;
const LAID_YAW = 0.4;
/** A piece drawn over a laid card is no higher over the card's top than this, metres, where no thing that stands is near. */
const OVER_CARD_MOST_M = 0.005;

interface OverCards { pushedAt: number; setAt: string; overTicks: number; rides: number; goes: number; under: string[]; lowest: number; high: string[]; highest: number; steps: string[]; longest: number }
const readOverCards = (seed: number, far: boolean): OverCards => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, pulls));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: OverCards = { pushedAt: -1, setAt: "", overTicks: 0, rides: 0, goes: 0, under: [], lowest: Infinity, high: [], highest: -Infinity, steps: [], longest: 0 };
  const laid: Thing[] = [];
  const last = new Map<string, Vec3>();
  const CARD = kindOf("card");
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = world.things.list as Thing[];
    if (r.pushedAt < 0) {
      const pot = potOf(world.things);
      if (!(pot.length >= 6 && pot.every((t) => t.where === "table" && t.heldBy === null && !t.data.path))) continue;
      potTo(world.things, "Vince", pot.reduce((sum, t) => sum + stacksWorth(t), 0), tick, clock, { seat: "Vince", kind: "pot" });
      r.pushedAt = tick;
      // The made-up hand has the move: his action for it is written here, on the tick of the push, as
      // handsteps.ts (stampMen) writes it when the man is doing the pot's own action, so the giver is asked.
      const since = (world as unknown as { men: Record<string, { actionSince: number }> }).men.Vince!.actionSince;
      for (const t of pot) {
        t.data.mvAction = "pull in the pot";
        t.data.mvVariant = 0;
        t.data.mvSince = since;
        t.data.mvKnown = tick;
        t.data.mvCut = null;
      }
      // On the pieces' way (from the middle of where they lie toward the middle of where they go): as near as
      // a card's outline, turned as it is laid, is 2 mm clear of every point of every piece where it lies, or
      // (`far`) 0.85 of that way along, past where the hand lets go.
      const cx = pot.reduce((sum, t) => sum + t.p[0], 0) / pot.length;
      const cz = pot.reduce((sum, t) => sum + t.p[2], 0) / pot.length;
      const lx = pot.reduce((sum, t) => sum + Number(t.data.toX), 0) / pot.length;
      const lz = pot.reduce((sum, t) => sum + Number(t.data.toZ), 0) / pot.length;
      const len = Math.hypot(lx - cx, lz - cz);
      const pts = pot.flatMap((t) => pointsOf(t, t.p, t.q));
      const q = qLying(LAID_YAW, false);
      const back: Thing["q"] = [-q[0], -q[1], -q[2], q[3]];
      const clearOf = (x: number, z: number): boolean =>
        pts.every((p) => {
          const l = qTurn(back, [p[0] - x, 0, p[2] - z]);
          return Math.abs(l[0]) >= CARD.size[0] / 2 + 0.002 || Math.abs(l[2]) >= CARD.size[2] / 2 + 0.002;
        });
      const cards = list.filter((x) => x.kind === "card" && x.data.spot === "deck").slice(0, LAID);
      for (let d = far ? len * 0.85 : 0.03; d < len && laid.length === 0; d += 0.001) {
        const x = cx + ((lx - cx) / len) * d;
        const z = cz + ((lz - cz) / len) * d;
        if (!clearOf(x, z)) continue;
        cards.forEach((c, i) => {
          c.p = [x, groundAt(x, z).y + CARD.size[1] * (i + 0.5), z];
          c.q = [q[0], q[1], q[2], q[3]];
          c.v = [0, 0, 0];
          c.w = [0, 0, 0];
          c.asleep = true;
          c.where = "table";
          c.heldBy = null;
          c.data.path = false;
          c.data.spot = "discards";
          laid.push(c);
        });
        r.setAt = `${cards.length} cards one on another ${(d * 1000).toFixed(0)} mm from the middle of the pot's pieces (their way ${(len * 1000).toFixed(0)} mm)`;
      }
      for (const t of pot) last.set(t.id, [t.p[0], t.p[1], t.p[2]]);
      continue;
    }
    if (tick > r.pushedAt + 400) break;
    for (const t of list) {
      if (t.data.mvKind !== "pot" || typeof t.data.mvSeat !== "string" || !last.has(t.id)) continue;
      const d = t.heldBy === null ? drawnOnMove(world, t, tick) : null;
      const p: Vec3 = d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]];
      const was = last.get(t.id)!;
      const step = Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]);
      last.set(t.id, p);
      if (step > r.longest) r.longest = step;
      if (step > STEPS.stepMostM + 1e-9) r.steps.push(`${t.id} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
      const onWay = d ? d.part === "rides" || d.part === "goes" : t.data.path === true && tick > Number(t.data.pathT0);
      if (!onWay) continue;
      const lay: Vec3 = [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)];
      if (Math.hypot(p[0] - lay[0], p[2] - lay[2]) < 1e-9) continue;
      const pts = pointsOf(t, p, d ? d.q : t.q);
      let over = false;
      for (const c of laid) {
        const cq = qUnit(c.q);
        const back: Thing["q"] = [-cq[0], -cq[1], -cq[2], cq[3]];
        const top = c.p[1] + CARD.size[1] / 2;
        for (const point of pts) {
          const l = qTurn(back, [point[0] - c.p[0], 0, point[2] - c.p[2]]);
          if (Math.abs(l[0]) > CARD.size[0] / 2 || Math.abs(l[2]) > CARD.size[2] / 2) continue;
          over = true;
          const up = point[1] - top;
          if (up < r.lowest) r.lowest = up;
          if (up < -1e-9) r.under.push(`${t.id} at tick ${tick} (${d ? d.part : "the world's"}): ${(-up * 1000).toFixed(2)} mm under the top of ${c.id}`);
          // A piece the hand has that is drawn higher than it lay was lifted for what is under it.
          if (c === laid[laid.length - 1] && d && d.part === "rides" && p[1] - lay[1] > 1e-9) {
            if (up > r.highest) r.highest = up;
            if (up > OVER_CARD_MOST_M + 1e-9) r.high.push(`${t.id} at tick ${tick}: ${(up * 1000).toFixed(2)} mm over the top of ${c.id}`);
          }
        }
      }
      if (over) {
        r.overTicks++;
        if (d && d.part === "rides") r.rides++;
        else r.goes++;
      }
    }
  }
  return r;
};

describe("the pot's pieces are drawn over the cards that lie under them (B8026, 4 iii; B8040, 3)", () => {
  for (const seed of [2, 5, 9]) {
    for (const [row, far, where] of [[9, false, "2 mm clear of the pieces that lie in the pot"], [10, true, "0.85 of the way along, past where the hand lets go"]] as const) {
      const who = "a made-up hand pulls each piece 0.7 of its way";
      it(`${row}. hand.whole, seed ${seed}, the pot pushed to Vince, ${who}, ${LAID} cards laid one on another on the pieces' way ${where}: no point of a piece's underside is under the top of a laid card it is over, and none steps over 60 mm in a tick`, () => {
        const r = readOverCards(seed, far);
        console.log(`MEASURED hand.whole, seed ${seed}, ${who}, the pot pushed to Vince on tick ${r.pushedAt}, ${r.setAt}: ${r.overTicks} piece-ticks over a laid card (${r.rides} riding, ${r.goes} going on); ${r.under.length} points under a card's top, the lowest ${Number.isFinite(r.lowest) ? (r.lowest * 1000).toFixed(2) : "-"} mm from it${r.under.length ? ` (first: ${r.under[0]})` : ""}; a riding piece drawn higher than it lay, the most over the top card ${Number.isFinite(r.highest) ? (r.highest * 1000).toFixed(2) : "-"} mm; the longest step ${(r.longest * 1000).toFixed(2)} mm (the most allowed ${STEPS.stepMostM * 1000} mm). Headset: UNKNOWN.`);
        expect(r.pushedAt, "the tick of the push").toBeGreaterThan(0);
        expect(r.setAt, "the cards were laid").not.toBe("");
        expect(r.overTicks, "piece-ticks over a laid card").toBeGreaterThan(0);
        expect(far ? r.goes : r.rides, far ? "piece-ticks over a laid card as the piece goes on" : "piece-ticks over a laid card while the made-up hand has the piece").toBeGreaterThan(0);
        expect(r.under.slice(0, 8), "points of a piece under the top of a card it is over").toEqual([]);
        expect(r.high.slice(0, 8), "riding pieces lifted more than 5 mm over the top card").toEqual([]);
        expect(r.steps.slice(0, 8), "steps over 60 mm").toEqual([]);
      });
    }
  }
});

describe("the dealer's push of the pot is the pot's own action (B8026, iii)", () => {
  const aStack = (id: string): Thing => ({ id, kind: "stack", p: [0.1, 0.75, 0.1], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], where: "table", heldBy: null, owner: null, asleep: false, data: {} }) as unknown as Thing;
  const man = (action: string, variant: number, actionSince: number) => ({ Sal: { action, variant, actionSince } }) as never;
  const WAIT = 4;
  const stampOf = (t: Thing) => [t.data.mvAction, t.data.mvVariant, t.data.mvSince, t.data.mvKnown, t.data.mvAlone];
  it("11. a pot stamped to a man who is doing \"push the pot\": written with that action, its variant and its start, a hand at it; his giver is asked for it; his next action cuts it; one who does neither of the pot's actions for the whole wait is written \"pull in the pot\", alone", () => {
    const asked: string[] = [];
    takeAway.push(registerHandSteps("Sal", (m) => (asked.push(`${m.action} v${m.variant} since ${m.actionSince}`), { touch: m.first + 6, letGo: m.first + 12, holdAt: () => [0, 0.8, 0] })));
    // He began the push 30 ticks before the pieces go: written at once.
    const a = aStack("stack.You.3");
    stampMove(a, { seat: "Sal", kind: "pot", nth: 0, of: 4 }, 2000);
    stampMen([a], man("push the pot", 1, 1970), 2000, clock.tickHz, WAIT);
    expect(stampOf(a), "begun before the move's first tick").toEqual(["push the pot", 1, 1970, 2000, undefined]);
    const on = stepsOnMove([a], a);
    expect(asked, "his giver is asked for the push").toEqual(["push the pot v1 since 1970"]);
    expect(on?.alone === true, "a hand is at it").toBe(false);
    expect(on?.steps.touch, "the giver's touch").toBe(2006);
    stampMen([a], man("idle", 0, 2110), 2110, clock.tickHz, WAIT);
    expect(a.data.mvCut, "his next action cuts it").toBe(2110);
    // He is idle on the move's first tick and begins the push on his next puppet step: the stamp waits, then is written.
    const b = aStack("stack.You.4");
    stampMove(b, { seat: "Sal", kind: "pot", nth: 1, of: 4 }, 3000);
    stampMen([b], man("idle", 0, 2900), 3000, clock.tickHz, WAIT);
    expect(b.data.mvSince, "it waits for him").toBeUndefined();
    stampMen([b], man("push the pot", 0, 3002), 3002, clock.tickHz, WAIT);
    expect(stampOf(b), "begun within the wait").toEqual(["push the pot", 0, 3002, 3002, undefined]);
    // He does neither for the whole wait: as before.
    const c = aStack("stack.You.5");
    stampMove(c, { seat: "Sal", kind: "pot", nth: 2, of: 4 }, 4000);
    for (let tick = 4000; tick < 4000 + WAIT; tick++) stampMen([c], man("puff his cigar", 2, 3990), tick, clock.tickHz, WAIT);
    expect(c.data.mvSince, "it waits the puppet step").toBeUndefined();
    stampMen([c], man("puff his cigar", 2, 3990), 4000 + WAIT, clock.tickHz, WAIT);
    expect(stampOf(c), "neither of the pot's actions").toEqual(["pull in the pot", 0, 4000, 4000 + WAIT, true]);
    // And one who pulls it in is written as before.
    const d = aStack("stack.You.6");
    stampMove(d, { seat: "Sal", kind: "pot", nth: 3, of: 4 }, 5000);
    stampMen([d], man("pull in the pot", 2, 4990), 5000, clock.tickHz, WAIT);
    expect(stampOf(d), "the pull").toEqual(["pull in the pot", 2, 4990, 5000, undefined]);
  });
});
