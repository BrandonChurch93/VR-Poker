import { performance } from "node:perf_hooks";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { posedCheck } from "../src/scenes/sal/built/posedcheck";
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

// THE POSE KEPT FOR A DRAW CHECKS ITSELF (the lead's B3926, Dec 8, 2026).
//
// A draw's mixes ask the same pose more than once, and the first posing is kept for that draw and copied back
// (src/scenes/sal/built/man.ts, `posed`): that is where the night's dearest draws lost their cost. This row runs
// seed 2's whole night, film, the list read, with the copy checking itself (src/scenes/sal/built/posedcheck.ts):
// after each copy-back the pose is made again with its guards and the two trees are compared number for number
// by Object.is: his bones' place, turn and size and both matrices of every object under his root. None may
// differ, and the night must copy back more than 10,000 poses, so the row cannot pass with nothing checked.
// The checking is off in the game: only this row sets it, and it is set back when the row ends.
//
// SEEN FAILING, Dec 8, 2026:
//   on the tree before the mend (this row's own commit): 0 poses copied back, so nothing was checked; red on the
//     count (more than 10,000 are asked).
//   on a scratch of the mend that left the step out of the key, never committed: 32,608 poses copied
//     back, 1,068 of them not the pose made again (the first: sal.action.push-a-bet.2 step 0 PLAYS, 250 of
//     2,974 numbers); red on the value, in 88.3 s.
// MEASURED on the mend: 31,432 poses copied back and made again, 0 differ; 90.1 s of the row's 300 (the file alone,
// 11:56 AM MT).
describe("the pose kept for a draw checks itself (B3926)", () => {
  const SEED = 2;
  const COPIED_AT_LEAST = 10_000;
  it(`film: on night.first seed ${SEED} every pose copied back is the pose made again, number for number`, async () => {
    const read = await readTheList();
    expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("stand-in asked");
    };
    const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk("film") })(SAL, stage, ctx);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    posedCheck.copied = 0;
    posedCheck.differ = 0;
    posedCheck.first = "";
    posedCheck.on = true;
    let draws = 0;
    try {
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false };
        sal.draw(world, f);
        draws++;
      }
    } finally {
      posedCheck.on = false;
    }
    sal.dispose?.();
    console.log(`THE POSE KEPT FOR A DRAW, film: seed ${SEED}, ${draws} draws (${read.said.split(":")[0]}); ${posedCheck.copied} poses copied back and made again; ${posedCheck.differ} differ${posedCheck.first ? ` (the first: ${posedCheck.first})` : ""}`);
    expect(posedCheck.copied, "poses copied back and checked over the night").toBeGreaterThan(COPIED_AT_LEAST);
    expect(posedCheck.differ, `poses whose copy is not the pose made again${posedCheck.first ? ` (the first: ${posedCheck.first})` : ""}`).toBe(0);
    // The lead's B3948 (1): the switch is off again, so no later row runs with the check on.
    expect(posedCheck.on, "the check is switched off when the row ends").toBe(false);
  }, 300_000);
});
