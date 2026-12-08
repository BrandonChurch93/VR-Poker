// THE SIREN AND THE TABLE (kit/addenda/014, the manager's call M69), held over the whole nights of seeds 2, 3
// and 1987 (section 3.7): no line of level 3 or 4 but D1.m15's starts inside a quiet; no line is cut by a
// siren; no hand has two exchanges; D1.m15 is said at most once a night and never without a siren.
//
// The room has no schedule of sirens yet (src/scenes/room is not the engine's), so the ticks a siren is due on
// are this file's: one schedule of two a night (minutes 7 and 14), and a hard one (a siren due every 24 s from
// second 30, far more than a night has) that lands sirens in every part of a hand and makes the hold show. The siren's span is read from the shipped list
// (public/audio/manifest.json), the numbers the sound's `soundingSpanOf` gives: 0.73 to 10.19 s of 12.00 s.
//
// Thirteen whole nights, 15 to 20 s each (three of them a second time, for the chain of world.game alone).
import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { MOMENT } from "../src/talk/data";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../src/talk/tuning";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SirenNight } from "../src/capture/testing/sirens";

const hz = config.clock.tickHz;
const SEEDS = [2, 3, 1987] as const;
/** Milliseconds a test of whole nights may take. */
const LONG = 600_000;
/** The standing readings: the chained sha256 of world.game and world.talk of a night with no siren (tests/men.cuts.test.ts prints them). */
// SEEDS 3 AND 1987 WRITTEN AGAIN (Dec 8, 2026; the lead's B3923 (1), B3949 and B3963 (2)): seed 3 661d1469c24b88b1 became
// a62cb5907cf039ee and seed 1987 17f7f3c7b2c59215 became ce02366e72ee7eff; the last ticks and seed 2 did not move.
// WHY THE OLD VALUES COME BACK: these two are the chains this file was first written with (4d96069d, Dec 2, at the
// same last ticks). The cue row D2.r02 has its file again (the sound's e237e763), so world.talk again holds every row
// the talk asks for in these nights, as it did before the faces' gate cb7d7f69; world.game alone did not move
// (GAME_ALONE below). They are the chains of MAIN's nights (seed 3 ends at tick 96,524 here) and belong to main's
// line alone: a line whose seed-3 night has another last tick has another chain, read there.
const STANDING: Record<number, { chain: string; lastTick: number }> = {
  2: { chain: "e2a102439332e890", lastTick: 67059 },
  1987: { chain: "ce02366e72ee7eff", lastTick: 113921 },
  3: { chain: "a62cb5907cf039ee", lastTick: 96524 },
};
/**
 * The chained sha256 of world.game ALONE of the same nights (the lead's mail B3923 (1), Dec 8, 2026: "so a moved
 * talk and a moved game read apart next time"). MEASURED Dec 8, 2026, before and after the cue row D2.r02 gained
 * its file (the sound's e237e763): these three did not move, the last ticks did not move, and the chain of both
 * moved on seeds 3 and 1987, where the talk asks for the row once and the wordless-row gate (src/talk/system.ts)
 * now keeps it in world.talk. The same three values stand in the note of 1643cb6a for the move before this one.
 */
const GAME_ALONE: Record<number, string> = { 2: "ea2edb93d2ecbb64", 3: "e90043609c05ff53", 1987: "d1abd424e7e25f96" };
const HARD = "one every 24 s from second 30";
const SCHEDULES: Record<string, number[]> = {
  "two a night (minutes 7 and 14)": [7, 14].map((m) => m * 60 * hz),
  [HARD]: Array.from({ length: 90 }, (_, i) => (30 + 24 * i) * hz),
};
const span = sirenSpanOfTheList();
const nights = new Map<string, SirenNight>();
const nightOf = (schedule: string, seed: number): SirenNight => {
  const key = `${schedule}|${seed}`;
  if (!nights.has(key)) nights.set(key, sirenNight(seed, SCHEDULES[schedule], span));
  return nights.get(key) as SirenNight;
};
const quietEnd = (n: SirenNight, i: number): number => n.sirens[i].quietEndTick ?? n.lastTick + 1;
/** The siren whose quiet this tick is in, or -1. */
const quietAt = (n: SirenNight, tick: number): number => n.sirens.findIndex((s, i) => tick >= s.startTick && tick < quietEnd(n, i));
const isExchange = (m: string) => /^(D1|E4|E8)\./.test(m) || m === "E5.m03" || MOMENT.get(m)?.block === "D2";

