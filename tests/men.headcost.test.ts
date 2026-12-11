// WHAT A SUM OF A MAN'S DRAWN HEAD ASKS OF THE FACE PLAYER (the lead's B3525 (1) and B3539 (1), Dec 8, 2026: "profile
// first, then a row red first ..., then the mend. No test timeout is lengthened").
//
// world.men.Vince.headDrawn and world.men.Donnie.headDrawn (src/scenes/men/headsum.ts, laid on their rows by Sal's
// second's wrapper, src/scenes/sal/puppet/drawnhead.ts) are summed the first time something reads them in a tick.
// In the game the reader is the table's step (src/scenes/table/index.ts: `carry`, `stepFreeThings`, `stepLetGoRest`
// read p and q of each man's head on the ticks a hand holds a thing or a free thing is awake). So the sum is paid in
// the game's own tick, not by a test's reading.
//
// MEASURED Dec 8, 2026, 4:44 AM MT on b7923ddb (night.first seed 2, 40,000 ticks, autoplay, no reader but the game's
// systems; node on the build's box, a gate's lane beside it): a sum of Vince's or Donnie's on 999 ticks; Vince 418 us
// a sum and the whole face (`faceAt`: lids, shapes, darts, mouth) asked 4.78 times a sum; Donnie 432 us and 5.89.
// A CPU profile of the same night (bf83dfbe, before the read was laid, against b7923ddb) names `faceAt` as the
// function that gains most self time.
//
// A COUNT, NOT A CLOCK. The sum uses of the face: the turn of the head and the shoulders, and the breath where his
// breath is the face's (Donnie; Vince's is his own clock's). THE BAR, said here from what the sum reads and not
// tuned: no sum of Vince's asks the whole face; no sum of Donnie's asks it more than once (the breath's one read).
// Every other ask is for the turn alone (the faces' `turnAt`, B3302). (Said as it is: a trial of the mend had read
// 0 and 1.00 a sum at 4:51 AM MT, before this row was written.)
// NOT MET, by name: the mend WAITS ON the faces' reader of the turn alone, which comes to this line by the joiner
// when the faces' owner names it (the lead's B3576 (3)). The rows are marked expected-fail with their counts in
// their titles; a plain row beside each holds the counts to what the titles say (MEASURED 5:10 AM MT on the merge
// with the table's 1c03c4dd: seed 2, 999 sums a man, the whole face 4.78 a sum for Vince, 10 at the most in one
// sum, 5.89 and 20 for Donnie; seed 1987, 969 sums, 4.96 and 12, 5.82 and 20).
// SEED 2'S STRING WRITTEN ANEW (the lead's B4902 (1), Dec 9, 2026): "Vince 4.65 a sum, 10 at the most; Donnie 5.80 a
// sum, 20 at the most" where "Vince 4.78 a sum, 10 at the most; Donnie 5.89 a sum, 20 at the most" stood (999 sums a
// man, as said above). THE MOVER: the laugh's mend of B4842 (2) in src/scenes/sal/puppet/system.ts (a laugh said in
// a moment is the row he said last), the commit under this one. MEASURED Dec 9, 2026 on the join's 7f344724 with the
// men's pins: the mend out (ended 3:49:36 AM MT), 999 sums a man, Vince's whole face asked 4,774 times, Donnie's
// 5,882; the mend in (ended 3:42:57 AM MT), 1,014 sums a man, 4,712 and 5,884. The most in one sum is the same, 10
// and 20. Seed 1987 reads the same in both (969 sums, 4,806 and 5,640). The rule row and the two NOT MET rows read
// as before.
// WHERE THE TWO NIGHTS PART (the lead's B4902 (2); one read of each tree, every row begun in the talk on seed 2's
// first 40,000 ticks, the list read; ended 4:14:41 AM MT): the first 117 rows are the same to the tick. On tick
// 21,483 Donnie picks a laugh: with the mend out F1.32, with the mend in F1.33, on the same tick. Another row, not
// none: no line of his is lost there. The laugh he said last before it is the cue D1.r02 on tick 4,307 in the moment
// D1.m02. From there the rows begin later with the mend in (the next, Sal's A7.06, on 21,959 for 21,872). Rows
// begun in the 40,000 ticks: 220 for 221; the row not begun is Donnie's D1.124 (D1.m12), which began on 39,973 with
// the mend out, at the window's end; with the mend in it begins on tick 40,061 (a third read, 41,000 ticks, ended
// 4:15:39 AM MT), 88 ticks later, as Sal's A1.01 before it does (39,685 for 39,597).
// PRINTED, NO BAR: us a sum (the wrapper's own cost in it), the asks of `turnAt` a sum where the faces have it.
// GREEN BEFORE AND AFTER, said so: no tick makes more than one sum a man (the wrapper's memo by tick).
import { describe, expect, it, vi } from "vitest";
const n = vi.hoisted(() => ({
  whole: { Vince: 0, Donnie: 0, Sal: 0 } as Record<string, number>,
  turn: { Vince: 0, Donnie: 0, Sal: 0 } as Record<string, number>,
  sums: { Vince: 0, Donnie: 0 } as Record<string, number>,
  ms: { Vince: 0, Donnie: 0 } as Record<string, number>,
  most: { Vince: 0, Donnie: 0 } as Record<string, number>,
  over: { Vince: 0, Donnie: 0 } as Record<string, number>,
}));
vi.mock("../src/faces/face", async (original) => {
  const real = await original<typeof import("../src/faces/face")>();
  const turnAt = (real as unknown as { turnAt?: (input: { man: string }) => unknown }).turnAt;
  return {
    ...real,
    faceAt: (input: Parameters<typeof real.faceAt>[0]) => { n.whole[input.man] = (n.whole[input.man] ?? 0) + 1; return real.faceAt(input); },
    ...(turnAt ? { turnAt: (input: { man: string }) => { n.turn[input.man] = (n.turn[input.man] ?? 0) + 1; return turnAt(input); } } : {}),
  };
});
/** The whole asks one sum may make: Vince's none, Donnie's the breath's one. */
const BAR = { Vince: 0, Donnie: 1 } as Record<string, number>;
const counted = vi.hoisted(() => (who: string, bar: number, f: (...a: never[]) => unknown, c: { whole: Record<string, number>; sums: Record<string, number>; ms: Record<string, number>; most: Record<string, number>; over: Record<string, number> }) => (...a: never[]) => {
  const was = c.whole[who]!;
  const t = performance.now();
  const r = f(...a);
  c.ms[who]! += performance.now() - t;
  c.sums[who]!++;
  const asked = c.whole[who]! - was;
  if (asked > c.most[who]!) c.most[who] = asked;
  if (asked > bar) c.over[who]!++;
  return r;
});
vi.mock("../src/scenes/vince/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/vince/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Vince", 0, real.headDrawnAt as never, n), headDrawnNextAt: counted("Vince", 0, real.headDrawnNextAt as never, n) };
});
vi.mock("../src/scenes/donnie/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/donnie/built/headdrawn")>();
  return { ...real, headDrawnAt: counted("Donnie", 1, real.headDrawnAt as never, n), headDrawnNextAt: counted("Donnie", 1, real.headDrawnNextAt as never, n) };
});
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 40000;
const SEEDS = [2, 1987];
const MEN = ["Vince", "Donnie"] as const;
type Read = { ticks: number; with: number; twice: number; sums: Record<string, number>; whole: Record<string, number>; turn: Record<string, number>; most: Record<string, number>; over: Record<string, number>; ms: Record<string, number> };
const reads = new Map<number, Promise<Read>>();
/** One night, stepped a tick at a time with nothing reading the heads but the game's own systems. */
const readOf = (seed: number): Promise<Read> => {
  let r = reads.get(seed);
  if (!r) {
    r = (async () => {
      await readTheList();
      for (const k of Object.keys(n) as (keyof typeof n)[]) for (const who of Object.keys(n[k])) n[k][who] = 0;
      const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
      const world = (): World => night.engine.world as World;
      let ticksWith = 0;
      let twice = 0;
      for (let i = 0; i < TICKS && !world().game.over; i++) {
        const v = n.sums.Vince!, d = n.sums.Donnie!;
        night.engine.step(1);
        if (n.sums.Vince! > v || n.sums.Donnie! > d) ticksWith++;
        if (n.sums.Vince! > v + 1 || n.sums.Donnie! > d + 1) twice++;
      }
      const out: Read = { ticks: world().tick, with: ticksWith, twice, sums: { ...n.sums }, whole: { ...n.whole }, turn: { ...n.turn }, most: { ...n.most }, over: { ...n.over }, ms: { ...n.ms } };
      for (const who of MEN) {
        const s = out.sums[who]!;
        console.log(
          `MEASURED night.first seed ${seed}, ${out.ticks} ticks, the game's own readers alone: ${who}'s head summed ${s} times (on ${out.with} ticks one of the two); the whole face asked ${out.whole[who]} times, ${(out.whole[who]! / Math.max(1, s)).toFixed(2)} a sum, ${out.most[who]} at the most in one sum, over the bar of ${BAR[who]} in ${out.over[who]} sums; the turn alone asked ${out.turn[who]} times, ${(out.turn[who]! / Math.max(1, s)).toFixed(2)} a sum; ${((1000 * out.ms[who]!) / Math.max(1, s)).toFixed(0)} us a sum (no bar; the counting in it)`,
        );
      }
      return out;
    })();
    reads.set(seed, r);
  }
  return r;
};

