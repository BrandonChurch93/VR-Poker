// THE DRAWN DEALT CARD'S REACH (the lead's B5824 (2), Dec 10, 2026): bars E1 to E4 of
// stills/table_builder_twenty/dealdrawn2.bar.words.txt (commit 56fb2c19).
// What was found on the first scratch build (5ff6e275): the height over the way (overway.ts) was read for every
// card that goes on from a man's hand. Sal's deal then went through nothing (0 card-ticks on four seeds to tick
// 12,000, from 160, 140, 138 and 103), but Sal's gather went through more than before the build (seed 3: 14 to
// 25; seed 2: 11 to 24; seed 5: 1 to 3; seed 8: 10 to 23) and Sal's fold through more (seed 3: 1 to 4): his
// stacks are piles of layers, the step rule left a pile's upper layers out and the card was drawn inside them.
// The row: night.first, the made-up player playing, the sound's list read first, the three men built on the
// rough tier with no browser (the harness of tests/table.dealdrawn.test.ts), every tick drawn, ticks 1 to 12,000,
// seeds 3, 2, 5 and 8. On every tick the nine points of every card that `drawnOnMove` says rides or goes on a
// man's move are read against every thing that stands on the table, as tests/table.dealdrawn.test.ts reads
// them, and counted by whose move it is; and the step of every going card, from its drawn place on one tick to
// its drawn place on the next, from the tick before its way to the tick after it.
//   E1  Sal's deal: 0 card-ticks with a point in a standing thing.
//   E2  Sal's gather: no more than before the build (seed 3: 14; seed 2: 11; seed 5: 1; seed 8: 10).
//   E3  Sal's fold: no more than before the build (seed 3: 1; seed 8: 0; seeds 2 and 5 have none to tick 12,000).
//   E4  The largest step of a going card is not over 60 mm.
// Each seed is stepped in five parts, one test each, so that no part is long; the last part holds the bars.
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

const LAST_TICK = 12000;
const PARTS = [1500, 4500, 7500, 10500, LAST_TICK];
const UNDER_TOP_M = 0.0005;
const STEP_MOST_M = 0.06;
/** Before the build (0674f2d5), card-ticks with a point in a standing thing, to tick 12,000. */
const BEFORE: Record<number, { gather: number; fold: number }> = { 3: { gather: 14, fold: 1 }, 2: { gather: 11, fold: 0 }, 5: { gather: 1, fold: 0 }, 8: { gather: 10, fold: 0 } };
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

