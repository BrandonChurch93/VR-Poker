// A SECOND NIGHT IN ONE PROCESS GETS ITS OWN STEPS (the lead's B844 (1), Dec 5, 2026), AND NO STACK STANDS DRAWN
// IN THE AIR (B844 (2)). The page plays a second night with no reload when the player sits down again. The
// table keeps each move's steps once asked (handsteps.ts, `asked`); the key was seat, kind, thing, first tick,
// nth and count, and was cleared only when a giver registered: a move of the second night that shared them with
// a move of the first got the first night's steps, though his action or its variant was another.
// Here, on both tiers and with the sound's list read as the page reads it: Sal's own giver (the clips' holds of
// the tier's body) and for Vince and Donnie a made-up giver whose answer turns on the action's variant. Night
// one (seed 2) is played whole, then night two (seed 5) at once, the givers left as they are; then the givers
// are taken away and put back, everything kept is dropped, and night two is played alone. Every stamped move's
// steps in night two (touch, let go, the hold at both, whether it goes alone) and the place every stamped thing
// is drawn at on every tick are held equal between the two playings.
// On the same nights every stamped stack is read as drawn: one that stands (no hand has it yet, drawOnMove's
// "stands") with its foot more than 2 mm over the felt, the rail or the top of the flat thing drawn under its
// middle is counted; the bar is 0. A stack in a hand ("rides") or on its way after the hand let go is not
// standing and is not counted.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { forgetNoSteps, forgetSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { footprintHolds, groundAt, halfOf } from "../src/scenes/table/things";
import { readTheList, type ListRead } from "../src/sound/testing/listread";

const FIRST_SEED = 2;
const SECOND_SEED = 5;
/** A stack that stands is drawn with its foot no more than this over what is under it, metres. */
const FOOT_MOST_M = 0.002;

/** Vince's and Donnie's: the touch and the hold turn on the action's variant and on when he began it; a later piece of a move is never touched before an earlier one. */
const madeUp: StepsGiver = (move) => {
  const touch = Math.max(move.first, move.actionSince) + 5 + 3 * (move.variant % 3) + Math.min(3, move.nth);
  const lift = 0.02 + 0.01 * (move.variant % 3);
  return {
    touch,
    letGo: touch + 10,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / 10));
      return [move.from[0] + (move.to[0] - move.from[0]) * 0.4 * u, move.from[1] + lift, move.from[2] + (move.to[2] - move.from[2]) * 0.4 * u];
    },
  };
};

interface Played {
  ticks: number;
  /** thing|first tick of the move: its steps as first read. */
  moves: Map<string, string>;
  /** One line a tick: every stamped thing's drawn place, or that it is not drawn. */
  drawn: string[];
  /** Stack-ticks drawn standing with the foot over FOOT_MOST_M up, and the highest. */
  inAir: number;
  highestMm: number;
  highestIs: string;
  fromHand: number;
  byAction: Record<string, number>;
}
const mm = (v: Vec3) => v.map((x) => Math.round(x * 1e6) / 1e3).join(",");

/** Plays a whole night, asking every stamped thing's steps and drawn place on every tick as the table's drawing does. */
const play = (seed: number, read: boolean): Played => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const r: Played = { ticks: 0, moves: new Map(), drawn: [], inAir: 0, highestMm: 0, highestIs: "", fromHand: 0, byAction: {} };
  for (let n = 0; n < 400000 && !world.game.over; n++) {
    night.engine.step(1);
    r.ticks++;
    const list = world.things.list as Thing[];
    const line: string[] = [];
    for (const t of list) {
      if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
      const on = stepsOnMove(list, t);
      const drawn = drawnOnMove(world, t, world.tick);
      if (!read) continue;
      if (on) {
        const key = `${t.id}|${t.data.mvFirst}`;
        if (!r.moves.has(key)) {
          const s = on.steps;
          r.moves.set(key, `${on.move.seat} ${on.move.kind} by "${on.move.action}" ${on.move.variant} since ${on.move.actionSince}: touch ${s.touch} let go ${s.letGo} alone ${on.alone}${on.alone ? "" : ` hold ${mm(s.holdAt(s.touch))} / ${mm(s.holdAt(s.letGo))}`}`);
          if (t.kind === "stack" && t.data.mvFromHand === true) {
            r.fromHand++;
            const what = `${on.move.seat} ${on.move.kind} by "${on.move.action}"${on.alone ? ", alone" : ""}`;
            r.byAction[what] = (r.byAction[what] ?? 0) + 1;
          }
        }
      }
      if (drawn) line.push(`${t.id} ${drawn.hidden ? "not drawn" : mm(drawn.p)} ${drawn.part}`);
      if (t.kind !== "stack" || t.heldBy !== null || !drawn || drawn.hidden || drawn.part !== "stands") continue;
      const foot = drawn.p[1] - halfOf(t);
      let top = groundAt(drawn.p[0], drawn.p[2]).y;
      if (foot - top > FOOT_MOST_M) {
        // Not on the felt: the flat things under its middle, each where and as it is drawn on this tick.
        for (const g of list) {
          if (g === t || g.where === "away" || g.heldBy !== null || (g.kind !== "stack" && g.kind !== "roll" && g.kind !== "card")) continue;
          const gDrawn = typeof g.data.mvSeat === "string" ? drawnOnMove(world, g, world.tick) : null;
          if (gDrawn?.hidden) continue;
          const gp = gDrawn ? gDrawn.p : g.p;
          const gTop = gp[1] + halfOf(g);
          if (gTop > foot + 1e-6 || gTop <= top) continue;
          if (footprintHolds({ ...g, p: gp, q: gDrawn ? gDrawn.q : g.q } as Thing, drawn.p[0], drawn.p[2])) top = gTop;
        }
      }
      const over = foot - top;
      if (over * 1000 > r.highestMm) {
        r.highestMm = over * 1000;
        r.highestIs = `${t.id}, ${t.data.mvSeat} ${t.data.mvKind} by "${t.data.mvAction ?? "not yet written"}", tick ${world.tick}`;
      }
      if (over > FOOT_MOST_M) r.inAir++;
    }
    if (read) r.drawn.push(line.join(";"));
  }
  expect(world.game.over, `the night of seed ${seed} was played to its end`).toBe(true);
  return r;
};

