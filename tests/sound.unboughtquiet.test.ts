// THE ROWS WITH NO RECORDING ARE QUIET (the lead's B8412, Dec 16, 2026, 2:46 AM MT: "Check that unbought F1 rows never
// play stray stand-ins over the booked lines ... keep original unbought rows open").
//
// A row of the script's block F1 (kind "sound") either has a file of its own in the list of files
// (public/audio/manifest.json) or it has none. The ones with none are found here, never typed: nothing was bought for
// them, or what was bought did not pass. This file holds, in the sound's set:
//   ON PAPER  each such row is still open in the register (state "stand-in": no relabel); no file of its name is on
//             the site; no wordless row of src/faces/wordless.ts is it; no man's pool of rows he says by himself
//             holds it, or a cue that stands for it.
//   PLAYED    over whole nights of the game (the made-up player, by script; no browser page) no row of the sound log
//             has its id, the talk books no line of its id, and no man wears its face. The one cue of the script that
//             names such a row as its sound (D2.r04, Vince's breath in Donnie's story, for F1.17) is said by the talk
//             alone, in its own moment, at most once, from its own file and under its own id.
// It reads and counts; it judges no sound. A real headset: UNKNOWN.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { ManName } from "../src/game/events";
import { ROWS } from "../src/faces/wordless";
import { laughRowsFor, reactiveLaughRowsFor, REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";

interface ScriptLine { id: string; speaker: string; kind: string; block?: string; sound_id?: string }
const LINES = JSON.parse(readFileSync("script/lines.json", "utf8")) as ScriptLine[];
const ITEMS = (JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, unknown> }).items;
const PARTS = (JSON.parse(readFileSync("parts/PARTS.json", "utf8")) as { rows: { id: string; state: string }[] }).rows;
const MOMENTS = JSON.parse(readFileSync("script/moments.json", "utf8")) as unknown;
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

const F1 = LINES.filter((l) => l.block === "F1" && l.kind === "sound");
/** The rows of F1 with no file of their own in the list of files. */
const NO_FILE = F1.filter((l) => !(l.id in ITEMS));
const noFile = new Set(NO_FILE.map((l) => l.id));
/** The cues of the script that name such a row as their sound. */
const CUES = LINES.filter((l) => l.kind === "cue" && l.sound_id !== undefined && noFile.has(l.sound_id));
/** Every entry of the script's moments with this id: [moment id, repeat]. */
const entriesOf = (id: string): [string, string][] => {
  const list = (Array.isArray(MOMENTS) ? MOMENTS : (MOMENTS as { moments: unknown[] }).moments) as { id: string; entries?: { id: string; repeat?: string }[] }[];
  return list.flatMap((m) => (m.entries ?? []).filter((e) => e.id === id).map((e) => [m.id, e.repeat ?? ""] as [string, string]));
};

