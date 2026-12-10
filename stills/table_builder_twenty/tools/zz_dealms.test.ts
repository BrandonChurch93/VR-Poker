// A reading tool of table_builder_twenty's, never committed to a code branch: what one drawing of the three men
// and the table costs on the ticks of the first deal (night.first, seed 3, the three men built, rough, no
// browser, the harness of tests/table.loosesteps.test.ts), for a compare of two trees. Ticks 4,000 to 4,300
// (no card going) beside ticks 4,325 to 4,415 (the deal's cards going). This machine, no headset: Headset: UNKNOWN.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import type { Thing } from "../src/core/world";
import { drawnOnMove } from "../src/scenes/table/onmove";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];

/** The three built men and the table of the rough tier, built into one root as the page builds them. */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  return {
    // The table's own group: its instanced meshes and the objects of the things that have one are its children.
    root: (every! as THREE.InstancedMesh).parent as THREE.Object3D,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

const SEED = 3;
describe("zz dealms", () => {
  it("times the drawings", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const ms: Record<string, number[]> = { "4000-4300": [], "4325-4415": [] };
      const going: number[] = [];
      for (let i = 0; i < 4420 && !world.game.over; i++) {
        n.engine.step(1);
        const t0 = performance.now();
        scene.draw(world, SEED);
        const d = performance.now() - t0;
        if (world.tick >= 4000 && world.tick <= 4300) ms["4000-4300"]!.push(d);
        if (world.tick >= 4325 && world.tick <= 4415) {
          ms["4325-4415"]!.push(d);
          let g = 0;
          for (const t of world.things.list as Thing[]) if (t.kind === "card" && t.heldBy === null && drawnOnMove(world, t, world.tick)?.part === "goes") g += 1;
          going.push(g);
        }
      }
      for (const [k, v] of Object.entries(ms)) {
        const s = [...v].sort((a, b) => a - b);
        console.log(`DEALMS ticks ${k}: ${s.length} drawings; middle ${s[Math.floor(s.length / 2)]!.toFixed(3)} ms, mean ${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(3)} ms, 95th ${s[Math.floor(s.length * 0.95)]!.toFixed(3)} ms, most ${s[s.length - 1]!.toFixed(3)} ms`);
      }
      console.log(`DEALMS cards going at once on ticks 4325-4415: most ${Math.max(...going)}, mean ${(going.reduce((a, b) => a + b, 0) / going.length).toFixed(2)}`);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
