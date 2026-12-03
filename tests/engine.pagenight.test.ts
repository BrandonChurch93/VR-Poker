// THE PAGE'S NIGHT, WITH THE STREET ON (the lead's ruling of Dec 2, 2026, 7:34 PM MT; the manager's M100).
// Every other test of a whole night steps it with SILENT LENGTHS: no list of sounds is read, so a voiced line
// lasts what its words give. The page reads the sound's list before the night starts (src/main.ts lines 263
// to 264: `sound.prepareList()`, then the word times), so on the page a voiced line lasts its file's length,
// and the night is another night: other ticks, and a siren may start in another hand. This file plays THAT
// night in Node, THE LIST READ, the street on as the room has it, for seeds 2, 3 and 1987, and holds:
//   (1) the three last ticks, the hands and the chained hash of each night;
//   (2) the siren's four rules on that night (kit/addenda/014, section 3.7): no line of level 3 or 4 but
//       D1.m15's starts inside a quiet; no line is cut by a siren; no hand has two exchanges; D1.m15 is said
//       at most once a night, inside the quiet of a siren that started in the middle of the night;
//   (3) how many sirens each night has, and the ticks each is due and starts.
// The rules are read as tests/room.street.nights.test.ts reads them (the room's, silent lengths); the night is
// stepped by src/capture/testing/sirens.ts with no siren of its own, so the room asks for each one.
//
// HOW THE LIST IS READ HERE. `readTheListAsThePage` below stands in for the page's fetch with a read of
// `public/<address>` from disk, calls `sound.prepareList()` and then loads the word times as main.ts does.
// THE ONE FUNCTION FOR THIS WILL LIVE IN `src/sound/testing/` (the lead's ruling of 7:48 PM MT: the list's
// address and shape are the sound's; the sound engine's ninth owner builds it). When that is on this branch,
// these few lines go and this file keeps only the call.
import { beforeAll, describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { config } from "../src/core/config";
import { SIREN_LINES, sirenNight, sirenSpanOfTheList, wordsOfSirens, type SirenNight } from "../src/capture/testing/sirens";
import { wordTimesList } from "../src/capture/wordtimes";
import { sirenHands } from "../src/scenes/room";
import { sound } from "../src/sound";
import { useWordTimes } from "../src/talk/captions";
import { LINE, MOMENT } from "../src/talk/data";
import { TUNING } from "../src/talk/tuning";

const hz = config.clock.tickHz;
const phases = config.game.phases;
const LONG = 600_000;

/** Stands in for the page's fetch, then reads the list and the word times as src/main.ts lines 263 to 264 do in a capture. */
const readTheListAsThePage = async (): Promise<{ items: number; wordRows: number; wordKept: number }> => {
  (globalThis as { fetch?: unknown }).fetch = async (url: string) => {
    const b = readFileSync(`public/${url}`);
    return { ok: true, headers: { get: () => "application/json" }, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
  };
  const list = await sound.prepareList();
  const words = useWordTimes(wordTimesList(LINE.keys(), (lineId) => sound.lineTiming(lineId)));
  return { items: list ? Object.keys(list.items).length : 0, wordRows: words.rows, wordKept: words.kept };
};

/** MEASURED Dec 2, 2026, the list read, the street on. `silentLastTick`: the same night with silent lengths (tests/men.rowswhole.test.ts). */
const PAGE: Record<number, { lastTick: number; hands: number; chain: string; silentLastTick: number; sirens: { due: number; start: number; hand: number }[] }> = {
  2: { lastTick: 68427, hands: 13, chain: "8043e1bebcdcf7a4", silentLastTick: 67079, sirens: [{ due: 27231, start: 32044, hand: 6 }, { due: 66986, start: 67800, hand: 13 }] },
  3: { lastTick: 97825, hands: 18, chain: "5e9677a0ff945b4e", silentLastTick: 96875, sirens: [{ due: 22049, start: 22121, hand: 5 }, { due: 65863, start: 65935, hand: 13 }] },
  1987: { lastTick: 115189, hands: 23, chain: "eb7e20996460b0e4", silentLastTick: 113921, sirens: [{ due: 28840, start: 38722, hand: 8 }, { due: 75910, start: 75982, hand: 15 }] },
};
const SEEDS = [2, 3, 1987] as const;

let read = { items: 0, wordRows: 0, wordKept: 0 };
const nights = new Map<number, SirenNight>();
const nightOf = (seed: number): SirenNight => {
  if (!nights.has(seed)) nights.set(seed, sirenNight(seed, [], sirenSpanOfTheList()));
  return nights.get(seed) as SirenNight;
};
const quietEnd = (n: SirenNight, i: number): number => n.sirens[i].quietEndTick ?? n.lastTick + 1;
const quietAt = (n: SirenNight, tick: number): number => n.sirens.findIndex((s, i) => tick >= s.startTick && tick < quietEnd(n, i));
const isExchange = (m: string) => /^(D1|E4|E8)\./.test(m) || m === "E5.m03" || MOMENT.get(m)?.block === "D2";

describe("the page's night (the list read) with the street on, seeds 2, 3 and 1987", () => {
  beforeAll(async () => {
    read = await readTheListAsThePage();
  });

  test("the list is read as the page reads it, and the three nights end on the ticks measured", { timeout: LONG }, () => {
    expect(read.items, "the sound's list has items").toBeGreaterThan(0);
    expect(read.wordKept, "word times are loaded").toBeGreaterThan(0);
    console.log(`MEASURED the list read: ${read.items} items; word times on ${read.wordRows} rows, ${read.wordKept} kept`);
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      for (const line of wordsOfSirens(n)) console.log(`MEASURED the list read, the street on: ${line}`);
      expect(n.lastTick, `seed ${seed}: the last tick, the list read`).toBe(PAGE[seed].lastTick);
      expect(n.hands, `seed ${seed}: hands`).toBe(PAGE[seed].hands);
      expect(n.chain.slice(0, 16), `seed ${seed}: the chained sha256 of world.game and world.talk, the list read`).toBe(PAGE[seed].chain);
      // The list is what makes this night: it is not the night of silent lengths.
      expect(n.lastTick, `seed ${seed}: not the night of silent lengths`).not.toBe(PAGE[seed].silentLastTick);
    }
  });

  test("how many sirens each night has, and the ticks each is due and starts", () => {
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      const due = sirenHands(seed, phases);
      const reached = due.filter((h) => h <= n.hands);
      expect(n.sirens.length, `seed ${seed}: sirens due from hands ${due.join(", ")}, the night has ${n.hands} hands`).toBe(reached.length);
      expect(n.sirens.map((s) => ({ due: s.dueTick, start: s.startTick, hand: s.hand })), `seed ${seed}: the sirens, the list read`).toEqual(PAGE[seed].sirens);
      n.sirens.forEach((s, i) => {
        expect(s.hand, `seed ${seed}, siren ${i + 1}: it starts in the hand it is due from or a later one`).toBeGreaterThanOrEqual(reached[i]);
        expect(s.startTick).toBeGreaterThanOrEqual(s.dueTick);
      });
    }
  });

  test("1. no line of level 3 or 4 but D1.m15's starts inside a quiet", () => {
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      let inQuiet = 0;
      for (const l of n.lines) {
        const q = quietAt(n, l.startTick);
        if (q < 0) continue;
        inQuiet++;
        if (l.level >= 3) expect(SIREN_LINES.includes(l.lineId), `seed ${seed}: ${l.lineId} (${l.momentId}, level ${l.level}) started at tick ${l.startTick} inside the quiet of the siren of tick ${n.sirens[q].startTick}`).toBe(true);
      }
      const held = n.sirens.flatMap((s) => s.held);
      const longest = held.reduce((a, h) => Math.max(a, h.untilTick - h.fromTick), 0);
      console.log(`MEASURED the list read, rule 1, seed ${seed}: ${n.sirens.length} quiet(s); ${inQuiet} lines started inside one; ${held.length} start(s) of level 3 or 4 held back, the longest ${(longest / hz).toFixed(1)} s`);
    }
  });

  test("2. no line is cut by a siren: none is being said on the tick one starts", () => {
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      n.saidAtStart.forEach((said, i) => expect(said, `seed ${seed}: being said when the siren of tick ${n.sirens[i].startTick} started`).toEqual([]));
      for (const s of n.sirens) expect(n.lines.filter((l) => l.cutTick === s.startTick && l.startTick < s.startTick).map((l) => l.lineId), `seed ${seed}`).toEqual([]);
    }
  });

  test("3. no hand has two exchanges (D1.m15 is its hand's one)", () => {
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      const first = new Map<string, number>();
      for (const l of n.lines) if (l.momentId && isExchange(l.momentId) && !first.has(l.momentId)) first.set(l.momentId, l.hand);
      const hands = new Map<number, string[]>();
      for (const [m, h] of first) hands.set(h, [...(hands.get(h) ?? []), m]);
      for (const [h, ms] of hands) expect(ms.length, `seed ${seed}, hand ${h}: ${ms.join(", ")}`).toBe(1);
      console.log(`MEASURED the list read, rule 3, seed ${seed}: ${n.hands} hands; ${hands.size} have an exchange or story that started in them, each exactly one`);
    }
  });

  test("4. D1.m15 is said at most once a night, inside the quiet of a siren that started in the middle of the night", () => {
    for (const seed of SEEDS) {
      const n = nightOf(seed);
      for (const id of SIREN_LINES) expect(n.lines.filter((l) => l.lineId === id).length, `seed ${seed}: ${id}`).toBeLessThanOrEqual(1);
      const after: string[] = [];
      for (const l of n.lines.filter((x) => SIREN_LINES.includes(x.lineId))) {
        const q = quietAt(n, l.startTick);
        expect(q, `seed ${seed}: ${l.lineId} at tick ${l.startTick} is inside a siren's quiet`).toBeGreaterThanOrEqual(0);
        expect(n.sirens[q].setOff && n.sirens[q].phase === "middle", `seed ${seed}: ${l.lineId} is said to a siren that started in the middle of the night`).toBe(true);
        if (l.lineId === SIREN_LINES[0]) expect(l.startTick - n.sirens[q].startTick).toBeGreaterThanOrEqual(Math.round(TUNING.sirenFallSeconds * hz) + Math.round(0.75 * hz));
        after.push(`${l.lineId} ${l.speaker} ${((l.startTick - n.sirens[q].startTick) / hz).toFixed(2)} s after the start${l.cutTick !== null ? " (cut)" : ""}`);
      }
      expect(n.sirens.filter((s) => s.saidTick !== null).length, `seed ${seed}: sirens to which D1.m15 was said`).toBeLessThanOrEqual(1);
      console.log(`MEASURED the list read, rule 4, seed ${seed}: D1.m15 ${after.length ? after.join("; ") : "not said"}`);
    }
  });
});