describe("the rows of F1 with no recording", () => {
  it("are found, not typed: 46 rows of F1, each with a file of its own or none; the ones with none are still open in the register and have no file on the site", () => {
    expect(F1.length).toBe(46);
    expect(NO_FILE.length, "rows with no file").toBeGreaterThan(0);
    for (const l of NO_FILE) {
      const row = PARTS.find((r) => r.id === `sound.voice.${l.id}`);
      expect(row, `${l.id}: a row of the register`).toBeDefined();
      expect(row!.state, `${l.id}: still open`).toBe("stand-in");
      for (const f of [`public/audio/mp3/voice/${l.id}.mp3`, `public/audio/opus/voice/${l.id}.ogg`]) expect(existsSync(f), f).toBe(false);
    }
    console.log(`F1: ${F1.length} rows; ${F1.length - NO_FILE.length} with a file of their own; ${NO_FILE.length} with none: ${NO_FILE.map((l) => l.id).join(", ")}. Cues of the script that name one as their sound: ${CUES.map((c) => `${c.id} (${c.sound_id}; ${entriesOf(c.id).map((e) => e.join(" ")).join(", ")})`).join("; ") || "none"}`);
  });

  it("on paper: none is a wordless row; none is in a pool a man says from by himself, by its own name or by a cue; a cue that names one is the script's own, said once in its moment", async () => {
    expect((await readTheList())?.timed, "the list of files is read: lines last their files' lengths").toBe("the list read");
    const world = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true } as never).engine.world;
    expect(ROWS.filter((r) => noFile.has(r.id)).map((r) => r.id)).toEqual([]);
    const cueIds = new Set(CUES.map((c) => c.id));
    for (const man of MEN) {
      const byHimself = reactiveLaughRowsFor(world, man);
      expect(byHimself.filter((id) => noFile.has(id) || cueIds.has(id)), `${man} by himself`).toEqual([]);
      // The pool's own count of what it lacks: every row of his list with no file and no cue with one.
      const lacks = REACTIVE_LAUGH_ROWS[man].filter((id) => noFile.has(id) && !CUES.some((c) => c.sound_id === id && c.speaker === man && c.id in ITEMS));
      expect(laughRowsFor(world, man).plannedOnly).toEqual(lacks);
    }
    for (const c of CUES) {
      expect(c.id in ITEMS, `${c.id}: a file of its own`).toBe(true);
      const entries = entriesOf(c.id);
      expect(entries.length, `${c.id}: one entry of one moment`).toBe(1);
      expect(entries[0]![1], `${c.id}: once`).toBe("once");
    }
  });

  it("played: over two whole nights no row of the sound log, no line of the talk and no face is one of them; the cue that names one is said by the talk in its own moment, once, under its own id", async () => {
    expect((await readTheList())?.timed, "the list of files is read: lines last their files' lengths").toBe("the list read");
    const cueIds = new Set(CUES.map((c) => c.id));
    const told: string[] = [];
    let cueSaid = 0;
    for (const seed of [5, 2]) {
      const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true } as never);
      const world = night.engine.world;
      const inTalk: string[] = [], faces: string[] = [], cues: { tick: number; id: string; moment: string; end: number }[] = [];
      for (let n = 0; n < 140000 && !world.game.over; n++) {
        night.engine.step(1);
        for (const l of [...world.talk.started, ...world.talk.coming]) if (noFile.has(l.lineId)) inTalk.push(`${world.tick} ${l.lineId}`);
        for (const l of world.talk.started) if (cueIds.has(l.lineId)) cues.push({ tick: l.startTick, id: l.lineId, moment: l.momentId ?? "", end: l.endTick });
        for (const m of MEN) { const f = world.men[m].faceLineId; if (f && noFile.has(f)) faces.push(`${world.tick} ${m} ${f}`); }
      }
      expect(world.game.over, `seed ${seed}: the night is over`).toBe(true);
      const rows = world.sound.events;
      expect(rows.filter((e) => noFile.has(e.id)).map((e) => `${e.tick} ${e.action} ${e.id}`), `seed ${seed}: rows of the sound log`).toEqual([]);
      expect(inTalk, `seed ${seed}: lines of the talk`).toEqual([]);
      expect(faces, `seed ${seed}: faces`).toEqual([]);
      // Every wordless row of the log is a row with a file.
      const wordless = rows.filter((e) => e.key?.startsWith("wordless:") && e.action === "play");
      for (const e of wordless) expect(e.id in ITEMS, `seed ${seed}: ${e.id} at ${e.tick}`).toBe(true);
      // The cue: each play row of its id is a line the talk started on that tick, in the script's own moment for it.
      for (const c of CUES) {
        const plays = rows.filter((e) => e.id === c.id && e.action === "play");
        const said = cues.filter((x) => x.id === c.id);
        expect(plays.length, `seed ${seed}: ${c.id} at most once a night`).toBeLessThanOrEqual(1);
        expect(plays.map((e) => [e.tick, e.kind, e.source, e.silent ?? false])).toEqual(said.map((x) => [x.tick, "line", `${c.speaker}.mouth`, false]));
        expect(said.map((x) => x.moment)).toEqual(said.map(() => entriesOf(c.id)[0]![0]));
        cueSaid += said.length;
        for (const x of said) told.push(`seed ${seed}: ${c.id} (${c.sound_id}) said by the talk ${x.tick} to ${x.end} in ${x.moment}`);
      }
      told.push(`seed ${seed}: ${world.tick} ticks, ${rows.length} rows of the sound log, ${wordless.length} wordless; none of the ${NO_FILE.length}`);
    }
    if (CUES.length) expect(cueSaid, "the cue is heard in at least one of the nights: the bar above is not empty").toBeGreaterThan(0);
    console.log(told.join("\n"));
  }, 600000);
});
