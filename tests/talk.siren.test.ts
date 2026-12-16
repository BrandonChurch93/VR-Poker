// THE SIREN AND THE TABLE (kit/addenda/014, the manager's call M69), held over the whole nights of seeds 2, 3
// and 1987 (section 3.7): no line of level 3 or 4 but D1.m15's starts inside a quiet; no line is cut by a
// siren; no hand has two exchanges; D1.m15 is said at most once a night and never without a siren.
//
// The room's own street (src/scenes/room/street.ts, when the room has one) is switched off in every night this
// file places a siren in or holds a standing reading of: those calls of `sirenNight` pass false as the fourth argument (`streetOff`; the lead's B2291 (1),
// after his ruling of Dec 2, 2026, 6:35 PM MT). The rules held here are the talk's, and they are held on sirens
// placed by this file, where the room's own one or two a night would only add to them. Until the room has a
// street the switch does nothing. So the ticks a siren is due on
// are this file's: one schedule of two a night (minutes 7 and 14), and a hard one (a siren due every 24 s from
// second 30, far more than a night has) that lands sirens in every part of a hand and makes the hold show. The siren's span is read from the shipped list
// (public/audio/manifest.json), the numbers the sound's `soundingSpanOf` gives: 0.73 to 10.19 s of 12.00 s.
//
// One row is of the street left ON: the nights as the game plays them, pinned (STREET_ON below).
//
// Thirteen whole nights, 15 to 20 s each.
import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { MOMENT } from "../src/talk/data";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "../src/talk/tuning";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SirenNight } from "../src/capture/testing/sirens";
import { STREET, streetOff } from "../src/scenes/room";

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
// THE JOIN'S VALUES WRITTEN ANEW (Dec 9, 2026, clock read 2:03 AM MT; the lead's B4783 (4)). The cause is the sound's
// 8f01a5b0 (src/talk/engine.ts, underAt(): a sound under a line begins on the earlier of the line's share and the
// tick that lets it end with the line), laid on the join as 963743b6. MEASURED on 963743b6 by a print of these
// nights, read twice and the same; the same print on the link under it, 7452a51e, read the values before:
//   seed 2     chain e2a102439332e890 -> fb006ade283c9afd    last tick 67,059 both
//   seed 1987  chain ce02366e72ee7eff -> 2d18a5ba95b4984a    last tick 113,921 both
//   seed 3     chain 8c4ef5b5d9933ec2 -> 0ff70a0a381a3c5d    last tick 96,413 both
// No last tick moved.
// Dec 15, 2026. MEASURED on the gameplay join after the hand/action timing changes and the
// room-to-talk clock connection (a8c39fc8e). The street-off control moves too: not all
// timing differences are from sirens. Seeds 2/3/1987 previously ended at 67059/96413/113921
// with fb006ade283c9afd/0ff70a0a381a3c5d/2d18a5ba95b4984a. Keep both independent chains.
// Dec 16, 2026 (B8421). MEASURED after world.game.nightLeaving was added (13a990805, B8354/B8356).
// JSON.stringify(world.game) now includes nightLeaving: false, moving the chained sha256 hashes only;
// every lastTick (67201 / 96626 / 114227), line count, and siren schedule is unchanged.
const STANDING: Record<number, { chain: string; lastTick: number }> = {
  2: { chain: "f9c60e916d371b9e", lastTick: 67201 },
  1987: { chain: "408dc65ceefaf0f4", lastTick: 114227 },
  3: { chain: "76afdc8c1c6a29c2", lastTick: 96626 },
};
/**
 * The chained sha256 of world.game ALONE of the same nights (the lead's mail B3923 (1), Dec 8, 2026: "so a moved
 * talk and a moved game read apart next time"). MEASURED Dec 8, 2026, before and after the cue row D2.r02 gained
 * its file (the sound's e237e763): these three did not move, the last ticks did not move, and the chain of both
 * moved on seeds 3 and 1987, where the talk asks for the row once and the wordless-row gate (src/talk/system.ts)
 * now keeps it in world.talk. The same three values stand in the note of 1643cb6a for the move before this one.
 */
