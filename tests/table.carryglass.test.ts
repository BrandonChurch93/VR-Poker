// THE TABLE CARRIES EACH MAN'S ONE GLASS (the lead's rulings B510, B621 and B651, Dec 5, 2026): `carryGlass` of
// src/scenes/table/draw.ts, one reading for the three men. Here Vince and Donnie (Sal's is held by
// tests/scene.sal.sip-glass.test.ts): the table draws `glass.<man>` at its rest up to `grab` and from `back` of
// the sip he plays, and in between where his right hold carries it (`salSipGlassPose`), on both tiers; a man has
// no glass of his own in the scene. No browser: the body files are joined from this machine's disk.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Pose, type Stage } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { heldBy } from "../src/scenes/men/holds";
import { glassFileOf, HELD_MEN, joinHeld, type FileSet, type HeldManName } from "../src/scenes/men/holds.tool";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { system as tableSystem } from "../src/scenes/table";
import { salSipGlassPose } from "../src/scenes/table/glass";
import { TABLE } from "../src/scenes/table/layout";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";

const SETS: readonly FileSet[] = ["rough", "film"];
const dist3 = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("the table carries each man's one glass in his right hand through a sip", () => {
  for (const tier of SETS) {
    it(`${tier}: glass.Vince and glass.Donnie are at rest up to grab and from back, in the hand between, and no man has a glass of his own`, async () => {
      const world = emptyWorld(config, 2);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      tableSystem.init!(world, ctx);
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      const noStandIn = (): never => {
        throw new Error("a stand-in was asked for");
      };
      const vince = await builtVince({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Vince", tier)) as never })(VINCE, stage, ctx);
      const donnie = await builtDonnie({ site: "/", standIn: noStandIn, load: async () => (await joinHeld("Donnie", tier)) as never })(DONNIE, stage, ctx);
      try {
        expect([builtVinceState().drawn, builtDonnieState().drawn]).toEqual(["built", "built"]);
        await tableSystem.build!(stage, ctx);
        const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 2, tier, diagnostic: "none", captions: false });
        const drawnPose = (id: string): Pose => {
          let found: THREE.InstancedMesh | null = null;
          root.traverse((o) => {
            if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every glass") found = o as THREE.InstancedMesh;
          });
          expect(found, "every glass").not.toBeNull();
          const rows = found!.userData.rows as string[];
          expect(rows.filter((r) => r === id).length, `${id}: drawn once`).toBe(1);
          // The row's own numbers (not the float32 copy in the instance buffer), as Sal's test reads them.
          const place = (found!.userData.place as (row: number) => number[])(rows.indexOf(id));
          return { p: [place[12]!, place[13]!, place[14]!], q: [0, 0, 0, 1] };
        };
        const holdPose = (o: THREE.Object3D): Pose => {
          root.updateMatrixWorld(true);
          const p = o.getWorldPosition(new THREE.Vector3());
          const q = o.getWorldQuaternion(new THREE.Quaternion());
          return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
        };
        const k = 4;
        const tick = 4000;
        for (const who of HELD_MEN as readonly HeldManName[]) {
          const held = heldBy(who)!;
          expect(held, `${who} is built`).not.toBeNull();
          // No glass of his own in the scene (B510).
          const own: string[] = [];
          held.man.root.traverse((o) => {
            if ((o as THREE.Mesh).isMesh && /glass|whiskey/i.test(`${o.name} ${o.parent?.name ?? ""}`)) own.push(o.name);
          });
          expect(own, `${who}: meshes of a glass of his own`).toEqual([]);
          const thing = world.things.list.find((t) => t.id === `glass.${who}`)!;
          const rest: Pose = { p: [...thing.p], q: [...thing.q] };
          const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances as Record<string, { grab: number; back: number; steps: number }>;
          const play = (action: string, variant: number, step: number, steps: number): void => {
            const man = world.men[who];
            man.action = action as never;
            man.variant = variant;
            man.actionSince = tick - step * k;
            man.actionUntil = man.actionSince + steps * k;
            (who === "Vince" ? vince : donnie).draw(world, frame(tick));
            tableSystem.draw!(world, frame(tick));
          };
          play("idle", 0, 3, 44);
          expect(dist3(drawnPose(`glass.${who}`).p, rest.p), `${who} idle: at rest`).toBe(0);
          // Every sip the puppet can ask (its three variants), at every step: what the man shows decides.
          const played = new Set<string>();
          const heldHome: number[] = [];
          for (let variant = 0; variant < ACTIONS.sip!.variants; variant++) {
            play("sip", variant, 1, 200);
            const first = held.man.drawAt(world as never, tick).now;
            const row = first.as === "PLAYS" ? rows[first.name] : undefined;
            if (!row) {
              // His file has no performance for this variant: he holds his home pose and the glass stays down.
              heldHome.push(variant);
              for (let s = 0; s < 44; s++) {
                play("sip", variant, s, 44);
                expect(dist3(drawnPose(`glass.${who}`).p, rest.p), `${tier} ${who} sip variant ${variant}@${s}: no performance, at rest`).toBe(0);
              }
              continue;
            }
            const name = first.name;
            played.add(name);
            held.man.pose(name, row.grab);
            const atGrab = holdPose(held.man.body.holds.R);
            for (const s of [0, row.grab, row.back, row.steps - 1]) {
              play("sip", variant, s, row.steps);
              expect(dist3(drawnPose(`glass.${who}`).p, rest.p), `${tier} ${name}@${s}: at rest`).toBe(0);
            }
            let lifted = 0;
            for (let s = row.grab + 1; s < row.back; s++) {
              play("sip", variant, s, row.steps);
              const drawn = drawnPose(`glass.${who}`);
              const want = salSipGlassPose(holdPose(held.man.body.holds.R), atGrab, rest, TABLE.feltY);
              expect(dist3(drawn.p, want.p) * 1000, `${tier} ${name}@${s}: drawn where the hold carries it, mm`).toBeLessThan(0.01);
              lifted = Math.max(lifted, drawn.p[1] - rest.p[1]);
            }
            expect(lifted, `${tier} ${name}: lifted off the felt, m`).toBeGreaterThan(0.2);
          }
          console.log(`MEASURED ${tier} ${who}: of the puppet's ${ACTIONS.sip!.variants} sips, ${played.size} of his ${Object.keys(rows).length} performances played (${[...played].join(", ") || "none"}); variants that hold the home pose: ${heldHome.join(", ") || "none"}`);
          // Donnie's file has a sip for each of the puppet's three. Vince's has two for the puppet's three, and
          // src/scenes/vince/built/played.ts then holds his home pose for all three (the men's builder's, the lead's
          // B520 (a)); when it plays them this loop carries his glass through them with no change here.
          if (who === "Donnie") expect([...played].sort()).toEqual(Object.keys(rows).sort());
        }
      } finally {
        vince.dispose?.();
        donnie.dispose?.();
      }
    }, 120000);
  }
});
