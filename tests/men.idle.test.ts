// The idle's own draw (the lead's ruling B237 (3), Dec 2, 2026): each time a man's `idle` begins, his slice
// gets `idlePick`, a whole number from the seeded stream `<unit>.idle` and from no other, so that no other draw
// of the night moves. A drawer with idle performances of its own (the built Sal's rows whose `shows` is empty)
// plays row `idlePick % rows`. The stand-in does not read it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { createRandom } from "../src/core/random";
import type { World } from "../src/core/world";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import { IDLE_PICKS, idlePickAfter } from "../src/scenes/sal/puppet/system";

const TICKS = 30_000;
const picksOf = (seed: number) => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const got = Object.fromEntries(MEN.map((m) => [m, [] as number[]]));
  const since = Object.fromEntries(MEN.map((m) => [m, -1]));
  // An idle that begins and gives way to a business on the same puppet step is never seen as `idle` from
  // outside, and has drawn all the same: so the draws are read from the number itself, which never repeats.
  const note = (w: World) => {
    for (const m of MEN) {
      const s = w.men[m];
      const drew = got[m].length === 0 || s.idlePick !== got[m][got[m].length - 1];
      if (drew) got[m].push(s.idlePick);
      // Every idle that is seen to begin has drawn on that step.
      if (s.action === "idle" && s.actionSince !== since[m]) expect(drew, `${m}'s idle at tick ${w.tick} drew`).toBe(true);
      since[m] = s.action === "idle" ? s.actionSince : -1;
    }
  };
  note(night.engine.world as World);
  for (let t = 0; t < TICKS; t++) {
    night.engine.step(1);
    note(night.engine.world as World);
  }
  return got;
};

describe("the idle's own draw (B237 (3))", () => {
  it("each idle that begins draws the next number of the stream <unit>.idle, and nothing else reads that stream", () => {
    const lines: string[] = [];
    for (const seed of [2, 1987, 3]) {
      const got = picksOf(seed);
      for (const m of MEN) {
        // A stream nobody has touched, of the same seed and name: the man's picks are its numbers in order
        // (each moved on as idlePickAfter says, so that no row repeats).
        const fresh = createRandom(seed).stream(`${CHARACTERS[m].unit}.idle`);
        let before = 0; // the slice's number before the first draw
        const want = got[m].map(() => (before = idlePickAfter(before, fresh.int(IDLE_PICKS))));
        expect(got[m], `${m}, seed ${seed}`).toEqual(want);
        expect(got[m].length, `${m}'s idles in ${TICKS} ticks of seed ${seed}`).toBeGreaterThan(5);
        for (const pick of got[m]) expect(Number.isInteger(pick) && pick >= 0 && pick < IDLE_PICKS).toBe(true);
        // For any count of rows from 2 to 16 the row is never the same twice running.
        for (let rows = 2; rows <= 16; rows++) for (let i = 1; i < got[m].length; i++) expect(got[m][i] % rows, `${m}, seed ${seed}, idle ${i}, ${rows} rows`).not.toBe(got[m][i - 1] % rows);
        lines.push(`seed ${seed}, ${m}: ${got[m].length} idles; with 3 rows the first eight play ${got[m].slice(0, 8).map((p) => p % 3).join(" ")}`);
      }
    }
    console.log(`MEASURED over ${TICKS} ticks of night.first:\n${lines.join("\n")}`);
  }, 300_000);

  it("the number below which it is drawn is divided by every count of rows from 1 to 16", () => {
    for (let rows = 1; rows <= 16; rows++) expect(IDLE_PICKS % rows).toBe(0);
  });
});
