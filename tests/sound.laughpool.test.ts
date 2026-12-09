// The lead's mail B2749 (2), Dec 7, 2026, 12:25 PM MT: "Add one row to your set if none stands: a pool row with no
// sound file is never chosen by the game". The five wordless rows bought on B2728 (2) missed their check twice and
// had no file (D2.r02, F1.01, F1.02, F1.05, F1.17). Each has one now: D2.r02 has one since the lead's mail
// B3885 (3), Dec 8, 2026 (the first of his four calls passed its checks), and F1.05 has one since the lead's mails
// B4202 (2) and B4214 (A), Dec 8, 2026 (its sixth take); F1.17 has one since the lead's B4493 and B4531, Dec 8, 2026
// (its fourth take), and F1.02 by the same mails (its fourth take); F1.01 has one since the lead's mail B4638 (3),
// Dec 8, 2026 (its sixth take). F1.01, F1.02 and F1.05 are named by the men's own list of rows a man may
// say by himself (`REACTIVE_LAUGH_ROWS`, src/scenes/sal/puppet/system.ts). This file holds, in the sound's set, that a
// row of that list without a file in the list of files (and with no cue that names it and has a file) is in no pool
// the game chooses from, and is never started when a man is asked for one. It reads; it judges no sound (B582).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { laughRowsFor, REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { talkJoin } from "../src/talk/system";

interface ScriptLine {
  id: string;
  speaker: string;
  kind: string;
  sound_id?: string;
}
const LINES = JSON.parse(readFileSync("script/lines.json", "utf8")) as ScriptLine[];
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const inTheList = lineSecondsFrom(manifest);
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
/** The cues of a man that name a row of his list by `sound_id`: the talk plays the named row's file for such a cue. */
const cuesNaming = (man: ManName, row: string): string[] => LINES.filter((l) => l.kind === "cue" && l.speaker === man && l.sound_id === row).map((l) => l.id);

type Seconds = (id: string) => number | undefined;
const night = (lineSeconds: Seconds) => {
  const talk = talkJoin({ lineSeconds });
  const game = gameSystem({ hook: talk.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
  return createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: true });
};
const toCalm = (engine: ReturnType<typeof createEngine>) => {
  for (let i = 0; i < 2000; i++) {
    engine.step(1);
    const w = engine.world;
    const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > w.tick) || w.talk.coming.some((l) => l.cutTick === null && l.startTick <= w.tick + 120);
    if (!busy && w.tick > 120) return;
  }
};
/** The rows `man` starts by himself (in no moment of the talk) when he is asked for one, `rounds` times with a calm table. */
const askedFor = (man: ManName, lineSeconds: Seconds, rounds: number): string[] => {
  const engine = night(lineSeconds);
  const picked: string[] = [];
  for (let round = 0; round < rounds; round++) {
    toCalm(engine);
    const w = engine.world;
    w.talk.speaking = [];
    w.talk.coming = [];
    w.men[man].action = "idle";
    w.men[man].actionUntil = w.tick;
    w.men[man].busyUntil = w.tick;
    w.men[man].inbox.push({ action: "laugh" });
    for (let i = 0; i < 20; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.speaker === man && l.momentId === null) picked.push(l.lineId);
    }
    for (let i = 0; i < 320; i++) engine.step(1);
  }
  return picked;
};

