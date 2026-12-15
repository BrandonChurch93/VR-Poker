// THE MEN'S HANDS AGAINST THE TABLE'S TOP ON A WHOLE NIGHT, AS DRAWN (Dec 15, 2026; after the lead's B8024 (4)(i),
// "the hands under the table top at a top up": the top up was not the only clip).
//
// What it reads: the three men of a tier, seated, Vince's and Donnie's reach made as on the page; a night played
// with no player, each man drawn by his own `drawAt` on every `every`th tick. Every vertex weighted most to a
// hand's or a finger's joint is set against the table as the men's tests of record read it
// (tests/men.resthands.test.ts, `topUnder`): the felt's top inside TABLE.feltRadius, the rail's top
// (felt + TABLE.railRise) from there to TABLE.radius; outside TABLE.radius there is no table.
// A read is one man, one hand, one tick; it is UNDER where the hand's lowest point inside the edge is more than
// UNDER_MM under the top. Reads are summed by what was drawn: the clip's name, with "+mix" on a going-over.
//
// SAL IS NOT READ (Dec 15, 2026). MEASURED: his rows did not agree with the page. Seed 1987, tick 112,688: the read
// had his left hand 28.6 mm under the rail's top (a point weighted most to hand_L, 19.3 mm under the felt, 110 mm
// from the wrist; the wrist itself 56 mm over the felt), and the page's picture from the seat on that tick has the
// whole hand in the air. Which points of his mesh those are is not looked into, so
// no number of his is printed. Vince's and Donnie's reads are the ones tests/men.handsover.test.ts holds.
//
// Run: npx tsx src/scenes/men/handsunder.tool.ts [--seed 1987] [--every 4] [--tier rough] [--ticks N]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { TABLE } from "../table/layout";
import { seatThree, type Man, type SeatedMen, type Side, type Tier } from "./nightwrists.tool";

/** The men read (Sal is not: the note above). */
const MEN: readonly Man[] = ["Vince", "Donnie"];

/** A hand's lowest point further under the top than this is a read under it, mm (the reader's own grain: a point on the top is not under it). */
export const UNDER_MM = 0.05;
const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/;

export interface UnderRow {
  man: Man; side: Side;
  /** What was drawn: the clip's name, with "+mix" on a going-over from the pose before. */
  drawn: string;
  reads: number; under: number;
  /** The deepest read: the lowest point against the top below it, mm (under 0: under the top), its tick, its joint and where it stood. */
  deepestMm: number; tick: number; joint: string; rMm: number; on: "felt" | "rail";
}
export interface NightUnder { seed: number; tier: Tier; ticks: number; every: number; rows: UnderRow[] }

const topUnder = (x: number, z: number): number | null => {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
};

/** One whole night; `mostTicks` stops it early. The list of sound is read first (`readTheList`), as the night's other readers do. */
export const nightUnder = async (seed: number, seated: SeatedMen, every = 4, mostTicks = 400_000): Promise<NightUnder> => {
  await readTheList();
  const points = {} as Record<Man, { s: THREE.SkinnedMesh; i: number; side: Side; joint: string }[]>;
  for (const m of MEN) {
    const list: { s: THREE.SkinnedMesh; i: number; side: Side; joint: string }[] = [];
    seated.men[m].root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (!s.isSkinnedMesh) return;
      const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
      for (let i = 0; i < s.geometry.getAttribute("position").count; i++) {
        let best = 0;
        for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
        const joint = s.skeleton.bones[si.getComponent(i, best)]?.name ?? "";
        const mt = HAND_JOINT.exec(joint);
        if (mt) list.push({ s, i, side: mt[3] as Side, joint });
      }
    });
    points[m] = list;
  }
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const rows = new Map<string, UnderRow>();
  const v = new THREE.Vector3();
  let n = 0;
  for (; n < mostTicks && !world.game.over; n++) {
    night.engine.step(1);
    if (world.tick % every !== 0) continue;
    for (const m of MEN) {
      const shown = seated.men[m].drawAt(world, world.tick) as unknown as { drawn?: { name: string; from?: unknown }; now?: { name: string } };
      const drawn = `${shown.drawn?.name ?? shown.now?.name ?? "(none)"}${shown.drawn?.from ? "+mix" : ""}`;
      seated.men[m].root.updateMatrixWorld(true);
      const seen = new Set<THREE.Skeleton>();
      const low: Record<Side, { mm: number; joint: string; rMm: number; on: "felt" | "rail" }> = { L: { mm: Infinity, joint: "", rMm: 0, on: "felt" }, R: { mm: Infinity, joint: "", rMm: 0, on: "felt" } };
      for (const q of points[m]) {
        if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
        q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
        const top = topUnder(v.x, v.z);
        if (top === null) continue;
        const mm = (v.y - top) * 1000;
        if (mm < low[q.side].mm) { const r = Math.hypot(v.x, v.z); low[q.side] = { mm, joint: q.joint, rMm: r * 1000, on: r < TABLE.feltRadius ? "felt" : "rail" }; }
      }
      for (const side of ["L", "R"] as const) {
        const key = `${m} ${side} ${drawn}`;
        let r = rows.get(key);
        if (!r) rows.set(key, (r = { man: m, side, drawn, reads: 0, under: 0, deepestMm: Infinity, tick: -1, joint: "", rMm: 0, on: "felt" }));
        r.reads++;
        if (low[side].mm < -UNDER_MM) r.under++;
        if (low[side].mm < r.deepestMm) { r.deepestMm = low[side].mm; r.tick = world.tick; r.joint = low[side].joint; r.rMm = low[side].rMm; r.on = low[side].on; }
      }
    }
  }
  return { seed, tier: seated.tier, ticks: n, every, rows: [...rows.values()].sort((a, b) => `${a.man} ${a.side} ${a.drawn}`.localeCompare(`${b.man} ${b.side} ${b.drawn}`)) };
};

/** A man's reads of a night: all of them and those under the top. */
export const sumOf = (n: Readonly<NightUnder>, m: Man, side?: Side): { reads: number; under: number; deepestMm: number } => {
  let reads = 0, under = 0, deepestMm = Infinity;
  for (const r of n.rows) {
    if (r.man !== m || (side && r.side !== side)) continue;
    reads += r.reads; under += r.under;
    if (r.under > 0 && r.deepestMm < deepestMm) deepestMm = r.deepestMm;
  }
  return { reads, under, deepestMm };
};

export const sayNight = (n: Readonly<NightUnder>): string[] => {
  const out = [`NIGHT seed ${n.seed}, ${n.tier}: ${n.ticks} ticks, every ${n.every}th drawn`];
  for (const r of n.rows) if (r.under > 0) out.push(`${r.man} ${r.side} ${r.drawn}: under the top on ${r.under} of ${r.reads} reads, to ${(-r.deepestMm).toFixed(1)} mm (tick ${r.tick}, ${r.joint}, ${r.rMm.toFixed(0)} mm from the middle, over the ${r.on})`);
  for (const m of MEN) for (const side of ["L", "R"] as const) { const s = sumOf(n, m, side); out.push(`SUM ${m} ${side}: ${s.under} of ${s.reads} reads under the top${s.under ? `, to ${(-s.deepestMm).toFixed(1)} mm` : ""}`); }
  return out;
};

const main = async (): Promise<void> => {
  const arg = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : d; };
  const seated = await seatThree(arg("tier", "rough") as Tier);
  const n = await nightUnder(Number(arg("seed", "1987")), seated, Number(arg("every", "4")), Number(arg("ticks", "400000")));
  for (const line of sayNight(n)) console.log(line);
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("handsunder.tool.ts")) void main();
