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

/**
 * B1411 (3): Regression guard on Sal's per-tick draw cost during a real night.first walk (seed 9).
 * Catches O(verts) skinning or full-tree updateMatrixWorld regressions in clearStandingGlass (04e1088f)
 * and clearRightStandingProps (b33d6715) before they slow down the 8,000-tick join walk.
 */
describe("Sal draw cost (B1411 (3))", () => {
  const TICKS = 1000;
  const SEED = 9;

  for (const [tier, maxMsPerTick] of [
    ["film", 2.0],
    ["rough", 1.6],
  ] as const) {
    it(`${tier}: sal.draw stays <= ${maxMsPerTick} ms/tick across ${TICKS} ticks of night.first seed ${SEED}`, async () => {
      await readTheList();
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = {
        root,
        scene: new THREE.Scene(),
        camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
        tier,
        standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
      } as Stage;
      stage.scene.add(root);
      const noStandIn = (): never => {
        throw new Error("stand-in asked");
      };
      const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = n.engine.world;
      let drawMs = 0;
      let ticks = 0;
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        n.engine.step(1);
        const f: FrameInfo = {
          tick: world.tick,
          shutter: 0,
          next: null,
          frame: 0,
          seed: SEED,
          tier,
          diagnostic: "none",
          captions: false,
        };
        const t0 = performance.now();
        sal.draw(world, f);
        drawMs += performance.now() - t0;
        ticks++;
      }
      sal.dispose?.();
      const msPerTick = drawMs / ticks;
      // A print, no bar (the lead's B3308, Dec 8, 2026): the cost read stands as a number beside the pass.
      console.log(`DRAW COST ${tier}: sal.draw ${msPerTick.toFixed(3)} ms a tick (${drawMs.toFixed(1)} ms over ${ticks} ticks of night.first seed ${SEED}; the bar ${maxMsPerTick} ms a tick)`);
      expect(ticks).toBe(TICKS);
      expect(msPerTick, `${tier} sal.draw ${msPerTick.toFixed(3)} ms/tick (${drawMs.toFixed(1)} ms / ${ticks} ticks)`).toBeLessThanOrEqual(maxMsPerTick);
    });
  }
});
