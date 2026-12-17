// A THING TAKEN FROM THE FLOOR IS PUT BACK THROUGH NO FURNITURE (the lead's B10032).
//
// With a whiskey bottle on the felt an extinguisher has no place there and goes by the floor to (0.352, 0.19, 0.86),
// beside the player's chair. Leaned, either hand takes it with a press on its middle; the button let go, the hand
// puts it back where it was taken (backToFloor, src/hands/sources/mouse.ts): across at the hand's height and then
// down. MEASURED on d9e5e64c51 (the page, seed 1987, real pointer and keys): put back by the right hand the
// extinguisher's solid went through three pieces of the side table (6 ticks, 14.83 mm), and by the left hand through
// the chair's seat (9 ticks, 16.00 mm) and two more pieces of the chair. MEASURED by this file with the hands' source
// of 0318dfee81 (before B10013): the same, right hand 14.99 mm in the side table's top, left hand 16.00 mm in the
// seat; so the fault is older than B10013. The lift is held by tests/hands.mouse-floor-lift-furniture.test.ts; this
// file holds the way back.
//
// What is measured, as there: the furniture AS DRAWN (public/models/table/table.<tier>.glb, each part split into its
// pieces) against the thing's KIND SOLID (src/scenes/table/kinds.ts), points SAMPLE_M apart, placed and turned by
// the thing's own pose on every tick from the button's up until it lies at rest: in the hand, and let go. Also the
// step it makes on the first tick of the way back, on the tick it is let go and on the tick after (no jump), and
// where and how it lies at the end.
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
type Seen = Held & { inHand: boolean; asleep: boolean; where: string };
const up = (q: Quat): number => 1 - 2 * (q[0] * q[0] + q[2] * q[2]);
/**
 * The buys made ten ticks apart and all at rest; the `nth` thing (from 0) taken with one press on its middle, leaned,
 * by the hand on its side (or the one across), and held `heldTicks` ticks (120: the lift is over; -15: until 15
 * ticks after the hand has it, the lift not over);
 * then the button is let go (still leaned, as the page's survey lets go; or, `sat`, after he has sat back) and
 * every tick is seen until the thing lies at rest. `reload`: on the tick of the button's up the mouse's whole
 * state is saved, made text, read back and loaded (its save and load, as a replay does).
 */
