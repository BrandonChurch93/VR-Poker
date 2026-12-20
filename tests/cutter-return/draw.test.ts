import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Ctx, type Stage, type Vec3 } from "../../src/core/world";
import { makeThing, system, TABLE } from "../../src/scenes/table";
import { stepBought } from "../../src/scenes/table/bought";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { KEPT, keptAt, placeKeptInList } from "../../src/shop/kept";
import { CUTTER } from "../../src/shop/stockcutter";
import { keepStep, newKeepMemory } from "../../src/shop/vincekeeps";

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(["rough", "film"] as const)("%s: one table cutter through grip, catch, rail, release and return", async tier => {
  // Parse both shipped GLBs. As in table.albedo, substitute only file transport and bitmap decode.
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const data = readFileSync("public/" + url.replace(/^\/+/, ""));
    return new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, "");
  });
  const stage: Stage = {
    tier, root: new THREE.Group(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    standIn: id => { throw new Error("unexpected stand-in " + id); },
  };
  stage.root.userData.shopDrawsBought = true;
  const clock = clockNumbers(config);
  await buildTable(stage, { config, clock } as Ctx);
  const w = emptyWorld(config, 1987);
  const t = makeThing(w.things, CUTTER, [-.34, .85, .14], { id: CUTTER, where: "hand", owner: "You", data: { place: CUTTER } });
  t.heldBy = "left";
  w.hands.left.holds = CUTTER;
  w.hands.left.tracked = true;
  const draw = (tick: number, at: Vec3) => {
    w.tick = tick + 1;
    system.draw!(w, { tick, tier, frame: -1, next: null, seed: 1987, diagnostic: "none", shutter: 0, captions: false });
    const points: THREE.Vector3[] = [];
    stage.root.traverseVisible(obj => {
      if (obj.name === CUTTER) points.push(obj.position.clone());
      if (!(obj instanceof THREE.InstancedMesh)) return;
      for (let i = 0; i < obj.count; i++) if (obj.userData.rows?.[i] === CUTTER) {
        const m = new THREE.Matrix4();
        obj.getMatrixAt(i, m);
        points.push(new THREE.Vector3().setFromMatrixPosition(m));
      }
    });
    expect(points).toHaveLength(1);
    expect(points[0]!.distanceTo(new THREE.Vector3(...at))).toBeLessThan(1e-6);
    expect(placeKeptInList([], w.shop.kept ?? [], w.things.list, tick, 100)).toBe(0);
  };
  const mem = newKeepMemory(), since = 11;
  const keep = (tick: number, end = false) => keepStep(w, tick, mem, tick === since ? [CUTTER] : [], end, TABLE.feltY, .52);
  const ask = keep(since);
  expect(ask.orders).toEqual([]);
  w.shop.taken = [...ask.taken];
  w.shop.kept = mem.kept;
  draw(since, t.p);
  stepBought(w, since + 1, clock);
  expect(t.where).toBe("away");
  keep(since + 1);
  delete w.shop.taken;
  w.hands.left.holds = null;
  const row = mem.kept[0]!;
  for (const dt of [1, 24, KEPT.catchTicks, 84, KEPT.restTicks, 180]) draw(since + dt, keptAt(row, since + dt));
  const { back } = keep(240, true);
  expect(back).toHaveLength(1);
  delete w.shop.kept;
  Object.assign(w.shop, { back });
  draw(240, back[0]!.p);
  stepBought(w, 241, clock);
  expect(t.where).toBe("air");
  expect(t.data.vinceCutterSince).toBeUndefined();
  draw(241, t.p);
  Object.assign(t, { where: "table", p: [.1, TABLE.feltY + .01, .15], asleep: true });
  draw(290, t.p);
});
