// A POT THAT GOES BY NO HAND IS DRAWN LEAVING PIECE BY PIECE, AS THE WORLD SENDS IT (the lead's B5402 (3), Dec 9, 2026).
// What was there (MEASURED Dec 9 on the line, night.first, the made-up player playing, as drawn with the three
// men's real givers): the pot the game pushes to the player is stamped as the dealer's, his action for it is
// not the pot's ("pull in the pot"), so after the stamp's wait it is written to go alone (handsteps.ts,
// stampMen: mvAlone) and every piece was drawn off its place on ONE tick (34 of 34 on seed 2, tick 15,666),
// while the world's own path of piece k starts 3 k ticks after the first (money.ts, potTo). A man's own pot at
// a seat whose giver has no steps for a pot went the same way (36 of 36 on seed 1987, tick 62,753).
// The bars, written as words before the build (stills/table_builder_twenty, b5402.pot-onetick.bars.words.txt):
//   1. each piece's first drawn tick off its place is not before the world's own and at most WAIT ticks after it;
//   2. no more than 2 pieces leave on one drawn tick;
//   3. no piece is drawn leaving before a piece the world sends before it;
//   4. no drawn step of a piece is over the table's first step of a thing that goes alone (STEPS.goFirstStepM);
//   5. the drawn way ends at the world's place: the tick the drawing goes back to the world's own place is no
//      step over that either.
// How they are read. The three seats have a giver with no steps (so a move by no hand is drawn going alone, as
// at a seat with a man built); the night is stepped tick by tick; every pot of 2 pieces or more (the player's,
// written to go alone, and a man's own, which goes alone here for want of steps) is read from its stamp's
// tick until every piece is drawn as the world has it.
// No browser, nothing rendered, no man built.
import { afterEach, describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import { STEPS, forgetNoSteps, registerHandSteps } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
/** The night is read to its end (the lead's B5505 (5), Dec 9, 2026: before, the row stopped at 70,000 ticks and
 * read 13 of seed 1987's 23 pots, the second table's count); no night of these seeds is as long as this, ticks. */
const TICKS = 400_000;
/** The stamp's own wait for the man's action, ticks (index.ts: tickHz / puppetStepHz). */
const WAIT = clock.tickHz / clock.puppetStepHz;
/** Off its place: further than this from where it lay, metres. */
const OFF_M = 0.000001;
/** A step is over the bar by more than this, metres. */
const STEP_EPS_M = 0.000001;

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

interface Piece {
  t: Thing;
  lay: Vec3;
  worldOff: number;
  drawnOff: number;
  was: Vec3;
  step: number;
  stepTick: number;
  done: boolean;
}
interface Push {
  seat: string;
  first: number;
  pieces: Map<string, Piece>;
}

describe("a pot that goes by no hand is drawn leaving piece by piece, as the world sends it (B5402, 3)", () => {
  for (const seed of [2, 1987]) {
    it(`night.first, seed ${seed}, the whole night, a giver with no steps at the three seats: every pot of 2 pieces or more: (1) each piece's first drawn tick off its place is the world's own or up to ${WAIT} ticks after it; (2) no more than 2 pieces leave on one drawn tick; (3) none before a piece the world sends before it; (4) and (5) no drawn step over ${(STEPS.goFirstStepM * 1000).toFixed(0)} mm, the way's end among them`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, () => null));
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const open = new Map<string, Push>();
      const read: Push[] = [];
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        n.engine.step(1);
        const tick = world.tick;
        for (const t of world.things.list as Thing[]) {
          if (!t || !t.data || t.data.mvKind !== "pot" || typeof t.data.mvSeat !== "string") continue;
          const key = `${String(t.data.mvSeat)}|${String(t.data.mvFirst)}`;
          let push = open.get(key);
          if (!push) {
            if (read.some((p) => `${p.seat}|${p.first}` === key)) continue;
            push = { seat: String(t.data.mvSeat), first: Number(t.data.mvFirst), pieces: new Map() };
            open.set(key, push);
          }
          if (!push.pieces.has(t.id)) {
            const lay: Vec3 = [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)];
            push.pieces.set(t.id, { t, lay, worldOff: -1, drawnOff: -1, was: lay, step: 0, stepTick: -1, done: false });
          }
        }
        for (const [key, push] of open) {
          let going = false;
          for (const piece of push.pieces.values()) {
            if (piece.done) continue;
            const t = piece.t;
            const still = t.data.mvKind === "pot" && Number(t.data.mvFirst) === push.first;
            const drawn = still ? drawnOnMove(world, t, tick) : null;
            const at: Vec3 = drawn ? drawn.p : [t.p[0], t.p[1], t.p[2]];
            if (piece.worldOff < 0 && far(t.p, piece.lay) > OFF_M) piece.worldOff = tick;
            if (piece.drawnOff < 0 && far(at, piece.lay) > OFF_M) piece.drawnOff = tick;
            const step = far(at, piece.was);
            if (step > piece.step) {
              piece.step = step;
              piece.stepTick = tick;
            }
            piece.was = at;
            // Read to its end: drawn as the world has it, off its place in both, and the world's way over.
            if (!drawn && piece.worldOff >= 0 && piece.drawnOff >= 0 && !t.data.path) piece.done = true;
            else going = true;
          }
          if (!going) {
            open.delete(key);
            read.push(push);
          }
        }
      }
      const whole = read.filter((p) => p.pieces.size >= 2);
      const late: string[] = [];
      const atOnce: string[] = [];
      const order: string[] = [];
      const steps: string[] = [];
      let most = 0;
      let largest = 0;
      for (const push of whole) {
        const pieces = [...push.pieces.values()];
        const onTick = new Map<number, number>();
        for (const piece of pieces) {
          const d = piece.drawnOff - piece.worldOff;
          if (d < 0 || d > WAIT) late.push(`${piece.t.id} of ${push.seat}'s pot at ${push.first}: the world's ${piece.worldOff}, drawn ${piece.drawnOff}`);
          onTick.set(piece.drawnOff, (onTick.get(piece.drawnOff) ?? 0) + 1);
          if (piece.step > STEPS.goFirstStepM + STEP_EPS_M) steps.push(`${piece.t.id} of ${push.seat}'s pot at ${push.first}: ${(piece.step * 1000).toFixed(2)} mm on tick ${piece.stepTick}`);
          if (piece.step > largest) largest = piece.step;
        }
        const mostHere = Math.max(...onTick.values());
        if (mostHere > most) most = mostHere;
        if (mostHere > 2) atOnce.push(`${push.seat}'s pot at ${push.first}: ${mostHere} of ${pieces.length} pieces drawn off their place on one tick`);
        const byWorld = [...pieces].sort((a, b) => a.worldOff - b.worldOff);
        for (let k = 1; k < byWorld.length; k++) {
          if (byWorld[k]!.worldOff > byWorld[k - 1]!.worldOff && byWorld[k]!.drawnOff < byWorld[k - 1]!.drawnOff) order.push(`${byWorld[k]!.t.id} (the world's ${byWorld[k]!.worldOff}, drawn ${byWorld[k]!.drawnOff}) before ${byWorld[k - 1]!.t.id} (the world's ${byWorld[k - 1]!.worldOff}, drawn ${byWorld[k - 1]!.drawnOff}) of ${push.seat}'s pot at ${push.first}`);
        }
      }
      console.log(
        `POTAPART seed ${seed}: the night's last tick ${world.tick}, over ${String(world.game.over)}; pots of any size read to their end: ${read.length}, still open at the night's end: ${open.size}; pots of 2 pieces or more, read to their end: ${whole.length}, pieces ${whole.reduce((s, p) => s + p.pieces.size, 0)}; ` +
          `pieces drawn off their place before the world's own tick or more than ${WAIT} ticks after it: ${late.length}; the most pieces off their place on one drawn tick: ${most}; ` +
          `pairs out of the world's order: ${order.length}; the largest drawn step ${(largest * 1000).toFixed(2)} mm, steps over ${(STEPS.goFirstStepM * 1000).toFixed(0)} mm: ${steps.length}`,
      );
      expect(world.game.over, "the night was played to its end").toBe(true);
      expect(whole.length, "a pot was read").toBeGreaterThan(0);
      expect(late, "(1) each piece's first drawn tick off its place against the world's own").toEqual([]);
      expect(atOnce, "(2) no more than 2 pieces leave on one drawn tick").toEqual([]);
      expect(order, "(3) no piece is drawn leaving before a piece the world sends before it").toEqual([]);
      expect(steps, "(4), (5) no drawn step over the table's first step of a thing that goes alone").toEqual([]);
    });
  }
});
