// VINCE'S TOP UP CLEARS THE TABLE'S TOP (the lead's B7193 (3), Dec 12, 2026). A row on the scratch branch
// scratch/men_builder-b7162-top, over the top up's rise in src/scenes/men/reach.ts (B7042 (1)). Nothing is offered.
//
// What it reads: the nights of seeds 3 and 1987 as the engine alone plays them, the list read, in the seating of
// tests/men.wrists60.test.ts (both men joined, Vince alone drawn, on every tick from the night's first), once with
// the film files and once with the rough. On every tick of a top up of Vince's it takes every point of his right
// hand's pads (the points of the body's skin that follow the last bone of a finger or of the thumb most) and reads it
// against the table as drawn: the rail's own faces in public/models/table/table.<set>.glb (mesh table.rail) and the
// felt's height inside the rail. The bars are 0 points and the 60 mm that stands (WRIST_PACE_M); there is no new bar.
//
// The top ups read (the nights' own ticks; if a night's ticks move, the row says so before a bar is read):
//   seed 3, before his ante: ticks 28,624 to 28,647;
//   seed 1987, before his ante: ticks 68,312 to 68,335;
//   seed 1987, before his call: ticks 93,680 to 93,703 (film alone).
// LEFT OUT BY NAME: the idle before a top up. On film, in the idle before his ante of seed 1987, a point or two of
// his pads sits a fraction of a millimetre under the rail's drawn face (2 of 450, 0.3 mm, read Dec 12); the lead has
// closed that as found, not mended (B7182), and no bar here reads it. The idle's ticks are read for the wrist's step
// only (row 4).
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { WRIST_PACE_M } from "../src/scenes/men/drawn";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { TABLE } from "../src/scenes/table/layout";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const BAR_MM = WRIST_PACE_M * 1000;
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;
const RAIL_R = TABLE.feltRadius + TABLE.railRise;
const FELT_Y = TABLE.feltY;
/** How many ticks of the idle before a top up, and of the push after it (four steps of four ticks), row 4 reads. */
const IDLE_BEFORE = 20;
const PUSH_AFTER = 16;

type Tier = "rough" | "film";
type Side = "L" | "R";
interface TopUp { key: string; seed: number; from: number; to: number; said: string }
const ANTE_3: TopUp = { key: "seed 3, before his ante", seed: 3, from: 28_624, to: 28_647, said: "28,624 to 28,647" };
const ANTE_1987: TopUp = { key: "seed 1987, before his ante", seed: 1987, from: 68_312, to: 68_335, said: "68,312 to 68,335" };
const CALL_1987: TopUp = { key: "seed 1987, before his call", seed: 1987, from: 93_680, to: 93_703, said: "93,680 to 93,703" };

