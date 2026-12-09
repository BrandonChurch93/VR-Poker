// A LAUGH SAID ALOUD IS A LAUGH SAID, WHATEVER SAID IT (the lead's B4826 (3), Dec 9, 2026).
//
// THE RULE, the lead's: "a cue of Sal's said in a moment ... counts as both. A row said aloud is a row said: the
// next laugh picked for him is never the row he said last, whatever said it, and the night's count holds every
// laugh heard."
//
// WHAT IS READ: night.first, seeds 1987, 2, 3 and 6, the sound's list read (the page's ticks), the engine alone
// (autoplay), the whole night, nothing drawn. Seeds 1987, 2 and 3 are the page's three nights. Seed 6 is read beside
// them for bar 2: no man of the three nights picks a laugh straight after the same sound said in a moment, and on
// seed 6 Donnie does (found by a scan of seeds 4 to 15 on the join's 7f344724, Dec 9, 2026: his cue D1.r02 in the
// moment D1.m02 on tick 19,347, then F1.31 picked on tick 38,263). Every line a man begins whose SOUND is one of his reactive laugh
// rows (`REACTIVE_LAUGH_ROWS` of src/scenes/sal/puppet/system.ts): the row said under its own id, or a cue of his
// whose `sound_id` is that row (B2.r01, D1.r01 and D2.r02 sound Sal's F1.01; D1.r03 his F1.02; D1.r02 Donnie's
// F1.31; D2.r04 Vince's F1.17). A laugh is IN A MOMENT when the talk began it for a moment (`momentId` set), and
// PICKED when the puppet began it by itself (no moment: the pick of src/scenes/sal/puppet/system.ts).
//
// THE BARS, said here before any mend and not tuned toward:
//   1. THE COUNT: no laugh is picked once COUNT_MOST = 4 laughs of his have been heard that night, picked or in a
//      moment. 4 is the puppet's own cap (`MAX_REACTIVE_LAUGHS_PER_NIGHT`, not exported; written here by hand).
//   2. THE LAST ROW: where a man's pool holds two rows or more, no picked laugh has the sound of the laugh he
//      said last, picked or in a moment.
// NOT BARRED, by name: a man whose pool holds one row (Vince today: D2.r04 alone; the pick lets the one row be
// said again, and his nights say it two to four times running: printed, the lead to rule); how many laughs a
// moment may say (the talk's); the lines that hold a laugh inside their words and the cues of other sounds (the
// table of beats, src/scenes/men/laughbeats.json, holds D2.10, D2.38, D2.78, D2.106, B6.r01, C10.r01, G5.r01
// beside these: none is a row of `REACTIVE_LAUGH_ROWS`, none is counted here).
//
// The night's ticks are the list's: a lay that moves the nights moves what is printed here, not the bars.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { laughRowsFor, REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";
import { LINE } from "../src/talk/data";

/** Bar 1: laughs of his heard before a pick, at the most one fewer than this. */
const COUNT_MOST = 4;
const SEEDS = [1987, 2, 3, 6] as const;
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Laugh = { man: Man; id: string; sound: string; start: number; moment: string | null; heard: boolean };
type Night = { tick: number; over: boolean; said: string; laughs: Laugh[]; pool: Record<Man, string[]> };

/** The reactive laugh row a line of his sounds, or null. */
const soundOf = (man: Man, id: string): string | null => {
  if (REACTIVE_LAUGH_ROWS[man].includes(id)) return id;
  const row = LINE.get(id) as { sound_id?: string; kind?: string; speaker?: string } | undefined;
  return row && row.kind === "cue" && row.speaker === man && row.sound_id && REACTIVE_LAUGH_ROWS[man].includes(row.sound_id) ? row.sound_id : null;
};

