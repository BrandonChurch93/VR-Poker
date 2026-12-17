// A THING LIFTED FROM THE FLOOR PASSES THROUGH NO FURNITURE BY THE PLAYER'S CHAIR (the lead's B9993, B10013).
//
// MEASURED before the mend, on 0318dfee81 (the page, seed 1987, real pointer and keys, and this file): with a
// whiskey bottle on the felt a camera has no place there and goes by the floor to (0.352, 0.0475, 0.86), beside the
// player's chair. The right hand takes it leaned, and on the way up the camera's box goes through the corner of the
// chair's seat (x -0.215 to 0.215, y 0.428 to 0.460, z 0.688 to 1.108): 7 ticks, 16 mm deep, its own middle inside
// the board. The keep-out of B9891 (pastFurniture, src/hands/sources/mouse.ts) read a boombox only.
//
// What is measured: the furniture AS DRAWN (public/models/table/table.<tier>.glb, parts table.side-table,
// table.side-crate, table.chairs, each split into its pieces, as tests/hands.mouse-boombox-legs.test.ts reads them)
// against the thing's KIND SOLID (src/scenes/table/kinds.ts: its box, or its standing disc), points SAMPLE_M apart, placed and
// turned by the thing's own pose on every tick it is in the hand. The kind's box is what the hands' port gives the
// lift (boxHalf); the drawn model of each kind is held to its box by tests/shop.things3d.test.ts.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Quat, Thing, Vec3, World, Inputs } from "../src/core/world";
import type { TablePort } from "../src/hands/port";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";

type Side = "left" | "right";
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


/** Points SAMPLE_M apart on a kind's own solid, in the thing's own frame (its middle at 0): the six faces of a box, or the wall and two ends of a standing disc. */
const kindPoints = (kind: string): Float64Array => {
  const size = KINDS[kind]!.size;
  const out: number[] = [];
  if (KINDS[kind]!.shape !== "box") {
    const r = size[0] / 2;
    const around = Math.max(8, Math.ceil((2 * Math.PI * r) / SAMPLE_M));
    const up = Math.max(1, Math.ceil(size[1] / SAMPLE_M));
    for (let i = 0; i < around; i++) {
      const a = (2 * Math.PI * i) / around;
      for (let j = 0; j <= up; j++) out.push(r * Math.cos(a), -size[1] / 2 + (size[1] * j) / up, r * Math.sin(a));
      for (let rr = SAMPLE_M; rr < r; rr += SAMPLE_M) for (const e of [-size[1] / 2, size[1] / 2]) out.push(rr * Math.cos(a), e, rr * Math.sin(a));
    }
    return Float64Array.from(out);
  }
  const ax = size.map((s) => {
    const n = Math.max(1, Math.ceil(s / SAMPLE_M));
    return Array.from({ length: n + 1 }, (_, i) => -s / 2 + (s * i) / n);
  });
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3;
    const c = (a + 2) % 3;
    for (const e of [-size[a]! / 2, size[a]! / 2]) for (const u of ax[b]!) for (const v of ax[c]!) {
      const p = [0, 0, 0];
      p[a] = e;
      p[b] = u;
      p[c] = v;
      out.push(p[0]!, p[1]!, p[2]!);
    }
  }
  return Float64Array.from(out);
};

