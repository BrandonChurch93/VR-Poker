// THE STREET IS JOINED TO THE ROOM (kit/addenda/014, sections 3.2 and 4; the manager's calls M54 and M69).
// One whole night through the game's own systems (`startNight`, preset night.first, the made-up player). This file
// gives no siren and calls no schedule of the tests: whatever siren the night has, the room's system asked for.
// Held, in one sentence: in a whole night, a siren due is called by the room and the row of street.siren_pass is
// written on the tick the talk starts it.
//
// It reads only what stood before the street was joined (the talk's record of the night's sirens, the sound log), so
// on a tree with no street it runs and fails on its sentence, not on a missing name.
import { expect, test } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { sirenSpanOfTheList } from "../src/capture/testing/sirens";
import { sirensOf } from "../src/talk";
import { SIREN_SOUND } from "../src/talk/tuning";

const hz = config.clock.tickHz;
const SEED = 2;
const MISSING = "in a whole night, a siren due is called by the room and the row of street.siren_pass is written on the tick the talk starts it";

test(`the street is joined: ${MISSING} (seed ${SEED})`, { timeout: 300_000 }, () => {
  const span = sirenSpanOfTheList();
  expect(span, "the shipped list gives the siren's sounding span (public/audio/manifest.json)").not.toBeNull();
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true, soundingSpan: (id) => (id === SIREN_SOUND ? span : null) });
  const world = night.engine.world as World;
  while (!world.game.over && world.tick < 60 * 60 * hz) night.engine.step(1);
  expect(world.game.over, `seed ${SEED}: the night ends inside an hour of ticks`).toBe(true);

  const sirens = sirensOf(world);
  const plays = world.sound.events.filter((e) => e.id === SIREN_SOUND && e.action === "play");
  console.log(`MEASURED seed ${SEED}: last tick ${world.tick}; sirens started by the talk ${sirens.length} (ticks ${sirens.map((s) => s.startTick).join(", ") || "none"}); play rows of ${SIREN_SOUND} ${plays.length} (ticks ${plays.map((e) => e.tick).join(", ") || "none"})`);

  // A siren due is called by the room: nothing else in this night asks for one.
  expect(sirens.length, `MISSING: ${MISSING}. Sirens started in the night of seed ${SEED}`).toBeGreaterThanOrEqual(1);
  // The row is written on the tick the talk starts it: one play for each siren, on its start tick.
  expect(plays.map((e) => e.tick), `MISSING: ${MISSING}. The ticks of the play rows of ${SIREN_SOUND}`).toEqual(sirens.map((s) => s.startTick));
});

// THE ROOM IMPORTS NOTHING OF THE TALK OR OF THE SOUND. The sound reads the room's places from the room's index
// (src/sound/places.ts, system.ts, radio.ts), and the talk reads the sound (src/talk/system.ts, since Dec 5, 2026).
// A room file that imports the talk closes a ring: sound, room, talk, sound. MEASURED on the street as it was first
// laid (c8013027, Dec 7, 2026): one ring of 12 files, and 24 of the sound's 78 test files failed that pass without
// the street (`createSoundSystem is not a function` where a file enters by src/sound/system.ts; a bed with no place).
// So the talk's door is handed to the street (`streetDoor`), by the one list that joins the systems, and no file of
// the room imports the talk. A type-only import is not an import of the page and is let through.
test("no file of src/scenes/room imports the talk or the sound, so the sound, the room and the talk make no ring", () => {
  const dir = "src/scenes/room";
  const found: string[] = [];
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".ts"))) {
    const text = readFileSync(`${dir}/${name}`, "utf8");
    for (const m of text.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+"(\.\.\/\.\.\/(?:talk|sound)(?:\/[^"]*)?)"/gm)) found.push(`${dir}/${name} imports ${m[1]}`);
  }
  expect(found, "MISSING: the room stands clear of the talk and the sound; the street gets the talk's door handed in").toEqual([]);
});
