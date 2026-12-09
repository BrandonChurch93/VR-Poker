// WHAT A DRAW OF A BUILT MAN COSTS BY THE LENGTH OF HIS LIST OF STARTS (the lead's B3686, Dec 8, 2026: "ten lines on
// the walk (does it grow with the square of the list or faster; can the list be walked once a draw) ... a row red
// first before anything lands (the draw at 16 starts against the draw at 1 start; you name the bar from your
// numbers and say it before the mend)").
//
// His slice keeps the starts before the one he is in (`befores`, at most BEFORES_MOST = 16 of them,
// src/scenes/sal/puppet/system.ts, the wrist's). What is drawn of him goes over from what was drawn of the start
// before, and that from the one before it (src/scenes/men/drawn.ts, `goingOver`, `at`): a walk down the list.
//
// WHAT IS COUNTED: the walks of a start (`WALKED.starts`, one for each start `at` is asked of and walks) in one
// draw of the man as the page draws him (`drawAt`: his pose, his reach, the pace of his shoulders' turn), and in
// one asking of the sum of his head (`headDrawnAt`, what the game writes on `world.men.<man>.headDrawn`).
//
// THE BAR, said to the lead before the mend (7:14 AM MT, Dec 8, 2026) and not tuned after: NO DRAW WALKS MORE THAN
// 10 STARTS FOR EACH START IN HIS LIST. The same bar is laid on the sum of his head.
//
// THE READ: night.first, seed 3 (list read), rough, from the night's first tick to tick 53,360, every 4th tick.
// Donnie's list first stands at 16 on tick 52,120 of that night and through ticks 52,296 to 53,359 the wrist's rule
// with no cap would hold more; the row asserts that his list reaches 16 in the read, so the bar is read at the most
// the game lets a list be.
//
// MEASURED before the mend (b17daecd, rough, the whole night, every 4th tick, 25,542 draws a man; a scratch probe):
// Donnie, the walks a draw, mean, by the list's length: 3.8 (1), 6.9 (2), 19.6 (4), 118.1 (8), 554.7 (12), 1,338.8
// (16); the most in one draw 9 (1), 22 (2), 317 (8), 636 (9), 4,017 (16, tick 52,296). The mean ms a draw 0.438
// (1), 0.685 (8), 1.829 (16). Vince's list stood at 9 at most: 3.9 walks (1), 82.0 (9), the most 185. The ms are a
// clock beside other work: printed here and said in the rows' titles as numbers, with no bar (the lead's B3708 (3)).
//
// MEASURED with the walk kept for one going-over (this read, to tick 53,360): Donnie, the most walks in a draw 6 (1),
// 7 (2), 46 (8), 42 (9), 85 (11), 81 (16), in the sum of his head 77 at most (16); Vince 27 at most (6). The rows
// were seen red before it: Donnie 4,017 walks against the bar's 160 in a draw and 2,996 in a sum; Vince 81 against
// 50 in a draw (5 in his list) and 68 against 60 in a sum (6).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headDrawnAt as sumDonnie } from "../src/scenes/donnie/built/headdrawn";
import { WALKED } from "../src/scenes/men/drawn";
import { BEFORES_MOST } from "../src/scenes/sal/puppet/system";
import { headDrawnAt as sumVince } from "../src/scenes/vince/built/headdrawn";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man } from "./men.reach.helpers";

/** The bar: the walks of a start in one draw, for each start in his list. */
const WALKS_A_START_MOST = 10;
const SEED = 3;
const LAST_TICK = 53360;
const EVERY = 4;

interface Read { draws: number; longest: number; at16: number; draw: Worst; sum: Worst; ms: Map<number, { n: number; ms: number }> }
interface Worst { over: number; overAt: string; most: number; mostAt: string; byLength: Map<number, number> }
const worst = (): Worst => ({ over: 0, overAt: "", most: 0, mostAt: "", byLength: new Map() });
const note = (w: Worst, walks: number, length: number, tick: number): void => {
  if (walks > (w.byLength.get(length) ?? -1)) w.byLength.set(length, walks);
  if (walks > w.most) { w.most = walks; w.mostAt = `${walks} walks with ${length} in the list, tick ${tick}`; }
  const share = walks / (WALKS_A_START_MOST * Math.max(1, length));
  if (share > w.over) { w.over = share; w.overAt = `${walks} walks with ${length} in the list (the bar there ${WALKS_A_START_MOST * Math.max(1, length)}), tick ${tick}`; }
};

