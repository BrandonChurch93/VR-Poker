import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { stepCracks } from "../../src/scenes/table/crack";
import { mouthOf } from "../../src/scenes/table/peanut";
import { makeThing } from "../../src/scenes/table/things";
import { rankedOf, sounding, useBook } from "../../src/sound/log";
import { bookFromManifest, readManifest } from "../../src/sound/manifest";
import { ctxOf } from "../../src/sound/testing/night";
import { ACTIVITY_SOUNDS, stepActivities } from "../../src/sound/things";
import { TUNING } from "../../src/sound/tuning";

const seed = 1987;
const manifest = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest;
afterEach(() => useBook(null));

// The crack is the table's real one. For the pour, replay the two activity rows from
// table/pour.ts: speed here is flow in litres per second, not a collision in m/s.
function play(mode: "capture" | "live", cue: string, id: string) {
  const world = emptyWorld(config, seed, mode);
  const ctx = ctxOf(seed);
  const control = emptyWorld(config, seed, mode);
  const before = ctxOf(seed);
  const at: Vec3 = [0.1, 0.9, 0.3];
  const bottle = makeThing(world.things, "whiskey_bottle", at);
  for (let tick = 1; tick <= 32; tick++) {
    world.tick = control.tick = tick;
    world.things.happened.length = 0;
    if (cue === "peanut.crack") {
      const nut = makeThing(world.things, "peanut", mouthOf(world));
      nut.heldBy = "right";
      stepCracks(world, tick);
    } else {
      world.things.happened.push({ what: "activity", cue, id: bottle.id, at, speed: 0.06, on: cue === "pour.for" ? "Sal" : "You" });
    }
    const rows = stepActivities(world, ctx);
    expect(rows).toHaveLength(1);
    const previous = sounding(control, before, { id, at: world.things.happened[0].at });
    expect(rows[0]).toEqual({ ...previous, take: rows[0].take });
    if (tick > 1) expect(rows[0].take).not.toBe(world.sound.events[tick - 2].take);
  }
  for (const stream of ["sound.piece.", "sound.level."]) {
    expect(ctx.random.stream(stream + id).save()).toEqual(before.random.stream(stream + id).save());
  }
  return world.sound.events;
}

it.each([
  ["peanut.crack", "peanut.crack"],
  ["pour.own", "pour.glug"],
  ["pour.for", "pour.glug"],
])("%s reaches every kept piece, same log live and in capture", (cue, id) => {
  const capture = play("capture", cue, id);
  useBook(bookFromManifest(manifest));
  expect(play("live", cue, id)).toEqual(capture);
  const files = manifest.items[id].pieces.map(p => p.file);
  expect(files).toHaveLength(4);
  expect(new Set(capture.map(row => files[row.take]))).toEqual(new Set(files));
});

it("only these three cues opt in; measured or explicitly chosen pieces still win", () => {
  const unmeasured = { allPieces: true } as const;
  expect(ACTIVITY_SOUNDS.filter(line => "allPieces" in line).map(line => line.cue).sort())
    .toEqual(["peanut.crack", "pour.for", "pour.own"]);
  const ctx = ctxOf(seed), plain = ctxOf(seed);
  const world = emptyWorld(config, seed), other = emptyWorld(config, seed);
  const id = "pour.glug";
  for (const fields of [{ take: rankedOf(id)[0] }, { speed: 0.02 }, { force: TUNING.plainForce }, { force: 1 }]) {
    expect(sounding(world, ctx, { id, ...fields, ...unmeasured })).toEqual(sounding(other, plain, { id, ...fields }));
    expect(ctx.random.stream("sound.piece." + id).save()).toEqual(plain.random.stream("sound.piece." + id).save());
  }
});
