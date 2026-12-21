import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, stillInputs, type Ctx, type Vec3 } from "../../src/core/world";
import { system as table } from "../../src/scenes/table";
import { createSoundSystem } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";
import { keysDownHeard } from "../../src/sound/things";

// Sound boundary only. Feed ordered log rows and an accepted event, not a hand or a night.
beforeAll(async () => { await readTheList(); });
const now = 300, past: Vec3 = [0, 0.744, 0.1], home: Vec3 = [-0.29, 0.744, 0.208];
type Row = [age: number, at: Vec3 | null, source?: string, action?: "stop" | "set"];
const cases: [string, Row[], boolean, boolean][] = [
  ["no drop", [], false, false],
  ["own side", [[60, home]], true, false],
  ["physical timing", [[72, past]], true, true],
  ["age limit", [[150, past]], true, true],
  ["expired", [[151, past]], false, false],
  ["past then home", [[120, past], [60, home]], true, false],
  ["home then past", [[120, home], [60, past]], true, true],
  ["same tick home last", [[0, past], [0, home]], true, false],
  ["same tick past last", [[0, home], [0, past]], true, true],
  ["seat only", [[20, past, "seat:You"]], false, false],
  ["missing position", [[20, null]], false, false],
  ["future", [[-1, past]], false, false],
  ["stop", [[0, past, undefined, "stop"]], false, false],
  ["non-placement rows do not hide past", [[72, past], [35, home, "seat:You"], [20, home, undefined, "stop"], [5, home, undefined, "set"], [-1, home]], true, true],
  ["far half", [[70, [0.4, 0.744, -0.18]]], true, true],
  ["invalid newest cannot confirm", [[80, past], [50, [0, NaN, 0]]], true, false],
  ["infinite x", [[50, [Infinity, 0.744, -0.2]]], true, false],
];
for (const [name, rows, heard, suppress] of cases) it(name, () => {
  const world = emptyWorld(config, config.seed), clock = clockNumbers();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem();
  table.init(world, ctx);
  sound.init?.(world, ctx);
  for (const [age, at, source, action] of rows) {
    world.tick = now - age;
    addSound(world, { id: "keys.drop", at, source: source ?? null, action: action ?? "play" });
  }
  world.tick = now;
  world.game.happenings = [{ kind: "keys_staked", tick: now, hand: 3 }];
  assert.equal(keysDownHeard(world, clock.tickHz), heard);
  assert.equal(keysDownHeard(world, clock.tickHz, "stake"), suppress);
  const from = world.sound.events.length;
  sound.step(world, stillInputs(now, config), now, ctx);
  const added = world.sound.events.slice(from).filter(e => e.id === "keys.drop" && e.action === "play");
  assert.deepEqual(added.map(e => [e.tick, e.source]), suppress ? [] : [[now, "seat:You"]]);
});
