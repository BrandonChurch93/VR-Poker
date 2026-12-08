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

// SAL'S DRAW COST OVER A WHOLE NIGHT (the lead's B3371, Dec 8, 2026: "a row red first if any read passes its
// bar, bar unmoved").
//
// tests/scene.sal.draw-cost reads the first 1,000 ticks of seed 9 and holds them under 2.0 ms a tick (film) and
// 1.6 (rough). This file reads the same cost, sal.draw alone, on every tick of seed 2's night with the list
// read (the page's night: src/sound/testing/listread.ts), and holds EVERY 1,000 ticks in a row under the same
// two bars. The bars are that file's; none is new and none is moved.
//
// MEASURED Dec 8, 2026, 7:17 to 7:21 AM MT on 29653db5, this file's reading run alone (71,632 ticks):
//   film:  worst 1,000 ticks 3.269 ms a tick from tick 57,494; 4,050 of 70,633 windows over 2.0; with no won
//          stack standing 2.098 from tick 3,728; the night's mean 1.194.
//   rough: worst 2.500 from tick 57,495; 4,672 windows over 1.6; with none standing 1.794; mean 1.020.
// By what he does, film: idle 0.897 ms a tick, "pull in the pot" 6.614, "look at his cards" cut in 5.209,
// "push the pot" 3.067, "gather the cards" 2.990. The cost does not grow with the count of won stacks standing
// (0: 1.110; 6: 1.381; 8: 2.366; 11: 0.951; 17: 1.506).
//
// The row's print names the worst window, where it starts and what he does in it, so a mend shows by number.
const SEED = 2;
const WINDOW = 1000;
/** The bars of tests/scene.sal.draw-cost (B1411 (3)), ms a tick over 1,000 ticks. */
const MOST_MS: Readonly<Record<"film" | "rough", number>> = { film: 2.0, rough: 1.6 };

describe("Sal's draw cost over a whole night (B3371)", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: no ${WINDOW} ticks in a row of night.first seed ${SEED} cost sal.draw more than ${MOST_MS[tier]} ms a tick`, async () => {
      const read = await readTheList();
      expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const noStandIn = (): never => { throw new Error("stand-in asked"); };
      const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const ms: number[] = [], did: string[] = [], at: number[] = [];
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier, diagnostic: "none", captions: false };
        const t0 = performance.now();
        sal.draw(world, f);
        ms.push(performance.now() - t0);
        did.push(world.men.Sal.action);
        at.push(world.tick);
      }
      sal.dispose?.();
      const N = ms.length;
      expect(N, "the night is longer than one window").toBeGreaterThan(WINDOW);
      let sum = 0, all = 0;
      for (let i = 0; i < N; i++) { all += ms[i]!; if (i < WINDOW) sum += ms[i]!; }
      let worst = sum, worstFrom = 0, over = 0;
      if (sum / WINDOW > MOST_MS[tier]) over++;
      for (let a = 1; a + WINDOW <= N; a++) {
        sum += ms[a + WINDOW - 1]! - ms[a - 1]!;
        if (sum > worst) { worst = sum; worstFrom = a; }
        if (sum / WINDOW > MOST_MS[tier]) over++;
      }
      // What he does in the worst window, by the time it takes there.
      const by = new Map<string, { ticks: number; ms: number }>();
      for (let i = worstFrom; i < worstFrom + WINDOW; i++) { const e = by.get(did[i]!) ?? { ticks: 0, ms: 0 }; e.ticks++; e.ms += ms[i]!; by.set(did[i]!, e); }
      const does = [...by.entries()].sort((x, y) => y[1].ms - x[1].ms).slice(0, 4).map(([name, e]) => `"${name}" ${(e.ms / e.ticks).toFixed(3)} ms a tick on ${e.ticks} ticks`).join(", ");
      const worstMs = worst / WINDOW;
      console.log(`DRAW COST, THE NIGHT, ${tier}: seed ${SEED}, ${N} ticks (${read.said.split(":")[0]}), sal.draw ${(all / N).toFixed(3)} ms a tick over the night; the worst ${WINDOW} ticks in a row ${worstMs.toFixed(3)} ms a tick from tick ${at[worstFrom]} (${does}); ${over} of ${N - WINDOW + 1} windows over the bar ${MOST_MS[tier]}`);
      expect(worstMs, `${tier}: the worst ${WINDOW} ticks in a row, from tick ${at[worstFrom]}: ${worstMs.toFixed(3)} ms a tick (${does}); ${over} windows over`).toBeLessThanOrEqual(MOST_MS[tier]);
    }, 300_000);
  }
});
