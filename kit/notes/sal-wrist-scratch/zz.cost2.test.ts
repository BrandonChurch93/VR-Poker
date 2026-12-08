import { performance } from "node:perf_hooks";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const TICKS = 1000;
const BOX = { x0: -0.45, x1: -0.04, z0: -0.46, z1: -0.12 };
describe("cost after a won stack", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}`, async () => {
      readTheList();
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = await builtSal({ site: "/", standIn: () => { throw new Error("stand-in asked"); }, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const won = (): number => world.things.list.filter((t: any) => t.where === "table" && typeof t.id === "string" && t.id.startsWith("stack.") && !t.id.startsWith("stack.Sal.") && t.p[0] >= BOX.x0 && t.p[0] <= BOX.x1 && t.p[2] >= BOX.z0 && t.p[2] <= BOX.z1).length;
      const own = (): number => world.things.list.filter((t: any) => t.where === "table" && typeof t.id === "string" && t.id.startsWith("stack.Sal.") && t.p[0] >= BOX.x0 && t.p[0] <= BOX.x1 && t.p[2] >= BOX.z0 && t.p[2] <= BOX.z1).length;
      let firstWon = -1, drawMs = 0, ticks = 0, withWon = 0, wonMost = 0, ownMost = 0, beforeMs = 0, beforeTicks = 0;
      while (!world.game.over && ticks < TICKS) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier, diagnostic: "none", captions: false };
        const w = won();
        if (firstWon < 0 && w > 0) firstWon = world.tick;
        const t0 = performance.now();
        sal.draw(world, f);
        const ms = performance.now() - t0;
        if (firstWon >= 0) {
          drawMs += ms; ticks++;
          if (w > 0) withWon++;
          wonMost = Math.max(wonMost, w); ownMost = Math.max(ownMost, own());
        } else { beforeMs += ms; beforeTicks++; }
      }
      sal.dispose?.();
      console.log(`COST2 ${tier} seed ${SEED}: the first won stack stands in his place at tick ${firstWon}; the ${ticks} ticks from it: sal.draw ${(drawMs / ticks).toFixed(3)} ms a tick (${drawMs.toFixed(1)} ms); a won stack standing on ${withWon} of them, at most ${wonMost} won and ${ownMost} of his own standing; the ${beforeTicks} ticks before it: ${(beforeMs / Math.max(1, beforeTicks)).toFixed(3)} ms a tick`);
      expect(ticks).toBe(TICKS);
    }, 600_000);
  }
});
