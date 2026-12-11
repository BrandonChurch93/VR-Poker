// THE READER'S MEMORY EMPTIED (the lead's B6189 (3), Dec 11, 2026: "the reader may hold memory between calls only if
// a row proves the same answers with the memory emptied before each call over a whole night's askings"; "The four
// fields may stay out of the key on the strength of the new row, which stays in the suite").
//
// The reader is the sum of Vince's and of Donnie's drawn head that the game itself calls
// (src/scenes/men/headsum.ts through each man's built/headdrawn.ts). With the walk kept (src/scenes/men/walkkept.ts)
// it holds a store of walks between calls. Here one whole night (night.first, seed 2, stepped a tick at a time to
// the game's end, nothing reading the heads but the game's own systems) is run twice: with the memory as it is, and
// with every store of walks emptied before each asking. Every answer of the second night must be the answer of the
// first, asking for asking, each number to the last bit.
//
// HOW THE MEMORY IS REACHED: src/scenes/men/walkkept is mocked so that `makeWalkKept` gives the real store and notes
// it; "emptied" is the real store's own `clear()`. No source file has a door for this file. The two small tables of
// numbers for keys (`walkIdOf`, `walkObjId`) hold no answer and are not emptied.
// NOT HELD HERE: the drawers' stores (the men's built/man.ts); one night, one seed.
// A CORRECTNESS ROW: no pace bar leans on it. Its clock is its own, 300 s; it says nothing of what a sum costs.
// Ticks are stepped; nothing waits on wall time.
import { describe, expect, it, vi } from "vitest";
const K = vi.hoisted(() => ({
  stores: [] as { clear(): void }[],
  empty: false,
  taken: 0,
  out: [] as string[],
}));
vi.mock("../src/scenes/men/walkkept", async (original) => {
  const real = await original<typeof import("../src/scenes/men/walkkept")>();
  return {
    ...real,
    makeWalkKept: () => {
      const store = real.makeWalkKept();
      K.stores.push(store);
      return {
        from: (key: string, most: number) => {
          const stood = store.from(key, most);
          if (stood) K.taken += 1;
          return stood;
        },
        keep: store.keep,
        clear: store.clear,
      };
    },
  };
});
/** An asking of a head: the stores emptied first where the night says so; the answer noted with every number written exactly. */
const asked = vi.hoisted(() => (who: string, f: (...a: never[]) => unknown, k: { stores: { clear(): void }[]; empty: boolean; out: string[] }) => (...a: never[]) => {
  if (k.empty) for (const s of k.stores) s.clear();
  const r = f(...a);
  k.out.push(`${who}:${JSON.stringify(r, (_n, x: unknown) => (typeof x === "number" ? (Object.is(x, -0) ? "-0" : Number.isFinite(x) ? x : String(x)) : x))}`);
  return r;
});
vi.mock("../src/scenes/vince/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/vince/built/headdrawn")>();
  return { ...real, headDrawnAt: asked("Vince at", real.headDrawnAt as never, K), headDrawnNextAt: asked("Vince next", real.headDrawnNextAt as never, K) };
});
vi.mock("../src/scenes/donnie/built/headdrawn", async (original) => {
  const real = await original<typeof import("../src/scenes/donnie/built/headdrawn")>();
  return { ...real, headDrawnAt: asked("Donnie at", real.headDrawnAt as never, K), headDrawnNextAt: asked("Donnie next", real.headDrawnNextAt as never, K) };
});
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 2;
const TICKS_MOST = 400_000;
interface Night { ticks: number; over: boolean; out: string[]; taken: number; stores: number }
/** One whole night, stepped a tick at a time with nothing reading the heads but the game's own systems. */
const nightOf = async (empty: boolean): Promise<Night> => {
  await readTheList();
  for (const s of K.stores) s.clear();
  K.empty = empty;
  K.out = [];
  K.taken = 0;
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  const world = (): World => night.engine.world as World;
  while (!world().game.over && world().tick < TICKS_MOST) night.engine.step(1);
  K.empty = false;
  return { ticks: world().tick, over: world().game.over, out: K.out, taken: K.taken, stores: K.stores.length };
};
interface Read { kept: Night; emptied: Night; differ: number; first: string }
let made: Promise<Read> | null = null;
const readOf = (): Promise<Read> => {
  made ??= (async (): Promise<Read> => {
    const kept = await nightOf(false);
    const emptied = await nightOf(true);
    let differ = 0;
    let first = "";
    const n = Math.max(kept.out.length, emptied.out.length);
    for (let i = 0; i < n; i++) {
      if (kept.out[i] === emptied.out[i]) continue;
      differ += 1;
      if (!first) first = `asking ${i + 1}: ${kept.out[i] ?? "none"} with the memory, ${emptied.out[i] ?? "none"} with it emptied`;
    }
    console.log(`MEASURED night.first seed ${SEED}, to the game's end (${kept.ticks} ticks; over ${kept.over}), the game's own readers alone, ${kept.stores} stores of walks: ${kept.out.length} askings of Vince's and Donnie's head with the memory as it is (a kept walk taken up ${kept.taken} times), ${emptied.out.length} with every store emptied before each asking (${emptied.ticks} ticks; a walk kept inside the one asking taken up ${emptied.taken} times); answers that differ: ${differ}${first ? ` (the first: ${first})` : ""}`);
    return { kept, emptied, differ, first };
  })();
  return made;
};

describe("B6189 (3): the reader of Vince's and of Donnie's drawn head gives the same answers with its memory emptied before each asking", () => {
  it(`night.first seed ${SEED}, a whole night to the game's end, twice: every answer with the stores of walks emptied before each asking is the answer with the memory as it is`, async () => {
    const x = await readOf();
    expect(`${x.differ} of ${x.kept.out.length} askings differ${x.first ? `: ${x.first}` : ""}`).toBe(`0 of ${x.emptied.out.length} askings differ`);
  }, 300000);
  it("the asking is a real one: both nights end, the reader is asked through the whole of each, and with the memory a kept walk is taken up", async () => {
    const x = await readOf();
    expect([x.kept.over, x.emptied.over]).toEqual([true, true]);
    expect(x.emptied.ticks).toBe(x.kept.ticks);
    expect(x.kept.out.length).toBeGreaterThan(1000);
    expect(x.kept.stores).toBeGreaterThan(1);
    expect(x.kept.taken).toBeGreaterThan(0);
    expect(x.kept.taken).toBeGreaterThan(x.emptied.taken);
  }, 300000);
});
