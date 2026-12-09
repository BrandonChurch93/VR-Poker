// B3739, B3773 (the lead, Dec 8, 2026): A MAN'S HEAD SUM IS MADE ONCE FOR A TICK OF HIS STATE.
//
// THE WRAPPER (src/scenes/sal/puppet/drawnhead.ts, `withHeadDrawn`) keeps a sum for the engine's step it was asked
// in. The table steps before the men and the shop after them (src/core/world.ts, SYSTEM_ORDER), so the sum of his
// state's tick t+1 asked by the shop in the step from t is let go when the world's tick goes on, and made again
// when the table asks it in the step from t+1.
//
// THE ROWS, each seed (night.first, seeds 2 and 1987, 40,000 ticks, autoplay, no reader but the game's own):
//   1. With the keeping given to the wrapper of every man (`{ forHisTick: true }`, the wrapper's last argument, left
//      out by the game's own lines) no sum of one tick of a man's state is made twice: bar 0. Printed beside, with
//      a cap of 2 (B3773): the most sums a man in one step of the engine (the sum of his tick asked by the table
//      and the sum of his next tick asked by the shop fall in one step).
//   2. The night is the same with the keeping as without it: the world's bytes after the last tick, every sum of
//      the kept night against the first sum of that tick in today's night, and in today's night every second sum of
//      a tick against the first (the one the keeping gives in its place), each by JSON's whole number strings.
//
// HOW IT IS READ: the three men's `headDrawnAt` and `headDrawnNextAt` are wrapped by vi.mock and write down the
// man, which of the two, the tick of his state the sum is of, and what it gave. `withHeadDrawn` is wrapped to
// hand every man's wrapper one object whose `forHisTick` this file sets before a night is begun.
//
// AS THIS FILE WAS FIRST WRITTEN (red, no mend in its commit; MEASURED on f4a01da7, Dec 8, 2026): the wrapper has
// no such argument, and row 1 reads 12 sums made twice on each seed.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  keep: { forHisTick: false },
  log: [] as { who: string; kind: "at" | "next"; of: number; out: string }[],
}));
const noted = vi.hoisted(
  () =>
    (
      who: string,
      kind: "at" | "next",
      f: (...a: never[]) => unknown,
      log: { who: string; kind: "at" | "next"; of: number; out: string }[],
    ) =>
    (...a: never[]) => {
      const r = f(...a);
      log.push({ who, kind, of: a[1] as number, out: JSON.stringify(r) });
      return r;
    },
);
vi.mock("../src/scenes/sal/puppet/drawnhead", async (original) => {
  const real =
    await original<typeof import("../src/scenes/sal/puppet/drawnhead")>();
  const wrap = real.withHeadDrawn as unknown as (...a: unknown[]) => unknown;
  return {
    ...real,
    withHeadDrawn: (...a: unknown[]) =>
      wrap(a[0], a[1], a[2], a[3], a[4], h.keep),
  };
});
vi.mock("../src/scenes/sal/built/headdrawn", async (original) => {
  const real =
    await original<typeof import("../src/scenes/sal/built/headdrawn")>();
  return {
    ...real,
    headDrawnAt: noted("Sal", "at", real.headDrawnAt as never, h.log),
    headDrawnNextAt: noted("Sal", "next", real.headDrawnNextAt as never, h.log),
  };
});
vi.mock("../src/scenes/vince/built/headdrawn", async (original) => {
  const real =
    await original<typeof import("../src/scenes/vince/built/headdrawn")>();
  return {
    ...real,
    headDrawnAt: noted("Vince", "at", real.headDrawnAt as never, h.log),
    headDrawnNextAt: noted(
      "Vince",
      "next",
      real.headDrawnNextAt as never,
      h.log,
    ),
  };
});
vi.mock("../src/scenes/donnie/built/headdrawn", async (original) => {
  const real =
    await original<typeof import("../src/scenes/donnie/built/headdrawn")>();
  return {
    ...real,
    headDrawnAt: noted("Donnie", "at", real.headDrawnAt as never, h.log),
    headDrawnNextAt: noted(
      "Donnie",
      "next",
      real.headDrawnNextAt as never,
      h.log,
    ),
  };
});
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [2, 1987];
const TICKS = 40000;
const MEN = ["Sal", "Vince", "Donnie"];
/** B3773: the most sums a man in one step of the engine. */
const STEP_CAP = 2;

