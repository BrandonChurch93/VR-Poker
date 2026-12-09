// A STACK DRAWN ON ITS WAY TO THE POT SHARES NO SPACE WITH A POT STACK DRAWN AT REST, TO A FLOOR OF 0.05 MM
// (the lead's B4985 (2) and B5001: bars (a) to (d) as mailed, the floor said here first). The world lays a
// called stack to rest at once; the table DRAWS it standing, riding at the man's hold, and then going on a
// straight road from the hold to where it lands (onmove.ts, handsteps.ts `placeOnMove`). That straight road
// went through pot stacks at rest. The mend: the drawn road rises clear over what lies and comes down where
// it lands. Only the drawing: the world, the landing place and the landing tick are as they were.
//
// Headless, the rough tier, the first 22,000 ticks of `night.first` on seeds 2 and 1987, the sound's list read
// first as the page reads it; at every tick the three built men and the table are drawn, and every stack's box
// is read from its row of the table's one instanced mesh of stacks (the matrix as drawn).
//   (a) 0 pair-ticks of a stack drawn "goes" sharing over 0.05 mm with a pot stack drawn at rest;
//   (b) but for a stack it shares space with where it LANDS (the standing tree lays pot stacks in one another:
//       that is the laying's, on the NOT MET list by name, and no road can be clear of it); counted and printed;
//   (c) the drawn stack differs from the straight road only in height and only while it goes (so where and
//       when it lands is unchanged): read against the straight road at every tick (`bareOnMove`; before the
//       mend there is no such name and the drawn road is the straight road itself);
//   (d) no step of a stack that goes, its landing step with it, is over 60 mm as drawn.
// What is NOT held here: a stack riding in a hand, or going, through the stacks of a man's own piles; the pot
// pushed to a winner; two stacks going through one another (counted and printed only).
// No browser and nothing rendered: the scene's own objects are read, as tests/table.loosesteps.test.ts reads them.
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
import { pathAt, pathEnd } from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";
import * as onmove from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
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

type Box = { id: string; p: THREE.Vector3; ax: [THREE.Vector3, THREE.Vector3, THREE.Vector3] };
const HALF = kindOf("stack").size.map((n) => n / 2) as [number, number, number];
/** How deep two boxes share space, metres (the least overlap over the 15 separating axes); 0 where they do not. */
const shared = (a: Box, b: Box): number => {
  const d = new THREE.Vector3().subVectors(b.p, a.p);
  const axes: THREE.Vector3[] = [...a.ax, ...b.ax];
  for (const u of a.ax) for (const w of b.ax) {
    const c = new THREE.Vector3().crossVectors(u, w);
    if (c.length() > 1e-9) axes.push(c.normalize());
  }
  let best = Infinity;
  for (const x of axes) {
    const ra = HALF[0] * Math.abs(x.dot(a.ax[0])) + HALF[1] * Math.abs(x.dot(a.ax[1])) + HALF[2] * Math.abs(x.dot(a.ax[2]));
    const rb = HALF[0] * Math.abs(x.dot(b.ax[0])) + HALF[1] * Math.abs(x.dot(b.ax[1])) + HALF[2] * Math.abs(x.dot(b.ax[2]));
    const o = ra + rb - Math.abs(d.dot(x));
    if (o <= 0) return 0;
    if (o < best) best = o;
  }
  return best;
};
const { drawnOnMove } = onmove;
/** The straight road, as a stack on a move was drawn before the mend. Where there is no such name (before the mend) the drawn road is it. */
const bareOnMove: typeof drawnOnMove = (onmove as unknown as { bareOnMove?: typeof drawnOnMove }).bareOnMove ?? drawnOnMove;

/** The ticks of each night that are read. */
const TICKS = 22000;
/** THE FLOOR: two boxes that share this or less, in mm, are not counted as sharing (the reckoning's own noise at a touching face). */
const FLOOR_MM = 0.05;
/** B528: no thing goes further than this in a tick as drawn, metres. */
const STEP_MOST_M = 0.06;

/** A stack's box at a place, lying as the world's turn says. */
const boxOf = (id: string, p: readonly number[], q: readonly number[]): Box => {
  const quat = new THREE.Quaternion(q[0], q[1], q[2], q[3]);
  return {
    id,
    p: new THREE.Vector3(p[0], p[1], p[2]),
    ax: [new THREE.Vector3(1, 0, 0).applyQuaternion(quat), new THREE.Vector3(0, 1, 0).applyQuaternion(quat), new THREE.Vector3(0, 0, 1).applyQuaternion(quat)],
  };
};

