// THE STREET IS JOINED TO THE ROOM (kit/addenda/014, sections 3.2 and 4; the manager's calls M54 and M69).
// One whole night through the game's own systems (`startNight`, preset night.first, the made-up player). This file
// gives no siren and calls no schedule of the tests: whatever siren the night has, the room's system asked for.
// Held, in one sentence: in a whole night, a siren due is called by the room and the row of street.siren_pass is
// written on the tick the talk starts it.
//
// It reads only what stood before the street was joined (the talk's record of the night's sirens, the sound log), so
// on a tree with no street it runs and fails on its sentence, not on a missing name.
import { expect, test } from "vitest";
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
