import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { Ctx, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { system } from "../../src/scenes/table";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { insideReach, LINE, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { LOADER_GLOBALS } from "../table.helpers";

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// Same CPU instance read as floor-cash-visible, no renderer or substitute for the drawer.
async function instances(w: World, id: string) {
  vi.stubGlobal("window", {});
  for (const [k, v] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(k, v);
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const file = url.includes("table_props.") ? "table_props" : "table";
    const bytes = readFileSync(`public/models/table/${file}.rough.glb`);
    return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  });
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  await buildTable({ scene, root, tier: "rough", camera: new THREE.PerspectiveCamera(), standIn: () => {} },
    { config, clock: clockNumbers() } as Ctx);
  return () => {
    system.draw!(w, { tick: w.tick, frame: -1, seed: w.seed, tier: "rough", diagnostic: "none", shutter: 0, next: null, captions: false });
    const positions: number[][] = [];
    root.traverseVisible(obj => {
      if (obj.name !== "every stack") return;
      const mesh = obj as THREE.InstancedMesh;
      for (let i = 0; i < mesh.count; i++) if (mesh.userData.rows[i] === id)
        positions.push(Array.from<number>(mesh.userData.place(i)).slice(12, 15));
    });
    return positions;
  };
}

it("returns the same unawarded pot ten, visible through pickup and home within §7 from first exit", async () => {
  await readTheList();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 2, mode: "live", byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  setSource(hands);
  while (w.tick < 1800 && w.game.pending?.actor !== "You") engine.step(1);
  engine.step(120);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const t = potOf(w.things).filter(o => o.kind === "stack" && o.where === "table" && !o.data.path)
    .sort((a, b) => b.p[1] - a.p[1])[0]!;
  assert(t && t.asleep && t.owner === null);
  const draw = await instances(w, t.id);
  const balance = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.potDollars,
    worthOf(potOf(w.things)), ...(["You", "Vince", "Sal", "Donnie"] as const)
      .map(s => [w.game.view!.seats[s].dollars, worthOf(moneyOf(w.things, s))])]);
  const before = balance();
  const limit = Math.round(engine.ctx.clock.tickHz * config.shop.returnSeconds);
  hands.add([{ do: "take", hand: "right", thing: t.id }, { do: "toss", hand: "right", toward: [1.4, .9] }, { do: "rest", hand: "right" }]);
  let held = false, exit = -1, release = -1, floor = -1, pickup = -1, flight = -1, stable = -1;
  let takes = 0, returns = 0, maxStep = 0;
  const missing: number[] = [];
  let reach = insideReach([t.p[0], t.p[2]]), rail = false, railExit = -1, stamp = -1, firstOutside = -1;
  const crossings = [{ tick: w.tick - 1, x: t.p[0], z: t.p[2], reach, rail }];
  const stampErrors: number[] = [];
  let freeFlight = 0;
  for (let i = 0; i < 900; i++) {
    const tick = w.tick, last = [...t.p];
    engine.step(1);
    assert(balance() === before && t.owner === null && t.data.spot === "pot");
    assert(w.things.list.filter(o => o.id === t.id).length === 1 && potOf(w.things).includes(t));
    for (const h of w.things.happened) if (h.id === t.id) {
      if (h.cue === "pot.take") takes++;
      if (h.what === "came_back") {
        returns++;
        assert(!t.heldBy && t.where === "man" && floor >= 0);
        pickup = tick;
      }
    }
    held ||= t.heldBy === "right" && w.hands.right.holds === t.id;
    if (!held) continue;
    if (!t.heldBy && release < 0) release = tick;
    const [x, y, z] = t.p;
    const inside = insideReach([x, z]), beyond = Math.hypot(x, z) > TABLE.radius;
    if (inside !== reach || beyond !== rail || (!inside && firstOutside < 0))
      crossings.push({ tick, x, z, reach: inside, rail: beyond });
    if (firstOutside < 0 && (!inside || beyond)) firstOutside = tick;
    if (pickup < 0) {
      if (beyond && railExit < 0) railExit = tick;
      if (inside && !beyond) exit = -1;
      else if (exit < 0 && (beyond || (reach && !inside))) exit = tick;
      stamp = Number(t.data.stackExit ?? -1);
      if (stamp !== exit) stampErrors.push(tick);
      if (t.where === "air" && !t.heldBy && !t.data.path) freeFlight++;
    }
    reach = inside;
    rail = beyond;
    if (firstOutside < 0) continue;
    if (floor < 0 && t.where === "floor") floor = tick;
    if (pickup >= 0 && flight < 0 && t.where === "air") flight = tick;
    if (pickup >= 0) maxStep = Math.max(maxStep, Math.hypot(x - last[0], y - last[1], z - last[2]));
    const rows = draw();
    if (!rows.length) missing.push(tick);
    else {
      assert.equal(rows.length, 1);
      assert(Math.hypot(x - rows[0][0], y - rows[0][1], z - rows[0][2]) < 1e-6);
    }
    if (flight >= 0 && t.where === "table" && t.asleep && !t.data.path && Math.hypot(x, z) <= LINE.potDiscRadius) {
      if (stable < 0) stable = tick;
      if (tick - stable === 120) break;
    } else assert(stable < 0);
  }
  console.log(JSON.stringify({ id: t.id, before, crossings, firstOutside, railExit, stamp, stampErrors, freeFlight,
    exit, release, floor, pickup, flight, stable, takes, returns,
    elapsed: stable - exit, limit, maxStep, missing: missing.length, first: missing[0], last: missing.at(-1) }));
  expect(hands.skipped).toEqual([]);
  expect([takes, returns]).toEqual([1, 1]);
  assert(exit >= 0 && release >= 0 && release < floor && exit < floor && floor < pickup && pickup < flight && flight < stable);
  expect(w.tick - 1 - stable).toBe(120);
  expect.soft(stampErrors).toEqual([]);
  expect.soft(stamp).toBe(exit);
  expect.soft(exit <= railExit && railExit < floor && freeFlight > 0).toBe(true);
  expect.soft(stable - exit).toBeLessThanOrEqual(limit);
  expect.soft(missing.length).toBe(0);
  expect.soft(maxStep).toBeLessThan(.1);
}, 60000);