// The rail AS DRAWN, read from the table's own file (mesh table.rail: the scene's own child with no move, one
// primitive, float points, 16-bit indices; thrown by name if not). A point is under the rail's drawn face when it is
// under the highest face over its place and, where the rail has an under face there (two faces or more), over the
// lowest.
interface Rail { tris: Float64Array; n: number }
const railOf = (set: Tier): Rail => {
  const b = readFileSync(repoPath("public", "models", "table", `table.${set}.glb`));
  const jlen = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jlen).toString("utf8")) as { nodes: Record<string, unknown>[]; scenes: { nodes: number[] }[]; meshes: { primitives: { attributes: { POSITION: number }; indices: number }[] }[]; accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
  const bin = b.subarray(20 + jlen + 8);
  const at = json.nodes.findIndex((n) => n.name === "table.rail");
  const node = json.nodes[at];
  if (!node || !json.scenes[0]!.nodes.includes(at) || node.matrix || node.translation || node.rotation || node.scale) throw new Error(`table.${set}.glb: table.rail is not an unmoved child of the scene`);
  const prims = json.meshes[node.mesh as number]!.primitives;
  if (prims.length !== 1) throw new Error(`table.${set}.glb: table.rail has ${prims.length} primitives`);
  const pa = json.accessors[prims[0]!.attributes.POSITION]!, ia = json.accessors[prims[0]!.indices]!;
  const pv = json.bufferViews[pa.bufferView]!, iv = json.bufferViews[ia.bufferView]!;
  if (pa.componentType !== 5126 || pa.type !== "VEC3" || pv.byteStride || ia.componentType !== 5123) throw new Error(`table.${set}.glb: table.rail is not float points with 16-bit indices`);
  const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0), i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
  const tris = new Float64Array(ia.count * 3);
  for (let k = 0; k < ia.count; k++) {
    const v = bin.readUInt16LE(i0 + 2 * k);
    for (let c = 0; c < 3; c++) tris[3 * k + c] = bin.readFloatLE(p0 + 12 * v + 4 * c);
  }
  return { tris, n: ia.count / 3 };
};
/** The rail's faces on the upright line through a place: how many, the highest and the lowest, metres. */
const facesAt = (rail: Rail, x: number, z: number): { n: number; top: number; low: number } => {
  let n = 0, top = -Infinity, low = Infinity;
  const t = rail.tris;
  for (let k = 0; k < rail.n; k++) {
    const o = 9 * k;
    const ax = t[o]!, ay = t[o + 1]!, az = t[o + 2]!, bx = t[o + 3]!, by = t[o + 4]!, bz = t[o + 5]!, cx = t[o + 6]!, cy = t[o + 7]!, cz = t[o + 8]!;
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-14) continue;
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    const y = u * ay + v * by + w * cy;
    n++;
    if (y > top) top = y;
    if (y < low) low = y;
  }
  return { n, top, low };
};

interface Shown { now?: { name?: string; step?: number }; drawn?: { name?: string; step?: number } }
interface Drawer { root: THREE.Object3D; drawAt(world: World, tick: number): Shown }
const file = (man: string, part: string, set: Tier): string => repoPath("public", "assets", "men", `${man}-${part}.${set}.glb`);
/** Both men joined and seated as tests/men.wrists60.test.ts seats them, with the files of one set; Vince is the one drawn. */
const seat = async (set: Tier): Promise<{ vince: Drawer; bones: Record<Side, THREE.Object3D>; leave(): void }> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body", set)), vh = await parseGlb(file("vince", "head", set));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: set, head: headOf("Vince", set, vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body", set)), dh = await parseGlb(file("donnie", "head", set));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", set, dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  const drawer = vince as unknown as Drawer;
  const found: Partial<Record<Side, THREE.Object3D>> = {};
  drawer.root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_R") found.R = o; else if ((o as THREE.Bone).isBone && o.name === "hand_L") found.L = o; });
  if (!found.L || !found.R) throw new Error("Vince: no bone hand_L or hand_R");
  return { vince: drawer, bones: found as Record<Side, THREE.Object3D>, leave: () => off.forEach((f) => f()) };
};

/** What one top up read in one night: its ticks, the ticks with a pad point under, the wrist's steps around it. */
interface UpRead {
  /** The night's own word on the top up's ticks, empty when they stand where the row has them. */
  moved: string;
  ticks: number;
  points: number;
  /** Ticks of the top up with a pad point under the rail's drawn face, each with its count and depth. */
  underRail: string[];
  /** Ticks of the top up with a pad point under the felt inside the rail. */
  underFelt: string[];
  /** Wrist steps over the bar from the idle before the top up to the fourth step of the push after it. */
  over: string[];
  longest: { mm: number; at: string };
}

