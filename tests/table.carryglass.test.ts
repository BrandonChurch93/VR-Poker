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
import { heldBy, sipHomeTicks } from "../src/scenes/men/holds";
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

// A SIP ENDED BY A REST, AND THE REST BEGUN OVER BY ANOTHER ACTION (the lead's B2559, Dec 7, 2026; found by the
// holds' builder, his Report 1143). MEASURED by his trace on a merge of the join's line (rough, seed 3): Donnie's
// sip that began at tick 11344 was cut to rest by a line of his own at 11428, and at 11436 a laugh began over
// that rest. His slice then read: action "laugh", cut false, no cutOf, befores [idle since 11428, sip since
// 11344], and he went on playing the sip's own steps home, one a drawn step, up to `back`. The table asked him
// only while the action was the sip or `cutOf` was the sip, so from 11436 it drew the glass at its place (399.1 mm
// and 63.4 degrees in one tick) and the hand walked the last steps empty: 24 such ticks in that night.
// The row needs no night: the same slice is written here for Vince and for Donnie, after each sip the puppet can
// ask and under each of three actions begun over the rest, and every tick from that start is drawn for as long
// as a man can take to carry a glass home (`sipHomeTicks`) and eight ticks more. At every tick he plays a sip's
// step between `grab` and `back` the glass is drawn where his right hold carries it; at every other tick it is
// at its place. The bar is 0 ticks of the first kind with the glass anywhere else.
describe("a man who still plays a sip's steps after a rest and another start has his glass in the hand (B2559)", () => {
  for (const tier of SETS) {
    it(`${tier}: after sip, rest and another start, 0 ticks between grab and back with the glass not in the hand`, async () => {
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
        let glasses: THREE.InstancedMesh | null = null;
        root.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every glass") glasses = o as THREE.InstancedMesh;
        });
        expect(glasses, "every glass").not.toBeNull();
        const drawnAt = (id: string): number[] => {
          const rows = glasses!.userData.rows as string[];
          const place = (glasses!.userData.place as (row: number) => number[])(rows.indexOf(id));
          return [place[12]!, place[13]!, place[14]!];
        };
        const holdPose = (o: THREE.Object3D): Pose => {
          root.updateMatrixWorld(true);
          const p = o.getWorldPosition(new THREE.Vector3());
          const q = o.getWorldQuaternion(new THREE.Quaternion());
          return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
        };
        // The holds' builder's ticks: the sip's start, the rest's, and the start over the rest.
        const SIP = 11344;
        const REST = 11428;
        const OVER = 11436;
        const read: { who: string; between: number; notInHand: number; elsewhere: number; first: string[] }[] = [];
        for (const who of HELD_MEN as readonly HeldManName[]) {
          const held = heldBy(who)!;
          const thing = world.things.list.find((t) => t.id === `glass.${who}`)!;
          const rest: Pose = { p: [...thing.p], q: [...thing.q] };
          let between = 0;
          let notInHand = 0;
          let elsewhere = 0;
          let farthestMm = 0;
          const first: string[] = [];
          const sips = new Set<string>();
          for (let variant = 0; variant < ACTIONS.sip!.variants; variant++) {
            for (const over of ["laugh", "lean-back", "check"] as const) {
              const man = world.men[who];
              const idle = { action: "idle", variant: 0, since: REST, line: null, lineSince: 0 };
              const sip = { action: "sip", variant, since: SIP, line: null, lineSince: 0 };
              man.action = over as never;
              man.variant = variant;
              man.actionSince = OVER;
              man.actionUntil = OVER + 400;
              man.cut = false;
              man.cutOf = null;
              man.before = idle as never;
              man.befores = [idle, sip] as never;
              const atGrab = new Map<string, Pose>();
              for (let tick = OVER; tick <= OVER + sipHomeTicks(who) + 8; tick++) {
                (who === "Vince" ? vince : donnie).draw(world, frame(tick));
                tableSystem.draw!(world, frame(tick));
                const now = held.man.drawAt(world as never, tick).now;
                const row = held.glassRow(now, held.man.clips.get(now.name)?.steps);
                const drawn = drawnAt(`glass.${who}`);
                if (!row || now.step <= row.grab || now.step >= row.back) {
                  if (dist3(drawn, rest.p) !== 0) elsewhere += 1;
                  continue;
                }
                between += 1;
                sips.add(now.name);
                const holdNow = holdPose(held.man.body.holds.R);
                let grab = atGrab.get(now.name);
                if (!grab) {
                  held.man.pose(now.name, row.grab);
                  atGrab.set(now.name, (grab = holdPose(held.man.body.holds.R)));
                  held.man.drawAt(world as never, tick);
                }
                const want = salSipGlassPose(holdNow, grab, rest, TABLE.feltY);
                const offMm = dist3(drawn, want.p) * 1000;
                farthestMm = Math.max(farthestMm, dist3(want.p, rest.p) * 1000);
                if (offMm >= 0.01) {
                  notInHand += 1;
                  if (first.length < 4) first.push(`sip ${variant} then "${over}", tick ${tick}, ${now.name} step ${now.step} (grab ${row.grab}, back ${row.back}): drawn ${offMm.toFixed(1)} mm from where the hold carries it`);
                }
              }
            }
          }
          console.log(`MEASURED ${tier} ${who}, a sip ended by a rest and the rest begun over by another action (${ACTIONS.sip!.variants} sips, 3 actions): ${between} ticks he plays a sip's step between grab and back (${[...sips].sort().join(", ") || "none"}), at ${notInHand} of them the glass is not drawn where his hold carries it (the bar: 0); the hold carries it up to ${farthestMm.toFixed(1)} mm from its place; at ${elsewhere} other ticks it is not at its place (the bar: 0)${first.length ? `. The first: ${first.join("; ")}` : ""}`);
          read.push({ who, between, notInHand, elsewhere, first });
        }
        for (const r of read) expect(r.between, `${tier} ${r.who}: ticks he plays a sip's step between grab and back`).toBeGreaterThan(0);
        expect(read.map((r) => `${r.who} ${r.notInHand}`), `${tier}: ticks between grab and back with the glass not in the hand: ${read.flatMap((r) => r.first.slice(0, 1)).join("; ")}`).toEqual(read.map((r) => `${r.who} 0`));
        expect(read.map((r) => `${r.who} ${r.elsewhere}`), `${tier}: other ticks with the glass off its place`).toEqual(read.map((r) => `${r.who} 0`));
      } finally {
        vince.dispose?.();
        donnie.dispose?.();
      }
    }, 120000);
  }
});
