// SCRATCH, never committed (the lead's B3811 (3), B3860 (3)): with twice_hook.py laid in man.ts, whole nights are
// drawn and the hook's counts printed: how many posings in mixPoses are a second posing of a pose already posed
// and guarded in the same draw, and how many of those give the first's objects bit for bit.
// env SEEDS (2,1987,3), TIER (film), AT / END (the window's first and last tick, seed 2: 57487 / 58486).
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

const SEEDS = (process.env.SEEDS ?? "2,1987,3").split(",").map(Number);
const TIER = (process.env.TIER ?? "film") as "film" | "rough";
const AT = Number(process.env.AT ?? "57487");
const END = Number(process.env.END ?? "58486");
describe(`twice ${TIER}`, () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      const read = await readTheList();
      expect(read.linesTimed).toBeGreaterThan(0);
      const g = globalThis as any;
      g.__zzT = undefined;
      g.__zzWin = false;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = await builtSal({ site: "/", standIn: () => { throw new Error("stand-in asked"); }, load: () => joinFromDisk(TIER) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      let draws = 0;
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: TIER, diagnostic: "none", captions: false };
        g.__zzWin = seed === 2 && world.tick >= AT && world.tick <= END;
        sal.draw(world, f);
        draws++;
      }
      sal.dispose?.();
      const t = g.__zzT ?? {};
      const keys = Object.entries(t.keys ?? {}).sort((a: any, b: any) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${v}`).join("; ");
      console.log(`TWICE ${TIER} seed ${seed}: ${draws} draws, ${t.draws} with a mix; posings in the mix ${t.posed}: first of a pose in its draw ${t.first}, a second or later ${t.same + t.diff} (in ${t.drawsSecond} draws): bit for bit the first's ${t.same}, other ${t.diff}; largest difference ${Number(t.maxMm).toFixed(4)} mm (${t.maxMmAt ?? "-"}), ${Number(t.maxRad).toFixed(6)} rad (${t.maxRadAt ?? "-"})`);
      console.log(`TWICE ${TIER} seed ${seed} window ${AT}..${END}: ${t.wDraws} draws with a mix; posings ${t.wPosed}: first ${t.wFirst}, same ${t.wSame}, other ${t.wDiff}`);
      console.log(`TWICE ${TIER} seed ${seed} other by pose: ${keys || "-"}`);
      expect(draws).toBeGreaterThan(1000);
    }, 900_000);
  }
});
