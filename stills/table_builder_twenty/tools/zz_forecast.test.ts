// zz_forecast: a reading tool of table_builder_twenty's, never committed to a code branch (the lead's B5867 (3)):
// the dealt cards' ways as the checked-out tree draws them, with the player's roll moved and/or the player's row
// moved or stepped otherwise, IN THE PROBE'S MEMORY ONLY (no file of the tree is changed). ZZ_VARIANTS is a JSON
// list of { name, roll: [dx, dz] mm or null, at: [x, z] m or null, step: m or null }; ZZ_SEEDS a list of seeds;
// one file a variant and seed in ZZ_OUTDIR, lines as zz_dealdump's from tick ZZ_FROM on, and one line "rest"
// for a dealt card on the first tick it is no longer on a move. ZZ_THINGS: a file for the standing things'
// outlines on tick ZZ_FROM of the first variant and seed. The ticks before ZZ_FROM are stepped and not drawn.
// Below, zz_dealdump's own head: every card that drawnOnMove says is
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
import { ROWS } from "../src/scenes/table/layout";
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


const SEEDS = (process.env.ZZ_SEEDS ?? "3").split(",").map(Number);
const FROM = Number(process.env.ZZ_FROM ?? 4200);
const LAST_TICK = Number(process.env.ZZ_LAST ?? 4800);
const VARIANTS = JSON.parse(process.env.ZZ_VARIANTS ?? '[{"name":"asis"}]') as { name: string; roll?: [number, number] | null; at?: [number, number] | null; step?: number | null }[];
describe("zz forecast", () => {
  it("writes the dealt cards' ways of each variant", async () => {
    await readTheList();
    const scene = await sceneOf();
    const was = { at: [...ROWS.You.at] as [number, number], step: [...ROWS.You.step] as [number, number] };
    let wroteThings = false;
    try {
      for (const v of VARIANTS) {
        for (const SEED of SEEDS) {
          ROWS.You.at = (v.at ? [v.at[0], v.at[1]] : [...was.at]) as typeof ROWS.You.at;
          ROWS.You.step = (v.step != null ? [v.step, 0] : [...was.step]) as typeof ROWS.You.step;
          const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
          const world: World = n.engine.world;
          if (v.roll) {
            const roll = (world.things.list as Thing[]).find((t) => t.id === "roll.You.0");
            expect(roll, "the player's roll").toBeDefined();
            roll!.p = [roll!.p[0] + v.roll[0] / 1000, roll!.p[1], roll!.p[2] + v.roll[1] / 1000];
          }
          const m = new THREE.Matrix4();
          const out: string[] = [];
          const going = new Set<string>();
          let every: THREE.InstancedMesh | null = null;
          for (let i = 0; i < LAST_TICK && !world.game.over; i++) {
            n.engine.step(1);
            if (world.tick < FROM) continue;
            scene.draw(world, SEED);
            if (!every) for (const o of scene.root.children) if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
            const mesh = every!;
            const list = world.things.list as Thing[];
            if (world.tick === FROM && !wroteThings && process.env.ZZ_THINGS) {
              wroteThings = true;
              const lines: string[] = [];
              for (const t of list) {
                if (!t || t.kind === "card" || t.heldBy !== null) continue;
                const poly = footprintOf(t);
                lines.push(`${t.id} ${t.kind} ${(t.p[0] * 1000).toFixed(2)} ${(t.p[1] * 1000).toFixed(2)} ${(t.p[2] * 1000).toFixed(2)} top ${((t.p[1] + halfOf(t)) * 1000).toFixed(2)} poly ${poly.map((c) => `${(c[0] * 1000).toFixed(2)},${(c[1] * 1000).toFixed(2)}`).join(";")}`);
              }
              writeFileSync(process.env.ZZ_THINGS, lines.join("\n") + "\n");
            }
            if (!mesh.visible) continue;
            const rows = mesh.userData.rows as string[];
            const byId = new Map(list.map((t) => [t.id, t] as const));
            for (let r = 0; r < mesh.count; r++) {
              const id = rows[r];
              const t = id ? byId.get(id) : undefined;
              if (!t || t.kind !== "card" || t.heldBy !== null) continue;
              const on = drawnOnMove(world, t, world.tick);
              if (!on && !going.has(t.id)) continue;
              mesh.getMatrixAt(r, m);
              m.premultiply(mesh.matrixWorld);
              const e = m.elements;
              if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
              const part = on ? on.part : "rest";
              if (on && on.part === "goes" && String(t.data?.mvKind) === "deal") going.add(t.id);
              if (!on) going.delete(t.id);
              out.push(`${world.tick} ${t.id} ${part} ${String(t.data?.mvSeat)} ${on ? String(t.data?.mvKind) : "deal"} ${(e[12]! * 1000).toFixed(4)} ${(e[13]! * 1000).toFixed(4)} ${(e[14]! * 1000).toFixed(4)} ${e[0]!.toFixed(6)} ${e[2]!.toFixed(6)} ${e[8]!.toFixed(6)} ${e[10]!.toFixed(6)} ${e[5]!.toFixed(6)} ${(t.p[0] * 1000).toFixed(4)} ${(t.p[1] * 1000).toFixed(4)} ${(t.p[2] * 1000).toFixed(4)}`);
            }
          }
          writeFileSync(join(process.env.ZZ_OUTDIR!, `fc.${v.name}.s${SEED}.txt`), out.join("\n") + "\n");
          console.log(`FORECAST ${v.name} seed ${SEED}, drawn ticks ${FROM} to ${world.tick}: ${out.length} lines`);
        }
      }
    } finally {
      ROWS.You.at = was.at as typeof ROWS.You.at;
      ROWS.You.step = was.step as typeof ROWS.You.step;
      scene.dispose();
    }
  }, 3600000);
});
