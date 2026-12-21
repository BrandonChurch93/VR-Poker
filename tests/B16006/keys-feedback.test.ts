import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { isPastLineOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { keysDownHeard } from "../../src/sound/things";

beforeAll(async () => { await readTheList(); });

// Stock live pre-roll to the actual offer as in B15628. From the offer onward,
// use page mouse inputs and the stamped keyboard shortcut, never named moves.
for (const route of ["Y", "past", "home then Y"] as const)
it(route + ": one stake, one cue for that stake", () => {
  const n = startNight({ preset: "keys.offer", seed: 5, mode: "live", autoplay: false });
  const w = n.engine.world, room = gameViews["room.v1"], aspect = 16 / 9;
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const mouse = mouseHands(config, tablePort, {
    aspect, ahead: sub(room.aim, room.from), fovDegrees: eyesFovDegrees(config, aspect),
  });
  const shortcuts = pokerKeys(), queue: string[] = [];
  n.setSource({ name: "mouse", at(tick, world) {
    const a = mouse.at(tick, world);
    return queue.length ? { ...a, presses: [...a.presses, ...queue.splice(0)] } : a;
  } });
  const offered = () => {
    assert.deepEqual([w.game.view!.stage, w.game.pending?.actor, w.game.pending?.what],
      ["keys_offer", "You", "stake_keys"]);
    assert.equal(w.game.view!.player.hasKeys, true);
    assert.equal(ring.owner, "You");
  };
  assert.deepEqual([n.seed, n.notes, w.hands.autoplay], [5, [], false]);
  assert(w.game.happenings.some(e => e.kind === "keys_offered"));
  offered();
  const bank = w.game.view!.seats.You.dollars, start = w.tick;
  const stakes: number[] = [], inputs: number[] = [], other: string[] = [];
  const drops: { tick: number; source: string | null; at: Vec3 | null }[] = [];
  const trace: unknown[] = [];
  let y = -1, cursor = w.sound.events.length;
  const note = (what: string) => trace.push({ what, tick: w.tick, where: ring.where, held: ring.heldBy,
    asleep: ring.asleep, at: [...ring.p], over: tablePort.keysOverLine!(w), owner: ring.owner,
    spot: ring.data.spot, heard: keysDownHeard(w, config.clock.tickHz) });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      assert(tick - start < 900, "bounded offer window");
      n.engine.step();
      for (const m of w.hands.moves) if (m.do === "stake_keys") inputs.push(tick);
      for (const e of w.game.happenings) {
        if (e.kind === "keys_staked") stakes.push(tick);
        if (e.kind === "keys_kept" || e.kind === "move_refused" || e.kind === "night_ended" ||
            e.kind === "money_spent") other.push(e.kind);
      }
      while (cursor < w.sound.events.length) {
        const e = w.sound.events[cursor++]!;
        if (e.id === "keys.drop" && e.action === "play") drops.push({ tick: e.tick, source: e.source, at: e.at });
      }
      assert.equal(w.game.view!.seats.You.dollars, bank);
      assert.equal(w.things.list.filter(t => t.kind === "keys").length, 1);
    }
  };
  let x = 0, z = 0;
  const point = (at: Vec3) => {
    const q = mouse.screenOf(at);
    assert(q && q.every(v => Math.abs(v) <= 1), "visible target");
    for (let i = 1; i <= 5; i++) mouse.push(w.tick, {
      type: "move", x: x + (q[0] - x) * i / 5, y: z + (q[1] - z) * i / 5,
    });
    [x, z] = q;
  };
  try {
    step(30);
    note("offer");
    if (route !== "Y") {
      point(ring.p); step(20);
      mouse.push(w.tick, { type: "down" }); step(92);
      note("pickup");
      assert(ring.heldBy === "left" || ring.heldBy === "right");
      point(route === "past" ? [0, config.seat.tableHeightM, 0.1] : [-0.30, config.seat.tableHeightM, 0.18]);
      step(135); note("held");
      assert(ring.heldBy === "left" || ring.heldBy === "right");
      mouse.push(w.tick, { type: "up" });
      for (let i = 0; i < 160 && !drops.length; i++) step();
      note("drop");
      assert.equal(drops.length, 1);
      assert.equal(drops[0].source, null);
      const at = drops[0].at;
      assert(at && at.every(Number.isFinite));
      assert.equal(isPastLineOf("You", [at[0], at[2]]), route === "past");
      if (route === "home then Y") step(drops[0].tick + 60 - w.tick);
    }
    if (route !== "past") {
      offered();
      note("prior to Y");
      assert.equal(ring.heldBy, null);
      assert(ring.asleep && ring.where === "table" && !ring.data.path);
      assert(!tablePort.keysOverLine!(w) && !w.hands.reading.length && !stakes.length);
      assert.equal(keysDownHeard(w, config.clock.tickHz), route === "home then Y");
      if (route === "home then Y") assert.equal(w.tick - drops[0].tick, 60);
      assert(!mouseTakesKey(w, "KeyY", false));
      const press = shortcuts.press(w, "Y");
      assert(press);
      y = w.tick;
      queue.push(press);
    }
    step(210); note("after");
    assert.deepEqual(other, []);
    assert.equal(stakes.length, 1);
    assert.deepEqual(inputs, stakes);
    assert.equal(w.game.view!.player.hasKeys, false);
    assert.equal(ring.owner, null);
    assert.equal(ring.data.spot, "pot");
    assert(!ring.data.path && ring.heldBy === null);
    if (route === "past") {
      assert(stakes[0] > drops[0].tick && stakes[0] - drops[0].tick <= 150);
      assert.equal(drops.length, 1);
    } else {
      assert.deepEqual(stakes, [y]);
      assert.deepEqual(drops.filter(e => e.tick >= y).map(e => [e.tick, e.source]), [[y, "seat:You"]]);
      assert.equal(drops.length, route === "Y" ? 1 : 2);
    }
  } finally {
    console.log(JSON.stringify({ route, start, bank, inputs, stakes, y, drops, other, trace }));
  }
}, 85_000);
