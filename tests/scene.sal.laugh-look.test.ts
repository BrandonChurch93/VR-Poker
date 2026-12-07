// B2673: WHILE A LAUGH ROW OF SAL'S SOUNDS, HIS LOOK STANDS ON NOTHING THE WANDER PICKS FROM THE TABLE.
//
// The ruling: while a laugh row sounds, the idle-look wander picks nothing that lies on the table (cards,
// pot, glass; the wander's list in src/scenes/sal/puppet/system.ts also has "table", where it has no
// cards). The look holds where it stood at the row's start if that is a face; otherwise it goes to the
// one who spoke the line before, or to You.
//
// A GUARD, NOT A ROW SEEN FAILING. On the scratch's ff5c27d6 this file passes as written (MEASURED Dec 7,
// 2026, by this file's own run). The trace that showed Sal's look on "pot" at tick 92 of F1.03 (seed
// 1988) is that of a take made in Node with SILENT LENGTHS: there the state's row is 44 ticks long
// (ticks 4 to 47; with the list read, 4 to 535), while the row's face file (public/faces/F1.03.json) and its beats (laughbeats.json,
// `end` 533) last 533 ticks; the wander fires at tick 92 on a man whose row is over. On the page, and
// here, THE LIST IS READ (src/sound/testing/listread.ts): the row lasts its voice file's length, the
// men's rule `saidToOf` (src/scenes/men/saidto.ts) gives a row with no `to` a face, and the look is held
// to the row's last tick. This file keeps that so: it reads the list and fails when it is not read.
//
// B2680 (4): THE ROW'S LENGTH IN THE STATE AND ITS FACE FILE'S LENGTH. The fault lies in how a take is
// made: a take with no list read ends F1.03's row in the state at tick 48 (`lineUntil` 48, `lineSince`
// 0) while its face file is 534 frames at 60 a second, 533 ticks. The row `lengths` below fails when the
// two are more than 2 ticks apart in the take a face is drawn from. Seen failing with this file's list
// read taken out (485, 163 and 428 ticks apart on F1.03, C6.21, F1.33); with the list read, 0 apart on
// all three. The same measure on a silent-lengths take, made here before the list is read, is printed
// with no bar on it: that night is Node's old night and this file does not say how long it must be.
//
// WHAT IS NOT IN THIS FILE: a look on "deck" under an action of his hands that has its own look (the
// shuffle, squaring the deck). Those ticks are counted and printed, with no bar on them: the ruling names
// the wander, and the deck is not in the wander's list.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readPerformance } from "../src/faces/performance";
import { LIST_READ, readTheList, type ListRead } from "../src/sound/testing/listread";

interface BeatRow {
  silent: boolean;
  kind: string;
  beats: number[];
  end: number;
}
const TABLE = JSON.parse(readFileSync(resolve("src/scenes/men/laughbeats.json"), "utf8")) as { rows: Record<string, BeatRow> };

/** What the wander can pick that lies on the table (system.ts: `[cards | table, "pot", "You", ..., "glass"]`). */
const ON_THE_TABLE = new Set(["cards", "table", "pot", "glass"]);
const FACES = new Set(["You", "Sal", "Vince", "Donnie"]);

/** Test Talk's three rows of tests/faces.seat-head-turn.test.ts: the row and the man who says it. */
const TALK_ROWS = [
  ["F1.03", "Sal"],
  ["C6.21", "Vince"],
  ["F1.33", "Donnie"],
] as const;
/** B2680 (4): more than this many ticks between the state's row and its face file fails. */
const APART_MOST = 2;

interface Lengths {
  line: string;
  /** `lineUntil - lineSince` of the man's state on a tick the row is his; -1: the row is never his in the take. */
  state: number;
  /** The face file's length in ticks: its last frame's tick. */
  file: number;
  apart: number;
  said: string;
}

/** How long the row lasts in the take's state, and how long its face file is, in ticks. */
const lengthsOf = (line: string, man: "Sal" | "Vince" | "Donnie", seed: number): Lengths => {
  const perf = readPerformance(JSON.parse(readFileSync(resolve(`public/faces/${line}.json`), "utf8")))!;
  const file = Math.ceil(((perf.frames - 1) * config.clock.tickHz) / perf.hz);
  const take = makeWorldTake({ preset: "night.first", seed, line, captions: false });
  let state = -1;
  let since = -1;
  let until = -1;
  for (let t = 0; t <= file + 120 && state < 0; t++) {
    const s = worldAt(take, t).men[man];
    if (s.lineId !== line) continue;
    since = s.lineSince;
    until = s.lineUntil;
    state = until - since;
  }
  const apart = state < 0 ? Number.POSITIVE_INFINITY : Math.abs(state - file);
  return { line, state, file, apart, said: `${line} (${man}): the state's row ${since} to ${until}, ${state} ticks; its face file ${perf.frames} frames at ${perf.hz}, ${file} ticks; ${apart} apart` };
};