/** One night of a seed with one set of files, read once and kept: every top up of the list that is of this seed. */
const nights = new Map<string, Promise<Map<string, UpRead>>>();
const nightOf = (seed: number, set: Tier, ups: readonly TopUp[]): Promise<Map<string, UpRead>> => {
  const key = `${seed} ${set}`;
  let made = nights.get(key);
  if (!made) { made = readNight(seed, set, ups); nights.set(key, made); }
  return made;
};
const readNight = async (seed: number, set: Tier, ups: readonly TopUp[]): Promise<Map<string, UpRead>> => {
  await readTheList();
  const rail = railOf(set);
  const seated = await seat(set);
  try {
    const out = new Map<string, UpRead>();
    for (const u of ups) out.set(u.key, { moved: "", ticks: 0, points: 0, underRail: [], underFelt: [], over: [], longest: { mm: 0, at: "" } });
    const last = Math.max(...ups.map((u) => u.to)) + PUSH_AFTER;
    const pads: { s: THREE.SkinnedMesh; i: number }[] = [];
    seated.vince.root.traverse((o) => {
      const sk = o as THREE.SkinnedMesh;
      if (!sk.isSkinnedMesh) return;
      const si = sk.geometry.getAttribute("skinIndex");
      const sw = sk.geometry.getAttribute("skinWeight");
      for (let i = 0; i < si.count; i++) {
        let b = 0;
        for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
        if (PAD.test(sk.skeleton.bones[si.getComponent(i, b)]!.name)) pads.push({ s: sk, i });
      }
    });
    if (pads.length < 1) throw new Error(`Vince, ${set}: no pad point found on his right hand`);
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const p = new THREE.Vector3(), q = new THREE.Vector3();
    const was: Partial<Record<Side, THREE.Vector3>> = {};
    let drew = "?";
    while (!world.game.over && world.tick < last) {
      night.engine.step(1);
      const tick = world.tick;
      const shown = seated.vince.drawAt(world, tick);
      seated.vince.root.updateMatrixWorld(true);
      const s = world.men.Vince;
      const now = `${shown.drawn?.name ?? shown.now?.name ?? "?"} step ${shown.drawn?.step ?? shown.now?.step ?? "?"}`;
      for (const side of ["L", "R"] as const) {
        seated.bones[side].getWorldPosition(p);
        const before = was[side];
        if (!before) { was[side] = p.clone(); continue; }
        const mm = p.distanceTo(before) * 1000;
        before.copy(p);
        for (const u of ups) {
          if (tick < u.from - IDLE_BEFORE || tick > u.to + PUSH_AFTER) continue;
          const r = out.get(u.key)!;
          const at = `${side} ${mm.toFixed(1)} mm on tick ${tick}, ${s.action}: ${drew} -> ${now}`;
          if (mm > r.longest.mm) r.longest = { mm, at };
          if (mm > BAR_MM) r.over.push(at);
        }
      }
      drew = now;
      for (const u of ups) {
        const r = out.get(u.key)!;
        // The night's own ticks: his top up begins on u.from, still stands on u.to, and is over on the tick after.
        if (tick === u.from && (s.action !== "top up" || s.actionSince !== u.from)) r.moved = `on tick ${u.from} he is in "${s.action}" since ${s.actionSince}, not in a top up begun on it`;
        if (tick === u.to && !r.moved && (s.action !== "top up" || s.actionSince !== u.from)) r.moved = `on tick ${u.to} he is in "${s.action}" since ${s.actionSince}, not in the top up begun on ${u.from}`;
        if (tick === u.to + 1 && !r.moved && s.action === "top up") r.moved = `on tick ${u.to + 1} he is still in a top up (since ${s.actionSince})`;
        if (tick < u.from || tick > u.to) continue;
        r.ticks++;
        r.points = pads.length;
        const seen = new Set<THREE.Skeleton>();
        let felt = 0, inside = 0, deep = 0;
        for (const pad of pads) {
          if (!seen.has(pad.s.skeleton)) { pad.s.skeleton.update(); seen.add(pad.s.skeleton); }
          pad.s.getVertexPosition(pad.i, q).applyMatrix4(pad.s.matrixWorld);
          const out2 = Math.hypot(q.x, q.z);
          if (q.y < FELT_Y && out2 < RAIL_R) felt++;
          if (out2 > 0.515 && out2 < 0.601) {
            const f = facesAt(rail, q.x, q.z);
            if (f.n < 1 || q.y >= f.top || (f.n > 1 && q.y <= f.low)) continue;
            inside++;
            if (f.top - q.y > deep) deep = f.top - q.y;
          }
        }
        if (inside > 0) r.underRail.push(`tick ${tick} (${now}): ${inside} of ${pads.length}, deepest ${(deep * 1000).toFixed(1)} mm`);
        if (felt > 0) r.underFelt.push(`tick ${tick} (${now}): ${felt} of ${pads.length}`);
      }
    }
    for (const u of ups) {
      const r = out.get(u.key)!;
      console.log(`MEASURED ${set} files, ${u.key} (ticks ${u.said}), list read, stopped on tick ${world.tick}: ${r.moved ? `THE NIGHT'S TICKS MOVED: ${r.moved}` : `${r.ticks} ticks of the top up read, ${r.points} pad points on each; ticks with a point under the ${set} rail's drawn face ${r.underRail.length}, under the felt inside the rail ${r.underFelt.length}; from ${IDLE_BEFORE} ticks of the idle before it to the fourth step of the push after it the longest wrist step ${r.longest.at}`}`);
    }
    return out;
  } finally {
    seated.leave();
  }
};

