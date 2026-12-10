// A reading tool of table_builder_twenty's, never committed to a code branch: the world's own lines of a whole
// night with the three men built and drawn on every tick (rough, no browser, the harness of
// tests/table.loosesteps.test.ts), for a compare of two trees (bar D5 of dealdrawn.bar.words.txt): one line
// for every event of world.sound.events (EV) and for every end of a thing's path (END: tick, thing, place,
// turn). Seeds 3 and 2; written to ZZ_OUT.seed<N>.txt with the sha256 printed.
import { createHash } from "node:crypto";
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

describe("zz worldlines", () => {
  for (const SEED of [3, 2]) {
    it(`writes the world's lines of seed ${SEED}`, async () => {
      await readTheList();
      const scene = await sceneOf();
      try {
        const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
        const world: World = n.engine.world;
        const out: string[] = [];
        let ev = 0;
        let ways = new Set<string>();
        for (let i = 0; i < 400000 && !world.game.over; i++) {
          n.engine.step(1);
          scene.draw(world, SEED);
          const events = world.sound.events;
          for (; ev < events.length; ev += 1) out.push(`EV ${world.tick} ${JSON.stringify(events[ev])}`);
          const now = new Set<string>();
          const list = world.things.list as Thing[];
          for (const t of list) if (t.data?.path) now.add(t.id);
          for (const id of ways) {
            if (now.has(id)) continue;
            const t = list.find((x) => x.id === id);
            out.push(`END ${world.tick} ${id} ${t ? `${t.where} ${t.p.map((x) => x.toFixed(6)).join(" ")} ${t.q.map((x) => x.toFixed(6)).join(" ")} ${String(t.data?.spot)}` : "gone"}`);
          }
          ways = now;
        }
        const text = out.join("\n") + "\n";
        const file = `${process.env.ZZ_OUT}.seed${SEED}.txt`;
        writeFileSync(file, text);
        console.log(`WORLDLINES seed ${SEED}: ticks ${world.tick}, lines ${out.length} (EV ${out.filter((l) => l.startsWith("EV ")).length}, END ${out.filter((l) => l.startsWith("END ")).length}), sha256 ${createHash("sha256").update(text).digest("hex")}, ${file}`);
      } finally {
        scene.dispose();
      }
    }, 900000);
  }
});