const nights = new Map<number, Promise<Night>>();
const nightOf = (seed: number): Promise<Night> => {
  let p = nights.get(seed);
  if (!p) nights.set(seed, (p = walk(seed)));
  return p;
};
const walk = async (seed: number): Promise<Night> => {
  const said = (await readTheList()) ? "the list read" : "SILENT LENGTHS";
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const laughs: Laugh[] = [];
  const seen = new Set<string>();
  for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    for (const l of w.talk.speaking) {
      const man = l.speaker as Man;
      if (!MEN.includes(man)) continue;
      const sound = soundOf(man, l.lineId);
      if (!sound) continue;
      const key = `${man} ${l.lineId} ${l.startTick}`;
      if (seen.has(key)) continue;
      seen.add(key);
      laughs.push({ man, id: l.lineId, sound, start: l.startTick, moment: l.momentId, heard: l.notLoaded !== true });
    }
  }
  const w = night.engine.world as World;
  const pool = Object.fromEntries(MEN.map((man) => [man, laughRowsFor(w, man).shipped])) as Record<Man, string[]>;
  return { tick: w.tick, over: w.game.over, said, laughs: laughs.sort((a, b) => a.start - b.start), pool };
};
const line = (l: Laugh, i: number): string => `${i + 1}. tick ${l.start} ${l.id}${l.id === l.sound ? "" : ` (sounds ${l.sound})`}, ${l.moment === null ? "PICKED" : `in the moment ${l.moment}`}${l.heard ? "" : ", begun with no file"}`;
/** His laughs of the night in order, each with the faults of the two bars on it. */
const readOf = (n: Night, man: Man): { mine: Laugh[]; overCount: string[]; saidLast: string[] } => {
  const mine = n.laughs.filter((l) => l.man === man && l.heard);
  const overCount: string[] = [], saidLast: string[] = [];
  mine.forEach((l, i) => {
    if (l.moment !== null) return;
    if (i >= COUNT_MOST) overCount.push(`${line(l, i)}: picked with ${i} laughs of his heard before it`);
    const last = i > 0 ? mine[i - 1]! : null;
    if (last && last.sound === l.sound) saidLast.push(`${line(l, i)}: the laugh he said last was ${line(last, i - 1)}`);
  });
  return { mine, overCount, saidLast };
};

describe("B4826 (3): a laugh said aloud is a laugh said, whatever said it (night.first, the list read, the whole night)", () => {
  it("the read is made: each night ends, and on the four nights a man picks a laugh after one said in a moment", async () => {
    let cases = 0;
    for (const seed of SEEDS) {
      const n = await nightOf(seed);
      expect(n.over, `seed ${seed}: the night ends`).toBe(true);
      expect(n.said, `seed ${seed}`).toBe("the list read");
      for (const man of MEN) {
        const mine = n.laughs.filter((l) => l.man === man && l.heard);
        cases += mine.filter((l, i) => l.moment === null && mine.slice(0, i).some((b) => b.moment !== null)).length;
      }
    }
    console.log(`MEASURED the four nights: laughs picked after a laugh of the same man said in a moment ${cases}`);
    expect(cases, "picked laughs after one said in a moment: the rows' premise").toBeGreaterThan(0);
  }, 240_000);
  for (const seed of SEEDS) {
    for (const man of MEN) {
      it(`seed ${seed}, ${man}: no laugh is picked once ${COUNT_MOST} laughs of his have been heard that night`, async () => {
        const n = await nightOf(seed);
        const r = readOf(n, man);
        console.log(`MEASURED seed ${seed} (the night's end at tick ${n.tick}) ${man}: his pool ${n.pool[man].join(", ") || "empty"}; laughs heard ${r.mine.length} (in a moment ${r.mine.filter((l) => l.moment !== null).length}, picked ${r.mine.filter((l) => l.moment === null).length}); picked with ${COUNT_MOST} or more heard before ${r.overCount.length}; picked with the sound he said last ${r.saidLast.length}${n.pool[man].length < 2 ? " (a pool of one row: not barred)" : ""}${r.mine.length ? `\n  ${r.mine.map(line).join("\n  ")}` : ""}`);
        expect(r.overCount, `laughs picked with ${COUNT_MOST} or more of his heard before them`).toEqual([]);
      }, 240_000);
      it(`seed ${seed}, ${man}: where his pool holds two rows or more, no picked laugh has the sound of the laugh he said last`, async () => {
        const n = await nightOf(seed);
        const r = readOf(n, man);
        if (n.pool[man].length < 2) return;
        expect(r.saidLast, "picked laughs with the sound of the laugh he said last").toEqual([]);
      }, 240_000);
    }
  }
});
