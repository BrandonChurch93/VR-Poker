// THE THREE F1 ROWS THAT ARE A THING'S SOUND AND NOT A MOUTH'S: HEARD ONCE, AT THE ACTION, WITH VOICES AND WITHOUT
// (the lead's B8672, Dec 16, 2026: "wire the genuine action sounds ONCE at action timing ... and test with and
// without voices. Do not label as purchased voices or unrelated reused recordings.").
//
// WHAT THE LIST SAYS (sound/sounds.json, the lead's file), STATED:
//   table.fingertap, `when`: "each knock of Donnie's drumming (the script's row F1.44, "drumming on the table with
//     two fingers"; his business `drum the rail`): one tap on the rail at each of its six knock marks".
//   cigar.draw, `when`: "Sal draws on the cigar (the breath is his voice; this is the tobacco)": script F1.12
//     "one slow puff and a long breath out" and F1.13 "three quick puffs", "his tell when he bluffs".
// WHAT WAS FOUND: all three were wired before B8672 (MARK_SOUNDS of src/sound/system.ts: the drumming by B4285 (3),
// the first draw by B4173 (7), the later draws by B8433; tests/sound.businessmark.test.ts, tests/sound.telldraws.test.ts).
// Wiring them again would sound each twice. So nothing is wired here; this file holds what was asked beside it:
// in one played night with no voice at all (the sound's list not read: no line and no wordless sound has a file,
// each is said at its silent length) and in the same seed's night with every line voiced (the list read), each
// tap and each draw starts once, on the tick of the man's own action, and no row of the three ids is played as a
// voice. The two nights are not the same ticks (a voiced line lasts its file); the rule holds in each.
// The breath of F1.12 is Sal's own and has no file: it stays unheard, and the three register rows stay stand-in.
// MEASURED in Node, by ticks. A speaker, a headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { SoundEvent, World } from "../src/core/world";
import { TELL_ACTION, TELL_PERFORMANCE, performanceAt } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { sound } from "../src/sound";
import { readTheList } from "../src/sound/testing/listread";

/** Later draws in played steps: the tell's three quick puffs, his third way's two slow ones. */
const LATER = { tell: [8, 15], third: [20] } as const;
const NAMES = new Set(Object.keys(seconds.steps));
const STEP = 4;

const SEED = 2;
const TICKS = 24000;
const THREE = ["F1.12", "F1.13", "F1.44"];

/** One night, seed 2, 24,000 ticks: every tap and draw the men's own actions are due, and the rows the sound wrote. */
const night = () => {
  const n = startNight({ preset: "night.first", seed: SEED, mode: "live", autoplay: true });
  const w = n.engine.world as World;
  const taps: number[] = [];
  const draws: number[] = [];
  const count = { drummings: 0, puffs: 0, told: 0, later: 0 };
  let run = -1;
  let told = false;
  for (let i = 0; i < TICKS; i++) {
    const tick = w.tick;
    n.engine.step(1);
    const d = w.men.Donnie;
    if (d.action === "drum the rail" && d.actionSince === tick) {
      count.drummings++;
      taps.push(...actionMarks(w, "Donnie").filter((m) => m.mark === "knock").map((m) => m.tick));
    }
    const s = w.men.Sal;
    // step(1) can have written a puff due on the next tick. Before it starts the drawer correctly
    // rests; sample the performance only in the interval where it plays.
    if (s.action !== TELL_ACTION || tick < s.actionSince || tick >= s.actionUntil) continue;
    const name = performanceAt(s, tick, STEP, NAMES).name;
    if (s.actionSince !== run) {
      run = s.actionSince;
      told = name === TELL_PERFORMANCE;
      count.puffs++;
      if (told) count.told++;
    }
    const later = told ? LATER.tell : name === "sal.action.idle-at-the-table.5" ? LATER.third : [];
    const due = [run + Math.round(0.05 * (s.actionUntil - run)), ...later.map((step) => run + step * STEP)];
    if (due.includes(tick)) {
      draws.push(tick);
      if (tick !== due[0]) count.later++;
    }
  }
  const rows = w.sound.events as SoundEvent[];
  const lines = rows.filter((e) => e.kind === "line");
  // A voice that can sound: a row of a line or a wordless sound whose file the sound's list holds, not said silent.
  const voices = lines.filter((e) => !e.silent && typeof sound.lineSeconds(e.id) === "number").length;
  return { taps: taps.filter((t) => t < w.tick), draws, count, rows, voices, unvoiced: lines.length - voices };
};

describe("the drumming and the cigar's draws, with voices and without (B8672)", () => {
  // In this order: the list is read once for the file and is not unread.
  for (const voiced of [false, true]) {
    it(`${voiced ? "with the lines voiced (the list read)" : "with no voice at all (the list not read: no line has a file)"}: one table.fingertap on each knock of each drumming, one cigar.draw on each draw of each puff, at the man's seat, and none of the three ids played as a voice`, { timeout: 240_000 }, async () => {
      if (voiced) await readTheList();
      const n = night();
      if (voiced) expect(n.voices).toBeGreaterThan(100);
      else {
        expect(n.voices).toBe(0);
        expect(n.unvoiced).toBeGreaterThan(100);
      }
      const taps = n.rows.filter((e) => e.id === "table.fingertap");
      const draws = n.rows.filter((e) => e.id === "cigar.draw");
      // reached, not by rule alone
      expect(n.count.drummings).toBeGreaterThanOrEqual(2);
      expect(n.count.told).toBeGreaterThanOrEqual(2);
      expect(n.count.later).toBeGreaterThan(n.count.told);
      // ONCE, AT THE ACTION: the ticks of the rows are the ticks the men's own actions are due, one for one
      expect(taps.map((e) => e.tick)).toEqual(n.taps);
      expect(draws.map((e) => e.tick)).toEqual(n.draws);
      expect(taps.every((e) => e.action === "play" && e.kind === "sound" && e.source === "seat:Donnie")).toBe(true);
      expect(draws.every((e) => e.action === "play" && e.kind === "sound" && e.source === "seat:Sal")).toBe(true);
      // a thing's sound, not a voice: no row of the night carries one of the three ids, as a line or as anything
      expect(n.rows.filter((e) => THREE.includes(e.id))).toEqual([]);
      console.log(`MEASURED: seed ${SEED}, ${TICKS} ticks, ${voiced ? "voiced" : "no voice"}: line rows ${n.voices} with a file and ${n.unvoiced} with none; drummings ${n.count.drummings}, table.fingertap ${taps.length} (${n.taps.length} knocks due); puffs ${n.count.puffs} (${n.count.told} with the tell), cigar.draw ${draws.length} (${n.draws.length} draws due, ${n.count.later} of them later draws); rows of F1.12, F1.13, F1.44: 0.`);
    });
  }
});
