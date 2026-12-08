// THE BODY'S LAUGH LASTS AS LONG AS THE LAUGH SOUNDS (the lead's B1512 (3), B1533 (3), B1549 (2), B1556 (1),
// B1560 (3), (4), B1566 (3), Dec 6, 2026).
//
// The bars, as the sound's owner's tool counts them over whole nights (looks.mjs, check (a)); `from` and `to`
// are the first and the last tick the man's action is "laugh" while his row is set, in ticks from the row's
// first tick:
//   a row of the list with two beats or more   from within 12 ticks of its first beat, to within 12 ticks of its last;
//   a row of the list with one beat            from within 12 ticks of the beat, to within 12 ticks of the sound's
//                                              last tick, and to - from of 24 ticks or more;
//   a row with words (D2.10, D2.38, D2.78)     from no later than 12 ticks after its first beat, to no sooner
//                                              than 12 ticks before its last beat and no later than its last letter.
//
// Three things are held:
//   1. the table of beats is what this tree's face files give (rows whose file here has no sound, or another
//      sound, are passed over and counted);
//   2. by the rule alone (src/scenes/men/laughs.ts), on each of the four places a puppet step can fall, with
//      each length a run of a man's laugh has, every row of the table meets its bar;
//   3. in the puppet itself, a night that waits for the player's move, every row this tree has the sound of
//      is said to an idle man and meets its bar.
// What is NOT held here: a row begun while an action of the game holds the man (he shuffles, he deals). The
// game's action is never cut; the whole nights' count says how often that is.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { laughSpanOf, laughStepOf, spanOf } from "../src/scenes/men/laughs";
import { checkTable, readRow, readTable, ROWS, type BeatRow } from "../src/scenes/men/laughbeats.tool";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const WITHIN = 12;
const LEAST_ONE = 24;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SCRIPT = JSON.parse(readFileSync("script/lines.json", "utf8")) as { id: string; speaker: string; kind: string }[];
const SPEAKER = new Map(SCRIPT.map((r) => [r.id, r.speaker as ManName]));
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);
const SECONDS = JSON.parse(readFileSync("src/scenes/sal/built/seconds.json", "utf8")) as { steps: Record<string, number> };
const DONNIE_SECONDS = JSON.parse(readFileSync("src/scenes/donnie/built/seconds.json", "utf8")) as { steps: Record<string, number> };
const VINCE_SECONDS = JSON.parse(readFileSync("src/scenes/vince/built/seconds.json", "utf8")) as { steps: Record<string, number> };
/** The lengths, in ticks, a run of the laugh has: each built clip's steps, and the action's own 1.6 s. */
const RUNS = [
  ...[SECONDS, DONNIE_SECONDS, VINCE_SECONDS].flatMap((s) => Object.entries(s.steps).filter(([n]) => n.includes(".action.laugh.")).map(([, steps]) => steps * K)),
  Math.round(1.6 * config.clock.tickHz),
];

interface Seen { from: number | null; to: number | null; gaps: number }
const judge = (id: string, row: Readonly<BeatRow>, seen: Readonly<Seen>): string | null => {
  if (seen.from === null || seen.to === null) return `${id}: the body's laugh never runs`;
  const first = row.beats[0]!, last = row.beats[row.beats.length - 1]!;
  const said = `${id}: laugh ticks ${seen.from} to ${seen.to}; beats ${first} to ${last}, sound ends ${row.end}${row.letters !== null ? `, last letter ends ${row.letters}` : ""}`;
  if (row.letters !== null) return seen.from <= first + WITHIN && seen.to >= last - WITHIN && seen.to <= row.letters ? null : said;
  if (row.beats.length === 1) return Math.abs(seen.from - first) <= WITHIN && Math.abs(seen.to - row.end) <= WITHIN && seen.to - seen.from >= LEAST_ONE ? null : said;
  return Math.abs(seen.from - first) <= WITHIN && Math.abs(seen.to - last) <= WITHIN ? null : said;
};

