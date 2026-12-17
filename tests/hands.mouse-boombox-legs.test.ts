// A BOOMBOX LIFTED FROM THE FLOOR DOES NOT PASS THROUGH THE SIDE TABLE'S LEGS (the lead's B9891).
//
// MEASURED before the mend, on e8fb20a98c, 1bb5a879f5 and 759601b5bd alike (the page, seed 1987, and this file):
// the third boombox Sal serves lies at (0.700, 0.149, 0.480), 18 mm before the side table. The right hand takes
// its handle and carries it up toward the rail, and the box turns about the way up as it rises (to 43 degrees).
// Its left speaker, on the face that looks at the side table, swings into the table's near leg (x 0.489 to
// 0.533, z 0.600 to 0.644, the floor to 0.710): 5 ticks, up to 9.9 mm deep. The table reports no contact: the
// side table is no solid of the hands' (src/hands/port.ts, solids), and the table's own block for it is the
// landing's.
// The same measure found the other four lifts a hand can make in something too (759601b5bd): the two boxes that
// lie beside the player's chair went 17.9 mm into the chair's leg, 16 mm into its seat, 34.2 mm into the crate's
// body and 6.2 mm into the side table's low rail. The mend is pastFurniture (src/hands/sources/mouse.ts).
//
// What is measured here is what is DRAWN, not a stand-in:
//   the side table, the crate and the chairs as public/models/table/table.<tier>.glb has them (parts
//   table.side-table, table.side-crate, table.chairs), each split into its separate pieces. A piece whose eight
//   corners are the corners of its own bounds is that upright box exactly; any other piece (the crate's body) is
//   read by its bounds and named so.
//   the boombox as src/shop/props3d.ts builds it and src/shop/draw3d.ts (buildThingModel) scales and centres it
//   in its kind's box: points SAMPLE_M apart on every triangle of the model, placed and turned by the thing's own
//   pose each tick it is in the hand.
// A point of the boombox's surface inside a piece is a place that belongs to both drawn solids.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Quat, Thing, Vec3, World, Inputs } from "../src/core/world";
import type { TablePort } from "../src/hands/port";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { FLOOR } from "../src/scenes/table/landing";
import { CRATE, SIDE_TABLE } from "../src/scenes/table/layout";
import { buildShopKindMesh } from "../src/shop/props3d";
import { SHOP_MODEL_OF_KIND } from "../src/shop/things";

type Side = "left" | "right";
const SERVE_MOST = 2400 * 3;
/** How far apart the points on the boombox's triangles are, metres. */
const SAMPLE_M = 0.0025;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const f4 = (v: number) => v.toFixed(4);

