// A whole first night in Node, the game's list read as the page reads it (the lead's B2104 (2), Dec 6, 2026):
// no plate goes before the tick its row last sounds. The night is night.first, seed 3, the made-up player playing
// on, walked in stretches so that no row runs near its time limit; pipeline/sound/platesound.mjs keeps the talk's
// sounds and the plates, tick by tick, as it does in the page. A row's sound is the file the game's list names
// for it; a row the list holds no file for has no sound and is counted apart, never as a plate that goes early.
// It measures ticks. How anything sounds is not in it and stays UNKNOWN.
import { readFileSync } from "node:fs";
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
