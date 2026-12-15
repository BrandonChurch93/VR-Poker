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

interface Piece { nth: number; t0: number; left: number; alone: boolean; last: Vec3; ended: boolean }
interface Move { key: string; first: number; pieces: Map<string, Piece> }
interface Read { moves: Move[]; over: string[]; longest: number; notLanded: string[]; pushedAt: number }

const readNight = (seed: number, to: "You" | "Vince"): Read => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const moves = new Map<string, Move>();
  const r: Read = { moves: [], over: [], longest: 0, notLanded: [], pushedAt: -1 };
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = world.things.list as Thing[];
    if (r.pushedAt < 0) {
      const pot = potOf(world.things);
      if (pot.length >= 6 && pot.every((t) => t.where === "table" && t.heldBy === null && !t.data.path)) {
        potTo(world.things, to, pot.reduce((sum, t) => sum + stacksWorth(t), 0), tick, clock, { seat: to === "You" ? (config.game.dealer as ManName) : to, kind: "pot" });
        r.pushedAt = tick;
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
