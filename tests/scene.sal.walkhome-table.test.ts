// B2111 (2): the table carries Sal's glass through the walk home of a cut sip.
// The term of src/scenes/table/draw.ts (`carryGlass`): the table asks what Sal plays while the game has him
// sip, through the action started over a sip (`cut`, `cutOf`), and, with this term, while his slice names a
// cut sip whose walk home is not over (`homing`, src/core/CONTRACT.md section K). Without it the glass is
// drawn at its place from the first tick of the idle that follows the cutter, while the built man still
// walks it home in his hand.
// A sip of Sal's is cut at every step the glass is in his hand (after `grab`, before `back` of
// src/scenes/sal/built/glass.json) by "call for the cards" (13 puppet steps), idle follows, and the state is
// written as the puppet writes it (tests/scene.sal.walkhome). The table's own draw (`tableSystem.draw`) is
// run at every puppet step from the step before the cut to 45 steps after it, on the rough tier.
//   Row 5. The glass the table draws moves in no drawn step further than the glass's fastest step in a sip
//          that runs whole, measured here through the same draw (b707's bar of a cut glass, B772), and it
//          stands at its place, to 0.05 mm, at the last drawn step.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const CUTTER = "call for the cards";
const CUTTER_STEPS = 13;
const DRAWN_STEPS = 45;
/** Room for the arithmetic of two readings of the same step (mm). */
const SAME_STEP = 0.05;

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

describe("B2111 (2): the table draws Sal's glass in his hand through the walk home of a cut sip", () => {
  built(
    "row 5: the glass the table draws moves no faster than in a whole sip, from the cut to its place, at every cut point with the glass in his hand",
    async () => {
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
        const stage = {
          root: tableRoot,
          scene: new THREE.Scene(),
          camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
          tier: "rough",
          standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
        } as Stage;
        await tableSystem.build!(stage, ctx);

        let every: THREE.InstancedMesh | null = null;
        tableRoot.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every glass") every = o as THREE.InstancedMesh;
        });
        expect(every, "the table's mesh `every glass`").not.toBeNull();
        const glassAt = (): THREE.Vector3 => {
          const idx = (every!.userData.rows as string[]).indexOf("glass.Sal");
          expect(idx, "the row of glass.Sal").toBeGreaterThanOrEqual(0);
          const place = (every!.userData.place as (row: number) => number[])(idx);
          return new THREE.Vector3(place[12]!, place[13]!, place[14]!);
        };
        const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 2, tier: "rough", diagnostic: "none", captions: false });
        const glassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
        const rest = new THREE.Vector3(glassThing.p[0], glassThing.p[1], glassThing.p[2]);
        const s = world.men.Sal as unknown as Record<string, unknown>;
        const sipSince = 1000;

        // The bar: the glass's fastest step in a sip that runs whole, through the same draw.
        const whole = { mm: 0, at: "" };
        let lifted = 0;
        for (const variant of [0, 1, 2]) {
          const name = `sal.action.sip.${variant + 1}`;
          const row = GLASS_ROWS[name]!;
          let prev: THREE.Vector3 | null = null;
          for (let step = 0; step < row.steps; step++) {
            const tick = sipSince + step * k;
            world.tick = tick;
            Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: null, befores: [], homing: null });
            tableSystem.draw!(world, frame(tick));
            const at = glassAt();
            if (prev) {
              const mm = prev.distanceTo(at) * 1000;
              if (mm > whole.mm) Object.assign(whole, { mm, at: `${name} step ${step}` });
            }
            lifted = Math.max(lifted, (at.y - rest.y) * 1000);
            prev = at;
          }
        }
        expect(lifted, "the table lifts the glass in a whole sip (mm over its place)").toBeGreaterThan(200);

        const over: { label: string; mm: number; after: number }[] = [];
        const notHome: { label: string; mm: number }[] = [];
        let points = 0;
        let worst = { label: "", mm: 0, after: -1 };
        for (const variant of [0, 1, 2]) {
          const name = `sal.action.sip.${variant + 1}`;
          const row = GLASS_ROWS[name]!;
          for (let c = row.grab + 1; c < row.back; c++) {
            points += 1;
            const cutAt = sipSince + c * k;
            const idleAt = cutAt + CUTTER_STEPS * k;
            const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
            const cutterB: Before = { action: CUTTER, variant: 0, since: cutAt, line: null, lineSince: -1 };
            const homing = { ...sipB, cutAt };
            const label = `${name} cut at step ${c}`;
            let prev: THREE.Vector3 | null = null;
            let pointWorst = { mm: 0, after: -1 };
            for (let tick = cutAt - k; tick <= cutAt + DRAWN_STEPS * k; tick += k) {
              world.tick = tick;
              if (tick < cutAt) Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: null, befores: [], homing: null });
              else if (tick < idleAt) Object.assign(s, { action: CUTTER, variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: [sipB], homing });
              else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing });
              tableSystem.draw!(world, frame(tick));
              const at = glassAt();
              if (prev) {
                const mm = prev.distanceTo(at) * 1000;
                if (mm > pointWorst.mm) pointWorst = { mm, after: (tick - cutAt) / k };
              }
              prev = at;
            }
            if (pointWorst.mm > whole.mm + SAME_STEP) over.push({ label, ...pointWorst });
            if (pointWorst.mm > worst.mm) worst = { label, ...pointWorst };
            const end = prev!.distanceTo(rest) * 1000;
            if (end > SAME_STEP) notHome.push({ label, mm: end });
          }
        }
        console.log(
          `MEASURED the table's glass through the walk home: ${over.length} of ${points} cut points over a whole sip's fastest step (${whole.mm.toFixed(1)} mm at ${whole.at}); the worst ${worst.mm.toFixed(1)} mm (${worst.label}, ${worst.after} steps after the cut); not at its place ${DRAWN_STEPS} steps after the cut: ${notHome.length}`,
        );
        expect(points, "cut points with the glass in his hand").toBe(105);
        expect(
          over.length,
          `cut points where the table's glass moves further in one drawn step than in a whole sip (${whole.mm.toFixed(1)} mm): ${over
            .slice(0, 8)
            .map((o) => `${o.label} ${o.mm.toFixed(1)} mm ${o.after} steps after the cut`)
            .join("; ")}`,
        ).toBe(0);
        expect(notHome.length, `the glass not at its place ${DRAWN_STEPS} steps after the cut: ${notHome.slice(0, 8).map((o) => `${o.label} ${o.mm.toFixed(1)} mm`).join("; ")}`).toBe(0);
      });
    },
    120_000,
  );
});