describe("a row of the men's own pool with no sound file is never chosen by the game (the lead's B2749 (2))", () => {
  it("the pool the game chooses from holds only rows with a file in the list of files; the rows left out have none, by their own name or by a cue's", () => {
    const engine = night(inTheList);
    const leftOut: string[] = [];
    for (const man of MEN) {
      const { shipped, plannedOnly } = laughRowsFor(engine.world, man);
      for (const id of shipped) expect(inTheList(id), `${man} ${id}`).toBeGreaterThan(0);
      for (const id of plannedOnly) {
        expect(inTheList(id), `${man} ${id}`).toBeUndefined();
        for (const cue of cuesNaming(man, id)) expect(inTheList(cue), `${man} ${id} by ${cue}`).toBeUndefined();
      }
      // Every row of his list is in one of the two, once: none is chosen from by a third road.
      expect(shipped.length + plannedOnly.length, man).toBe(REACTIVE_LAUGH_ROWS[man].length);
      leftOut.push(...plannedOnly);
    }
    // A row of the list with no file of its own stands in the pool only as a cue that names it and has a file.
    for (const man of MEN)
      for (const id of REACTIVE_LAUGH_ROWS[man])
        if (inTheList(id) === undefined) {
          const pool = laughRowsFor(engine.world, man).shipped;
          expect(pool, `${man} ${id}`).not.toContain(id);
        }
    // As the list of files stands on this commit: no row is left out. F1.05 has a file of its own since the lead's
    // B4202 (2) and B4214 (A) (its sixth take, shipped alone in this commit) and is in Sal's pool by its own name;
    // F1.17 has a file of its own since the lead's B4493 and B4531, Dec 8, 2026 (its fourth take, shipped alone in
    // the commit before this). F1.02 has a file of its own since the same mails (its fourth take, shipped alone).
    // F1.01 has a file of its own since the lead's mail B4638 (3), Dec 8, 2026 (its sixth take, shipped alone in this
    // commit; seen red first with "F1.01: expected 1.22 to be undefined") and is in Sal's pool by its own name: the
    // cue B2.r01 no longer stands in for it (seen red with "expected [ 'F1.01', 'F1.02', 'F1.03', ... ] to deeply
    // equal [ 'B2.r01', 'F1.02', 'F1.03', ... ]").
    expect(leftOut).toEqual([]);
    expect(inTheList("F1.01")).toBeGreaterThan(0);
    expect(inTheList("F1.05")).toBeGreaterThan(0);
    expect(inTheList("F1.17")).toBeGreaterThan(0);
    expect(inTheList("F1.02")).toBeGreaterThan(0);
    // D2.r02 has a file since B3885 (3). It is a cue that names F1.01, and not the first such cue of the script
    // with a file (B2.r01 is); since F1.01 has its own file, neither cue is in Sal's pool.
    expect(inTheList("D2.r02")).toBeGreaterThan(0);
    expect(cuesNaming("Sal", "F1.01").slice(0, 1)).toEqual(["B2.r01"]);
    expect(cuesNaming("Sal", "F1.01")).toContain("D2.r02");
    expect(laughRowsFor(engine.world, "Sal").shipped).toEqual(["F1.01", "F1.02", "F1.03", "F1.04", "F1.05"]);
    // Vince's pool is F1.17 by its own name since it has a file (read on the shipped tree, seen red first with
    // "expected [ 'F1.17' ] to deeply equal [ 'D2.r04' ]"): the cue D2.r04 no longer stands in for it.
    expect(laughRowsFor(engine.world, "Vince").shipped).toEqual(["F1.17"]);
  });
  it("asked for a row six times, a man starts only rows that have a file; with the files of all his rows but one taken away he starts that one alone", () => {
    for (const man of ["Sal", "Donnie"] as const) {
      const picked = askedFor(man, inTheList, 6);
      expect(picked.length, man).toBeGreaterThanOrEqual(2);
      for (const id of picked) expect(inTheList(id), `${man} started ${id}`).toBeGreaterThan(0);
      // F1.01 has a file of its own since B4638 (3): the game may start it, so it is no longer named here (this line
      // read green with it and without it on the shipped tree; it was taken out because the row's reason is gone,
      // not from a red print). D2.r02, a cue that names F1.01, is in no pool.
      for (const id of picked) expect(["D2.r02"], `${man} started ${id}`).not.toContain(id);
    }
    // Donnie's five rows each have a file. Four are taken away (as a file that is not in the list of files is):
    // the game no longer chooses them.
    const gone = new Set(["F1.31", "F1.32", "F1.34", "F1.35"]);
    for (const id of gone) for (const cue of cuesNaming("Donnie", id)) gone.add(cue);
    const without: Seconds = (id) => (gone.has(id) ? undefined : inTheList(id));
    const picked = askedFor("Donnie", without, 6);
    expect(picked.length).toBeGreaterThanOrEqual(1);
    expect([...new Set(picked)]).toEqual(["F1.33"]);
  });
});
