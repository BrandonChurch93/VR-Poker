// THE GLASS IS IN SAL'S HAND AT EVERY TICK OF THE WALK HOME OF A CUT SIP, AND ON THE TABLE AFTER (the lead's
// B2748 and B2768 (2), Dec 7, 2026: "Row first: a cut sip that homes, the glass in the hand at every homing
// tick and on the table after").
//
// `carryGlass` of src/scenes/table/draw.ts asks a man what he plays only at the ticks its gate says he may
// have the glass in the hand. The gate reads his slice. After a sip is cut, `befores` keeps the sip only
// while the start over it began before its own mix was whole (9 puppet steps; src/core/CONTRACT.md): once a
// cutter of 9 steps or more has ended, the sip is gone from `befores`, and `homing` alone names it (Sal's
// slice only; 40 puppet steps). Sal goes on playing the sip's own steps home through that time.
//
// What is read: the slice written as the puppet writes it (as tests/scene.sal.walkhome-table.test.ts, the
// wrist's builder's, writes it: the sip, then "call for the cards" over it for 13 puppet steps, then idle),
// a sip of Sal's cut at every step the glass is in his hand, and the table's own draw run at every tick from
// the cut to 45 puppet steps after it, on the rough files. At each of those ticks the built man is asked what
// he plays, as the table asks him:
//   - he plays a sip's step between `grab` and `back`: the glass is drawn where his left hold carries it
//     (`salSipGlassPose`), to 0.01 mm. The bar is 0 such ticks with the glass anywhere else.
//   - he plays anything else: the glass is drawn at its place on the table, to the last bit. The bar is 0.
//   - at the last tick drawn he plays no such step (the walk is over) and the glass is at its place.
// The wrist's row 5 holds how fast the glass moves and where it ends; this row holds where it is at each tick.
// MEASURED, not in a headset (Headset: UNKNOWN): the numbers this row prints are Node's on this machine.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx, type FrameInfo, type Pose, type Stage } from "../src/core/world";
import type { HeldBody } from "../src/scenes/men/holds";
import { builtSal, builtState } from "../src/scenes/sal/built";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { salSipGlassPose, salSipGlassRow } from "../src/scenes/table/glass";
import { TABLE } from "../src/scenes/table/layout";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const CUTTER = "call for the cards";
const CUTTER_STEPS = 13;
const DRAWN_STEPS = 45;
const dist3 = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