/**
 * (b), a number and no bar (the lead's B3708 (3)): the mean ms a draw at 16 starts against the mean at 1 start, the
 * row's own print (310 draws at 16), two reads each, Dec 8, 2026: before the walk was kept 7:35 and 7:56 AM MT, with
 * it kept 7:36 and 7:57 AM MT; the second reads were made beside two other runs.
 */
const MS: Record<Man, string> = {
  Vince: " (no bar: his list stands at 6 at most in this read; ms a draw with 1 in it and with 6, two reads each: 0.456 and 0.408, 0.443 and 0.391; with the walk kept 0.446 and 0.378, 0.448 and 0.385)",
  Donnie: " (no bar: the mean ms a draw with 16 in his list against 1 in it, two reads each: 5.01 times (2.131 against 0.425 ms) and 5.17 times (2.233 against 0.432); with the walk kept 0.98 times (0.407 against 0.416) and 1.28 times (0.543 against 0.423))",
};
let made: Promise<Record<Man, Read>> | null = null;
const read = (): Promise<Record<Man, Read>> => (made ??= (async () => {
  await readTheList();
  const seated = await seatMen("rough");
  seated.enter();
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  const out: Record<Man, Read> = { Vince: { draws: 0, longest: 0, at16: 0, draw: worst(), sum: worst(), ms: new Map() }, Donnie: { draws: 0, longest: 0, at16: 0, draw: worst(), sum: worst(), ms: new Map() } };
  for (let n = 0; n < LAST_TICK && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    if (w.tick % EVERY !== 0) continue;
    for (const who of MEN) {
      const length = (w.men as unknown as Record<string, { befores?: unknown[] }>)[who]!.befores?.length ?? 0;
      const o = out[who];
      o.draws++;
      o.longest = Math.max(o.longest, length);
      if (length === BEFORES_MOST) o.at16++;
      seated.men[who].drawAt(w, w.tick); // (not counted: what the first draw of a tick alone pays is not the list's)
      WALKED.starts = 0;
      const t0 = performance.now();
      seated.men[who].drawAt(w, w.tick);
      const ms = performance.now() - t0;
      note(o.draw, WALKED.starts, length, w.tick);
      const m = o.ms.get(length) ?? { n: 0, ms: 0 };
      m.n++; m.ms += ms;
      o.ms.set(length, m);
      WALKED.starts = 0;
      (who === "Donnie" ? sumDonnie : sumVince)(w, w.tick, config);
      note(o.sum, WALKED.starts, length, w.tick);
    }
  }
  seated.leave();
  for (const who of MEN) {
    const o = out[who];
    const lengths = [...o.ms.keys()].sort((a, b) => a - b);
    console.log(`WALK ${who}: ${o.draws} draws, the list ${o.longest} at most (${o.at16} draws at ${BEFORES_MOST}); the most walks in a draw by the list's length: ${lengths.map((l) => `${o.draw.byLength.get(l)} (${l})`).join(", ")}; in the sum of his head: ${lengths.map((l) => `${o.sum.byLength.get(l)} (${l})`).join(", ")}; mean ms a draw: ${lengths.map((l) => `${(o.ms.get(l)!.ms / o.ms.get(l)!.n).toFixed(3)} (${l})`).join(", ")}`);
  }
  return out;
})());

describe("the walk down his list of starts (rough, night.first seed 3 to tick 53,360, every 4th tick; the lead's B3686)", () => {
  it(`the read is made at the most the game lets a list be: Donnie's list stands at ${BEFORES_MOST} on some of its draws`, async () => {
    const r = await read();
    expect(r.Donnie.draws).toBe(Math.floor(LAST_TICK / EVERY));
    expect(r.Donnie.longest).toBe(BEFORES_MOST);
    expect(r.Donnie.at16).toBeGreaterThan(100);
  }, 240_000);
  for (const who of MEN) {
    it(`${who}: no draw walks more than ${WALKS_A_START_MOST} starts for each start in his list${MS[who]}`, async () => {
      const r = (await read())[who];
      expect(r.draw.over, `the furthest over: ${r.draw.overAt}; the most in one draw: ${r.draw.mostAt}`).toBeLessThanOrEqual(1);
    }, 240_000);
    it(`${who}: the sum of his head, asked once, walks no more than ${WALKS_A_START_MOST} starts for each start in his list`, async () => {
      const r = (await read())[who];
      expect(r.sum.over, `the furthest over: ${r.sum.overAt}; the most in one asking: ${r.sum.mostAt}`).toBeLessThanOrEqual(1);
    }, 240_000);
  }
});
