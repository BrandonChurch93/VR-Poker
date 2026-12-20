import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Ctx, type World } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { system } from "../../src/scenes/table";
import { stepPaths } from "../../src/scenes/table/cards";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { bringStacks, moneyOf, potOf, toPot, worthOf } from "../../src/scenes/table/money";
import { bringBackStrays, hold } from "../../src/scenes/table/queries";
import { layAt, makeThing } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { LOADER_GLOBALS } from "../table.helpers";

beforeAll(async () => { await readTheList(); });
afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// Read the actual table's instance rows, not a second copy of its visibility rule.
async function drawer(tier: "rough" | "film") {
  vi.stubGlobal("window", {});
  for (const [key, value] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(key, value);
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const name = url.includes("table_props.") ? "table_props" : "table";
    const bytes = readFileSync(`public/models/table/${name}.${tier}.glb`);
    return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  });
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  await buildTable({ scene, root, tier, camera: new THREE.PerspectiveCamera(), standIn: () => {} }, { config, clock: clockNumbers() } as Ctx);
  return (w: World, id: string) => {
    system.draw!(w, { tick: w.tick, frame: -1, seed: w.seed, tier, diagnostic: "none", shutter: 0, next: null, captions: false });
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

for (const tier of ["rough", "film"] as const) {
  it(`${tier}: the same ten is drawn once at every physical pose from floor through launch and rest`, async () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
    setSource(hands);
    const wait = (ready: () => boolean) => {
      while (!ready() && w.tick < 4000) engine.step(1);
      assert(ready());
    };
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    const t = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && t.asleep)
      .sort((a, b) => b.p[1] - a.p[1])[0]!;
    const balance = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.potDollars,
      worthOf(potOf(w.things)), worthOf(moneyOf(w.things, "You"))]);
    const before = balance();
    hands.add([{ do: "take", hand: "right", thing: t.id }, { do: "toss", hand: "right", toward: [1.4, 0.9] }, { do: "rest", hand: "right" }]);
    wait(() => w.tick === 1509);
    const draw = await drawer(tier);
    let last = t.p;
    for (; w.tick <= 1601; engine.step(1)) {
      assert.equal(balance(), before);
      assert.equal(w.things.list.filter(o => o.id === t.id).length, 1);
      assert(!w.hands.left.holds && !w.hands.right.holds && !t.heldBy);
      const rows = draw(w, t.id);
      assert.equal(rows.length, 1, "visible rows at " + w.tick);
      const [x, y, z] = rows[0]!;
      assert(Math.hypot(x - t.p[0], y - t.p[1], z - t.p[2]) < 1e-6);
      assert(Math.hypot(x - last[0], y - last[1], z - last[2]) < 0.051);
      last = [x, y, z];
      if (w.tick === 1509) assert.equal(t.where, "floor");
      if (w.tick >= 1510 && w.tick <= 1557) {
        assert.equal(t.where, "man");
        assert.equal(t.data.pathT0, 1556);
        assert.equal(w.men.Donnie.handback?.id, t.id);
      }
      assert.equal(t.data.stackLiftEnd, w.tick === 1557 ? true : undefined);
      if (w.tick === 1557) expect(t.p).toEqual([t.data.fromX, t.data.fromY, t.data.fromZ]);
      if (w.tick === 1558) assert.equal(t.where, "air");
      if (w.tick === 1600) assert(t.where === "table" && t.asleep);
    }
  }, 60000);

  it(`${tier}: a seek to release needs no prior draw; unstamped top-ups stay hidden`, async () => {
    const draw = await drawer(tier);
    const { w, t, launch } = returning();
    const [top] = bringStacks(w.things, "You", "Donnie", 1, launch - 1, clockNumbers());
    stepPaths(w.things, launch);
    w.tick = launch + 1;
    expect(top.p).toEqual(t.p);
    expect(draw(w, t.id)).toHaveLength(1);
    expect(draw(w, top.id)).toHaveLength(0);
    stepPaths(w.things, launch + 1);
    w.tick++;
    expect(draw(w, t.id)).toHaveLength(1);
    expect(t.data.stackLiftEnd).toBeUndefined();
    expect(hold(w.things, t.id, "left", { p: t.p, q: t.q })).toBe(true);
    expect(draw(w, t.id)).toHaveLength(1);
    expect(t.data.stackLiftEnd).toBeUndefined();
  });
}

function returning() {
  const w = emptyWorld(config, 1987);
  const t = makeThing(w.things, "stack", [1.667, 0.003, 0.97], {
    owner: "You", where: "floor", data: { spot: "pile", pile: 0, stackExit: 0 },
  });
  expect(bringBackStrays(w.things, 100, clockNumbers())).toEqual([t.id]);
  return { w, t, launch: Number(t.data.pathT0) };
}

it("no release marker survives payment, direct placement or a skipped launch step", () => {
  for (const action of ["pay", "lay", "skip"]) {
    const { w, t, launch } = returning();
    if (action === "skip") stepPaths(w.things, launch + 1);
    else {
      stepPaths(w.things, launch);
      expect(t.data.stackLiftEnd).toBe(true);
      if (action === "pay") toPot(w.things, t, launch, clockNumbers());
      else layAt(w.things, t, 0, 0, t.q);
    }
    expect(t.data.stackLiftEnd).toBeUndefined();
    expect(t.data.stackLiftTicks).toBeUndefined();
  }
});
