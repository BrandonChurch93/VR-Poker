import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { PUSH_KINDS } from "../src/scenes/men/reach";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
type Man = "Vince" | "Donnie";
/** The seeds of `hand.whole` on which the man folds (MEASURED Dec 9, 2026 by the engine alone, the list read, on seeds 1 to 40: Vince on 14 of them, seed 2 the first; Donnie on seed 17 alone). */
const CASES: readonly (readonly [number, Man])[] = [[2, "Vince"], [17, "Donnie"]];

/** The three built men and the table of the rough tier, built into one root as the page builds them (as tests/table.loosesteps.test.ts). */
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


// A SCRATCH DUMP for the fold's mend trial (the lead's B5023): every tick of the take, what is drawn, as text. Not committed.
const OUT = process.env.FOLD_OUT ?? "/tmp/gen/wr/fold3/dump";
const f6 = (n: number): string => (Math.abs(n) < 5e-8 ? "0.0000000" : n.toFixed(7));
describe("zz fold dump", () => {
  for (const [seed, man] of CASES) {
    it(`${man} seed ${seed}`, async () => {
      const list = await readTheList();
      const scene = await sceneOf();
      const fs = await import("node:fs");
      const out: string[] = [`# ${man} seed ${seed}; ${list.timed} (${list.said})`];
      try {
        const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
        const world: World = n.engine.world;
        const most = Math.round(gamePresets["hand.whole"].seconds * clockNumbers().tickHz);
        const men = { Sal: builtSalState().man!, Vince: builtVinceState().man!, Donnie: builtDonnieState().man! } as unknown as Record<string, { root: THREE.Object3D; body?: { holds?: { L?: THREE.Object3D; R?: THREE.Object3D } } }>;
        const bonesOf = new Map<string, Record<string, THREE.Object3D>>();
        for (const [name, m0] of Object.entries(men)) {
          const got: Record<string, THREE.Object3D> = {};
          m0.root.traverse((o) => {
            if ((o as THREE.Bone).isBone && (o.name === "hand_L" || o.name === "hand_R" || o.name === "head")) got[o.name] ??= o;
          });
          bonesOf.set(name, got);
        }
        const m = new THREE.Matrix4();
        const v = new THREE.Vector3();
        const q = new THREE.Quaternion();
        const sc = new THREE.Vector3();
        let stamp: number | null = null;
        for (let i = 0; i < most; i++) {
          n.engine.step(1);
          scene.draw(world, seed);
          const T = world.tick;
          for (const o of scene.root.children) {
            const mesh = o as THREE.InstancedMesh;
            if (mesh.isInstancedMesh && Array.isArray(o.userData.rows)) {
              if (!mesh.visible) continue;
              const rows = mesh.userData.rows as string[];
              for (let r = 0; r < mesh.count; r++) {
                const id = rows[r];
                if (!id) continue;
                mesh.getMatrixAt(r, m);
                m.premultiply(mesh.matrixWorld);
                const e = m.elements;
                if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
                m.decompose(v, q, sc);
                out.push(`D ${T} ${id} ${f6(v.x)} ${f6(v.y)} ${f6(v.z)} ${f6(q.x)} ${f6(q.y)} ${f6(q.z)} ${f6(q.w)}`);
              }
            } else if (o.name && o.visible) {
              o.updateWorldMatrix(true, false);
              o.matrixWorld.decompose(v, q, sc);
              out.push(`A ${T} ${o.name.replace(/\s+/g, "_")} ${f6(v.x)} ${f6(v.y)} ${f6(v.z)} ${f6(q.x)} ${f6(q.y)} ${f6(q.z)} ${f6(q.w)}`);
            }
          }
          for (const [name, bs] of bonesOf) {
            for (const b of ["hand_L", "hand_R", "head"]) {
              const o = bs[b];
              if (!o) continue;
              o.getWorldPosition(v);
              o.getWorldQuaternion(q);
              out.push(`W ${T} ${name}.${b} ${f6(v.x)} ${f6(v.y)} ${f6(v.z)} ${f6(q.x)} ${f6(q.y)} ${f6(q.z)} ${f6(q.w)}`);
            }
            const hold = men[name]!.body?.holds?.L;
            if (hold) {
              hold.getWorldPosition(v);
              hold.getWorldQuaternion(q);
              out.push(`W ${T} ${name}.holdL ${f6(v.x)} ${f6(v.y)} ${f6(v.z)} ${f6(q.x)} ${f6(q.y)} ${f6(q.z)} ${f6(q.w)}`);
            }
          }
          const ms = world.men as unknown as Record<string, { action: string; variant: number; actionSince: number }>;
          out.push(`M ${T} ${man} ${ms[man]!.action}.${ms[man]!.variant} since ${ms[man]!.actionSince}`);
          for (const t of world.things.list as Thing[]) {
            if (t.kind !== "card" || t.data.mvKind !== "fold" || t.data.mvSeat !== man) continue;
            if (stamp === null) stamp = Number(t.data.mvFirst);
            const dn = drawnOnMove(world, t, T);
            const d = t.data as Record<string, unknown>;
            out.push(`S ${T} ${t.id} first ${String(d.mvFirst)} since ${String(d.mvSince)} nth ${String(d.mvNth)} of ${String(d.mvOf)} from ${f6(Number(d.mvFx))} ${f6(Number(d.mvFy))} ${f6(Number(d.mvFz))} to ${f6(Number(d.toX))} ${f6(Number(d.toZ))} cut ${String(d.mvCut)} part ${dn ? dn.part : "world"}${dn?.hidden ? ".hidden" : ""} where ${String(t.where)} p ${f6(t.p[0])} ${f6(t.p[1])} ${f6(t.p[2])}`);
          }
        }
        out.push(`# stamp ${stamp} last tick ${world.tick}`);
        expect(stamp, "a fold of his is in the take").not.toBeNull();
      } finally {
        fs.writeFileSync(`${OUT}.${seed}.${man}.txt`, out.join("\n") + "\n");
        scene.dispose();
      }
    });
  }
});