type Piece = { part: string; n: number; min: Vec3; max: Vec3; plain: boolean };
/** The separate pieces of the named parts of a table model, in the room's own metres (the parts carry no turn or place of their own: asserted). */
const piecesOf = (tier: "rough" | "film", names: string[]): Piece[] => {
  const b = readFileSync(resolve(__dirname, `../public/models/table/table.${tier}.glb`));
  const jsonLength = b.readUInt32LE(12);
  const J = JSON.parse(b.subarray(20, 20 + jsonLength).toString("utf8")) as {
    nodes: { name?: string; mesh?: number; translation?: number[]; rotation?: number[]; scale?: number[]; matrix?: number[] }[];
    meshes: { primitives: { attributes: { POSITION: number }; indices: number }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  };
  const bin = 20 + jsonLength + 8;
  const read = (i: number): number[][] => {
    const a = J.accessors[i]!;
    const view = J.bufferViews[a.bufferView]!;
    const n = a.type === "VEC3" ? 3 : 1;
    const size = a.componentType === 5126 || a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1;
    const stride = view.byteStride ?? size * n;
    const at = bin + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out: number[][] = [];
    for (let k = 0; k < a.count; k++) {
      const row: number[] = [];
      for (let c = 0; c < n; c++) {
        const o = at + k * stride + c * size;
        row.push(a.componentType === 5126 ? b.readFloatLE(o) : a.componentType === 5125 ? b.readUInt32LE(o) : a.componentType === 5123 ? b.readUInt16LE(o) : b.readUInt8(o));
      }
      out.push(row);
    }
    return out;
  };
  const pieces: Piece[] = [];
  for (const name of names) {
    const node = J.nodes.find((x) => x.name === name);
    if (!node || node.mesh === undefined) throw new Error(`no part ${name} in the ${tier} table model`);
    if (node.translation || node.rotation || node.scale || node.matrix) throw new Error(`${name} carries a place or turn of its own: read it before this file is believed`);
    const verts: number[][] = [];
    const tris: [number, number, number][] = [];
    for (const pr of J.meshes[node.mesh]!.primitives) {
      const base = verts.length;
      verts.push(...read(pr.attributes.POSITION));
      const idx = read(pr.indices).map((r) => r[0]!);
      for (let k = 0; k < idx.length; k += 3) tris.push([base + idx[k]!, base + idx[k + 1]!, base + idx[k + 2]!]);
    }
    // corners at the same place are one corner; the pieces are the sets of triangles that share corners
    const ids = new Map<string, number>();
    const place: number[][] = [];
    const vid = verts.map((v) => {
      const key = v.map((x) => x.toFixed(5)).join(",");
      let id = ids.get(key);
      if (id === undefined) {
        id = place.length;
        ids.set(key, id);
        place.push(v);
      }
      return id;
    });
    const parent = place.map((_, i) => i);
    const find = (x: number): number => {
      while (parent[x] !== x) x = parent[x] = parent[parent[x]!]!;
      return x;
    };
    for (const [a, c, d] of tris) {
      const ra = find(vid[a]!);
      parent[find(vid[c]!)] = ra;
      parent[find(vid[d]!)] = ra;
    }
    const sets = new Map<number, Set<number>>();
    for (const t of tris) for (const i of t) (sets.get(find(vid[i]!)) ?? sets.set(find(vid[i]!), new Set()).get(find(vid[i]!))!).add(vid[i]!);
    let n = 0;
    for (const set of sets.values()) {
      const pts = [...set].map((i) => place[i]!);
      const min = [0, 1, 2].map((a) => Math.min(...pts.map((p) => p[a]!))) as Vec3;
      const max = [0, 1, 2].map((a) => Math.max(...pts.map((p) => p[a]!))) as Vec3;
      const plain = pts.length === 8 && pts.every((p) => [0, 1, 2].every((a) => Math.abs(p[a]! - min[a]!) < 1e-4 || Math.abs(p[a]! - max[a]!) < 1e-4));
      pieces.push({ part: name, n: ++n, min, max, plain });
    }
  }
  return pieces;
};

/** Points SAMPLE_M apart on every triangle of the boombox as it is drawn, in the thing's own frame (its middle at 0). */
const boomboxPoints = (rough: boolean): Float64Array => {
  const row = KINDS.boombox!;
  const model = buildShopKindMesh("boombox", SHOP_MODEL_OF_KIND.boombox ?? null, { shape: row.shape, size: row.size, colour: row.colour }, rough);
  model.updateMatrixWorld(true);
  // as buildThingModel (src/shop/draw3d.ts): scaled until its longest side is the kind's, its base on the kind's base, its middle over the kind's
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const want = row.size;
  const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
  const k = want[axis]! / size.getComponent(axis);
  const out: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const put = (v: THREE.Vector3) => out.push((v.x - centre.x) * k, (v.y - box.min.y) * k - want[1] / 2, (v.z - centre.z) * k);
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute("position");
    const index = mesh.geometry.getIndex();
    const count = index ? index.count : pos.count;
    for (let t = 0; t < count; t += 3) {
      const at = (i: number, into: THREE.Vector3) => into.fromBufferAttribute(pos, index ? index.getX(t + i) : t + i).applyMatrix4(mesh.matrixWorld);
      at(0, a);
      at(1, b);
      at(2, c);
      const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) * k;
      const n = Math.max(1, Math.ceil(longest / SAMPLE_M));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) put(new THREE.Vector3().addScaledVector(a, i / n).addScaledVector(b, j / n).addScaledVector(c, (n - i - j) / n));
    }
  });
  return Float64Array.from(out);
};