describe.each([3, 2, 5, 8])("the drawn dealt card's reach, seed %i (B5824 (2), E1 to E4)", (SEED) => {
  let scene: Awaited<ReturnType<typeof sceneOf>> | null = null;
  let night: ReturnType<typeof startNight> | null = null;
  let every: THREE.InstancedMesh | null = null;
  /** By "Sal's deal" and the like: the card-ticks drawn on that move, and those with a point in a standing thing. */
  const all = new Map<string, number>();
  const hits = new Map<string, number>();
  const things = new Map<string, number>();
  /** Every drawn card's place on the tick before, and whether it was going then. */
  const was = new Map<string, { tick: number; x: number; y: number; z: number; goes: boolean }>();
  let stepMost = 0;
  let stepAt = "";
  const pts: THREE.Vector3[] = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();

  /** Steps the night to tick `until`, drawing every tick and reading every card drawn on a man's move. */
  const stepTo = (until: number): void => {
    const world: World = night!.engine.world;
    while (world.tick < until && !world.game.over) {
      night!.engine.step(1);
      scene!.draw(world, SEED);
      if (!every) for (const o of scene!.root.children) if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
      const mesh = every!;
      if (!mesh.visible) continue;
      const rows = mesh.userData.rows as string[];
      const list = world.things.list as Thing[];
      let byId: Map<string, Thing> | null = null;
      let stand: Thing[] | null = null;
      for (let r = 0; r < mesh.count; r++) {
        const id = rows[r];
        if (!id) continue;
        byId ??= new Map(list.map((t) => [t.id, t] as const));
        const t = byId.get(id);
        if (!t || t.kind !== "card") continue;
        mesh.getMatrixAt(r, m);
        m.premultiply(mesh.matrixWorld);
        const e = m.elements;
        if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
        const on = t.heldBy === null ? drawnOnMove(world, t, world.tick) : null;
        const goes = on !== null && on.part === "goes";
        const move = `${String(t.data?.mvSeat)}'s ${String(t.data?.mvKind)}`;
        // The step: from the tick before its way to the tick after it.
        const w = was.get(id);
        if (w && w.tick === world.tick - 1 && (goes || w.goes)) {
          const d = Math.hypot(e[12]! - w.x, e[13]! - w.y, e[14]! - w.z);
          if (d > stepMost) {
            stepMost = d;
            stepAt = `${id} to tick ${world.tick}, ${move}`;
          }
        }
        was.set(id, { tick: world.tick, x: e[12]!, y: e[13]!, z: e[14]!, goes });
        if (!on || (on.part !== "rides" && on.part !== "goes")) continue;
        all.set(move, (all.get(move) ?? 0) + 1);
        stand ??= list.filter((s) => s && s.kind !== "card" && s.where === "table" && s.heldBy === null && s.data?.path !== true && drawnOnMove(world, s, world.tick) === null);
        let hit = false;
        for (const s of stand) {
          if (Math.hypot(s.p[0] - e[12]!, s.p[2] - e[14]!) > 0.3) continue;
          const poly = footprintOf(s), top = s.p[1] + halfOf(s), under = s.p[1] - halfOf(s);
          let deep = 0;
          for (const p of pts) {
            v.copy(p).applyMatrix4(m);
            if (v.y > under - 0.00005 && top - v.y > UNDER_TOP_M && top - v.y > deep && inside(poly, v.x, v.z)) deep = top - v.y;
          }
          if (deep === 0) continue;
          hit = true;
          const k = `${move} in ${s.id}`;
          things.set(k, (things.get(k) ?? 0) + 1);
        }
        if (hit) hits.set(move, (hits.get(move) ?? 0) + 1);
      }
    }
  };

  it(`the three men are built and the night of seed ${SEED} is drawn to tick ${PARTS[0]}`, async () => {
    await readTheList();
    scene = await sceneOf();
    night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const cs = kindOf("card").size;
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push(new THREE.Vector3((a * cs[0]) / 2, 0, (b * cs[2]) / 2));
    stepTo(PARTS[0]!);
    expect(night.engine.world.tick).toBe(PARTS[0]);
  });
  for (const part of PARTS.slice(1, -1)) {
    it(`to tick ${part}`, () => {
      stepTo(part);
      expect(night!.engine.world.tick).toBe(part);
    });
  }
  it(`to tick ${LAST_TICK}: Sal's deal goes through nothing, his gather and his fold through no more than before, and no step of a going card is over 60 mm`, () => {
    try {
      stepTo(LAST_TICK);
      const world = night!.engine.world;
      console.log(`DEALREACH seed ${SEED}, ticks 1 to ${world.tick}, the three men built, rough: card-ticks on a man's move, and of them with a point in a standing thing's body: ${[...all.entries()].sort().map(([k, n]) => `${k} ${n} (${hits.get(k) ?? 0})`).join("; ")}; by thing: ${[...things.entries()].sort().map(([k, n]) => `${k} ${n}`).join("; ") || "none"}; the largest step of a going card ${(stepMost * 1000).toFixed(2)} mm (${stepAt})`);
      expect(world.tick).toBe(LAST_TICK);
      expect(all.get("Sal's deal") ?? 0, "Sal dealt").toBeGreaterThan(1000);
      expect(hits.get("Sal's deal") ?? 0, "E1: Sal's deal, card-ticks with a point in a standing thing").toBe(0);
      expect(hits.get("Sal's gather") ?? 0, "E2: Sal's gather, card-ticks with a point in a standing thing").toBeLessThanOrEqual(BEFORE[SEED]!.gather);
      expect(hits.get("Sal's fold") ?? 0, "E3: Sal's fold, card-ticks with a point in a standing thing").toBeLessThanOrEqual(BEFORE[SEED]!.fold);
      expect(stepMost, "E4: the largest step of a going card, metres").toBeLessThanOrEqual(STEP_MOST_M);
    } finally {
      scene?.dispose();
      scene = null;
      night = null;
    }
  });
});