const FILM_3 = [ANTE_3] as const;
const FILM_1987 = [ANTE_1987, CALL_1987] as const;
const ROUGH_3 = [ANTE_3] as const;
const ROUGH_1987 = [ANTE_1987] as const;
/** One top up of one night against the row's bars of 0 points. */
const clears = async (set: Tier, up: TopUp, ups: readonly TopUp[]): Promise<void> => {
  const r = (await nightOf(up.seed, set, ups)).get(up.key)!;
  expect(r.moved, `${set}, ${up.key}: the night's ticks (the row has his top up on ${up.said})`).toBe("");
  expect(r.ticks, `${set}, ${up.key}: ticks of the top up read`).toBe(up.to - up.from + 1);
  expect(r.underRail, `${set}, ${up.key}: ticks with a pad point under the rail's drawn face`).toEqual([]);
  expect(r.underFelt, `${set}, ${up.key}: ticks with a pad point under the felt inside the rail`).toEqual([]);
};

describe("Vince's top up clears the table's top (the rise in src/scenes/men/reach.ts, B7042 (1))", () => {
  it("film, seed 3, his top up before his ante (ticks 28,624 to 28,647): on every tick no point of his right hand's pads is under the rail's drawn face and none is under the felt inside the rail", async () => {
    await clears("film", ANTE_3, FILM_3);
  }, 300_000);

  it("film, seed 1987, his top up before his ante (ticks 68,312 to 68,335): the same", async () => {
    await clears("film", ANTE_1987, FILM_1987);
  }, 300_000);

  it("rough, the same two top ups: the same, on the rough body and the rough rail", async () => {
    await clears("rough", ANTE_3, ROUGH_3);
    await clears("rough", ANTE_1987, ROUGH_1987);
  }, 300_000);

  it("from the idle before each of them to the fourth step of the push after it, no wrist of his steps over 60 mm in one tick", async () => {
    const over: string[] = [];
    for (const [set, ups] of [["film", FILM_3], ["film", FILM_1987], ["rough", ROUGH_3], ["rough", ROUGH_1987]] as const) {
      const read = await nightOf(ups[0].seed, set, ups);
      for (const u of ups) {
        const r = read.get(u.key)!;
        expect(r.moved, `${set}, ${u.key}: the night's ticks (the row has his top up on ${u.said})`).toBe("");
        for (const line of r.over) over.push(`${set}, ${u.key}: ${line}`);
      }
    }
    expect(over, `wrist steps of Vince's over ${BAR_MM} mm`).toEqual([]);
  }, 300_000);

  it("film, seed 1987, his top up before his call (ticks 93,680 to 93,703): the same", async () => {
    await clears("film", CALL_1987, FILM_1987);
  }, 300_000);
});
