/**
 * What the search of a free place is handed for one laid thing (src/scenes/table/queries.ts, placeNear, to
 * letgo.ts, freeBesideStanding, `laidAt`): one function and one kind of thing, whoever asks.
 *
 * Why it is held (MEASURED Dec 7, 2026, V8's own trace, --trace-opt --trace-deopt, on the warm pass with the
 * at-home marks already mended): the engine makes `lack` (letgo.ts) fast for the function and the kind of
 * thing it has met, and throws that fast code away the first time another is handed in. placeNear handed in
 * two functions written at two places (the thing written at each place the search asks; the ranking card as
 * it lies at its own place) and two copies of the thing made at two places, which the engine held for two
 * kinds. The throws read: "wrong feedback cell" in lack, 1 of 15 reads; with one function and still two
 * copies, "wrong map" where lack reads the laid thing's kind, 2 of 45 reads. In each of those reads the throw
 * came late in the set-up, lack was slow when the set-up ended, and the seventeenth row of
 * tests/table.steady-alloc.test.ts read 0.95 to 1.02 MB against its bar of 0.28.
 *
 * The row: one pass of the warm calls made again on a night (warm.ts: six things, one in a hand at a time,
 * four places, two rooms; the fan is not among them, and its cards are another asking). Every asking of
 * freeBesideStanding in the pass is taken as it is made, and after the pass each function handed in is asked
 * once for its laid thing at the place asked of. Held: the functions are of one text, and the laid things
 * are of one kind to the engine (V8's %HaveSameMap, read with --allow-natives-syntax set for that reading
 * and unset after it). Both kinds of asking must be among them (the count counts).
 * Headset: UNKNOWN; the kinds are V8's of this Node.
 */
import v8 from "node:v8";
import { describe, expect, it, vi } from "vitest";
import type { Thing } from "../src/core/world";

type LaidAt = (at: [number, number], asked: boolean) => Thing[] | null;
const handed = vi.hoisted(() => [] as { laidAt: LaidAt; at: [number, number] }[]);

vi.mock("../src/scenes/table/letgo", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/scenes/table/letgo")>();
  return {
    ...real,
    freeBesideStanding: (...args: Parameters<typeof real.freeBesideStanding>) => {
      const got = real.freeBesideStanding(...args);
      handed.push({ laidAt: args[2] as LaidAt, at: [args[3][0], args[3][1]] });
      return got;
    },
  };
});

import { startNight } from "../src/capture/worldtake";
import { warmCallsAgain } from "../src/scenes/table/warm";

const SEED = 2;

describe("what the search of a free place is handed for one laid thing (queries.ts, placeNear)", () => {
  it(`night.first of seed ${SEED}, one pass of the warm calls made again: every asking hands in one function of one text, and the laid things are of one kind to the engine`, () => {
    const night = startNight({ preset: "night.first", seed: SEED, autoplay: true, mode: "capture" });
    const again = warmCallsAgain(night.engine.world.things, night.engine.ctx.clock);
    handed.length = 0;
    const asked = again();
    const askings = handed.slice();
    /** Asked away from the asked place, the ranking card as it lies at its own place is not read (null); a thing written at each place is. */
    const fixed = askings.filter((h) => h.laidAt(h.at, false) === null).length;
    const laid = askings.map((h) => h.laidAt(h.at, true)![0]!);
    const texts = new Set(askings.map((h) => String(h.laidAt)));
    v8.setFlagsFromString("--allow-natives-syntax");
    const sameKind = new Function("a", "b", "return %HaveSameMap(a, b)") as (a: object, b: object) => boolean;
    v8.setFlagsFromString("--no-allow-natives-syntax");
    const kinds: Thing[] = [];
    for (const t of laid) if (!kinds.some((k) => sameKind(k, t))) kinds.push(t);
    console.log(`MEASURED night.first, seed ${SEED}, one pass of the warm calls made again: ${asked} free-place calls, ${askings.length} askings of freeBesideStanding, ${fixed} of them of a thing as it lies at its own place and ${askings.length - fixed} of a thing written at each place; the functions handed in are of ${texts.size} text${texts.size === 1 ? "" : "s"}, the laid things of ${kinds.length} kind${kinds.length === 1 ? "" : "s"} to the engine (${kinds.map((k) => k.kind).join(", ")}). Headset: UNKNOWN.`);
    expect(asked, "free-place calls in the pass (6 things, 4 places, 2 rooms)").toBe(48);
    expect(fixed, "askings of a thing as it lies at its own place (the count counts)").toBeGreaterThanOrEqual(1);
    expect(askings.length - fixed, "askings of a thing written at each place (the count counts)").toBeGreaterThanOrEqual(asked);
    expect(sameKind(laid[0]!, { other: 1 }), "the reading tells two kinds apart (the count counts)").toBe(false);
    expect(texts.size, "texts of the functions handed in").toBe(1);
    expect(kinds.length, "kinds of laid thing to the engine").toBe(1);
  });
});