describe("the siren and the table: kit/addenda/014", () => {
  test("the shipped list gives the siren's span, and the script's D1.m15 is the three lines of 014", () => {
    expect(span, "public/audio/manifest.json, record.sfx, street.siren_pass, sounding").toEqual({ start: 0.73, end: 10.19, seconds: 12 });
    expect(SIREN_LINES).toEqual(["D1.164", "D1.165", "D1.166"]);
    expect(MOMENT.get(SIREN_MOMENT)?.level).toBe(3);
    expect(TUNING.sirenFallSeconds).toBe(6.45);
  });

  test("a night in which no siren is due is the night as it stands: the chained sha256 of world.game and world.talk of seeds 2, 3 and 1987", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const n = sirenNight(seed, [], span);
      expect(n.sirens.length).toBe(0);
      expect(n.lastTick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect(n.chain.slice(0, 16), `seed ${seed}, the chained hash`).toBe(STANDING[seed].chain);
      expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length, `seed ${seed}: D1.m15 is never said without a siren`).toBe(0);
      console.log(`MEASURED no siren due, seed ${seed}: last tick ${n.lastTick}, chained sha256 ${n.chain.slice(0, 16)}…, the standing reading; D1.m15's lines said 0 times`);
    }
  });

  test("the game alone: the chained sha256 of world.game of the same three nights, apart from the talk (B3923 (1))", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      // The night as `sirenNight` starts and steps it with no siren due (src/capture/testing/sirens.ts).
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
      const world = night.engine.world as World;
      let both = createHash("sha256").update(String(seed)).digest("hex");
      let game = both;
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const g = JSON.stringify(world.game);
        both = createHash("sha256").update(both).update(g).update(JSON.stringify(world.talk)).digest("hex");
        game = createHash("sha256").update(game).update(g).digest("hex");
      }
      // It is the same night as the row above reads: the same last tick and the same chain of both.
      expect(world.tick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect(both.slice(0, 16), `seed ${seed}, the chain of both, as the row above reads it`).toBe(STANDING[seed].chain);
      expect(game.slice(0, 16), `seed ${seed}, the chain of world.game alone`).toBe(GAME_ALONE[seed]);
      console.log(`MEASURED no siren due, seed ${seed}: chained sha256 of world.game alone ${game.slice(0, 16)}…`);
    }
  });

  for (const schedule of Object.keys(SCHEDULES)) {
    describe(`a siren due: ${schedule}`, () => {
      test("the nights are read", { timeout: LONG }, () => {
        for (const seed of SEEDS) for (const line of wordsOfSirens(nightOf(schedule, seed))) console.log(`MEASURED ${line}`);
        for (const seed of SEEDS) expect(nightOf(schedule, seed).sirens.length, `seed ${seed} has a siren`).toBeGreaterThan(0);
      });

      test("1. no line of level 3 or 4 but D1.m15's starts inside a quiet", () => {
        let quiets = 0;
        let inQuiet = 0;
        let held = 0;
        let longest = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          quiets += n.sirens.length;
          for (const s of n.sirens) {
            held += s.held.length;
            for (const h of s.held) longest = Math.max(longest, h.untilTick - h.fromTick);
          }
          for (const l of n.lines) {
            const q = quietAt(n, l.startTick);
            if (q < 0) continue;
            inQuiet++;
            if (l.level >= 3) expect(SIREN_LINES.includes(l.lineId), `seed ${seed}: ${l.lineId} (${l.momentId}, level ${l.level}) started at tick ${l.startTick} inside the quiet of the siren of tick ${n.sirens[q].startTick}`).toBe(true);
          }
        }
        expect(quiets).toBeGreaterThan(0);
        // On the hard schedule the hold is seen at work: a start of level 3 or 4 came due inside a quiet and was held.
        if (schedule === HARD) expect(held, "starts held on the hard schedule").toBeGreaterThan(0);
        console.log(`MEASURED rule 1, ${schedule}: ${quiets} quiets over the three nights; ${inQuiet} lines started inside one, every one of level 1 or 2 or D1.m15's own; ${held} starts of level 3 or 4 were held, the longest ${(longest / hz).toFixed(1)} s`);
      });

      test("2. no line is cut by a siren: none is being said on the tick one starts", () => {
        let starts = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          n.saidAtStart.forEach((said, i) => {
            starts++;
            expect(said, `seed ${seed}: being said when the siren of tick ${n.sirens[i].startTick} started`).toEqual([]);
          });
          // And no line that started before a siren was cut on the tick the siren started.
          for (const s of n.sirens) expect(n.lines.filter((l) => l.cutTick === s.startTick && l.startTick < s.startTick).map((l) => l.lineId), `seed ${seed}`).toEqual([]);
        }
        console.log(`MEASURED rule 2, ${schedule}: ${starts} sirens started over the three nights; lines being said on the tick of a start 0; lines cut on that tick 0`);
      });

      test("3. no hand has two exchanges (D1.m15 is its hand's one)", () => {
        let hands = 0;
        let withOne = 0;
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          const first = new Map<string, number>();
          for (const l of n.lines) if (l.momentId && isExchange(l.momentId) && !first.has(l.momentId)) first.set(l.momentId, l.hand);
          const byHand = new Map<number, string[]>();
          for (const [m, h] of first) byHand.set(h, [...(byHand.get(h) ?? []), m]);
          hands += n.hands;
          for (const [h, ms] of byHand) {
            withOne++;
            expect(ms.length, `seed ${seed}, hand ${h}: ${ms.join(", ")}`).toBe(1);
          }
        }
        console.log(`MEASURED rule 3, ${schedule}: ${hands} hands over the three nights; ${withOne} have an exchange or story that started in them, each exactly one`);
      });

      test("4. D1.m15 is said at most once a night, never without a siren, only in the middle of the night, its first line 6.45 s and its own wait after the start", () => {
        let said = 0;
        const firstAfter: number[] = [];
        for (const seed of SEEDS) {
          const n = nightOf(schedule, seed);
          for (const id of SIREN_LINES) expect(n.lines.filter((l) => l.lineId === id).length, `seed ${seed}: ${id}`).toBeLessThanOrEqual(1);
          for (const l of n.lines.filter((x) => SIREN_LINES.includes(x.lineId))) {
            const q = quietAt(n, l.startTick);
            expect(q, `seed ${seed}: ${l.lineId} at tick ${l.startTick} is inside a siren's quiet`).toBeGreaterThanOrEqual(0);
            expect(n.sirens[q].setOff && n.sirens[q].phase === "middle", `seed ${seed}: ${l.lineId} is said to a siren that started in the middle of the night`).toBe(true);
            if (l.lineId === SIREN_LINES[0]) {
              said++;
              // D1.164 is "a beat" after the fall: 6.45 s and 0.75 s, on a calm table.
              const after = l.startTick - n.sirens[q].startTick;
              expect(after, `seed ${seed}: ${l.lineId} never before the fall and its wait`).toBeGreaterThanOrEqual(Math.round(TUNING.sirenFallSeconds * hz) + Math.round(0.75 * hz));
              firstAfter.push(after / hz);
            }
          }
          expect(n.sirens.filter((s) => s.saidTick !== null).length, `seed ${seed}: sirens to which D1.m15 was said`).toBeLessThanOrEqual(1);
          for (const s of n.sirens) if (s.phase !== "middle") expect(s.setOff, `seed ${seed}: the siren of hand ${s.hand} (${s.phase}) sets nothing off`).toBe(false);
        }
        console.log(`MEASURED rule 4, ${schedule}: D1.m15 was said in ${said} of the three nights; its first line started ${firstAfter.map((a) => a.toFixed(2)).join(", ")} s after the siren's start`);
      });
    });
  }

  test("with no sounding span from the sound, a siren that is due does not start, and nothing of D1.m15 is said", { timeout: LONG }, () => {
    const n = sirenNight(2, SCHEDULES["two a night (minutes 7 and 14)"], null);
    expect(n.sirens.length).toBe(0);
    expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length).toBe(0);
    expect(n.chain.slice(0, 16), "the night is the standing one").toBe(STANDING[2].chain);
  });
});
