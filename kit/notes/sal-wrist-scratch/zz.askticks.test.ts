// SCRATCH, never committed (B4054): the ticks of Sal's pulls of the pot with the askings made and left out on
// each, to choose the tick of the px read. env SEED, END, FROM.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { askCheck } from "../src/scenes/sal/built/posedcheck";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";
const SEED = Number(process.env.SEED ?? 2), END = Number(process.env.END ?? 9500), FROM = Number(process.env.FROM ?? 0);
describe("askticks", () => {
  it("film", async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = await builtSal({ site: "/", standIn: (() => { throw new Error("stand-in"); }) as never, load: () => joinFromDisk("film") })(SAL, stage, ctx);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    askCheck.on = true;
    const rows: string[] = [];
    try {
      while (!world.game.over && world.tick < END) {
        n.engine.step(1);
        const m0 = askCheck.made, l0 = askCheck.leftOut;
        sal.draw(world, { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false } as FrameInfo);
        const s = (world.men as any).Sal;
        if (world.tick >= FROM && (askCheck.leftOut > l0 || askCheck.made > m0)) rows.push(`${world.tick}:${s.action}:${askCheck.made - m0}m:${askCheck.leftOut - l0}l`);
      }
    } finally { askCheck.on = false; }
    console.log(`ASKTICKS seed ${SEED} to ${world.tick}: ${rows.length} ticks with askings; differ ${askCheck.differ}; ` + rows.slice(0, 400).join(" "));
    expect(rows.length).toBeGreaterThan(0);
  }, 300_000);
});
