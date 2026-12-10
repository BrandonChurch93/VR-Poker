// A THING ON A MAN'S HAND'S WAY TURNS THE SHORTER WAY ROUND (the lead's B5233 (4), Dec 9, 2026).
// What was there (MEASURED Dec 9 on the line, night.first, 70,000 ticks, the made-up player playing, from the
// world's own numbers of each way: fromYaw, toYaw, turns): a way that asks no whole turn was drawn turning from
// fromYaw to toYaw straight in the numbers (onmove.ts), so 68 of 364 ways of a stack on seed 2 and 114 of 485
// on seed 1987 turned more than a half turn where the shorter way ends the same (to 348.9 degrees for 11.1,
// the pot pushed to the winner the most; Vince's ante 224.2 for 135.8), and 32 ways of a card a night.
// The bars, the lead's:
//   (a) ways of a stack or a card by a man's hand that turn more than a half turn where the shorter way ends
//       the same: 0 a night on seeds 2 and 1987;
//   (b) every such way ends at the same place and the same turn as on the line, to 0.01 mm and 0.01 degrees;
//   (c) a way that asks whole turns keeps them.
// How they are read. The three seats have the made-up giver
// of tests/table.touchtick.test.ts (the hand is at the thing some ticks after the move's first tick and carries
// it half the way), so that every way by a man's hand is drawn going; the night is stepped tick by tick and
// `drawnOnMove` is asked for every stamped thing on every tick.
//   (a) A way that asks no whole turn (turns 0) and whose two turns are not a half turn apart: on every tick it
//       is drawn going, its drawn turn lies on the shorter arc between fromYaw and toYaw (to ARC_DEG). A way
//       with one tick or more off that arc is counted. The count by the world's numbers alone is printed
//       beside it.
//   (b) Each way's end is the first tick after its going on which it is drawn landed or as the world has it:
//       the drawn turn there is toYaw (to END_DEG). The place and the turn at the end of each way of (a)'s
//       kind by the world's numbers are printed one a line (END), to 0.01 mm and 0.01 degrees, so that the
//       print of the line and the print of a mend are laid side by side: "as on the line" is read from the
//       two prints, and no number of the line is pinned here (a night's ways change with the game's rules).
//   (c) A way that asks whole turns is drawn as the line draws it. The line's rule is written out here as the
//       bar: on a tick of its going, with u the share of the ticks from the tick it leaves the hand (the let
//       go, or the cut before it) to the tick it lands, its turn is
//       fromYaw + (toYaw + turns x 360 - fromYaw) x (1 - (1 - u) squared), to TURNS_DEG, on every tick.
//       (A sum of the drawn steps tick by tick does not read it: a dealt card turns 300 degrees in its first
//       tick, which reads as 60 the other way.)
// No browser, nothing rendered, no man built.
import { afterEach, describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import { forgetNoSteps, landingTickOf, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { yawOf } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
/** The night's length read, in ticks. */
const TICKS = 70_000;
/** (a): a drawn turn this far off the shorter arc is off it, degrees. */
const ARC_DEG = 0.01;
/** (b): the end's turn, degrees. */
const END_DEG = 0.01;
/** (c): the drawn turn against the line's rule, degrees. */
const TURNS_DEG = 0.01;
/** Two turns this near a half turn apart have no shorter way, degrees. */
const HALF_DEG = 0.01;

const deg = (r: number) => (r * 180) / Math.PI;
/** A turn in degrees brought into (-180, 180]. */
const wrap = (d: number) => {
  const w = ((d % 360) + 540) % 360 - 180;
  return w === -180 ? 180 : w;
};
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** The made-up giver of tests/table.touchtick.test.ts. */
const RIDE = 16;
const madeUp: StepsGiver = (move) => {
  const touch = move.first + 8 + 4 * (move.nth % 8);
  const from = move.from;
  const to = move.to;
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * 0.5 * u, from[1] + 0.02 + 0.05 * u, from[2] + (to[2] - from[2]) * 0.5 * u];
    },
  };
};

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

interface Way {
  id: string;
  kind: string;
  seat: string;
  mv: string;
  /** The tick it was first seen on its way. */
  tick: number;
  /** The world's numbers, in degrees. */
  from: number;
  to: number;
  turns: number;
  /** Ticks drawn going, and of those off the shorter arc. */
  going: number;
  off: number;
  /** (c): the drawn turn's largest miss against the line's rule on a tick of its going, degrees. */
  miss: number;
  /** The end: the drawn turn and place on the first tick after its going. */
  ended: boolean;
  endTurn: number;
  endPlace: Vec3 | null;
}