type Held = { tick: number; p: Vec3; q: Quat };
/** Three boomboxes bought and at rest; the `nth` (from 0) taken by the hand on its side (or the one across) with one press, then he sits back. Every tick it is in the hand. */
const lift = (nth: number, which: "own" | "across", port: TablePort = tablePort) => {
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, port, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  const n = startNight({ preset: "night.later", seed: config.seed });
  const world = n.engine.world;
  let ticks = 0;
  n.setSource({
    name: mouse.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      const k = (ticks - 30) / 10;
      if (ticks >= 30 && Number.isInteger(k) && k < 3) i.presses.push("shop.buy:boombox");
      ticks++;
      return i;
    },
  } as Parameters<typeof n.setSource>[0]);
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  const held: Held[] = [];
  let watched: Thing | null = null;
  let hand: Side = "right";
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.engine.step(1);
      if (watched && world.hands[hand].holds === watched.id) held.push({ tick: world.tick, p: [...watched.p] as Vec3, q: [...watched.q] as Quat });
    }
  };
  const ready = () => mine().length === 3 && mine().every((t) => t.asleep && t.where === "floor");
  while (world.tick < SERVE_MOST && !ready()) step(1);
  if (!ready()) throw new Error(`three boomboxes not at rest by the floor by tick ${SERVE_MOST}`);
  step(60);
  const thing = mine()[nth]!;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const layQ = [...thing.q] as Quat;
  const own: Side = lay[0] < 0 ? "left" : "right";
  hand = which === "own" ? own : own === "left" ? "right" : "left";
  const half = KINDS.boombox!.size[1] / 2;
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, k: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= k; i++) {
      x = x0 + ((tx - x0) * i) / k;
      y = y0 + ((ty - y0) * i) / k;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  // the look to its side and the one press, as tests/hands.mouse-boombox-top.test.ts (B9773) makes them
  const side = lay[0] < 0 ? -1 : 1;
  go(-0.9 * side, 0.95, 5);
  mouse.push(world.tick, { type: "down" });
  step(2);
  go(0.9 * side, -0.95, 20);
  mouse.push(world.tick, { type: "up" });
  step(5);
  const pressAt: Vec3 = [lay[0], lay[1] + half, lay[2]];
  watched = thing;
  let s = mouse.screenOf(pressAt);
  if (s) {
    go(s[0], s[1], 20);
    step(10);
    key("lean", true);
    step(60);
    s = mouse.screenOf(pressAt);
    if (s) go(s[0], s[1], 6);
    step(20);
    mouse.push(world.tick, { type: "down" });
    step(120);
  }
  const took: Side | null = world.hands.right.holds === thing.id ? "right" : world.hands.left.holds === thing.id ? "left" : null;
  key("lean", false);
  go(0, 1 - (520 / 720) * 2, 20);
  step(320);
  return { lay, layQ, hand, own, took, holds: world.hands[hand].holds, thing: thing.id, held, end: { p: [...thing.p] as Vec3, q: [...thing.q] as Quat } };
};

type Row = { piece: Piece; ticks: number[]; deepest: number; deepestTick: number; least: number; leastTick: number };
/** Every piece the boombox's drawn surface comes near while it is in the hand: the ticks a point of it is inside, how deep, and the least room otherwise. */
const measure = (held: Held[], points: Float64Array, pieces: Piece[]): Row[] => {
  const reach = Math.hypot(...KINDS.boombox!.size.map((v) => v / 2));
  const rows = new Map<Piece, Row>();
  const n = points.length / 3;
  const w = new Float64Array(points.length);
  for (const h of held) {
    const near = pieces.filter((pc) => Math.hypot(...[0, 1, 2].map((a) => Math.max(pc.min[a]! - h.p[a]!, 0, h.p[a]! - pc.max[a]!))) <= reach + 0.02);
    if (near.length === 0) continue;
    const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(h.q[0], h.q[1], h.q[2], h.q[3])).elements;
    for (let i = 0; i < n; i++) {
      const px = points[i * 3]!;
      const py = points[i * 3 + 1]!;
      const pz = points[i * 3 + 2]!;
      w[i * 3] = h.p[0] + m[0]! * px + m[4]! * py + m[8]! * pz;
      w[i * 3 + 1] = h.p[1] + m[1]! * px + m[5]! * py + m[9]! * pz;
      w[i * 3 + 2] = h.p[2] + m[2]! * px + m[6]! * py + m[10]! * pz;
    }
    for (const pc of near) {
      let deep = 0;
      let least = Infinity;
      for (let i = 0; i < n; i++) {
        const x = w[i * 3]!;
        const y = w[i * 3 + 1]!;
        const z = w[i * 3 + 2]!;
        const inside = Math.min(x - pc.min[0], pc.max[0] - x, y - pc.min[1], pc.max[1] - y, z - pc.min[2], pc.max[2] - z);
        if (inside > 0) {
          if (inside > deep) deep = inside;
        } else {
          const d = Math.hypot(Math.max(pc.min[0] - x, 0, x - pc.max[0]), Math.max(pc.min[1] - y, 0, y - pc.max[1]), Math.max(pc.min[2] - z, 0, z - pc.max[2]));
          if (d < least) least = d;
        }
      }
      const row = rows.get(pc) ?? rows.set(pc, { piece: pc, ticks: [], deepest: 0, deepestTick: -1, least: Infinity, leastTick: -1 }).get(pc)!;
      if (deep > 0) {
        row.ticks.push(h.tick);
        if (deep > row.deepest) {
          row.deepest = deep;
          row.deepestTick = h.tick;
        }
      } else if (least < row.least) {
        row.least = least;
        row.leastTick = h.tick;
      }
    }
  }
  return [...rows.values()];
};
const named = (pc: Piece) => `${pc.part} piece ${pc.n} (x ${f4(pc.min[0])} to ${f4(pc.max[0])}, y ${f4(pc.min[1])} to ${f4(pc.max[1])}, z ${f4(pc.min[2])} to ${f4(pc.max[2])}${pc.plain ? "" : "; ITS BOUNDS, not a plain box"})`;