describe("a stack drawn on its way rises clear over the pot stacks drawn at rest (B4985 (2), B5001)", () => {
  for (const seed of [2, 1987]) {
    it(`rough, the first ${TICKS} ticks of seed ${seed}, every stack as drawn: (a) 0 pair-ticks of a stack that goes sharing over ${FLOOR_MM} mm with a pot stack at rest, (b) but one it shares space with where it lands; (c) it leaves the straight road only in height and only while it goes; (d) no step of it over ${STEP_MOST_M * 1000} mm`, async () => {
      const read = await readTheList();
      const scene = await sceneOf();
      try {
        const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world: World = n.engine.world;
        const m = new THREE.Matrix4();
        let mesh: THREE.InstancedMesh | null = null;
        let ticks = 0;
        let goingTicks = 0;
        let through = 0;
        let throughOver1 = 0;
        const throughTicks = new Set<number>();
        const throughStacks = new Set<string>();
        let deepest = 0;
        let deepestAt = "none";
        let landsIn = 0;
        let goingGoing = 0;
        let offRoad = 0;
        let offRoadAt = "none";
        let liftedTicks = 0;
        let highest = 0;
        let highestAt = "none";
        let steps = 0;
        let largest = 0;
        let largestAt = "none";
        let over = 0;
        let before = new Map<string, [number, number, number]>();
        let wasGoing = new Set<string>();
        for (let i = 0; i < TICKS && !world.game.over; i++) {
          n.engine.step(1);
          scene.draw(world, seed);
          ticks += 1;
          if (!mesh) for (const o of scene.root.children) if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every stack") mesh = o as THREE.InstancedMesh;
          if (!mesh || !mesh.visible) {
            before = new Map();
            wasGoing = new Set();
            continue;
          }
          const list = world.things.list;
          const parts = new Map<string, string>();
          const going: typeof list = [];
          for (const t of list) {
            if (t.kind !== "stack" || t.heldBy !== null) continue;
            const dr = drawnOnMove(world, t, world.tick);
            const bare = bareOnMove(world, t, world.tick);
            parts.set(t.id, dr ? dr.part : "none");
            // (c) Against the straight road: the same part, the same place across the table, the same turn; higher only, and only while it goes.
            if ((dr === null) !== (bare === null)) {
              offRoad += 1;
              offRoadAt = `tick ${world.tick} ${t.id}: drawn on a move ${dr !== null}, the straight road ${bare !== null}`;
            } else if (dr && bare) {
              const up = dr.p[1] - bare.p[1];
              const same = dr.part === bare.part && dr.hidden === bare.hidden && dr.p[0] === bare.p[0] && dr.p[2] === bare.p[2] && dr.q[0] === bare.q[0] && dr.q[1] === bare.q[1] && dr.q[2] === bare.q[2] && dr.q[3] === bare.q[3];
              if (!same || !(up >= 0) || (up !== 0 && dr.part !== "goes")) {
                offRoad += 1;
                offRoadAt = `tick ${world.tick} ${t.id} ${dr.part} (the straight road ${bare.part}): (${dr.p.map((x) => (x * 1000).toFixed(2)).join(", ")}) against (${bare.p.map((x) => (x * 1000).toFixed(2)).join(", ")})`;
              }
              if (up > 0) {
                liftedTicks += 1;
                if (up > highest) {
                  highest = up;
                  highestAt = `tick ${world.tick} ${t.id}`;
                }
              }
            }
            if (dr && dr.part === "goes") going.push(t);
          }
          // Every stack as drawn: its box from its row's matrix.
          const rows = mesh.userData.rows as string[];
          const boxes = new Map<string, Box>();
          const now = new Map<string, [number, number, number]>();
          for (let r = 0; r < mesh.count; r++) {
            const id = rows[r];
            if (!id) continue;
            mesh.getMatrixAt(r, m);
            m.premultiply(mesh.matrixWorld);
            const e = m.elements;
            if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
            now.set(id, [e[12]!, e[13]!, e[14]!]);
            if (going.length > 0) boxes.set(id, { id, p: new THREE.Vector3(e[12]!, e[13]!, e[14]!), ax: [new THREE.Vector3(e[0]!, e[1]!, e[2]!).normalize(), new THREE.Vector3(e[4]!, e[5]!, e[6]!).normalize(), new THREE.Vector3(e[8]!, e[9]!, e[10]!).normalize()] });
          }
          // (d) The step of a stack that goes, and the step on which it lands.
          for (const [id, p] of now) {
            const part = parts.get(id);
            if (part === undefined || !(part === "goes" || wasGoing.has(id))) continue;
            const b = before.get(id);
            if (!b) continue;
            const d = Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]);
            steps += 1;
            if (d > STEP_MOST_M) over += 1;
            if (d > largest) {
              largest = d;
              largestAt = `tick ${world.tick} ${id} (${part})`;
            }
          }
          // (a), (b) Each stack that goes against each pot stack drawn at rest.
          if (going.length > 0) {
            const byId = new Map(list.map((t) => [t.id, t] as const));
            for (const t of going) {
              const a = boxes.get(t.id);
              if (!a) continue;
              goingTicks += 1;
              let lands: Box | null = null;
              for (const b of boxes.values()) {
                if (b.id === t.id) continue;
                const o = byId.get(b.id);
                if (!o || o.heldBy !== null || o.where !== "table" || o.data.spot !== "pot") continue;
                const part = parts.get(b.id);
                if (part === "goes") {
                  if (b.id > t.id && shared(a, b) * 1000 > FLOOR_MM) goingGoing += 1;
                  continue;
                }
                // At rest as drawn: where the world has it and the world does not move it, or landed on its drawn road.
                if (!(part === "landed" || (part === "none" && !o.data.path))) continue;
                const mm = shared(a, b) * 1000;
                if (mm <= FLOOR_MM) continue;
                if (!lands) {
                  const end = t.data.path ? pathAt(list, t, pathEnd(t)) : t;
                  lands = boxOf(t.id, end.p, end.q);
                }
                if (shared(lands, b) * 1000 > FLOOR_MM) {
                  landsIn += 1;
                  continue;
                }
                through += 1;
                if (mm > 1) throughOver1 += 1;
                throughTicks.add(world.tick);
                throughStacks.add(t.id);
                if (mm > deepest) {
                  deepest = mm;
                  deepestAt = `tick ${world.tick} ${t.id} (${String(t.data.mvSeat)}'s ${String(t.data.mvKind)}) drawn (${(a.p.x * 1000).toFixed(1)}, ${(a.p.y * 1000).toFixed(1)}, ${(a.p.z * 1000).toFixed(1)}) in ${b.id} drawn (${(b.p.x * 1000).toFixed(1)}, ${(b.p.y * 1000).toFixed(1)}, ${(b.p.z * 1000).toFixed(1)})`;
                }
              }
            }
          }
          before = now;
          wasGoing = new Set(going.map((t) => t.id));
        }
        console.log(
          `MEASURED rough, seed ${seed}, ${read.timed} (${read.said}), ${ticks} ticks stepped and drawn, ${goingTicks} stack-ticks drawn going. ` +
            `(a) pair-ticks of a stack that goes sharing over ${FLOOR_MM} mm with a pot stack drawn at rest: ${through} (over 1 mm ${throughOver1}), on ${throughTicks.size} ticks, ${throughStacks.size} stacks; deepest ${deepest.toFixed(2)} mm: ${deepestAt}. ` +
            `(b) not counted in (a), with a pot stack it shares space with where it lands: ${landsIn}. Printed only, two stacks going through one another: ${goingGoing}. ` +
            `(c) stack-ticks off the straight road in more than height while going: ${offRoad} (${offRoadAt}); stack-ticks drawn higher than the straight road ${liftedTicks}, the most ${(highest * 1000).toFixed(2)} mm (${highestAt}). ` +
            `(d) steps of a stack that goes or lands: ${steps}, over ${STEP_MOST_M * 1000} mm ${over}, the largest ${(largest * 1000).toFixed(2)} mm (${largestAt}).`,
        );
        expect(goingTicks, "stacks were drawn going in the night").toBeGreaterThan(0);
        expect(through, `(a) pair-ticks of a stack drawn going through a pot stack drawn at rest; the deepest ${deepest.toFixed(2)} mm: ${deepestAt}`).toBe(0);
        expect(offRoad, `(c) stack-ticks off the straight road in more than height while going: ${offRoadAt}`).toBe(0);
        expect(over, `(d) steps over ${STEP_MOST_M * 1000} mm of a stack that goes or lands; the largest ${(largest * 1000).toFixed(2)} mm: ${largestAt}`).toBe(0);
      } finally {
        scene.dispose();
      }
    }, 600000);
  }
});
