// B931 (2): At every hand's end (pot + 120 ticks), the cards must be gathered while Sal's hand is on them,
// with 0 noSteps, 0 leftEarly, and 0 steps over 60 mm across list-read hand.whole seeds 2, 5, 9.
//
// B4324 (2): a row a seed and a tier (six rows; what the two rows held of the three seeds' sums, each seed's row
// holds of its own night: every count is 0 or more, so a sum of 0 is 0 in each). A night is read once for both
// tiers where that is the same night: in the film row Sal's seat has a giver that answers as the film man's
// giver does and asks the rough man's giver the same move beside it. The givers read nothing but the move
// (src/scenes/sal/built/handsteps.ts, makeSalHandStepsGiver), and the world reads a hand's steps through the
// seat's giver alone, so where the rough man's answer is the film man's for every move asked that night (touch,
// let go, arriveBy, and the hold on every tick from 4 before the touch to 4 after the let go), the night with
// the rough man's giver is that night, tick for tick, and the rough row takes its counts. Where one answer
// differs, or the film row of the seed did not run (the rough row alone), the rough row reads its own night.
//
// B4379 (1): for seed 5, the longest night, the rough row steps its own night always, with the rough man's giver
// in the seat and the film man's asked beside it, and asserts in the same row that its counts are the counts the
// reasoning above gives (the film row's night of the seed), so that reasoning is read by a run every time. Both
// are printed. Run alone (no film row of the seed before it) the row still steps its own night and holds that no
// answer of the two givers differs; the film night's counts are then not there to lay beside it, and it says so.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { STEPS, forgetNoSteps, noSteps, registerHandSteps, type HandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { bakeSalHoldTracks, makeSalHandStepsGiver } from "../src/scenes/sal/built/handsteps";

const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const unregister: (() => void)[] = [];
afterEach(() => {
  while (unregister.length) unregister.pop()!();
  forgetNoSteps();
});

interface Counts {
  moves: number;
  idleAtGather: number;
  noSteps: number;
  leftEarly: number;
  over60: number;
  longestMm: number;
  line: string;
}

/** Whether two answers to one move are the same answer: both none, or the same ticks and the same hold on every tick around the hold. */
const sameAnswer = (a: HandSteps | null, b: HandSteps | null): boolean => {
  if (!a || !b) return a === b;
  if (a.touch !== b.touch || a.letGo !== b.letGo || a.arriveBy !== b.arriveBy) return false;
  for (let tick = a.touch - 4; tick <= a.letGo + 4; tick++) {
    const p = a.holdAt(tick);
    const q = b.holdAt(tick);
    if (p[0] !== q[0] || p[1] !== q[1] || p[2] !== q[2]) return false;
  }
  return true;
};

/** One list-read night of hand.whole with `giver` in Sal's seat, to 180 ticks after the hand's end: the row's counts. */
const nightOf = (seed: number, giver: StepsGiver): Counts => {
  forgetNoSteps();
  unregister.push(registerHandSteps("Sal", giver));
  let totalMoves = 0;
  let leftEarly = 0;
  let over60 = 0;
  let longestMm = 0;
  let idleAtGather = 0;
  let LINE = "";
  {
    const night = startNight({
      preset: "hand.whole",
      seed,
      mode: "capture",
      autoplay: true,
    });
    const world = night.engine.world;
    const maxTicks = 20000;
    const seen = new Map<string, { first: number; at: Vec3 | null; landed: boolean }>();
    let seedMoves = 0;
    let potTick = -1;
    let gatherTick = -1;
    let salActionAtGather = "";
    let salSinceAtGather = -1;
    let salUntilAtGather = -1;
    let checkedGather = false;

    for (let n = 0; n < maxTicks; n++) {
      night.engine.step(1);
      const tick = world.tick;
      for (const ev of world.game.happenings) {
        if (ev.kind === "pot_pushed") potTick = tick;
        if (ev.kind === "hand_ended" && gatherTick < 0) gatherTick = tick;
      }
      // Sal's puppet steps on tick % 4 === 0 (0..3 ticks after hand_ended); check once he has stepped.
      if (gatherTick >= 0 && !checkedGather && tick >= gatherTick && tick % 4 === 0) {
        checkedGather = true;
        salActionAtGather = world.men.Sal.action;
        salSinceAtGather = world.men.Sal.actionSince;
        salUntilAtGather = world.men.Sal.actionUntil;
        if (salActionAtGather !== "gather the cards") idleAtGather++;
      }
      for (const t of world.things.list as Thing[]) {
        if (t.data.mvSeat !== "Sal" || String(t.data.mvKind) !== "gather" || t.where === "away") continue;
        const on = stepsOnMove(world.things.list, t);
        const drawn = drawnOnMove(world, t, tick);
        const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
        const first = Number(t.data.mvFirst);
        const key = `${t.id}:gather`;
        let s = seen.get(key);
        if (!s || s.first !== first) {
          s = { first, at: null, landed: false };
          seen.set(key, s);
          totalMoves++;
          seedMoves++;
        }
        if (on && !s.landed) {
          const releaseTick = on.move.cutAt !== null ? Math.min(on.steps.touch, on.move.cutAt) : on.steps.touch;
          if (tick < releaseTick && at && far(at, on.move.from) > 1e-9) leftEarly++;
        }
        if (s.at && at && !s.landed) {
          const stepMm = far(s.at, at) * 1000;
          if (stepMm > longestMm) longestMm = stepMm;
          if (stepMm > STEPS.stepMostM * 1000 + 1e-6) over60++;
        }
        if (!drawn && !t.data.path) s.landed = true;
        s.at = at;
      }
      if (gatherTick >= 0 && tick >= gatherTick + 180) break;
    }
    LINE = `seed ${seed}: pot=${potTick} hand_ended=${gatherTick} (+${gatherTick - potTick}) sal="${salActionAtGather}" [${salSinceAtGather}..${salUntilAtGather}] moves=${seedMoves}`;
  }
  return {
    moves: totalMoves,
    idleAtGather,
    noSteps: noSteps.get("Sal gather") ?? 0,
    leftEarly,
    over60,
    longestMm,
    line: LINE,
  };
};

