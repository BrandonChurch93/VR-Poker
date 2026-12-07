// THE SIREN AND THE TABLE (kit/addenda/014, the manager's call M69), held over the whole nights of seeds 2, 3
// and 1987 (section 3.7): no line of level 3 or 4 but D1.m15's starts inside a quiet; no line is cut by a
// siren; no hand has two exchanges; D1.m15 is said at most once a night and never without a siren.
//
// The room's own street (src/scenes/room/street.ts, when the room has one) is switched off in every night of
// this file: each call of `sirenNight` passes false as its fourth argument (`streetOff`; the lead's B2291 (1),
// after his ruling of Dec 2, 2026, 6:35 PM MT). The rules held here are the talk's, and they are held on sirens
// placed by this file, where the room's own one or two a night would only add to them. Until the room has a
// street the switch does nothing. So the ticks a siren is due on
// are this file's: one schedule of two a night (minutes 7 and 14), and a hard one (a siren due every 24 s from
// second 30, far more than a night has) that lands sirens in every part of a hand and makes the hold show. The siren's span is read from the shipped list
// (public/audio/manifest.json), the numbers the sound's `soundingSpanOf` gives: 0.73 to 10.19 s of 12.00 s.
//
// Ten whole nights, 15 to 20 s each.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { MOMENT } from "../src/talk/data";
import { SIREN_MOMENT, TUNING } from "../src/talk/tuning";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SirenNight } from "../src/capture/testing/sirens";

const hz = config.clock.tickHz;
const SEEDS = [2, 3, 1987] as const;
/** Milliseconds a test of whole nights may take. */
const LONG = 600_000;
/** The standing readings: the chained sha256 of world.game and world.talk of a night with no siren (tests/men.cuts.test.ts prints them). */
// SEED 3 WRITTEN ANEW (Dec 6, 2026, 6:49 PM MT; the lead's B1966, points 3 and 5): chain 27a62477907df844, last
// tick 96,388 became e29b0a4233f47c91, 96,413. The cause is the talk's c051e3fde: a story's needs are asked again
// each time an entry is about to begin, and the story waits between entries while one is untrue. On seed 3 Donnie's
// story D2.m02 no longer goes on with D2.34 at tick 73,441 while Donnie is bluffing (need donnie_not_bluffing); it
// goes on at 74,635, and the night runs 25 ticks longer. No line is added or lost. Seeds 2 and 1987 do not move.
// MEASURED on the merge of agent/talk with the join's tip ac1509673.
const STANDING: Record<number, { chain: string; lastTick: number }> = {
  2: { chain: "e2a102439332e890", lastTick: 67059 },
  1987: { chain: "17f7f3c7b2c59215", lastTick: 113921 },
  3: { chain: "e29b0a4233f47c91", lastTick: 96413 },
};
// THE LAST TICKS OF THE THREE SIREN NIGHTS, PINNED (Dec 6, 2026, 7:24 PM MT; the lead's B2002, point 4). The nights
// of two sirens a night (minutes 7 and 14) for seeds 2, 3 and 1987. They are read here so that a move is seen and
// said. THEY MOVE WITH ANY ENGINE MEND: any change in src/talk/ or in the game that moves a line, a wait or a draw
// of the seeded generator moves them, and then they are written anew here with the cause, by the lead's word.
// MEASURED on agent/talk 26f44378d.
const SIREN_LAST_TICK: Record<number, number> = { 2: 66283, 3: 96601, 1987: 113784 };
// THE SAME FOR THE HARD SCHEDULE (Dec 6, 2026, 7:35 PM MT; the lead's B2019, point 2): the nights of a siren due
// every 24 s from second 30, seeds 2, 3 and 1987. THEY MOVE WITH ANY ENGINE MEND, as the three above do, and are
// written anew here with the cause, by the lead's word. MEASURED on agent/talk 26f44378d and again on 7f67aa384.
const HARD_LAST_TICK: Record<number, number> = { 2: 65434, 3: 95469, 1987: 114550 };
const TWO_A_NIGHT = "two a night (minutes 7 and 14)";
const HARD = "one every 24 s from second 30";
const SCHEDULES: Record<string, number[]> = {
  [TWO_A_NIGHT]: [7, 14].map((m) => m * 60 * hz),
  [HARD]: Array.from({ length: 90 }, (_, i) => (30 + 24 * i) * hz),
};
const span = sirenSpanOfTheList();
const nights = new Map<string, SirenNight>();
const nightOf = (schedule: string, seed: number): SirenNight => {
  const key = `${schedule}|${seed}`;
  if (!nights.has(key)) nights.set(key, sirenNight(seed, SCHEDULES[schedule], span, false));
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
      const n = sirenNight(seed, [], span, false);
      expect(n.sirens.length).toBe(0);
      expect(n.lastTick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect(n.chain.slice(0, 16), `seed ${seed}, the chained hash`).toBe(STANDING[seed].chain);
      expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length, `seed ${seed}: D1.m15 is never said without a siren`).toBe(0);
      console.log(`MEASURED no siren due, seed ${seed}: last tick ${n.lastTick}, chained sha256 ${n.chain.slice(0, 16)}…, the standing reading; D1.m15's lines said 0 times`);
    }
  });

  for (const schedule of Object.keys(SCHEDULES)) {
    describe(`a siren due: ${schedule}`, () => {
      test("the nights are read", { timeout: LONG }, () => {
        for (const seed of SEEDS) for (const line of wordsOfSirens(nightOf(schedule, seed))) console.log(`MEASURED ${line}`);
        for (const seed of SEEDS) expect(nightOf(schedule, seed).sirens.length, `seed ${seed} has a siren`).toBeGreaterThan(0);
        if (schedule === TWO_A_NIGHT) for (const seed of SEEDS) expect(nightOf(schedule, seed).lastTick, `seed ${seed}, the last tick of the night of two sirens (it moves with any engine mend)`).toBe(SIREN_LAST_TICK[seed]);
        if (schedule === HARD) for (const seed of SEEDS) expect(nightOf(schedule, seed).lastTick, `seed ${seed}, the last tick of the night of the hard schedule (it moves with any engine mend)`).toBe(HARD_LAST_TICK[seed]);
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
    const n = sirenNight(2, SCHEDULES["two a night (minutes 7 and 14)"], null, false);
    expect(n.sirens.length).toBe(0);
    expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length).toBe(0);
    expect(n.chain.slice(0, 16), "the night is the standing one").toBe(STANDING[2].chain);
  });
});
