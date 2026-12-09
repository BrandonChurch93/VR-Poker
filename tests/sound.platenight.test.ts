// A whole first night in Node, the game's list read as the page reads it (the lead's B2104 (2), Dec 6, 2026):
// no plate goes before the tick its row last sounds. The night is night.first, seed 3, the made-up player playing
// on, walked in stretches so that no row runs near its time limit; pipeline/sound/platesound.mjs keeps the talk's
// sounds and the plates, tick by tick, as it does in the page. A row's sound is the file the game's list names
// for it; a row the list holds no file for has no sound and is counted apart, never as a plate that goes early.
// It measures ticks. How anything sounds is not in it and stays UNKNOWN.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
// @ts-expect-error pipeline/sound/platesound.mjs is plain ESM without a .d.ts file
import { RULE, countsOf, fileReaderOf, inTheList, newNote, noteTick, rowsOf, stateOfNote } from "../pipeline/sound/platesound.mjs";

const STRETCH = 20_000;
const LIMIT = 200_000;

describe("a whole first night (seed 3): the plates against the sound the page plays", () => {
  let night: ReturnType<typeof startNight> | null = null;
  const note = newNote(config.clock.tickHz);
  const walk = (ticks: number) => {
    const engine = night!.engine;
    for (let i = 0; i < ticks && !(engine.world as World).game.over; i++) {
      engine.step(1);
      noteTick(note, engine.world as World);
    }
    return (engine.world as World).game.over;
  };

  it("the list is read and the night begins", async () => {
    const read = await readTheList();
    expect(read.linesTimed).toBeGreaterThan(0);
    night = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    noteTick(note, night.engine.world as World);
    expect(note.firstTick).toBe(0);
  });

  for (let k = 0; k < LIMIT / STRETCH; k++) {
    it(`ticks ${k * STRETCH} to ${(k + 1) * STRETCH - 1}, or to the night's end`, () => {
      expect(night).not.toBeNull();
      walk(STRETCH);
      expect(note.lastTick).toBeGreaterThan(0);
    });
  }

  it("the night is over, and no plate goes before its row's last sounding by more than the give", () => {
    expect(note.over).toBe(true);
    const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    const rows = rowsOf(stateOfNote(note), fileReaderOf("audio/voice/cuts", list));
    expect(rows.length).toBeGreaterThan(300);
    // The lead's B4072 (1), Dec 8, 2026: a row the list holds whose cut wav is not on this disk (a tree that leaves
    // audio/**/*.wav out to save room) is named here, with the wav's path, before anything is said of a plate: the
    // row's length is read from that wav, so without it the row would come back with no sound and the line below
    // on rows with no sound would fail for a cause that is the tree's and not the plates', the list's or the night's.
    const ids: string[] = [...new Set<string>(rows.map((r: { id: string }) => r.id))].filter((id) => inTheList(list, id));
    const noCutWav = ids
      .map((id) => ({ id, wav: (list.items[id].pieces[0].source as string | undefined) ?? `audio/voice/cuts/${id}.wav` }))
      .filter((r) => !existsSync(r.wav) && !existsSync(`audio/voice/cuts/${r.id}.wav`))
      .map((r) => `the row ${r.id}: the game's list holds it and names ${r.wav} as its cut, and this tree holds no cut wav for it (the file is not on the disk)`);
    expect(noCutWav, `rows of the night that the game's list holds and that have no cut wav in this tree: ${noCutWav.length} of ${ids.length}; the test reads each row's length from its cut wav and cannot be read on a tree without them`).toEqual([]);
    const c = countsOf(rows);
    expect(RULE.tailGiveTicks).toBe(1);
    expect(c.plateGoesBeforeItsLastSoundingRows).toEqual([]);
    expect(c.plateGoesBeforeItsLastSounding).toBe(0);
    // A plate with no sound is a row the list holds no file for, and nothing else.
    for (const r of rows) expect(Boolean(r.noSound), r.id).toBe(!inTheList(list, r.id));
    // Every row that sounds and has a plate was read against its last sounding.
    const read = rows.filter((r: { noSound?: string; plateGoesTick: number | null }) => !r.noSound && r.plateGoesTick !== null);
    expect(read.length).toBeGreaterThan(300);
    for (const r of read) expect(r.plateGoesAfterLastSoundingTicks, r.id).not.toBeNull();
  });
});