type Held = { tick: number; p: Vec3; q: Quat };
/** The buys made ten ticks apart and all at rest; the `nth` thing (from 0) taken with one press (on its top, or on its middle), leaned, by the hand on its side (or the one across); then he sits back. Every tick it is in the hand. */
const lift = (buys: string[], nth: number, which: "own" | "across", port: TablePort = tablePort, press: "top" | "middle" = "top") => {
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
      if (ticks >= 30 && Number.isInteger(k) && k < buys.length) i.presses.push(`shop.buy:${buys[k]}`);
      ticks++;
      return i;
    },
  } as Parameters<typeof n.setSource>[0]);
  const want = buys.reduce((sum, id) => sum + BOUGHT[id]!.count, 0);
  const mine = (): Thing[] => world.things.list.filter((t) => typeof t.data?.bought === "string");
  const held: Held[] = [];
  let watched: Thing | null = null;
  let hand: Side = "right";
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.engine.step(1);
      if (watched && world.hands[hand].holds === watched.id) held.push({ tick: world.tick, p: [...watched.p] as Vec3, q: [...watched.q] as Quat });
    }
  };
  const most = 2400 * buys.length;
  const ready = () => mine().length === want && !world.shop.serve && mine().every((t) => t.asleep);
  while (world.tick < most && !ready()) step(1);
  if (!ready()) throw new Error(`${buys.join(", ")} not at rest by tick ${most}`);
  step(60);
  const lies = mine().map((t) => ({ kind: t.kind, where: t.where, p: [...t.p] as Vec3 }));
  const thing = mine()[nth]!;
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  const where = thing.where;
  const own: Side = lay[0] < 0 ? "left" : "right";
  hand = which === "own" ? own : own === "left" ? "right" : "left";
  const half = KINDS[thing.kind]!.size[1] / 2;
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
  // the look to its side and the one press, as tests/hands.mouse-boombox-legs.test.ts makes them
  if (where === "floor") {
    const side = lay[0] < 0 ? -1 : 1;
    go(-0.9 * side, 0.95, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * side, -0.95, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  }
  const pressAt: Vec3 = [lay[0], lay[1] + (press === "top" ? half : 0), lay[2]];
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
  return { lies, lay, where, kind: thing.kind, hand, own, took, holds: world.hands[hand].holds, thing: thing.id, held, end: { p: [...thing.p] as Vec3, q: [...thing.q] as Quat } };
};