describe("the table draws Sal's glass in his hand at every tick of the walk home of a cut sip, and at its place after (B2748, B2768 2)", () => {
  // One row for each of Sal's three sips: each sets its own table and man up (every tick is drawn: 19,005 draws
  // in all, 28.49 s in one row, MEASURED, which is too near this project's limit of 30 s for one row).
  for (const variant of [0, 1, 2]) built(`rough, sip ${variant + 1}: cut at every step with the glass in his hand, a 13-step cutter, then idle: 0 ticks he plays a step between grab and back with the glass not in the hand, 0 other ticks with it off its place`, async () => {
    await withPublicMen(async () => {
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = emptyWorld(config, 2);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      tableSystem.init(world, ctx);
      const salRoot = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("rough"),
      })(SAL, { tier: "rough", root: salRoot } as never, { config } as never);
      const tableRoot = new THREE.Group();
      const stage = { root: tableRoot, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      await tableSystem.build!(stage, ctx);
      const man = builtState().man as unknown as HeldBody | null;
      expect(man, "the built Sal").not.toBeNull();

      let every: THREE.InstancedMesh | null = null;
      tableRoot.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every glass") every = o as THREE.InstancedMesh;
      });
      expect(every, "the table's mesh `every glass`").not.toBeNull();
      const drawnAt = (): number[] => {
        const rows = every!.userData.rows as string[];
        const place = (every!.userData.place as (row: number) => number[])(rows.indexOf("glass.Sal"));
        return [place[12]!, place[13]!, place[14]!];
      };
      // The hold's pose as the table reads it (draw.ts, readHoldLPose): in the table's root.
      const holdPose = (): Pose => {
        const o = man!.body.holds.L as THREE.Object3D;
        tableRoot.updateMatrixWorld(true);
        man!.root.updateMatrixWorld(true);
        const p = tableRoot.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
        const q = o.getWorldQuaternion(new THREE.Quaternion()).premultiply(tableRoot.getWorldQuaternion(new THREE.Quaternion()).invert());
        return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
      };
      const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 2, tier: "rough", diagnostic: "none", captions: false });
      const thing = world.things.list.find((t) => t.id === "glass.Sal")!;
      const rest: Pose = { p: [...thing.p], q: [...thing.q] };
      const s = world.men.Sal as unknown as Record<string, unknown>;
      const sipSince = 1000;
      const name = `sal.action.sip.${variant + 1}`;
      const atGrab = new Map<string, Pose>();

      let points = 0;
      let ticks = 0;
      let between = 0;
      let betweenInIdle = 0;
      let notInHand = 0;
      let elsewhere = 0;
      let notHomeAtLast = 0;
      let farthestMm = 0;
      const first: string[] = [];
      {
        const row = GLASS_ROWS[name]!;
        for (let c = row.grab + 1; c < row.back; c++) {
          points += 1;
          const cutAt = sipSince + c * k;
          const idleAt = cutAt + CUTTER_STEPS * k;
          const last = cutAt + DRAWN_STEPS * k;
          const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
          const cutterB: Before = { action: CUTTER, variant: 0, since: cutAt, line: null, lineSince: -1 };
          const homing = { ...sipB, cutAt };
          for (let tick = cutAt; tick <= last; tick++) {
            ticks += 1;
            world.tick = tick;
            if (tick < idleAt) Object.assign(s, { action: CUTTER, variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: [sipB], homing });
            else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing });
            tableSystem.draw!(world, frame(tick));
            const drawn = drawnAt();
            const now = man!.drawAt(world as never, tick).now;
            const plays = salSipGlassRow(now as never, man!.clips.get(now.name)?.steps);
            if (!plays || now.step <= plays.grab || now.step >= plays.back) {
              if (dist3(drawn, rest.p) !== 0) {
                elsewhere += 1;
                if (first.length < 4) first.push(`${name} cut at step ${c}, tick ${tick - cutAt} after the cut, he plays ${now.name} step ${now.step}: the glass ${(dist3(drawn, rest.p) * 1000).toFixed(1)} mm off its place`);
              }
              continue;
            }
            if (tick === last) notHomeAtLast += 1;
            between += 1;
            if (tick >= idleAt) betweenInIdle += 1;
            const holdNow = holdPose();
            let grab = atGrab.get(now.name);
            if (!grab) {
              man!.pose(now.name, plays.grab);
              atGrab.set(now.name, (grab = holdPose()));
              man!.drawAt(world as never, tick);
            }
            const want = salSipGlassPose(holdNow, grab, rest, TABLE.feltY);
            const offMm = dist3(drawn, want.p) * 1000;
            farthestMm = Math.max(farthestMm, dist3(want.p, rest.p) * 1000);
            if (offMm >= 0.01) {
              notInHand += 1;
              if (first.length < 4) first.push(`${name} cut at step ${c}, tick ${tick - cutAt} after the cut (${tick < idleAt ? "the cutter" : "idle"}), he plays ${now.name} step ${now.step} (grab ${plays.grab}, back ${plays.back}): the glass drawn ${offMm.toFixed(1)} mm from where the hold carries it`);
            }
          }
        }
      }
      console.log(
        `MEASURED rough, Sal, ${name} cut at each of ${points} steps by a ${CUTTER_STEPS}-step cutter, then idle, every tick to ${DRAWN_STEPS} puppet steps after the cut (${ticks} ticks; Headset: UNKNOWN): ` +
          `${between} ticks he plays a sip's step between grab and back (${betweenInIdle} of them in the idle after the cutter), the glass not in the hand at ${notInHand} of them; ` +
          `the glass off its place at ${elsewhere} of the other ${ticks - between}; the hold carries it up to ${farthestMm.toFixed(0)} mm from its place; still between grab and back at the last tick: ${notHomeAtLast} of ${points}`,
      );
      expect(points, "cut points with the glass in his hand").toBe(GLASS_ROWS[name]!.back - GLASS_ROWS[name]!.grab - 1);
      expect(points).toBeGreaterThan(0);
      expect(between, "ticks at which he plays a sip's step between grab and back").toBeGreaterThan(0);
      expect(notInHand, `ticks he plays a sip's step between grab and back with the glass not in the hand: ${first.join("; ")}`).toBe(0);
      expect(elsewhere, `other ticks with the glass off its place: ${first.join("; ")}`).toBe(0);
      expect(notHomeAtLast, "cut points where he still plays a step between grab and back at the last tick drawn").toBe(0);
    });
  });
});