const readNight = (seed: number): Way[] => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const ways = new Map<string, Way>();
  for (let n = 0; n < TICKS; n++) {
    night.engine.step(1);
    for (const t of world.things.list as Thing[]) {
      if (!t.data || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
      if (t.kind !== "stack" && t.kind !== "card") continue;
      const key = `${t.id}|${String(t.data.mvFirst)}`;
      let w = ways.get(key);
      if (!w) {
        if (!t.data.path) continue;
        w = { id: t.id, kind: t.kind, seat: String(t.data.mvSeat), mv: String(t.data.mvKind), tick: world.tick, from: deg(num(t.data.fromYaw)), to: deg(num(t.data.toYaw)), turns: num(t.data.turns), going: 0, off: 0, miss: 0, ended: false, endTurn: NaN, endPlace: null };
        ways.set(key, w);
      }
      if (w.ended) continue;
      const d = drawnOnMove(world, t, world.tick);
      if (d && d.part === "goes") {
        const turn = deg(yawOf(d.q));
        w.going++;
        if (w.turns !== 0) {
          const on = stepsOnMove(world.things.list, t);
          if (!on) w.miss = Infinity;
          else {
            const leaves = on.move.cutAt !== null && on.move.cutAt < on.steps.letGo ? on.move.cutAt : on.steps.letGo;
            const lands = landingTickOf(on.move, on.steps, clock.tickHz);
            const u = Math.min(1, Math.max(0, (world.tick - leaves) / Math.max(1, lands - leaves)));
            const rule = w.from + (w.to + w.turns * 360 - w.from) * (1 - (1 - u) * (1 - u));
            w.miss = Math.max(w.miss, Math.abs(wrap(turn - rule)));
          }
        }
        const short = wrap(w.to - w.from);
        if (w.turns === 0 && Math.abs(short) < 180 - HALF_DEG) {
          const at = wrap(turn - w.from);
          if (at < Math.min(0, short) - ARC_DEG || at > Math.max(0, short) + ARC_DEG) w.off++;
        }
      } else if (w.going > 0 && (!d || d.part === "landed")) {
        const q = d ? d.q : t.q;
        const p = d ? d.p : t.p;
        w.endTurn = deg(yawOf(q));
        w.endPlace = [p[0], p[1], p[2]];
        w.ended = true;
      }
    }
  }
  return [...ways.values()];
};

describe("a thing on a man's hand's way turns the shorter way round (B5233, 4)", () => {
  for (const seed of [2, 1987]) {
    it(`night.first, seed ${seed}, ${TICKS} ticks, the made-up giver at the three seats: (a) no way of a stack or a card that asks no whole turn is drawn off the shorter arc between its two turns; (b) every way ends at toYaw; (c) a way that asks whole turns is drawn as the line draws it`, { timeout: 60_000 }, () => {
      const ways = readNight(seed);
      const lines: string[] = [];
      try {
      for (const kind of ["stack", "card"]) {
        const of = ways.filter((w) => w.kind === kind);
        const none = of.filter((w) => w.turns === 0);
        const half = none.filter((w) => Math.abs(wrap(w.to - w.from)) >= 180 - HALF_DEG);
        // By the world's numbers alone: the turn straight in the numbers is more than a half turn.
        const byNumbers = none.filter((w) => Math.abs(w.to - w.from) > 180 + HALF_DEG);
        const drawnGoing = none.filter((w) => w.going > 0);
        const off = none.filter((w) => w.off > 0);
        const most = [...off].sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from)).slice(0, 4);
        const by = new Map<string, number>();
        for (const w of off) by.set(`${w.seat} ${w.mv}`, (by.get(`${w.seat} ${w.mv}`) ?? 0) + 1);
        lines.push(
          `${kind}: ${of.length} ways by a man's hand, ${none.length} that ask no whole turn (${drawnGoing.length} drawn going, ${half.length} a half turn apart); (a) by the world's numbers ${byNumbers.length} turn more than a half turn where the shorter way ends the same; AS DRAWN ${off.length} are off the shorter arc on one tick or more (${[...by.entries()].map(([k, v]) => `${k} ${v}`).join(", ") || "none"})${most.length ? `; the largest: ${most.map((w) => `${w.id} ${w.seat} ${w.mv} tick ${w.tick} ${(w.to - w.from).toFixed(1)} for ${wrap(w.to - w.from).toFixed(1)}, off on ${w.off} of ${w.going} ticks`).join("; ")}` : ""}`,
        );
        expect.soft(drawnGoing.length, `${kind}: ways that ask no whole turn and are drawn going`).toBeGreaterThan(100);
        expect.soft(off.length, `${kind}: (a) ways drawn off the shorter arc between their two turns`).toBe(0);

        // (b) the ends.
        const ended = of.filter((w) => w.ended);
        let turnMost = 0;
        for (const w of ended) turnMost = Math.max(turnMost, Math.abs(wrap(w.endTurn - w.to)));
        lines.push(`${kind}: (b) ${ended.length} ways with an end read: the drawn turn at the end is toYaw to ${turnMost.toFixed(4)} degrees at the most`);
        for (const w of byNumbers.filter((x) => x.ended)) lines.push(`  END ${kind} ${w.id} ${w.seat} ${w.mv} tick ${w.tick}: place ${w.endPlace!.map((v) => (v * 1000).toFixed(2)).join(" ")} mm, turn ${wrap(w.endTurn).toFixed(2)} degrees`);
        expect.soft(ended.length, `${kind}: ways with an end read`).toBeGreaterThan(100);
        expect.soft(turnMost, `${kind}: (b) the drawn turn at a way's end against toYaw, degrees`).toBeLessThanOrEqual(END_DEG);

        // (c) the whole turns asked.
        const asked = of.filter((w) => w.turns !== 0 && w.going > 0);
        const lost = asked.filter((w) => w.miss > TURNS_DEG);
        const missMost = asked.reduce((m, w) => Math.max(m, w.miss), 0);
        lines.push(`${kind}: (c) ${asked.length} ways that ask whole turns and are drawn going (${asked.reduce((n, w) => n + w.going, 0)} ticks): ${lost.length} are not drawn by the line's rule on every tick, the largest miss ${missMost.toFixed(4)} degrees`);
        if (kind === "card") expect.soft(asked.length, "card: ways that ask whole turns, drawn going").toBeGreaterThan(100);
        expect.soft(lost.length, `${kind}: (c) ways that ask whole turns and are not drawn by the line's rule`).toBe(0);
      }
      } finally {
        console.log(`MEASURED night.first, seed ${seed}, ${TICKS} ticks:\n${lines.join("\n")}`);
      }
    });
  }
});
