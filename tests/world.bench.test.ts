// The look's bench and the game (the lead's ruling B157). The bench is drawn only when a still's address asks for it.
// Checked here without a browser: the game's own address asks for nothing, so no bench is built and the stage is drawn
// as it stands; a still that asks for the old bench (`bench=ball`) still shows the room and the bench alone behind its
// grey card; a still that asks for `men` (heads at the men's places, bench/men.mjs) builds no card and hides nothing.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { system } from "../src/scenes/room";
import { buildRoomShapes, loadShapes, shapeFile, type RoomShapes } from "../src/scenes/room/shapes";
import { benchAsk, buildBench } from "../src/world";
import { ownWideShown } from "../src/world/bench/trial.mjs";

const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
const stageOf = (): Stage => {
  const root = new THREE.Group();
  const scene = new THREE.Scene();
  scene.add(root);
  return { root, scene, camera: new THREE.PerspectiveCamera(), tier: "rough", standIn: (id, object) => markStandIn(id, object) };
};
const frameOf = (world: World): FrameInfo => ({ tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier: "rough", diagnostic: "none", captions: false });
const worldNow = (): World => {
  const world = emptyWorld(config, config.seed);
  system.init(world, ctx);
  return world;
};
/** The room built at this address, with one thing more on the stage that is not the room's (a man, say), and drawn once. */
const drawnAt = (search: string | null, shapes: RoomShapes) => {
  if (search !== null) vi.stubGlobal("location", { search });
  const stage = stageOf();
  const man = new THREE.Group();
  man.name = "sal";
  stage.root.add(man);
  const drawing = buildRoomShapes(stage, ctx, shapes);
  const world = worldNow();
  drawing.draw(world, frameOf(world));
  const names: string[] = [];
  stage.root.traverse((o) => {
    names.push(o.name);
    const material = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (material?.name) names.push(material.name);
  });
  return { man, names };
};

describe("the look's bench", () => {
  let shapes: RoomShapes;
  beforeAll(async () => {
    const bytes = readFileSync(resolve(__dirname, "../public", shapeFile("rough")));
    shapes = await loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, "rough");
  });
  afterEach(() => vi.unstubAllGlobals());

  it("is asked for by a still's address alone: the game's own address asks for nothing", () => {
    expect(benchAsk()).toEqual({ things: [], lamp: null, neon: null });
    vi.stubGlobal("location", { search: "?tier=film&seed=1987&preset=hand.before-draw" });
    expect(benchAsk()).toEqual({ things: [], lamp: null, neon: null });
    vi.stubGlobal("location", { search: "?bench=men&lamp=0" });
    expect(benchAsk()).toEqual({ things: ["men"], lamp: 0, neon: null });
  });
  it("is not built at the game's own address, with or without a page, and what stands on the stage stays shown", () => {
    for (const search of [null, "", "?tier=rough&seed=1987"]) {
      const { man, names } = drawnAt(search, shapes);
      expect(names.filter((n) => n.startsWith("world.bench")), String(search)).toEqual([]);
      expect(man.visible, String(search)).toBe(true);
      vi.unstubAllGlobals();
    }
  });
  it("as before shows the room and the bench alone behind its card when a still asks for a ball", () => {
    const { man, names } = drawnAt("?bench=ball", shapes);
    expect(names).toContain("world.bench");
    expect(names).toContain("world.bench.card");
    expect(man.visible).toBe(false);
  });
  it("with `men` builds no card and hides nothing: the heads stand beside the table and the men as the game draws them", () => {
    const { man, names } = drawnAt("?bench=men", shapes);
    expect(names).toContain("world.bench");
    expect(names).not.toContain("world.bench.card");
    expect(man.visible).toBe(true);
    const parent = new THREE.Group();
    expect(buildBench(parent, "rough", ["men"]).alone).toBe(false);
    expect(buildBench(parent, "rough", ["ball", "head"]).alone).toBe(true);
  });
});

describe("a try of the men's light and the game's own wide light", () => {
  it("leaves the game's wide light lit unless a try says `ownWide: false`", () => {
    for (const trial of [undefined, {}, { name: "base" }, { name: "w3", wide: { strength: 3, decay: 0 }, bounce: 0.5 }, { name: "t", ownWide: true }]) expect(ownWideShown(trial), JSON.stringify(trial)).toBe(true);
    expect(ownWideShown({ name: "up05", ownWide: false, wide: { strength: 3, decay: 0, up: 0.5 } })).toBe(false);
  });
  it("draws the page's own lights as they are with `built: true`, whatever else the try says", () => {
    expect(ownWideShown({ name: "built", built: true })).toBe(true);
    expect(ownWideShown({ name: "built", built: true, ownWide: false })).toBe(true);
  });
  it("is asked by men.mjs once a try, and the wide light is touched only where the page has one", () => {
    const text = readFileSync(resolve(__dirname, "../src/world/bench/men.mjs"), "utf8");
    expect(text).toContain("ownWide: ownWideShown(trial)");
    expect(text).toContain("if (lights.wide) {");
    expect(text.match(/lights\.wide\.visible = /g)).toHaveLength(1);
  });
  it("gives the try's wide light a shadow only when the try says `shadow: true`", () => {
    const text = readFileSync(resolve(__dirname, "../src/world/bench/men.mjs"), "utf8");
    expect(text).toContain("wide.castShadow = false;");
    expect(text).toContain("const shadow = !!w && w.shadow === true;");
    expect(text.match(/castShadow = /g)).toHaveLength(2);
  });
});