describe("two nights in one process, both tiers (B844 1); no stack stands drawn in the air (B844 2)", () => {
  let read: ListRead;
  const men = {} as Record<"film" | "rough", BuiltSal>;
  beforeAll(async () => {
    read = await readTheList();
    for (const tier of ["film", "rough"] as const) {
      men[tier] = await joinFromDisk(tier);
      seatSal(men[tier], config);
    }
  }, 120000);

  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: night two (seed ${SECOND_SEED}) played after night one (seed ${FIRST_SEED}) has the steps and the drawn places of night two played alone; 0 stacks stand drawn over ${FOOT_MOST_M * 1000} mm up`, () => {
      const givers = () => [registerSalHandSteps(men[tier], config), registerHandSteps("Vince", madeUp), registerHandSteps("Donnie", madeUp)];
      let off = givers();
      try {
        const one = play(FIRST_SEED, true);
        const after = play(SECOND_SEED, true);
        // Alone: the givers taken away and put back (which drops every answer kept), and the counts dropped.
        for (const f of off) f();
        forgetSteps();
        forgetNoSteps();
        off = givers();
        const alone = play(SECOND_SEED, true);

        let differ = 0;
        let firstDiffer = "";
        for (const [key, was] of alone.moves) {
          const now = after.moves.get(key);
          if (now === was) continue;
          differ++;
          if (!firstDiffer) firstDiffer = `${key}: alone [${was}], after night one [${now ?? "no such move"}]`;
        }
        let ticksDiffer = 0;
        let firstTick = "";
        for (let i = 0; i < Math.max(alone.drawn.length, after.drawn.length); i++) {
          if (alone.drawn[i] === after.drawn[i]) continue;
          ticksDiffer++;
          if (!firstTick) firstTick = `tick ${i + 1}`;
        }
        // Moves of the two nights that share thing and first tick: what the old key could not tell apart when the rest matched.
        let shared = 0;
        let sharedOther = 0;
        for (const [key, was] of one.moves) {
          const now = alone.moves.get(key);
          if (now === undefined) continue;
          shared++;
          if (now !== was) sharedOther++;
        }
        console.log(
          `MEASURED ${tier}, ${read.timed} (${read.said}): night one seed ${FIRST_SEED} ${one.ticks} ticks, ${one.moves.size} moves with steps; night two seed ${SECOND_SEED} ${alone.ticks} ticks, ${alone.moves.size} moves with steps. ` +
            `Moves of the two nights with the same thing and first tick ${shared}, of them with other steps ${sharedOther}. Night two after night one against night two alone: moves whose steps differ ${differ}${firstDiffer ? ` (${firstDiffer})` : ""}; ticks whose drawn places differ ${ticksDiffer}${firstTick ? ` (first ${firstTick})` : ""} of ${alone.drawn.length}.`,
        );
        for (const [name, n] of [["night one", one], ["night two after it", after], ["night two alone", alone]] as const) {
          console.log(`MEASURED ${tier}, ${name}: stacks made at a man's hand for a push of his ${n.fromHand} ${JSON.stringify(n.byAction)}; stack-ticks drawn standing over ${FOOT_MOST_M * 1000} mm up ${n.inAir}; the highest foot of a standing stack over what is under it ${n.highestMm.toFixed(2)} mm${n.highestIs ? ` (${n.highestIs})` : ""}.`);
        }
        expect(after.ticks).toBe(alone.ticks);
        expect(after.moves.size).toBe(alone.moves.size);
        expect(alone.moves.size, "the night has moves with steps").toBeGreaterThan(500);
        expect(sharedOther, "the two nights have moves the old key could not tell apart").toBeGreaterThan(0);
        expect(differ, `steps of night two that are not its own: ${firstDiffer}`).toBe(0);
        expect(ticksDiffer, `drawn places differ from ${firstTick}`).toBe(0);
        expect(one.fromHand + alone.fromHand, "the nights have pushes with stacks he pulls out").toBeGreaterThan(0);
        expect([one.inAir, after.inAir, alone.inAir], `stacks drawn standing in the air: ${one.highestIs}; ${alone.highestIs}`).toEqual([0, 0, 0]);
      } finally {
        for (const f of off) f();
        forgetSteps();
        forgetNoSteps();
      }
    }, 300000);
  }
});
