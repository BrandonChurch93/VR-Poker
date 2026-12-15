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
// Ticks are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { potOf, potTo, stacksWorth } from "../src/scenes/table/money";
import { kindOf, qTurn, qUnit } from "../src/scenes/table/kinds";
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
interface Read { moves: Move[]; over: string[]; longest: number; notLanded: string[]; pushedAt: number; inside: string[]; deepest: number; deepestIn: string; wayTicks: number; highest: number; drawn: Map<string, Vec3>; under: [number, number][]; setAt: string }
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
  const r: Read = { moves: [], over: [], longest: 0, notLanded: [], pushedAt: -1, inside: [], deepest: 0, deepestIn: "", wayTicks: 0, highest: 0, drawn: new Map(), under: [], setAt: "" };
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