interface Read {
  ticks: number;
  sums: Record<string, number>;
  /** man, kind and tick of every sum made more than once. */
  twice: string[];
  /** Of those, the ones whose later sums gave what the first gave. */
  twiceSame: number;
  mostAStep: number;
  mostAt: string;
  first: Map<string, string>;
  bytes: string;
}
const reads = new Map<string, Promise<Read>>();
/** One night, a tick at a time, with nothing reading the heads but the game's own systems. */
const readOf = (seed: number, keep: boolean): Promise<Read> => {
  const key = `${seed} ${keep}`;
  let r = reads.get(key);
  if (!r) {
    // One night at a time: the log and the keeping are one for the file.
    const before = [...reads.values()];
    r = (async () => {
      await Promise.all(before);
      await readTheList();
      h.keep.forHisTick = keep;
      h.log.length = 0;
      const night = startNight({
        preset: "night.first" as never,
        seed,
        mode: "capture",
        autoplay: true,
      });
      const world = (): World => night.engine.world as World;
      let mostAStep = 0;
      let mostAt = "";
      for (let i = 0; i < TICKS && !world().game.over; i++) {
        const from = h.log.length;
        const tick = world().tick;
        night.engine.step(1);
        for (const who of MEN) {
          let c = 0;
          for (let k = from; k < h.log.length; k++)
            if (h.log[k]!.who === who) c++;
          if (c > mostAStep) {
            mostAStep = c;
            mostAt = `${who}, the step from tick ${tick}`;
          }
        }
      }
      const first = new Map<string, string>();
      const made = new Map<string, number>();
      const differs = new Set<string>();
      const sums: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      for (const s of h.log) {
        sums[s.who]!++;
        const k = `${s.who} ${s.kind} ${s.of}`;
        const was = first.get(k);
        if (was === undefined) first.set(k, s.out);
        else if (was !== s.out) differs.add(k);
        made.set(k, (made.get(k) ?? 0) + 1);
      }
      const twice = [...made].filter(([, c]) => c > 1).map(([k]) => k);
      const out: Read = {
        ticks: world().tick,
        sums,
        twice,
        twiceSame: twice.filter((k) => !differs.has(k)).length,
        mostAStep,
        mostAt,
        first,
        bytes: createHash("sha256")
          .update(JSON.stringify(world()))
          .digest("hex"),
      };
      h.log.length = 0;
      return out;
    })();
    reads.set(key, r);
  }
  return r;
};
const told = (seed: number, x: Read, how: string): string =>
  `night.first seed ${seed}, ${x.ticks} ticks, ${how}: sums ${MEN.map((m) => `${m} ${x.sums[m]}`).join(", ")}; sums of one tick of a man's state made twice: ${x.twice.length}${x.twice.length ? ` (${x.twice.slice(0, 4).join("; ")}${x.twice.length > 4 ? "; ..." : ""}; the later the same as the first in ${x.twiceSame} of ${x.twice.length})` : ""}; the most sums a man in one step of the engine: ${x.mostAStep} (${x.mostAt})`;

describe("B3739, B3773: a man's head sum is made once for a tick of his state", () => {
  for (const seed of SEEDS) {
    it(`night.first seed ${seed}, ${TICKS} ticks, the keeping given: no sum of one tick of a man's state is made twice, and no step of the engine makes more than ${STEP_CAP} sums a man`, async () => {
      const x = await readOf(seed, true);
      const print = told(seed, x, "the keeping given");
      console.log(`MEASURED B3739 ${print}`);
      for (const m of MEN)
        expect(
          x.sums[m],
          `${m}'s head is read by the game itself`,
        ).toBeGreaterThan(100);
      expect(x.mostAStep, print).toBeLessThanOrEqual(STEP_CAP);
      expect(x.twice.length, print).toBe(0);
    }, 900_000);

    it(`night.first seed ${seed}, ${TICKS} ticks: the night with the keeping is the night without it, to the last bit of every sum and of the world`, async () => {
      const kept = await readOf(seed, true);
      const today = await readOf(seed, false);
      let other = 0;
      let missing = 0;
      for (const [k, out] of kept.first) {
        const was = today.first.get(k);
        if (was === undefined) missing++;
        else if (was !== out) other++;
      }
      const print = `${told(seed, today, "as the game's lines stand (no keeping)")}. The kept night: ${kept.first.size} sums, ${other} other than today's first sum of that tick, ${missing} of a tick today's night did not sum; the world's bytes after tick ${kept.ticks} ${kept.bytes === today.bytes ? "the same" : "OTHER"} (sha256 ${kept.bytes.slice(0, 12)} / ${today.bytes.slice(0, 12)})`;
      console.log(`MEASURED B3739 ${print}`);
      expect(today.twiceSame, print).toBe(today.twice.length);
      expect(other, print).toBe(0);
      expect(missing, print).toBe(0);
      expect(kept.ticks, print).toBe(today.ticks);
      expect(kept.bytes, print).toBe(today.bytes);
    }, 900_000);
  }
});