// THE JOIN'S VALUES (the lead's B3959, B3963 (3), B3970), MEASURED Dec 8, 2026 on the join's merge of the sound's
// 2c8605bd with 4dde9326 by a print of these nights: seed 3's game alone reads a2783a54a580149d on the join (its
// night ends on tick 96,413; the sound's own tree reads e90043609c05ff53 and ends on 96,524); seeds 2 and 1987 read
// as the sound wrote them. With the file of D2.r02 on the list the chain of both of STANDING moved on seeds 3
// (e29b0a4233f47c91 -> 8c4ef5b5d9933ec2) and 1987 (17f7f3c7b2c59215 -> ce02366e72ee7eff); no last tick moved.
// THE GAME ALONE MOVED TOO (Dec 9, 2026; the lead's B4783 (4)), with the same lay, the sound's 8f01a5b0 as 963743b6,
// MEASURED by the same print, twice and the same, and on 7452a51e the values before:
//   seed 2 ea2edb93d2ecbb64 -> 7f2f6f0a00ebe14e; seed 3 a2783a54a580149d -> b51e370054721356;
//   seed 1987 d1abd424e7e25f96 -> 485c7d31e9fa5d6e. No last tick moved. What in world.game moved is not read here.
// Dec 16, 2026 (B8421): moved by world.game.nightLeaving (13a990805); last ticks unchanged.
const GAME_ALONE: Record<number, string> = { 2: "5d57a099d7e8c0cc", 3: "87ec6a7ef9bf6310", 1987: "c1533a19a5aa9813" };
// THE LAST TICKS OF THE THREE SIREN NIGHTS, PINNED (Dec 6, 2026, 7:24 PM MT; the lead's B2002, point 4). The nights
// of two sirens a night (minutes 7 and 14) for seeds 2, 3 and 1987. They are read here so that a move is seen and
// said. THEY MOVE WITH ANY ENGINE MEND: any change in src/talk/ or in the game that moves a line, a wait or a draw
// of the seeded generator moves them, and then they are written anew here with the cause, by the lead's word.
// MEASURED on agent/talk 26f44378d.
// Dec 15 gameplay join, previously 66283, 96601, 113784. Six starts, no interrupted line.
const SIREN_LAST_TICK: Record<number, number> = { 2: 66421, 3: 96792, 1987: 114091 };
// THE SAME FOR THE HARD SCHEDULE (Dec 6, 2026, 7:35 PM MT; the lead's B2019, point 2): the nights of a siren due
// every 24 s from second 30, seeds 2, 3 and 1987. THEY MOVE WITH ANY ENGINE MEND, as the three above do, and are
// written anew here with the cause, by the lead's word. MEASURED on agent/talk 26f44378d and again on 7f67aa384.
// Same join, previously 65434, 95469, 114550. 180 starts, no interrupted line.
const HARD_LAST_TICK: Record<number, number> = { 2: 65493, 3: 95662, 1987: 113243 };
// THE NIGHTS WITH THE ROOM'S OWN STREET ON, PINNED (Dec 7, 2026, 2:00 AM MT; the lead's B2269, point 3, and B2309,
// point 7). These are the nights the game plays: no tick is given here, the room asks for each siren itself
// (src/scenes/room/street.ts: siren 1 due from the start of a hand of 5 to 8, siren 2 in half the nights from a
// hand of 13 to 16), and the talk starts each at the first calm table. Each number with the one before it, which
// is the standing reading above (the same night with the street switched off):
//   seed 2     last tick 67,059 -> 67,079    chain e2a102439332e890 -> fd4397abb6f27e6c    lines 385 -> 387
//   seed 3     last tick 96,413 -> 96,453    chain e29b0a4233f47c91 -> e717324755d08cc6    lines 523 -> 527
//   seed 1987  last tick 113,921 -> 113,921  chain 17f7f3c7b2c59215 -> bb9ca9c57a656d0f    lines 658 -> 661
// `sirens`: for each siren the tick it was due, the tick it started, its hand, and whether D1.m15 was said to it.
// THEY MOVE WITH ANY ENGINE MEND AND WITH ANY CHANGE OF THE ROOM'S SCHEDULE, as the last ticks below do, and are
// then written anew here with the cause, by the lead's word.
// MEASURED on the merge of agent/talk f7d0e6695 with the street's tip c4161835a (agent/room-street-on-next21).
// Dec 15 gameplay join. Same hands and answers, same line counts as above. The ticks
// below use the room's actual street, including a wait for a clear gap at the table.
// Dec 16, 2026 (B8421): chain moved by world.game.nightLeaving (13a990805); lastTick, lines, and sirens unchanged.
const STREET_ON: Record<number, { chain: string; lastTick: number; lines: number; sirens: [number, number, number, boolean][] }> = {
  2: { chain: "5632beab3cf09ecb", lastTick: 67217, lines: 387, sirens: [[26508, 31364, 6, true], [65776, 66590, 13, false]] },
  3: { chain: "3b27494b51c83f8d", lastTick: 96648, lines: 527, sirens: [[21912, 21984, 5, true], [65021, 65093, 13, false]] },
  1987: { chain: "9bdd82985f25be98", lastTick: 114227, lines: 661, sirens: [[28384, 38176, 8, true], [75072, 75144, 15, false]] },
};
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
      expect(n.played).toEqual([]);
      expect(n.moved).toEqual([]);
      expect.soft(n.lastTick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect.soft(n.chain.slice(0, 16), `seed ${seed}, the chained hash`).toBe(STANDING[seed].chain);
      expect(n.lines.filter((l) => SIREN_LINES.includes(l.lineId)).length, `seed ${seed}: D1.m15 is never said without a siren`).toBe(0);
      console.log(`MEASURED no siren due, seed ${seed}: last tick ${n.lastTick}, chained sha256 ${n.chain.slice(0, 16)}…, the standing reading; D1.m15's lines said 0 times`);
    }
  });

  test("the game alone: the chained sha256 of world.game of the same three nights, apart from the talk (B3923 (1))", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      // The night as `sirenNight` starts and steps it with no siren due (src/capture/testing/sirens.ts).
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
      const world = night.engine.world as World;
      // The join's line: the room's own street off, as `sirenNight` does it when its fourth argument is false.
      streetOff(world);
      let both = createHash("sha256").update(String(seed)).digest("hex");
      let game = both;
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const g = JSON.stringify(world.game);
        both = createHash("sha256").update(both).update(g).update(JSON.stringify(world.talk)).digest("hex");
        game = createHash("sha256").update(game).update(g).digest("hex");
      }
      // It is the same night as the row above reads: the same last tick and the same chain of both.
      expect.soft(world.tick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect.soft(both.slice(0, 16), `seed ${seed}, the chain of both, as the row above reads it`).toBe(STANDING[seed].chain);
      expect.soft(game.slice(0, 16), `seed ${seed}, the chain of world.game alone`).toBe(GAME_ALONE[seed]);
      console.log(`MEASURED no siren due, seed ${seed}: chained sha256 of world.game alone ${game.slice(0, 16)}…`);
    }
  });

  test("the nights as the game plays them, with the room's own street on and no siren given here: the pinned readings of seeds 2, 3 and 1987", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const n = sirenNight(seed, [], span);
      const sirens = n.sirens.map((s) => [s.dueTick, s.startTick, s.hand, s.saidTick !== null]);
      expect(n.sirens.length).toBeGreaterThan(0);
      expect(n.played, `seed ${seed}: one audible start on the very tick each quiet begins`).toEqual(n.sirens.map(s => s.startTick));
      const pans: number[] = [];
      for (const s of n.sirens) {
        const end = Math.min(s.startTick + Math.round(span!.seconds * hz), n.lastTick + 1);
        for (let t = s.startTick + STREET.moveEveryTicks; t < end; t += STREET.moveEveryTicks) pans.push(t);
      }
      expect(n.moved, `seed ${seed}: the pass keeps moving through the file's tail`).toEqual(pans);
      expect.soft({ chain: n.chain.slice(0, 16), lastTick: n.lastTick, lines: n.lines.length, sirens }, `seed ${seed}, the street on (it moves with any engine mend)`).toEqual(STREET_ON[seed]);
      // The room's siren sets D1.m15 off in the middle of the night alone, and no line is being said where one starts.
      for (const s of n.sirens) expect(s.setOff, `seed ${seed}: the siren of hand ${s.hand} (${s.phase})`).toBe(s.phase === "middle");
      expect(n.saidAtStart, `seed ${seed}: lines being said on the tick a siren starts`).toEqual(n.sirens.map(() => []));
      console.log(`MEASURED the street on, seed ${seed}: last tick ${STANDING[seed].lastTick} -> ${n.lastTick}, chained sha256 ${STANDING[seed].chain}… -> ${n.chain.slice(0, 16)}…, ${n.lines.length} lines`);
      for (const line of wordsOfSirens(n).slice(1)) console.log(`MEASURED ${line}`);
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