describe("the body's laugh by the row's beats", () => {
  const table = readTable();

  it("the table of beats is what this tree's face files give", () => {
    const r = checkTable(table);
    console.log(`MEASURED laughbeats.json (${table.made}): ${r.held.length} rows the same as this tree's face files, ${r.passedOver.length} passed over${r.passedOver.length ? `:\n  ${r.passedOver.join("\n  ")}` : ""}`);
    expect(r.wrong).toEqual([]);
    expect(Object.keys(table.rows).sort()).toEqual([...ROWS].sort());
  });

  it("by the rule alone every row with a sound meets its bar, on every place of the step and every length of a run", () => {
    const bad: string[] = [];
    let rows = 0, cases = 0, shortest = Infinity, longest = 0;
    for (const id of ROWS) {
      const row = table.rows[id]!;
      const span = spanOf(row);
      if (row.silent) { expect(span, id).toBeNull(); continue; }
      expect(span, `${id} has a sound and beats`).not.toBeNull();
      rows++;
      for (const run of RUNS) for (let phase = 1; phase <= K; phase++) {
        // He sees the row on the first puppet step after its first tick: t = phase, phase + K, ...
        const seen: Seen = { from: null, to: null, gaps: 0 };
        let until = -1;
        for (let t = phase; t < row.end; t += K) {
          const laughing = t < until;
          const step = laughStepOf(span!, t, laughing);
          if (step === "start") { until = t + run; if (seen.from === null) seen.from = t; }
          else if (step === "stop") until = t;
          const on = t < until;
          for (let u = t; u < Math.min(t + K, row.end); u++) if (on) seen.to = u; else if (seen.from !== null && seen.to !== null && u <= span!.lastBeat) seen.gaps++;
        }
        cases++;
        const why = judge(id, row, seen);
        if (why) bad.push(`${why} (run ${run} ticks, step place ${phase})`);
        if (seen.from !== null && seen.to !== null) { shortest = Math.min(shortest, seen.to - seen.from); longest = Math.max(longest, seen.to - seen.from); }
        // Runs follow one another: he is never at rest between the first beat and 12 ticks before the last.
        if (seen.gaps > WITHIN) bad.push(`${id}: ${seen.gaps} ticks at rest inside the beats (run ${run} ticks, step place ${phase})`);
      }
    }
    console.log(`MEASURED the rule alone: ${rows} rows with a sound, ${cases} cases (${RUNS.length} lengths of a run x ${K} places of the step), ${bad.length} off their bar; from the first to the last tick of the laugh ${shortest} to ${longest} ticks`);
    expect(bad).toEqual([]);
    expect(rows).toBeGreaterThanOrEqual(18);
  });

  it("in the puppet every row this tree has the sound of meets its bar, said to an idle man", () => {
    const bad: string[] = [], passedOver: string[] = [], said: string[] = [];
    const talk = talkJoin({ lineSeconds: manifestSeconds });
    const game = gameSystem({ hook: talk.hook });
    const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: false });
    const w = engine.world;
    for (const id of ROWS) {
      const row = table.rows[id]!;
      const here = readRow(id);
      if (row.silent || !here || here.silent || here.sound !== row.sound || manifestSeconds(id) === undefined) { passedOver.push(id); continue; }
      const man = SPEAKER.get(id)!;
      // The night waits for the player's move: step until nobody speaks and no man has moved for the game for 3 s.
      let still = 0;
      for (let i = 0; i < 40_000 && still < 180; i++) {
        engine.step(1);
        const T = w.tick;
        const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || (["Sal", "Vince", "Donnie"] as const).some((m) => safeActionOf(w.men[m].action).kind === "game" && T < w.men[m].actionUntil);
        still = busy ? 0 : still + 1;
      }
      expect(still, `${id}: the night came to rest`).toBe(180);
      // His hands are at rest (a sip or a puff of his own is cut by his row as on any night; the test asks for the laugh alone).
      w.men[man].action = "idle";
      w.men[man].actionUntil = w.tick;
      expect(sayLine(w, id), `${id} is said`).toBe(true);
      let startTick: number | null = null, game_ = 0;
      const seen: Seen = { from: null, to: null, gaps: 0 };
      for (let i = 0; i < row.end + 60; i++) {
        engine.step(1);
        for (const l of w.talk.started) if (l.lineId === id) startTick = l.startTick;
        const m = w.men[man];
        if (startTick === null || m.lineId !== id) continue;
        if (safeActionOf(m.action).kind === "game") game_++;
        if (m.action === "laugh") { const t = w.tick - startTick; if (seen.from === null) seen.from = t; seen.to = t; }
      }
      expect(startTick, `${id} sounded`).not.toBeNull();
      said.push(`${id} ${man} ${seen.from}-${seen.to}${game_ ? ` (an action of the game on ${game_} ticks)` : ""}`);
      const why = judge(id, row, seen);
      if (why) bad.push(why);
    }
    console.log(`MEASURED in the puppet: ${said.length} rows said (${said.join("; ")}), ${bad.length} off their bar; ${passedOver.length} passed over, this tree has no sound of theirs: ${passedOver.join(", ")}`);
    expect(bad).toEqual([]);
    expect(said.length).toBeGreaterThanOrEqual(3);
    // D2.r04 (Vince's one breath out through the nose) is out of the list: a breath, not a laugh (the lead's B1556,
    // B1549; his B4063, Dec 8, 2026, on the sound's owner's measure of the take as it ships: one level pulse, 0 voiced
    // frames of 61). Nothing of it is led by beats, and no laugh is laid under it (tests/men.breathrow).
    expect(laughSpanOf("D2.r04"), "D2.r04 is out of the list (B1556, B4063): a breath; nothing of it is led by beats").toBeNull();
    // F1.17 has no file of its own in the list (it sounds as its cue D2.r04) and is no row of the table.
    expect(laughSpanOf("F1.17"), "F1.17 is no row of the table").toBeNull();
  });
});