/** What the line reads before the mend, by seed: the whole asks a sum and the most in one sum (the row's title carries them). */
const WAS: Record<number, string> = {
  2: "Vince 4.65 a sum, 10 at the most; Donnie 5.80 a sum, 20 at the most",
  1987: "Vince 4.96 a sum, 12 at the most; Donnie 5.82 a sum, 20 at the most",
};
/**
 * THE PIN PARTED FROM THE NOT MET ROW'S STRING AND RE-PINNED (the lead's B6036 (5), (6), Dec 10, 2026; scratch):
 * "rewritten to the read now"; "the old pin and its commit stay in the row's own words"; "no NOT MET line touched".
 * The NOT MET row keeps `WAS`, which is what the line reads (the joined tip 0743e0b4 reads it, MEASURED Dec 10).
 * The plain row beside it holds what this tree reads. THE MOVER: bb21df51, Vince's sips on an 18-step way home
 * (B5749 (2)); the count was not what that commit was made for, and why it moved is NOT TRACED. Vince's whole asks
 * a sum 4.65 -> 4.53 (seed 2) and 4.96 -> 4.75 (seed 1987); the most in one sum and Donnie's numbers the same.
 */
const NOW: Record<number, string> = {
  2: "Vince 4.53 a sum, 10 at the most; Donnie 5.80 a sum, 20 at the most",
  1987: "Vince 4.75 a sum, 12 at the most; Donnie 5.82 a sum, 20 at the most",
};
const said = (x: Read): string => MEN.map((who) => `${who} ${(x.whole[who]! / Math.max(1, x.sums[who]!)).toFixed(2)} a sum, ${x.most[who]} at the most`).join("; ");