const PARTS = ["table.side-table", "table.side-crate", "table.chairs"];
const pieces = { rough: piecesOf("rough", PARTS), film: piecesOf("film", PARTS) };
const points = { rough: boomboxPoints(true), film: boomboxPoints(false) };

describe("a boombox lifted from the floor passes no leg or rail of the side table, the crate or a chair (B9891)", () => {
  it("reads the furniture as it is drawn: the side table is sixteen plain boxes in both tiers", () => {
    for (const tier of ["rough", "film"] as const) {
      const table = pieces[tier].filter((p) => p.part === "table.side-table");
      const crate = pieces[tier].filter((p) => p.part === "table.side-crate");
      const chairs = pieces[tier].filter((p) => p.part === "table.chairs");
      console.log(`MEASURED B9891 the ${tier} tier: side table ${table.length} pieces, ${table.filter((p) => p.plain).length} plain; crate ${crate.length}, ${crate.filter((p) => p.plain).length} plain; chairs ${chairs.length}, ${chairs.filter((p) => p.plain).length} plain; the boombox ${points[tier].length / 3} points`);
      expect(table.length).toBe(16);
      expect(table.every((p) => p.plain)).toBe(true);
      expect(chairs.every((p) => p.plain)).toBe(true);
    }
  });
  it("the solids the lift keeps out of are the table's own numbers, and every drawn piece of the side table, the crate and the player's chair is inside one", () => {
    const LIFT_SOLIDS = tablePort.furniture!(startNight({ preset: "night.later", seed: config.seed }).engine.world);
    expect(LIFT_SOLIDS.length).toBe(6);
    expect(tablePort.furniture!(startNight({ preset: "night.later", seed: config.seed }).engine.world), "one list, made once").toBe(LIFT_SOLIDS);
    expect(Object.isFrozen(LIFT_SOLIDS) && LIFT_SOLIDS.every((one) => Object.isFrozen(one)), "never written").toBe(true);
    const flat = (name: string) => {
      const s = LIFT_SOLIDS.find((one) => one.name === name)!;
      return { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 };
    };
    const top = (name: string) => LIFT_SOLIDS.find((one) => one.name === name)!.top;
    expect(flat("side table")).toEqual({ x0: SIDE_TABLE.x0, x1: SIDE_TABLE.x1, z0: SIDE_TABLE.z0, z1: SIDE_TABLE.z1 });
    expect(top("side table")).toBe(SIDE_TABLE.top);
    expect(flat("crate")).toEqual({ x0: CRATE.x0, x1: CRATE.x1, z0: CRATE.z0, z1: CRATE.z1 });
    expect(top("crate")).toBe(CRATE.top);
    expect(flat("chair, seat")).toEqual({ ...FLOOR.chairBuilt });
    expect(top("chair, seat")).toBeCloseTo(0.46, 9);
    expect(top("crate, near lip")).toBeCloseTo(0.462, 9);
    // the back is its own thin solid: nothing stands over the seat higher than the seat's board
    expect(flat("chair, back").z0).toBeGreaterThan(FLOOR.chairBuilt.z1 - 0.05);
    expect(top("chair, seat")).toBeLessThan(0.47);
    for (const tier of ["rough", "film"] as const) {
      const c = FLOOR.chairBuilt;
      const mine = pieces[tier].filter((p) => p.part !== "table.chairs" || (p.min[0] >= c.x0 - 0.05 && p.max[0] <= c.x1 + 0.05 && p.min[2] >= c.z0 - 0.05 && p.max[2] <= c.z1 + 0.05));
      expect(mine.filter((p) => p.part === "table.chairs").length).toBe(13);
      const out = mine.filter((p) => !LIFT_SOLIDS.some((s) => p.min[0] >= s.x0 - 1e-4 && p.max[0] <= s.x1 + 1e-4 && p.min[2] >= s.z0 - 1e-4 && p.max[2] <= s.z1 + 1e-4 && p.max[1] <= s.top + 1e-4));
      expect(out.map(named), `${tier}: drawn pieces inside no solid`).toEqual([]);
    }
  });
  for (const [nth, which] of [[2, "own"], [0, "own"], [1, "own"], [0, "across"], [1, "across"]] as const) {
    it(`boombox ${nth + 1} of 3, the hand ${which === "own" ? "on its side" : "across"}: no point of it is inside a drawn piece while it is in the hand`, () => {
      const r = lift(nth, which);
      const first = r.held[0];
      const last = r.held[r.held.length - 1];
      console.log(`MEASURED B9891 boombox ${nth + 1} at (${r.lay.map(f4).join(", ")}), the ${r.hand} hand: took ${r.took}; in the hand ${r.held.length} ticks${first && last ? `, ${first.tick} to ${last.tick}` : ""}; at the end (${r.end.p.map(f4).join(", ")}) turned (${r.end.q.map(f4).join(", ")})`);
      expect(r.took, "the hand took it").toBe(r.hand);
      expect(r.holds).toBe(r.thing);
      expect(r.held.length).toBeGreaterThanOrEqual(340);
      for (const tier of ["rough", "film"] as const) {
        const rows = measure(r.held, points[tier], pieces[tier]);
        const inside = rows.filter((row) => row.ticks.length > 0);
        for (const row of inside) console.log(`  MEASURED ${tier}: INSIDE ${named(row.piece)}: ${row.ticks.length} ticks (${row.ticks[0]} to ${row.ticks[row.ticks.length - 1]}), deepest ${row.deepest.toFixed(5)} m at tick ${row.deepestTick}`);
        const clear = rows.filter((row) => row.ticks.length === 0).sort((a, b) => a.least - b.least)[0];
        if (clear) console.log(`  MEASURED ${tier}: nearest piece never entered: ${named(clear.piece)} at ${clear.least.toFixed(5)} m, tick ${clear.leastTick}; pieces come near ${rows.length}`);
        for (const part of PARTS) {
          const of = inside.filter((row) => row.piece.part === part);
          expect.soft(of.map((row) => `${named(row.piece)}: ticks ${row.ticks[0]} to ${row.ticks[row.ticks.length - 1]}, ${row.deepest.toFixed(5)} m`), `${tier}: the boombox's drawn surface inside ${part}`).toEqual([]);
        }
      }
    }, 300_000);
  }
  // THE CONTROL (B9918): the keep-out is the table's furniture and nothing written in the mouse's source. On a
  // port that names no furniture the same lift goes as it went before the mend, the speaker through the leg.
  it("a table that names no furniture keeps the boombox out of nothing: boombox 3 goes through the near leg as it did (9.66 mm, 5 ticks)", () => {
    const bare: TablePort = { ...tablePort, furniture: undefined };
    const r = lift(2, "own", bare);
    expect(r.took).toBe("right");
    expect(r.held.length).toBe(416);
    const rows = measure(r.held, points.rough, pieces.rough).filter((row) => row.ticks.length > 0);
    for (const row of rows) console.log(`  MEASURED B9918 no furniture on the port: INSIDE ${named(row.piece)}: ${row.ticks.length} ticks (${row.ticks[0]} to ${row.ticks[row.ticks.length - 1]}), deepest ${row.deepest.toFixed(5)} m`);
    console.log(`  MEASURED B9918 no furniture on the port: at the end (${r.end.p.map(f4).join(", ")}) turned (${r.end.q.map(f4).join(", ")})`);
    expect(rows.length).toBe(1);
    expect(rows[0]!.piece.part).toBe("table.side-table");
    expect(rows[0]!.piece.min[2]).toBeCloseTo(0.6, 3);
    expect(rows[0]!.ticks.length).toBe(5);
    expect(rows[0]!.deepest).toBeCloseTo(0.00966, 4);
  }, 300_000);
});