describe("B2673: Sal's look while a laugh row of his sounds (the list read)", () => {
  let read: ListRead;
  /** B2680 (4): the same measure on a take with silent lengths, made before the list is read. Printed, no bar. */
  let silent: Lengths[] = [];

  beforeAll(async () => {
    silent = TALK_ROWS.map(([line, man]) => lengthsOf(line, man, 1988));
    read = await readTheList();
    console.log(read.said);
  });

  it(`B2680 (4) lengths: in the take a face is drawn from, a spoken row lasts in the state as long as its face file, ${APART_MOST} ticks apart at most`, () => {
    for (const l of silent) console.log(`B2680 (4) silent lengths (no bar): ${l.said}`);
    const now = TALK_ROWS.map(([line, man]) => lengthsOf(line, man, 1988));
    for (const l of now) console.log(`B2680 (4) ${read.timed}: ${l.said}`);
    for (const l of now) {
      expect(l.state, `${l.line} is the man's row in the take`).toBeGreaterThanOrEqual(0);
      expect(l.apart, l.said).toBeLessThanOrEqual(APART_MOST);
    }
  });

  it("the list is read, and F1.03 lasts its voice file's length", () => {
    expect(read.timed).toBe(LIST_READ);
    expect(TABLE.rows["F1.03"], "F1.03 is a row of the beats' table").toBeTruthy();
  });

  for (const seed of [1988, 2, 1987, 3]) {
    it(`Test Talk take of F1.03, seed ${seed}: on every tick the row sounds, and to the last tick of its beats, Sal's look is on a face`, () => {
      const row = TABLE.rows["F1.03"];
      const take = makeWorldTake({ preset: "night.first", seed, line: "F1.03", captions: false });
      let first = -1;
      let last = -1;
      let sounding = 0;
      const offFace: string[] = [];
      const onTable: string[] = [];
      for (let t = 0; t <= row.end + 120; t++) {
        const s = worldAt(take, t).men.Sal;
        if (s.lineId !== "F1.03") continue;
        if (first < 0) first = t;
        last = t;
        sounding++;
        const look = String(s.lookAt);
        if (ON_THE_TABLE.has(look)) onTable.push(`tick ${t} look ${look}`);
        if (!FACES.has(look)) offFace.push(`tick ${t} look ${look}`);
      }
      console.log(`B2673 F1.03 seed ${seed}: the row sounds ticks ${first} to ${last} (${sounding} ticks; beats' end ${row.end}); look on the table ${onTable.length}; look off a face ${offFace.length}`);
      expect(first, "the row begins in the take").toBeGreaterThanOrEqual(0);
      // The row is as long as its beats: the face does not laugh on after the state's row is over.
      expect(last - first, `the row lasts ${last - first} ticks from its first; its beats end at ${row.end}`).toBeGreaterThanOrEqual(row.beats[row.beats.length - 1]);
      expect(onTable, onTable.slice(0, 4).join(" | ")).toHaveLength(0);
      expect(offFace, offFace.slice(0, 4).join(" | ")).toHaveLength(0);
    });
  }

  for (const seed of [2, 1987, 3]) {
    it(`whole night, seed ${seed}: on no tick of a sounding laugh row of Sal's does his look stand on cards, table, pot or glass`, () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      const rows = new Set<string>();
      let ticks = 0;
      let deck = 0;
      const deckBy = new Map<string, number>();
      const onTable: string[] = [];
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const s = world.men.Sal;
        if (s.lineId === null || !TABLE.rows[s.lineId]) continue;
        rows.add(`${s.lineId}@${s.lineSince}`);
        ticks++;
        const look = String(s.lookAt);
        if (ON_THE_TABLE.has(look)) onTable.push(`tick ${world.tick} row ${s.lineId} since ${s.lineSince} look ${look} since ${s.lookSince} action ${s.action}`);
        if (look === "deck") {
          deck++;
          const key = `${s.lineId} under ${s.action}`;
          deckBy.set(key, (deckBy.get(key) ?? 0) + 1);
        }
      }
      console.log(
        `B2673 night seed ${seed}: ${rows.size} laugh rows of Sal's said, ${ticks} ticks; look on cards, table, pot or glass ${onTable.length}; on the deck ${deck} (no bar)` +
          (deck ? `: ${[...deckBy.entries()].map(([k, n]) => `${k} ${n}`).join("; ")}` : ""),
      );
      expect(world.game.over, "the night ends").toBe(true);
      expect(rows.size, "the night says a laugh row of Sal's").toBeGreaterThan(0);
      expect(onTable, onTable.slice(0, 4).join(" | ")).toHaveLength(0);
    }, 240_000);
  }
});
