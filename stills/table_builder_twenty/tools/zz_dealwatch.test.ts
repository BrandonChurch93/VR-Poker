// A reading tool of table_builder_twenty's, never committed to a code branch: the row tests/table.dealdrawn.test.ts
// (D2) read on another seed (ZZ_SEED) and to another tick (ZZ_LAST), with the card-ticks counted by whose move.
// A CARD DRAWN ON A MAN'S MOVE GOES THROUGH NO THING THAT STANDS ON THE TABLE (the lead's B5764 (2), Dec 10, 2026):
// bar D2 of stills/table_builder_twenty/dealdrawn.bar.words.txt (commit ea64396b), with the form's words at
// 76d4cc0e (dealdrawn.form.words.txt).
// What was there: on a page with the men's bodies a dealt card is drawn by the reader of a hand's steps
// (handsteps.ts, placeOnMove): in the hand until the let go, then on a straight line in space to its landing
// place, whatever stands under that line. MEASURED on 49025ee7, seed 3, ticks 1 to 5,300: 58 card-ticks with a
// point in a standing thing, 30 ways of a card through a thing, all of Sal's deal: the player's ashtray and
// roll, Sal's own roll, glass and six of his stacks.
// The row: night.first, seed 3, the made-up player playing, the sound's list read first, the three men built
// on the rough tier with no browser (the harness of tests/table.loosesteps.test.ts), every tick drawn, ticks 1
// to 5,300. On every tick the nine points of every card that `drawnOnMove` says rides or goes on a man's move
// (its middle, its four corners, its four edge middles, at the place and turn of its row in the cards' one
// mesh) are read against every thing that stands on the table in no hand, is no card, is on no path and is
// drawn where the world has it: a point counts when it is inside the thing's outline seen from above, over
// its underside and more than 0.5 mm under its top. None counts.
// The night is stepped in four parts, one test each, so that no part is long; the last part holds the bar.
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

const SEED = Number(process.env.ZZ_SEED);
const LAST_TICK = Number(process.env.ZZ_LAST ?? 5300);
const PARTS = [1500, 3000, 4300, LAST_TICK];
const UNDER_TOP_M = 0.0005;
const WATCH = new Set((process.env.ZZ_WATCH ?? "").split(",").filter(Boolean).map(Number));
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

describe("a card drawn on a man's move goes through no standing thing (B5764 (2), D2)", () => {
  type Row = { ticks: number; cards: Set<string>; deep: number; at: string; first: number; last: number };
  const by = new Map<string, Row>();
  let scene: Awaited<ReturnType<typeof sceneOf>> | null = null;
  let night: ReturnType<typeof startNight> | null = null;
  let every: THREE.InstancedMesh | null = null;
  const moves = new Map<string, number>();
  const all = new Map<string, number>();
  let manTicks = 0;
  let hitTicks = 0;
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
        if (!t || t.kind !== "card" || t.heldBy !== null) continue;
        const on = drawnOnMove(world, t, world.tick);
        if (!on || (on.part !== "rides" && on.part !== "goes")) continue;
        mesh.getMatrixAt(r, m);
        m.premultiply(mesh.matrixWorld);
        const e = m.elements;
        if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
        manTicks += 1;
        if (WATCH.has(world.tick) && on.part === "goes") {
          const nearThings = list.filter((x) => x && x.kind !== "card" && Math.hypot(x.p[0] - e[12]!, x.p[2] - e[14]!) < 0.12);
          console.log(`WATCH tick ${world.tick} ${t.id} ${String(t.data?.mvSeat)}'s ${String(t.data?.mvKind)} drawn at (${(e[12]! * 1000).toFixed(1)}, ${(e[13]! * 1000).toFixed(2)}, ${(e[14]! * 1000).toFixed(1)}) world (${(t.p[0] * 1000).toFixed(1)}, ${(t.p[1] * 1000).toFixed(2)}, ${(t.p[2] * 1000).toFixed(1)}) mvFrom ${JSON.stringify(t.data?.mvFrom ?? null)} | ` + nearThings.map((x) => `${x.id} y ${(x.p[1] * 1000).toFixed(1)} half ${(halfOf(x) * 1000).toFixed(1)} top ${((x.p[1] + halfOf(x)) * 1000).toFixed(1)} where ${x.where} held ${String(x.heldBy)} path ${String(x.data?.path)} mvSeat ${String(x.data?.mvSeat)} onMove ${drawnOnMove(world, x, world.tick)?.part ?? "null"} d ${(Math.hypot(x.p[0] - e[12]!, x.p[2] - e[14]!) * 1000).toFixed(0)}`).join(" ; "));
        }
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
          const k = `${s.id} (${s.kind}, owner ${String(s.owner)})`;
          const row = by.get(k) ?? { ticks: 0, cards: new Set<string>(), deep: 0, at: "", first: world.tick, last: world.tick };
          row.ticks += 1;
          row.cards.add(t.id);
          row.last = world.tick;
          if (deep > row.deep) {
            row.deep = deep;
            row.at = `${t.id} on tick ${world.tick}, ${on.part}, ${String(t.data?.mvSeat)}'s ${String(t.data?.mvKind)}`;
          }
          by.set(k, row);
        }
        if (hit) { hitTicks += 1; const kk = `${String(t.data?.mvSeat)}'s ${String(t.data?.mvKind)}, ${on.part}`; moves.set(kk, (moves.get(kk) ?? 0) + 1); }
        { const kk = `${String(t.data?.mvSeat)}'s ${String(t.data?.mvKind)}, ${on.part}`; all.set(kk, (all.get(kk) ?? 0) + 1); }
      }
    }
  };

  it("reads one seed", async () => {
    await readTheList();
    scene = await sceneOf();
    night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const cs = kindOf("card").size;
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push(new THREE.Vector3((a * cs[0]) / 2, 0, (b * cs[2]) / 2));
    try {
      stepTo(LAST_TICK);
      const world = night!.engine.world;
      const rows = [...by.entries()].sort((a, b) => b[1].deep - a[1].deep).map(([k, e]) => `${k}: ${e.ticks} card-ticks, ${e.cards.size} cards, ticks ${e.first} to ${e.last}, deepest ${(e.deep * 1000).toFixed(2)} mm under its top (${e.at})`);
      console.log(`DEALSEEDS seed ${SEED}, ticks 1 to ${world.tick} (over ${world.game.over}), the three men built, rough: card-ticks riding or going on a man's move ${manTicks}; with a point in a standing thing's body ${hitTicks}; things gone through ${by.size}\n  ${rows.join("\n  ")}`);
      console.log(`DEALSEEDS seed ${SEED} card-ticks by move: ${[...all.entries()].sort().map(([k, n]) => `${k} ${n} (in a thing ${moves.get(k) ?? 0})`).join("; ")}`);
    } finally {
      scene?.dispose();
    }
  }, 900000);
});