const putBack = (buys: string[], nth: number, which: "own" | "across", sat = false, heldTicks = 120, port: TablePort = tablePort, reload = false) => {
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
  const seen: Seen[] = [];
  let watched: Thing | null = null;
  let hand: Side = "right";
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      n.engine.step(1);
      if (watched) seen.push({ tick: world.tick, p: [...watched.p] as Vec3, q: [...watched.q] as Quat, inHand: world.hands[hand].holds === watched.id, asleep: watched.asleep, where: String(watched.where) });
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
  const layQ = [...thing.q] as Quat;
  const where = thing.where;
  const own: Side = lay[0] < 0 ? "left" : "right";
  hand = which === "own" ? own : own === "left" ? "right" : "left";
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
  // the look to its side and the one press, as tests/hands.mouse-floor-lift-furniture.test.ts makes them
  if (where === "floor") {
    const side = lay[0] < 0 ? -1 : 1;
    go(-0.9 * side, 0.95, 5);
    mouse.push(world.tick, { type: "down" });
    step(2);
    go(0.9 * side, -0.95, 20);
    mouse.push(world.tick, { type: "up" });
    step(5);
  }
  let s = mouse.screenOf(lay);
  if (s) {
    go(s[0], s[1], 20);
    step(10);
    key("lean", true);
    step(60);
    s = mouse.screenOf(lay);
    if (s) go(s[0], s[1], 6);
    step(20);
    mouse.push(world.tick, { type: "down" });
    if (heldTicks < 0) {
      for (let k = 0; k < 200 && world.hands[hand].holds !== thing.id; k++) step(1);
      step(-heldTicks);
    } else step(heldTicks);
  }
  const took: Side | null = world.hands.right.holds === thing.id ? "right" : world.hands.left.holds === thing.id ? "left" : null;
  if (sat) {
    key("lean", false);
    go(0, 1 - (520 / 720) * 2, 20);
    step(160);
  }
  const before: Held = { tick: world.tick, p: [...thing.p] as Vec3, q: [...thing.q] as Quat };
  watched = thing;
  /** What the mouse remembers of the hand's turn at the take (its saved state, as text read back). */
  const remembered = (): { id?: string } | null => (JSON.parse(JSON.stringify(mouse.save())) as { s: Record<Side, { tookQ?: { id?: string } }> }).s[hand].tookQ ?? null;
  const memoryUp = remembered();
  if (reload) mouse.load(JSON.parse(JSON.stringify(mouse.save())));
  mouse.push(world.tick, { type: "up" });
  const upTick = world.tick;
  step(1);
  while (world.tick < upTick + 900 && (world.hands[hand].holds === thing.id || !thing.asleep)) step(1);
  step(60);
  if (!sat) {
    key("lean", false);
    step(120);
  }
  const memoryDown = remembered();
  // A DIFFERENT THING NEXT: the first thing bought (on the felt), leaned, one press on it by the same hand, held 120 ticks.
  let memoryNext: { id?: string } | null = null;
  let nextId: string | null = null;
  if (nth > 0 && mine()[0]!.where === "table") {
    const other = mine()[0]!;
    nextId = other.id;
    const at: Vec3 = [other.p[0], other.p[1], other.p[2]];
    let t = mouse.screenOf(at);
    if (t) {
      watched = null;
      go(t[0], t[1], 20);
      step(10);
      key("lean", true);
      step(60);
      t = mouse.screenOf(at);
      if (t) go(t[0], t[1], 6);
      step(20);
      mouse.push(world.tick, { type: "down" });
      step(120);
      memoryNext = world.hands[hand].holds === other.id ? remembered() : null;
      mouse.push(world.tick, { type: "up" });
      key("lean", false);
      step(120);
    }
  }
  return { memoryUp, memoryDown, memoryNext, nextId, lies, lay, layQ, where, kind: thing.kind, hand, own, took, sat, thing: thing.id, before, upTick, seen, end: { p: [...thing.p] as Vec3, q: [...thing.q] as Quat, where: String(thing.where), asleep: thing.asleep, holds: world.hands[hand].holds } };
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


/** The way back made and measured against both tiers' furniture; what was inside, as lines; and the steps and the end. */
const read = (label: string, r: ReturnType<typeof putBack>) => {
  const inHand = r.seen.filter((one) => one.inHand);
  const letGoAt = inHand.length;
  const loose = r.seen.slice(letGoAt);
  const steps = [r.before, ...r.seen].map((one, i, all) => (i === 0 ? 0 : Math.hypot(one.p[0] - all[i - 1]!.p[0], one.p[1] - all[i - 1]!.p[1], one.p[2] - all[i - 1]!.p[2])));
  const turns = [r.before, ...r.seen].map((one, i, all) => (i === 0 ? 0 : 2 * Math.acos(Math.min(1, Math.abs(one.q[0] * all[i - 1]!.q[0] + one.q[1] * all[i - 1]!.q[1] + one.q[2] * all[i - 1]!.q[2] + one.q[3] * all[i - 1]!.q[3])))));
  const first = inHand[0];
  const last = inHand[inHand.length - 1];
  const rest = r.seen.findIndex((one, i) => i >= letGoAt && one.asleep);
  console.log(`MEASURED B10032 ${label}: the things lie ${r.lies.map((t) => `${t.kind} ${t.where} (${t.p.map(f4).join(", ")})`).join("; ")}`);
  console.log(`MEASURED B10032 ${label}: the ${r.kind} ${r.where} at (${r.lay.map(f4).join(", ")}), the ${r.hand} hand${r.sat ? ", sat back" : ", leaned"}: took ${r.took}; button up at tick ${r.upTick}, the thing then at (${r.before.p.map(f4).join(", ")}) q (${r.before.q.map(f4).join(", ")})`);
  console.log(`  MEASURED in the hand ${inHand.length} ticks after the up${first && last ? `: FIRST tick ${first.tick} (${first.p.map(f4).join(", ")}), step ${(steps[1]! * 1000).toFixed(2)} mm; LAST tick ${last.tick} (${last.p.map(f4).join(", ")}) q (${last.q.map(f4).join(", ")}), its axis up ${up(last.q).toFixed(4)}` : ""}`);
  const stepAtLetGo = steps[letGoAt + 1] ?? NaN;
  const turnAtLetGo = turns[letGoAt + 1] ?? NaN;
  const mostStep = Math.max(...steps);
  const mostTurn = Math.max(...turns);
  console.log(`  MEASURED let go: the tick after, the thing moves ${(stepAtLetGo * 1000).toFixed(2)} mm and turns ${((turnAtLetGo * 180) / Math.PI).toFixed(2)} deg; the longest step of any tick ${(mostStep * 1000).toFixed(2)} mm (tick ${[r.before, ...r.seen][steps.indexOf(mostStep)]!.tick}), the widest turn ${((mostTurn * 180) / Math.PI).toFixed(2)} deg (tick ${[r.before, ...r.seen][turns.indexOf(mostTurn)]!.tick}); at rest ${rest < 0 ? "NEVER" : `${rest - letGoAt} ticks after`}`);
  const off = Math.hypot(r.end.p[0] - r.lay[0], r.end.p[1] - r.lay[1], r.end.p[2] - r.lay[2]);
  console.log(`  MEASURED the end: ${r.end.where}, asleep ${r.end.asleep}, (${r.end.p.map(f4).join(", ")}), ${(off * 1000).toFixed(2)} mm from where it lay; its axis up ${up(r.end.q).toFixed(4)} (it lay ${up(r.layQ).toFixed(4)}), turned ${((2 * Math.acos(Math.min(1, Math.abs(r.end.q[0] * r.layQ[0] + r.end.q[1] * r.layQ[1] + r.end.q[2] * r.layQ[2] + r.end.q[3] * r.layQ[3]))) * 180) / Math.PI).toFixed(2)} deg from how it lay; the hand holds ${r.end.holds}`);
  const inside: string[] = [];
  const points = kindPoints(r.kind);
  for (const tier of ["rough", "film"] as const) {
    for (const [name, part] of [["in the hand", inHand], ["let go", loose]] as const) {
      const rows = measure(part, points, pieces[tier]);
      for (const row of rows.filter((one) => one.ticks.length > 0)) {
        const line = `${tier}, ${name}: INSIDE ${named(row.piece)}: ${row.ticks.length} ticks (${row.ticks[0]} to ${row.ticks[row.ticks.length - 1]}), deepest ${row.deepest.toFixed(5)} m at tick ${row.deepestTick}`;
        console.log(`  MEASURED ${line}`);
        inside.push(line);
      }
      const clear = rows.filter((row) => row.ticks.length === 0).sort((a, b) => a.least - b.least)[0];
      if (clear) console.log(`  MEASURED ${tier}, ${name}: nearest piece never entered: ${named(clear.piece)} at ${clear.least.toFixed(5)} m, tick ${clear.leastTick}`);
    }
  }
  return { inside, inHand: inHand.length, firstStep: steps[1] ?? NaN, stepAtLetGo, turnAtLetGo, mostStep, mostTurnDeg: (mostTurn * 180) / Math.PI, off, upEnd: up(r.end.q), rested: rest >= 0 };
};

/** No tick's step longer than this, metres: the hand's reach goes 1 m in 0.6 s at most (config, reachSecondsPerMetre) and a fall of 1 m ends at 4.4 m/s, 74 mm a tick; a thing set somewhere else at once moves farther. */
const STEP_MOST_M = 0.08;
const holds = (label: string, r: ReturnType<typeof putBack>, hand: Side) => {
  const m = read(label, r);
  expect(r.where, "it went by the floor").toBe("floor");
  expect(r.took, `the ${hand} hand took it`).toBe(hand);
  expect(m.inHand, "ticks in the hand on the way back").toBeGreaterThan(5);
  expect(m.inside, "inside the furniture on the way back").toEqual([]);
  expect(m.mostStep, "the longest step of a tick, m").toBeLessThan(STEP_MOST_M);
  expect(m.rested, "it comes to rest").toBe(true);
  expect(r.end.where, "it lies by the floor again").toBe("floor");
  expect(r.end.holds, "the hand is empty").toBeNull();
  expect(m.off, "how far from where it lay, m").toBeLessThan(0.005);
  expect(m.upEnd, "it stands as it stood").toBeGreaterThan(0.999);
};

describe("a thing taken from the floor by the player's chair is put back through no furniture (B10032)", () => {
  // THE FAILURE, the hand of its own side.
  it("the extinguisher by the floor on the right, put back by the right hand, is inside no piece of the furniture and stands where it stood", () => {
    holds("extinguisher right floor, right hand", putBack(["whiskey_bottle", "extinguisher"], 1, "own"), "right");
  }, 600_000);

  // THE FAILURE, the hand across.
  it("the extinguisher by the floor on the right, put back by the left hand, is inside no piece of the furniture and stands where it stood", () => {
    holds("extinguisher right floor, left hand", putBack(["whiskey_bottle", "extinguisher"], 1, "across"), "left");
  }, 600_000);

  // LET GO AFTER HE HAS SAT BACK: the arm does not reach the floor, the thing is let go as low as the arm goes and
  // falls the rest by the table's own fall. MEASURED on 0318dfee81: let go 150 mm aside, it came to rest in the
  // chair's rungs.
  it("the extinguisher let go by the right hand after he has sat back is inside no piece of the furniture and lies where it lay", () => {
    const r = putBack(["whiskey_bottle", "extinguisher"], 1, "own", true);
    const m = read("extinguisher right floor, right hand, sat back", r);
    expect(r.took, "the right hand took it").toBe("right");
    expect(m.inside, "inside the furniture on the way back").toEqual([]);
    expect(m.mostStep, "the longest step of a tick, m").toBeLessThan(STEP_MOST_M);
    expect(r.end.holds, "the hand is empty").toBeNull();
    expect(r.end.where, "it lies by the floor again").toBe("floor");
    expect(m.off, "how far from where it lay, m").toBeLessThan(0.005);
  }, 600_000);

  // LET GO BEFORE THE LIFT IS OVER: 15 ticks after the hand has it.
  it("the extinguisher let go by the right hand 15 ticks after it has it is inside no piece of the furniture and stands where it stood", () => {
    holds("extinguisher right floor, right hand, let go 15 ticks after it has it", putBack(["whiskey_bottle", "extinguisher"], 1, "own", false, -15), "right");
  }, 600_000);

  // IT IS LET GO AS IT STOOD. MEASURED on 0318dfee81: let go where it was taken but turned as the hand carried it
  // (its axis 0.77 up), and stood up 5 ticks later at once: 39.85 degrees in one tick (the camera 32.88).
  it("put back, no tick turns the thing more than 15 degrees: the extinguisher by either hand, and the camera", () => {
    for (const [label, r] of [
      ["extinguisher right floor, right hand (turn)", putBack(["whiskey_bottle", "extinguisher"], 1, "own")],
      ["extinguisher right floor, left hand (turn)", putBack(["whiskey_bottle", "extinguisher"], 1, "across")],
      ["camera right floor, right hand (turn)", putBack(["whiskey_bottle", "camera"], 1, "own")],
    ] as const) {
      const m = read(label, r);
      expect(m.mostTurnDeg, `${label}: the widest turn of a tick, degrees`).toBeLessThan(15);
    }
  }, 600_000);

  // THE TURN REMEMBERED (the lead's B10045) is of this take alone: it is in the mouse's saved state while the thing
  // is in the hand, gone once the hand is empty, and names the next thing when the hand takes another.
  it("the turn remembered names the thing in the hand, is gone when the hand is empty, and names another thing taken next", () => {
    const r = putBack(["whiskey_bottle", "extinguisher"], 1, "own");
    console.log(`MEASURED B10045 memory: in the hand ${JSON.stringify(r.memoryUp?.id ?? null)} (the thing ${r.thing}); put back ${JSON.stringify(r.memoryDown)}; the next thing ${r.nextId} in the hand: ${JSON.stringify(r.memoryNext?.id ?? null)}`);
    expect(r.memoryUp?.id, "in the hand: the thing's own name").toBe(r.thing);
    expect(r.memoryDown, "put back, the hand empty").toBeNull();
    expect(r.nextId, "another thing lies on the felt").not.toBeNull();
    expect(r.memoryNext?.id, "the next thing in the hand").toBe(r.nextId);
  }, 600_000);

  // THE STATE SAVED AND LOADED IN THE CARRY (B10045): every tick of the way back is the same.
  it("the mouse's state saved, made text and loaded on the tick of the button's up: every tick of the way back is equal, each hand", () => {
    for (const which of ["own", "across"] as const) {
      const a = putBack(["whiskey_bottle", "extinguisher"], 1, which);
      const b = putBack(["whiskey_bottle", "extinguisher"], 1, which, false, 120, tablePort, true);
      console.log(`MEASURED B10045 save and load, the ${a.hand} hand: ${a.seen.length} ticks seen plain, ${b.seen.length} loaded; equal ${JSON.stringify(a.seen) === JSON.stringify(b.seen)}`);
      expect(a.took, "the hand took it").toBe(a.hand);
      expect(a.seen.length, "ticks seen").toBeGreaterThan(60);
      expect(JSON.stringify(b.seen), `${a.hand} hand: every tick's pose`).toBe(JSON.stringify(a.seen));
      expect(JSON.stringify(b.end), "the end").toBe(JSON.stringify(a.end));
    }
  }, 600_000);

  // THE BOOMBOX, which goes by the floor of itself, by each hand (B10045: the boombox, the camera and both hands).
  // MEASURED on d9e5e64c51, these two rows: put back by either hand it went through the side table's top (14.99,
  // 14.94 mm), the chair's seat (15.93, 15.94 mm) and more, and lay AT REST at its place turned from how it had
  // lain, inside a rung of the side table and of the chair (own hand) and a leg of each (across), to the run's end.
  it("the boombox by the floor, put back by the hand of its side, is inside nothing and lies where it lay", () => {
    const r = putBack(["boombox"], 0, "own");
    holds(`boombox floor, ${r.hand} hand`, r, r.own);
  }, 600_000);
  it("the boombox by the floor, put back by the hand across, is inside nothing and lies where it lay", () => {
    const r = putBack(["boombox"], 0, "across");
    holds(`boombox floor, ${r.hand} hand (across)`, r, r.own === "left" ? "right" : "left");
  }, 600_000);
  // (The camera by the floor on the right is not taken by the left hand at all, leaned: MEASURED took null. That is
  // the arm's reach, which this file does not hold; so the camera has no way back by the hand across to measure.)

  // THE CONTROLS: the camera by the floor, both sides, each by the hand of its side (MEASURED on the page of
  // d9e5e64c51: its way back is inside nothing).
  it("control: the camera by the floor on the right, put back by the right hand, is inside nothing and lies where it lay", () => {
    holds("camera right floor, right hand", putBack(["whiskey_bottle", "camera"], 1, "own"), "right");
  }, 600_000);
  it("control: the camera by the floor on the left, put back by the left hand, is inside nothing and lies where it lay", () => {
    holds("camera left floor, left hand", putBack(["whiskey_bottle", "camera", "camera"], 2, "own"), "left");
  }, 600_000);
});