type Row = { piece: Piece; ticks: number[]; deepest: number; deepestTick: number; least: number; leastTick: number };
const rot = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1] + w * v[0];
  const cy = z * v[0] - x * v[2] + w * v[1];
  const cz = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * cz - z * cy), v[1] + 2 * (z * cx - x * cz), v[2] + 2 * (x * cy - y * cx)];
};
/** Every piece the thing's box comes near while it is in the hand: the ticks a point of it is inside, how deep, and the least room otherwise. */
const measure = (held: Held[], points: Float64Array, pieces: Piece[]): Row[] => {
  const rows = new Map<Piece, Row>();
  const n = points.length / 3;
  for (const h of held) {
    const near = pieces.filter((pc) => Math.hypot(...[0, 1, 2].map((a) => Math.max(pc.min[a]! - h.p[a]!, 0, h.p[a]! - pc.max[a]!))) <= 0.3);
    if (near.length === 0) continue;
    const w: Vec3[] = [];
    for (let i = 0; i < n; i++) {
      const r = rot(h.q, [points[i * 3]!, points[i * 3 + 1]!, points[i * 3 + 2]!]);
      w.push([h.p[0] + r[0], h.p[1] + r[1], h.p[2] + r[2]]);
    }
    for (const pc of near) {
      let deep = 0;
      let least = Infinity;
      for (const [x, y, z] of w) {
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

/** The lift made and measured against both tiers' furniture; what was inside, as lines. */
const insideOf = (label: string, r: ReturnType<typeof lift>): string[] => {
  const first = r.held[0];
  const last = r.held[r.held.length - 1];
  console.log(`MEASURED B10013 ${label}: the things lie ${r.lies.map((t) => `${t.kind} ${t.where} (${t.p.map(f4).join(", ")})`).join("; ")}`);
  console.log(`MEASURED B10013 ${label}: the ${r.kind} ${r.where} at (${r.lay.map(f4).join(", ")}), the ${r.hand} hand: took ${r.took}; in the hand ${r.held.length} ticks${first && last ? `, ${first.tick} to ${last.tick}` : ""}; at the end (${r.end.p.map(f4).join(", ")})`);
  const out: string[] = [];
  const points = kindPoints(r.kind);
  for (const tier of ["rough", "film"] as const) {
    const rows = measure(r.held, points, pieces[tier]);
    for (const row of rows.filter((one) => one.ticks.length > 0)) {
      const line = `${tier}: INSIDE ${named(row.piece)}: ${row.ticks.length} ticks (${row.ticks[0]} to ${row.ticks[row.ticks.length - 1]}), deepest ${row.deepest.toFixed(5)} m at tick ${row.deepestTick}`;
      console.log(`  MEASURED ${line}`);
      out.push(line);
    }
    const clear = rows.filter((row) => row.ticks.length === 0).sort((a, b) => a.least - b.least)[0];
    if (clear) console.log(`  MEASURED ${tier}: nearest piece never entered: ${named(clear.piece)} at ${clear.least.toFixed(5)} m, tick ${clear.leastTick}; pieces come near ${rows.length}`);
  }
  return out;
};

describe("a thing lifted from the floor by the player's chair passes through no furniture (B10013)", () => {
  it("reads the furniture as it is drawn: 88 pieces in each tier, the player's chair seat among them", () => {
    for (const tier of ["rough", "film"] as const) {
      expect(pieces[tier].length, `${tier}: pieces`).toBe(88);
      const seat = pieces[tier].find((pc) => pc.part === "table.chairs" && pc.min[0] < -0.2 && pc.max[0] > 0.2 && pc.max[1] > 0.45 && pc.max[1] < 0.47 && pc.min[2] > 0.6);
      expect(seat, `${tier}: the player's chair seat`).toBeDefined();
      console.log(`MEASURED B10013 ${tier}: the player's chair seat is ${named(seat!)}`);
    }
  });

  // THE FAILURE (B9993): whiskey on the felt, the camera by the floor on the right, the right hand.
  it("the camera by the floor on the right, lifted by the right hand, is inside no piece of the furniture", () => {
    const r = lift(["whiskey_bottle", "camera"], 1, "own");
    expect(r.where, "it went by the floor").toBe("floor");
    expect(r.lay[0], "on the right").toBeGreaterThan(0);
    expect(r.took, "the right hand took it").toBe("right");
    expect(r.held.length, "ticks in the hand").toBeGreaterThan(60);
    expect(insideOf("camera right floor, right hand", r), "inside the furniture").toEqual([]);
  }, 600_000);

  // THE OTHER SIDE: a second camera goes by the floor on the left; the left hand.
  it("the camera by the floor on the left, lifted by the left hand, is inside no piece of the furniture", () => {
    const r = lift(["whiskey_bottle", "camera", "camera"], 2, "own");
    expect(r.where, "it went by the floor").toBe("floor");
    expect(r.lay[0], "on the left").toBeLessThan(0);
    expect(r.took, "the left hand took it").toBe("left");
    expect(r.held.length, "ticks in the hand").toBeGreaterThan(60);
    expect(insideOf("camera left floor, left hand", r), "inside the furniture").toEqual([]);
  }, 600_000);

  // ANOTHER KIND by the floor: the extinguisher, a standing disc 0.13 across and 0.38 tall. The press is on its
  // middle: MEASURED on 0318dfee81, a press on its top by the floor takes nothing (took null), which is no
  // question of furniture and is not asserted here.
  it("the extinguisher by the floor on the right, lifted by the right hand, is inside no piece of the furniture", () => {
    const r = lift(["whiskey_bottle", "extinguisher"], 1, "own", tablePort, "middle");
    expect(r.where, "it went by the floor").toBe("floor");
    expect(r.took, "the right hand took it").toBe("right");
    expect(r.held.length, "ticks in the hand").toBeGreaterThan(60);
    expect(insideOf("extinguisher right floor, right hand", r), "inside the furniture").toEqual([]);
  }, 600_000);

  // THE CONTROL: a thing taken from the felt is no floor lift. With the furniture on the port and without it the
  // camera bought alone (it lies on the felt) is carried the same on every tick: the keep-out reads no table item.
  it("a camera taken from the felt goes the same on a table that names no furniture: every tick's pose equal", () => {
    const bare: TablePort = { ...tablePort, furniture: undefined };
    const a = lift(["camera"], 0, "own");
    const b = lift(["camera"], 0, "own", bare);
    console.log(`MEASURED B10013 control: the camera ${a.where} at (${a.lay.map(f4).join(", ")}), the ${a.hand} hand: took ${a.took}; in the hand ${a.held.length} ticks with furniture, ${b.held.length} without`);
    expect(a.where, "it lies on the felt").toBe("table");
    expect(a.took, "the hand took it").toBe(a.hand);
    expect(a.held.length, "ticks in the hand").toBeGreaterThan(60);
    expect(JSON.stringify(a.held), "every tick's pose").toBe(JSON.stringify(b.held));
    expect(JSON.stringify(a.end), "the end").toBe(JSON.stringify(b.end));
  }, 600_000);
});