describe("B3525 (1), B3539 (1): what a sum of Vince's and of Donnie's drawn head asks of the face player, the game's own readers alone", () => {
  for (const seed of SEEDS) {
    it(`night.first seed ${seed}, ${TICKS} ticks: the heads are read by the game itself, and no tick makes more than one sum a man`, async () => {
      const x = await readOf(seed);
      expect(x.sums.Vince).toBeGreaterThan(100);
      expect(x.sums.Donnie).toBeGreaterThan(100);
      expect(x.twice).toBe(0);
    }, 300000);
    it(`night.first seed ${seed}, ${TICKS} ticks: the read is made, and its counts are the ones pinned (${NOW[seed]}; re-pinned by B6036 (5) to the read after bb21df51; before bb21df51, and on the line as the row below says: ${WAS[seed]})`, async () => {
      const x = await readOf(seed);
      expect(said(x)).toBe(NOW[seed]);
    }, 300000);
    it.fails(`NOT MET (B3525 (1), B3539 (1)): night.first seed ${seed}: no sum of Vince's head asks the whole face and no sum of Donnie's asks it more than once (read on the line: ${WAS[seed]})`, async () => {
      const x = await readOf(seed);
      expect(`Vince over in ${x.over.Vince} of ${x.sums.Vince} sums, Donnie in ${x.over.Donnie} of ${x.sums.Donnie}`).toBe(`Vince over in 0 of ${x.sums.Vince} sums, Donnie in 0 of ${x.sums.Donnie}`);
    }, 300000);
  }
});
