// A reading tool of table_builder_twenty's, never committed to a code branch: the nine points of D1 read on every
// card AS IT IS DRAWN with the three men built (bar D2 of stills/table_builder_twenty/dealdrawn.bar.words.txt,
// as words only; this is no row and holds nothing). night.first, seed 3, ticks 1 to 5,300, the rough tier, no
// browser: the harness is tests/table.loosesteps.test.ts's (its sceneOf, copied by tools/dealnine.mk.py).
// A point counts when it is inside the outline, seen from above, of a thing that stands on the table in no
// hand, is no card, is on no path and is drawn where the world has it, over its underside and more than
// 0.5 mm under its top. Each card-tick is put in one class: "man" (drawnOnMove says it rides or goes on a
// man's move), "world path" (drawn where the world has it, on a path), "other".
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
const LAST_TICK = 5300;
const UNDER_TOP_M = 0.0005;
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

describe("zz dealnine", () => {
  it("reads the drawn cards' nine points", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const cs = kindOf("card").size;
      const pts: THREE.Vector3[] = [];
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push(new THREE.Vector3((a * cs[0]) / 2, 0, (b * cs[2]) / 2));
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      type Row = { ticks: number; cards: Set<string>; deep: number; at: string; first: number; last: number };
      const by = new Map<string, Row>();
      const ways = new Map<string, { first: number; last: number; ticks: number; deep: number }>();
      const classTicks: Record<string, number> = { man: 0, "world path": 0, other: 0 };
      const hitTicks: Record<string, number> = { man: 0, "world path": 0, other: 0 };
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
        let stand: Thing[] | null = null;
        for (let r = 0; r < mesh.count; r++) {
          const id = rows[r];
          const t = id ? byId.get(id) : undefined;
          if (!t || t.kind !== "card") continue;
          mesh.getMatrixAt(r, m);
          m.premultiply(mesh.matrixWorld);
          const e = m.elements;
          if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
          const on = t.heldBy === null ? drawnOnMove(world, t, world.tick) : null;
          const cls = on && (on.part === "rides" || on.part === "goes") ? "man" : !on && t.heldBy === null && t.data?.path === true ? "world path" : "other";
          classTicks[cls] += 1;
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
            const k = `${cls} | ${s.id} (${s.kind}, owner ${String(s.owner)})`;
            const row = by.get(k) ?? { ticks: 0, cards: new Set<string>(), deep: 0, at: "", first: world.tick, last: world.tick };
            row.ticks += 1; row.cards.add(t.id); row.last = world.tick;
            if (deep > row.deep) { row.deep = deep; row.at = `${t.id} on tick ${world.tick}${on ? `, ${on.part}` : ""}, stamp ${String(t.data?.mvSeat ?? t.data?.stamp)}`; }
            by.set(k, row);
            if (cls === "man") {
              const wk = `${t.id} through ${s.id}, stamp ${String(t.data?.mvSeat)}, kind ${String(t.data?.mvKind)}`;
              const w = ways.get(wk);
              if (w && world.tick - w.last <= 30) { w.last = world.tick; w.ticks += 1; w.deep = Math.max(w.deep, deep); }
              else ways.set(w ? `${wk} (again from ${world.tick})` : wk, { first: world.tick, last: world.tick, ticks: 1, deep });
            }
          }
          if (hit) hitTicks[cls] += 1;
        }
      }
      const rowsOut = [...by.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, e]) => `${k}: ${e.ticks} card-ticks, ${e.cards.size} cards, ticks ${e.first} to ${e.last}, deepest ${(e.deep * 1000).toFixed(2)} mm under its top (${e.at})`);
      console.log(`DEALNINE seed ${SEED}, ticks 1 to ${world.tick}, the three men built, rough: drawn card-ticks by class ${JSON.stringify(classTicks)}; with a point in a standing thing's body ${JSON.stringify(hitTicks)}; rows ${by.size}\n  ${rowsOut.join("\n  ")}`);
      console.log(`DEALNINE the ways on a man's move (${ways.size}):\n  ${[...ways.entries()].map(([k, w]) => `${k}: ticks ${w.first} to ${w.last}, ${w.ticks} ticks with a point inside, deepest ${(w.deep * 1000).toFixed(2)} mm under its top`).join("\n  ")}`);
    } finally {
      scene.dispose();
    }
  }, 600000);
});
