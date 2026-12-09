// A SOUND "UNDER THE LINE" ENDS NO LATER THAN ITS LINE (the lead's B4741 and B4759, Dec 9, 2026).
//
// The lead's words (B4741): "A cue laid under a line begins at the earlier of two ticks: the line's share
// underLineAt (0.5, as today), or the tick that lets the cue end with the line (the line's ticks less the cue's
// ticks in the talk). So D2.r02 begins at 82 for 93, D2.r01 at 83 for 93, D2.r04 stays at 59. No row of the list
// is moved, no man's next row is held". And (B4759 (2)): "a cue under a line never begins before a quarter of the
// line (0.25). With that floor a cue of up to 0.75 of its line still ends with it; today's greatest is 0.667 (the
// silent lengths), which begins at a third: taken as it is. One row more in the same commit: no cue of the script
// is over 0.75 of its line, by the list's lengths and by the silent lengths; if a later cue breaks it, the row is
// red and comes to me."
//
// Why: a man's own sound under another man's line is left out of the floor (src/talk/engine.ts), so his next row
// may begin on the tick the line ends. Laid at half the line, Sal's D2.r02 (104 ticks) ran 11 ticks past Donnie's
// D2.33 (186 ticks) and Vince's D2.r01 (102) 10 ticks past Sal's D2.02 (185): for those ticks two rows of one man
// stood in the talk at once (the men's builder's print of Dec 8, 2026: tests/men.linewait, seed 3, row A4.03).
//
// What is read. Rows 1 and 2, each twice (the list's lengths; silent lengths, a row said before its file is in):
// the talk alone on paper nights (src/talk/paper-night.ts; no picture, no sound, no wall time), each night
// starting with what the one before left in memory, as tests/talk-rules plays them. Every sound said "under the
// line" is set against the row of its own moment said just before it: the tick of that line it begins on, and by
// how many ticks it ends after it. The bar of row 1 is the lead's and not a number of this file: 0 ticks after.
// Row 3, the script alone, no night: every row script/moments.json lays "under the line" against the entry it is
// laid under, by both kinds of length. Its share is 1 less the floor (TUNING.underLineNotBefore), not a second
// number.
//
// SEEN RED before the change, Dec 9, 2026, 36 paper nights: on the sound's tip 621df828 by a scratch probe, and
// on the unread top 81f566f0 by this file's row 1 (the print is in the commit's message). With the list's
// lengths "seed 1: D2.r02 ends 11 ticks after D2.33", "seed 2: D2.r01 ends 10 ticks after D2.02", ...; with
// silent lengths "seed 1: D2.r01 ends 12 ticks after D2.02", "seed 1: D2.r04 ends 12 ticks after D2.78", ...
//
// Nothing here waits on wall time. Nothing random: the seeds are named.
import { readFileSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { silentSeconds } from "../src/talk";
import { MOMENTS } from "../src/talk/data";
import { firstNightMemory, type Said, type TalkMemory } from "../src/talk/facts";
import { playPaperNight } from "../src/talk/paper-night";
import { TUNING } from "../src/talk/tuning";

vi.setConfig({ testTimeout: 600000 });

const hz = config.clock.tickHz;
const fromList = lineSecondsFrom(readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest);
const voice = (s: Said) => s.what === "line" || s.what === "sound" || s.what === "cue";
const SEEDS = Array.from({ length: 36 }, (_, i) => i + 1);
/** The first tick of a line a sound under it may begin on: never before this share of the line (B4759 (2)). */
const floorOf = (lineTicks: number) => Math.ceil(lineTicks * TUNING.underLineNotBefore);
const shareOf = (lineTicks: number) => Math.round(lineTicks * TUNING.underLineAt);

/** Every row the script lays "under the line", with the entry of its moment it is laid under. */
const WRITTEN = MOMENTS.flatMap((m) =>
  m.entries.flatMap((e, i) => {
    if (e.lands !== "under the line") return [];
    let k = i - 1;
    while (k >= 0 && m.entries[k].lands === "under the line") k--;
    return [{ cue: e.id, line: k >= 0 ? m.entries[k].id : null, moment: m.id }];
  }),
);

interface Under {
  seed: number;
  cue: string;
  line: string;
  /** The line's ticks, the sound's ticks, the tick of the line the sound begins on, the ticks it ends after the line. */
  lineTicks: number;
  cueTicks: number;
  at: number;
  after: number;
}

const read = (lineSeconds: ((id: string) => number | undefined) | undefined): Under[] => {
  const out: Under[] = [];
  let memory: TalkMemory = firstNightMemory();
  for (const seed of SEEDS) {
    const n = playPaperNight({ seed, hands: 20, memory, foolingPerMinute: seed % 3 === 0 ? 0.5 : 4, ending: (["bust", "leaves", "keeps_keys"] as const)[seed % 3], lineSeconds });
    memory = n.memory;
    const v = n.said.filter(voice);
    v.forEach((s, i) => {
      if (s.lands !== "under the line") return;
      let line: Said | undefined;
      for (let k = i - 1; k >= 0 && !line; k--) if (v[k].moment === s.moment && v[k].lands !== "under the line") line = v[k];
      expect(line, `seed ${seed}: ${s.lineId} is said under the line and no row of ${s.moment} is said before it`).toBeDefined();
      const l = line as Said;
      out.push({ seed, cue: s.lineId as string, line: l.lineId as string, lineTicks: l.endTick - l.tick, cueTicks: s.endTick - s.tick, at: s.tick - l.tick, after: s.endTick - l.endTick });
    });
  }
  return out;
};

const kinds = (rows: Under[]) => {
  const count = new Map<string, number>();
  for (const r of rows) {
    const k = `${r.cue} under ${r.line}: line ${r.lineTicks} ticks, sound ${r.cueTicks}, begins on tick ${r.at} of it, ends ${r.after} ticks after it; sound over line ${(r.cueTicks / r.lineTicks).toFixed(3)}`;
    count.set(k, (count.get(k) ?? 0) + 1);
  }
  return [...count].map(([k, c]) => `${c} times: ${k}`).sort();
};

const LENGTHS: { name: string; lineSeconds: ((id: string) => number | undefined) | undefined }[] = [
  { name: "the list's lengths", lineSeconds: fromList },
  { name: "silent lengths", lineSeconds: undefined },
];

describe.each(LENGTHS)("a sound under the line on 36 paper nights, $name (B4741)", ({ name, lineSeconds }) => {
  const rows = read(lineSeconds);

  test("no sound under a line ends after its line, and each begins inside it", () => {
    console.log(`${name}, ${SEEDS.length} paper nights:\n${kinds(rows).join("\n")}`);
    // Not an empty check: every row the script lays under a line is said on these nights, under its own line.
    expect([...new Set(rows.map((r) => `${r.cue} under ${r.line}`))].sort()).toEqual(WRITTEN.map((w) => `${w.cue} under ${w.line}`).sort());
    expect(rows.filter((r) => r.after > 0).map((r) => `seed ${r.seed}: ${r.cue} ends ${r.after} ticks after ${r.line}`)).toEqual([]);
    expect(rows.filter((r) => r.at < 0 || r.at >= r.lineTicks).map((r) => `seed ${r.seed}: ${r.cue} begins on tick ${r.at} of ${r.line} (${r.lineTicks} ticks)`)).toEqual([]);
  });

  test("it begins on the earlier of two ticks, the line's share or the tick that lets it end with the line, and never before a quarter of the line", () => {
    for (const r of rows) {
      const at = `seed ${r.seed}: ${r.cue} under ${r.line}`;
      // Never later than the share, which is where it stood before B4741; never before the floor.
      expect(r.at, at).toBeLessThanOrEqual(shareOf(r.lineTicks));
      expect(r.at, at).toBeGreaterThanOrEqual(floorOf(r.lineTicks));
      // Moved off the share only as far as its end asks: a sound that fits behind the share stays on it; one that
      // does not ends on the line's own last tick; one too long even for the floor stands on the floor.
      if (r.cueTicks <= r.lineTicks - shareOf(r.lineTicks)) expect(r.at, `${at}: it fits behind the share`).toBe(shareOf(r.lineTicks));
      else if (r.cueTicks <= r.lineTicks - floorOf(r.lineTicks)) expect(r.after, `${at}: it ends with the line`).toBe(0);
      else expect(r.at, `${at}: it stands on the floor`).toBe(floorOf(r.lineTicks));
    }
  });
});

describe("the script's sounds under a line against their lines, no night (B4759 (2))", () => {
  const ticks = (seconds: number) => Math.max(1, Math.round(seconds * hz));
  /** A row's ticks in the talk: its file's length where the list has one, else its silent length (src/talk/engine.ts, lengthTicks). */
  const byList = (id: string) => ticks(fromList(id) ?? silentSeconds(id));
  const silent = (id: string) => ticks(silentSeconds(id));

  test("the script lays sounds under a line, and each has an entry of its own moment before it", () => {
    expect(WRITTEN.length).toBeGreaterThan(0);
    expect(WRITTEN.filter((w) => w.line === null).map((w) => `${w.cue} of ${w.moment} has no entry before it`)).toEqual([]);
  });

  test("no sound of the script is over 1 less the floor (0.75) of its line, by the list's lengths and by the silent lengths", () => {
    expect(1 - TUNING.underLineNotBefore).toBe(0.75);
    const over: string[] = [];
    const print: string[] = [];
    for (const w of WRITTEN) {
      if (w.line === null) continue;
      for (const [name, of] of [["the list's lengths", byList], ["silent lengths", silent]] as const) {
        const c = of(w.cue);
        const l = of(w.line);
        print.push(`${w.cue} under ${w.line}, ${name}: ${c} of ${l} ticks, ${(c / l).toFixed(3)}`);
        // In whole ticks: the sound still ends with its line when it begins on the floor.
        if (c > l - floorOf(l)) over.push(`${w.cue} is ${c} ticks under ${w.line} of ${l} (${name}): ${(c / l).toFixed(3)} of its line, over ${1 - TUNING.underLineNotBefore}`);
      }
    }
    console.log(`the script's sounds under a line:\n${print.join("\n")}`);
    expect(over).toEqual([]);
  });
});
