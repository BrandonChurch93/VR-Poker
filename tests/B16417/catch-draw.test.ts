import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { Ctx, Thing, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { system } from "../../src/scenes/table";
import { holdPointOf } from "../../src/scenes/table/cards";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { bringStacks } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { LOADER_GLOBALS } from "../table.helpers";

// One throw for both tiers. No manually assigned hits, moves, cash, paths or sound cues.
const seed = 16417, id = "stack.You.14", frames: World[] = [];
const cash = (w: World) => w.things.list.find(t => t.id === id)!;
beforeAll(async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed, autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  night.setSource({ name: "scripted", at: (tick, world) => hands.at(tick, world) });
  engine.step(30);
  const eye = tablePort.layout(w).menEyes.Vince, t = cash(w);
  const start = w.sound.events.length, hits: number[] = [], payments: number[] = [];
  hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eye[0], eye[2]] }, { do: "rest", hand: "left" }]);
  let grip = -1, release = -1, caught = -1, rest = -1;
  for (let n = 0; n < 500; n++) {
    const tick = w.tick, before = w.game.view!;
    const you = before.seats.You.dollars, man = before.seats.Vince.dollars, pot = before.potDollars;
    engine.step(1);
    if (grip < 0 && t.heldBy === "left") grip = tick;
    if (grip >= 0 && release < 0 && t.heldBy === null) release = tick;
    for (const row of w.things.happened) if (row.what === "hit" && row.id === id) {
      assert.equal(row.on, "Vince");
      hits.push(tick);
    }
    for (const e of w.game.happenings) if (e.kind === "money_spent") {
      const after = w.game.view!;
      assert.deepEqual([e.to, e.what, e.stacks, e.dollars], ["Vince", "hands.cash:" + id, 1, 10]);
      assert.deepEqual([after.seats.You.dollars, after.seats.Vince.dollars, after.potDollars], [you - 10, man + 10, pot]);
      payments.push(tick);
    }
    if (t.data.keptTick === tick) {
      assert.equal(caught, -1);
      caught = tick;
      assert.deepEqual(t.p, holdPointOf("Vince"));
    }
    if (caught >= 0 && rest < 0) {
      assert.equal(t.owner, "Vince");
      assert.equal(w.things.list.filter(x => x.id === id).length, 1);
      frames.push(structuredClone(w));
      if (t.where === "table" && t.asleep && !t.data.path) rest = tick;
    }
  }
  const sounds = w.sound.events.slice(start).filter(e => e.id === "catch.palm");
  console.log(JSON.stringify({ seed, id, grip, release, hits, payments, caught, rest, sounds }));
  assert(grip >= 0 && release > grip && hits.length === 1 && hits[0] >= release);
  assert(payments.length === 1 && payments[0] >= hits[0] && caught === payments[0] + 1 && rest > caught);
  assert.deepEqual(sounds.map(e => [e.action, e.tick, e.source, e.at, e.loop]), [["play", caught, "stack", holdPointOf("Vince"), false]]);
}, 60000);

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

for (const tier of ["rough", "film"] as const) it(tier + ": one real caught stack from palm to pile", async () => {
  vi.stubGlobal("window", {});
  for (const [key, value] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(key, value);
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const name = url.includes("table_props.") ? "table_props" : "table";
    const file = readFileSync(`public/models/table/${name}.${tier}.glb`);
    return new GLTFLoader().parseAsync(Uint8Array.from(file).buffer, "");
  });
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  await buildTable({ scene, root, tier, camera: new THREE.PerspectiveCamera(), standIn: () => {} }, { config, clock: clockNumbers() } as Ctx);
  let maxError = 0;
  function count(w: World, target = cash(w)) {
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...target.p), new THREE.Quaternion(...target.q), new THREE.Vector3(1, 1, 1));
    system.draw!(w, { tick: w.tick, frame: -1, seed, tier, diagnostic: "none", shutter: 0, next: null, captions: false });
    let rows = 0;
    root.traverseVisible(obj => {
      if (obj.name !== "every stack") return;
      const mesh = obj as THREE.InstancedMesh;
      for (let i = 0; i < mesh.count; i++) if (mesh.userData.rows[i] === target.id) {
        rows++;
        const actual = new THREE.Matrix4();
        mesh.getMatrixAt(i, actual);
        const place = mesh.userData.place(i);
        matrix.elements.forEach((v, j) => {
          maxError = Math.max(maxError, Math.abs(actual.elements[j] - v), Math.abs(place[j] - v));
        });
      }
    });
    return rows;
  }
  const first = frames[0], launch = Number(cash(first).data.keptLeaves);
  const lastHeld = frames.findIndex(w => w.tick === launch + 1);
  assert(lastHeld > 0 && cash(frames[lastHeld]).where === "man" && cash(frames[lastHeld + 1]).where === "air");
  const seek = [lastHeld, frames.length - 1, 0, lastHeld + 1, lastHeld, 0].map(i => count(frames[i]));
  const counts = frames.map(w => count(w));
  const negative = (alter: (w: World, t: Thing) => void) => {
    const copy = structuredClone(first);
    alter(copy, cash(copy));
    return count(copy);
  };
  const control = structuredClone(first);
  const [top] = bringStacks(control.things, "Vince", "Vince", 1, control.tick, clockNumbers());
  assert.deepEqual(top.p, cash(control).p);
  const guards = {
    topUp: count(control, top),
    stale: negative(w => { w.tick = launch + 2; }),
    before: negative(w => { w.tick = Number(cash(w).data.keptTick) - 1; }),
    mismatch: negative((_, t) => { t.data.pathT0 = launch + 1; }),
    notFinite: negative((_, t) => { t.data.keptLeaves = t.data.pathT0 = Infinity; }),
    badTick: negative((_, t) => { t.data.keptTick = NaN; }),
    owner: negative((_, t) => { t.owner = "Sal"; }),
    point: negative((_, t) => { t.p[0] += .01; }),
    origin: negative((_, t) => { t.data.fromZ = 1; }),
    hand: negative((_, t) => { t.heldBy = "right"; }),
    grip: negative(w => { w.hands.left.holds = id; }),
    pot: negative((_, t) => { t.data.spot = "pot"; }),
    path: negative((_, t) => { t.data.path = false; }),
    move: negative((_, t) => { t.data.mvSeat = "Vince"; }),
  };
  console.log(JSON.stringify({ tier, launch, firstWorld: first.tick, lastWorld: frames[frames.length - 1].tick,
    held: counts.slice(0, lastHeld + 1).join(""), flightToRest: counts.slice(lastHeld + 1).join(""), seek, guards, maxError }));
  expect(Object.values(guards).every(n => n === 0)).toBe(true);
  expect(maxError).toBeLessThan(1e-6);
  expect(counts.filter(n => n !== 1).length, "ticks without exactly one stack").toBe(0);
  expect(seek).toEqual([1, 1, 1, 1, 1, 1]);
}, 60000);