/** Seeds whose rough row steps its own night whatever the film row found (the lead's B4379 (1): the longest night). */
const OWN_NIGHT_ALWAYS: ReadonlySet<number> = new Set([5]);

describe("B931 (2): Sal gathers the cards with his hand on them (list-read hand.whole seeds 2, 5, 9)", () => {
  const givers: Partial<Record<"film" | "rough", StepsGiver>> = {};
  /** The film row's night of a seed, and how the rough man's giver answered the moves asked in it. */
  const filmNights = new Map<number, { counts: Counts; asked: number; differing: number; first: string }>();

  beforeAll(async () => {
    await readTheList();
    for (const tier of ["film", "rough"] as const) {
      const man: BuiltSal = await joinFromDisk(tier);
      seatSal(man, config);
      // What registerSalHandSteps registers: the giver of the man's baked hold tracks.
      givers[tier] = makeSalHandStepsGiver(bakeSalHoldTracks(man), config);
    }
  });

  for (const tier of ["film", "rough"] as const) {
    for (const seed of [2, 5, 9]) {
      it(`hand.whole ${tier} seed ${seed}: every gather card rides Sal's hand (0 noSteps, 0 leftEarly, 0 over60)`, () => {
        let counts: Counts;
        let how: string;
        if (tier === "film") {
          let asked = 0;
          let differing = 0;
          let first = "";
          const film = givers.film!;
          const rough = givers.rough!;
          counts = nightOf(seed, (move) => {
            const a = film(move);
            asked++;
            if (!sameAnswer(a, rough(move))) {
              differing++;
              if (!first) first = `${move.kind} ${move.action}.${move.variant} at tick ${move.first}`;
            }
            return a;
          });
          filmNights.set(seed, { counts, asked, differing, first });
          how = `its own night; the rough man's giver asked beside: ${asked} moves, ${differing} answered otherwise${first ? ` (the first: ${first})` : ""}`;
        } else if (OWN_NIGHT_ALWAYS.has(seed)) {
          const shared = filmNights.get(seed);
          let asked = 0;
          let differing = 0;
          let first = "";
          const film = givers.film!;
          const rough = givers.rough!;
          counts = nightOf(seed, (move) => {
            const a = rough(move);
            asked++;
            if (!sameAnswer(a, film(move))) {
              differing++;
              if (!first) first = `${move.kind} ${move.action}.${move.variant} at tick ${move.first}`;
            }
            return a;
          });
          const byReasoning = shared && shared.differing === 0 && shared.asked > 0 ? shared.counts : null;
          const print = (c: Counts): string => `moves=${c.moves}, idleAtGather=${c.idleAtGather}, noSteps=${c.noSteps}, leftEarly=${c.leftEarly}, over60=${c.over60}, longest=${c.longestMm.toFixed(6)}mm, ${c.line}`;
          how =
            `its own night, always (B4379 (1)); the film man's giver asked beside: ${asked} moves, ${differing} answered otherwise${first ? ` (the first: ${first})` : ""} | ` +
            (byReasoning
              ? `OWN NIGHT: ${print(counts)} | BY THE REASONING (the film row's night, ${shared!.asked} moves asked, 0 answered otherwise): ${print(byReasoning)}`
              : shared
                ? `the reasoning gives this row its own night here: ${shared.differing} of ${shared.asked} answers differed in the film row's night (the first: ${shared.first})`
                : "the film row of this seed did not run: no counts by the reasoning to lay beside it");
          if (byReasoning) {
            // The reasoning's premise, seen from this night's side, and what it gives: the same counts, number for number.
            expect(differing, "no answer of the two givers differs in the rough man's own night").toBe(0);
            expect(asked, "the same moves are asked in both nights").toBe(shared!.asked);
            expect(counts, "the rough man's own night holds the counts the film row's night gives").toEqual(byReasoning);
          } else if (!shared) {
            expect(differing, "no answer of the two givers differs in the rough man's own night").toBe(0);
          }
        } else {
          const shared = filmNights.get(seed);
          if (shared && shared.differing === 0 && shared.asked > 0) {
            counts = shared.counts;
            how = `the film row's night (read once): the rough man's giver answered all ${shared.asked} moves asked in it as the film man's did`;
          } else {
            counts = nightOf(seed, givers.rough!);
            how = shared ? `its own night: ${shared.differing} of ${shared.asked} answers differ from the film man's (the first: ${shared.first})` : "its own night: the film row of this seed did not run";
          }
        }
        console.log(
          `MEASURED B931(2) gather (${tier}, seed ${seed}): moves=${counts.moves}, idleAtGather=${counts.idleAtGather}, noSteps=${counts.noSteps}, leftEarly=${counts.leftEarly}, over60=${counts.over60}, longest=${counts.longestMm.toFixed(1)}mm | ${counts.line} | ${how}`,
        );
        expect(counts.moves).toBeGreaterThan(0);
        expect(counts.idleAtGather).toBe(0);
        expect(counts.noSteps).toBe(0);
        expect(counts.leftEarly).toBe(0);
        expect(counts.over60).toBe(0);
      });
    }
  }
});
