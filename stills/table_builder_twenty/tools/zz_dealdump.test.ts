// A reading tool of table_builder_twenty's, never committed to a code branch: every card that drawnOnMove says is
// on a man's move, on every tick of night.first seed 3, ticks 1 to 5,300, the three men built (rough, no browser,
// the harness of tests/table.loosesteps.test.ts): one line a card a tick with its part, the place and turn of
// its row in the cards' one mesh, and the world's place. Written to ZZ_OUT, for a compare of two trees
// (bars D3, D4 and D6 of dealdrawn.bar.words.txt): tools/dealdump_cmp.py.
import { writeFileSync } from "node:fs";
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
import { kindOf } from "../src/scenes/table";
import { footprintOf } from "../src/scenes/table/landing";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { halfOf } from "../src/scenes/table/things";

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
const LAST_TICK = Number(process.env.ZZ_LAST ?? 5300);
describe("zz dealdump", () => {
  it("writes the drawn cards on a man's move", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const m = new THREE.Matrix4();
      const out: string[] = [];
      let every: THREE.InstancedMesh | null = null;
      for (let i = 0; i < LAST_TICK && !world.game.over; i++) {
        n.engine.step(1);
        scene.draw(world, SEED);
        if (!every) for (const o of scene.root.children) if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
        const mesh = every!;
        if (!mesh.visible) continue;
        const rows = mesh.userData.rows as string[];
        const list = world.things.list as Thing[];
        const byId = new Map(list.map((t) => [t.id, t] as const));
        for (let r = 0; r < mesh.count; r++) {
          const id = rows[r];
          const t = id ? byId.get(id) : undefined;
          if (!t || t.kind !== "card" || t.heldBy !== null) continue;
          const on = drawnOnMove(world, t, world.tick);
          if (!on) continue;
          mesh.getMatrixAt(r, m);
          m.premultiply(mesh.matrixWorld);
          const e = m.elements;
          if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
          out.push(`${world.tick} ${t.id} ${on.part} ${String(t.data?.mvSeat)} ${String(t.data?.mvKind)} ${(e[12]! * 1000).toFixed(4)} ${(e[13]! * 1000).toFixed(4)} ${(e[14]! * 1000).toFixed(4)} ${e[0]!.toFixed(6)} ${e[2]!.toFixed(6)} ${e[8]!.toFixed(6)} ${e[10]!.toFixed(6)} ${e[5]!.toFixed(6)} ${(t.p[0] * 1000).toFixed(4)} ${(t.p[1] * 1000).toFixed(4)} ${(t.p[2] * 1000).toFixed(4)}`);
        }
      }
      writeFileSync(process.env.ZZ_OUT!, out.join("\n") + "\n");
      console.log(`DEALDUMP seed ${SEED}, ticks 1 to ${world.tick}: ${out.length} lines to ${process.env.ZZ_OUT}`);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
