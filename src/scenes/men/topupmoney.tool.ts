// THE MONEY OF A TOP UP, TICK BY TICK, AS THE TABLE DRAWS IT (the lead's B8024 (4)(ii), Dec 15, 2026: "the stacks
// drawn through stacks").
//
// What it reads: a night played by the engine alone (`night.first`, autoplay, the sound's list read) to a man's
// top up; from that tick on, every stack of his on every tick where the table draws it (`drawnOnMove`, else
// where the world has it), and his body drawn on the tick (`drawAt`). It counts, a tick:
//   - THROUGH: pairs of his stacks, both drawn, whose boxes are in one another (the middles nearer than a stack's
//     short side flat and nearer than five sixths of its thickness in height);
//   - IN THE AIR: stacks of the top up drawn that neither ride in his hand, nor go from it, nor lie;
//   - OFF THE HAND: the furthest a stack that rides is from the knuckle of his middle finger, flat.
//
// Run: npx tsx src/scenes/men/topupmoney.tool.ts --man Donnie [--seed 1987] [--nth 1] [--ticks 140] [--tier rough] [--giver page|reach]
//   --giver reach: the reach's own giver alone is asked (it answers null for a top up: the game before B8024 (4)(ii)).
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { config } from "../../core/config";
import type { Thing, World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { registerHandSteps, type StepsGiver } from "../table/handsteps";
import { kindOf } from "../table/kinds";
import { drawnOnMove } from "../table/onmove";
import { seatThree, type SeatedMen, type Tier } from "./nightwrists.tool";

export interface TopUpTick {
  /** Ticks after the top up's own. */
  at: number;
  /** His stacks of the top up: not drawn yet, riding in his hand, going, and lying where the world has them. */
  hidden: number; rides: number; goes: number; lies: number; stands: number;
  /** Drawn on the world's own way from the place in the air before his chest, no hand at it. */
  flies: number;
  through: number;
  offHandMm: number | null;
  /** The lowest riding stack's underside against the highest top of his stacks that lie under it (flat, within a stack's short side), mm; null: none rides over one. */
  overPileMm: number | null;
}

export interface TopUpMoney { man: string; seed: number; tick: number; brought: number; ticks: TopUpTick[] }

/** Plays the night of `seed` to `man`'s `nth` top up and reads `ticks` ticks from it. The givers registered are asked as they are. */
export const readTopUp = (seated: SeatedMen, man: "Vince" | "Donnie", seed: number, nth = 1, ticks = 140, mostTicks = 400_000): TopUpMoney | null => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  let seen = 0, found = false;
  for (let i = 0; i < mostTicks && !world.game.over && !found; i++) {
    night.engine.step(1);
    for (const e of world.game.happenings) if (e.kind === "man_tops_up" && e.man === man && ++seen === nth) found = true;
  }
  if (!found) return null;
  const size = kindOf("stack").size;
  const start = world.tick;
  const knuckle = (() => { let k: THREE.Object3D | null = null; seated.men[man].root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "middle_1_R") k = o; }); return k as THREE.Object3D | null; })();
  const ids = new Set<string>();
  const out: TopUpTick[] = [];
  const at = new THREE.Vector3();
  for (let n = 0; n <= ticks; n++) {
    if (n > 0) night.engine.step(1);
    const tick = world.tick;
    const mine = world.things.list.filter((t: Thing) => t.kind === "stack" && t.owner === man);
    for (const t of mine) if (t.data.mvKind === "top_up") ids.add(t.id);
    seated.men[man].drawAt(world, tick);
    seated.men[man].root.updateMatrixWorld(true);
    if (knuckle) knuckle.getWorldPosition(at);
    const row: TopUpTick = { at: tick - start, hidden: 0, rides: 0, goes: 0, lies: 0, stands: 0, flies: 0, through: 0, offHandMm: null, overPileMm: null };
    const drawn: { p: readonly [number, number, number]; part: string; mine: boolean }[] = [];
    for (const t of mine) {
      const d = drawnOnMove(world, t, tick);
      const ofTopUp = ids.has(t.id);
      if (d && d.hidden) { if (ofTopUp) row.hidden++; continue; }
      // Drawn where the world has it: on its way there (the world's own path, no hand) or lying.
      const part = d ? d.part : t.data.path ? "flies" : "lies";
      if (ofTopUp) {
        if (part === "rides") row.rides++; else if (part === "stands") row.stands++; else if (part === "lies" || part === "landed") row.lies++; else if (part === "flies") row.flies++; else row.goes++;
      }
      const p = d ? d.p : t.p;
      drawn.push({ p: [p[0], p[1], p[2]], part, mine: ofTopUp });
      if (ofTopUp && part === "rides" && knuckle) row.offHandMm = Math.max(row.offHandMm ?? 0, Math.hypot(p[0] - at.x, p[2] - at.z) * 1000);
    }
    for (let i = 0; i < drawn.length; i++) for (let j = i + 1; j < drawn.length; j++) {
      const a = drawn[i]!, b = drawn[j]!;
      if (Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) < size[2] && Math.abs(a.p[1] - b.p[1]) < size[1] * (5 / 6)) row.through++;
    }
    for (const a of drawn) {
      if (a.part !== "rides") continue;
      for (const b of drawn) {
        if (b.part !== "lies" && b.part !== "landed") continue;
        if (Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) >= size[2]) continue;
        const gap = (a.p[1] - size[1] / 2 - (b.p[1] + size[1] / 2)) * 1000;
        row.overPileMm = row.overPileMm === null ? gap : Math.min(row.overPileMm, gap);
      }
    }
    out.push(row);
  }
  return { man, seed, tick: start, brought: ids.size, ticks: out };
};

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : or;
};

const main = async (): Promise<void> => {
  const man = flag("man", "Donnie") as "Vince" | "Donnie", seed = Number(flag("seed", "1987")), nth = Number(flag("nth", "1")), ticks = Number(flag("ticks", "140"));
  const read = await readTheList();
  const seated = await seatThree(flag("tier", "rough") as Tier);
  let off: (() => void) | null = null;
  if (flag("giver", "page") === "reach") off = registerHandSteps(man, seated.reaches[man]!.giver as StepsGiver);
  const r = readTopUp(seated, man, seed, nth, ticks);
  if (!r) { console.log(`${man} does not top up ${nth} time(s) in the night of seed ${seed}.`); process.exit(1); }
  console.log(`${man} tops up on tick ${r.tick} of the night of seed ${seed} (list ${String(read.said).slice(0, 40)}); ${r.brought} stacks of the top up seen; giver ${flag("giver", "page")}`);
  console.log("tick  hidden stands rides goes flies lies  through  off the hand mm  over the pile mm");
  for (const t of r.ticks) if (t.at % 4 === 0) console.log(`+${String(t.at).padStart(3)}  ${String(t.hidden).padStart(6)} ${String(t.stands).padStart(6)} ${String(t.rides).padStart(5)} ${String(t.goes).padStart(4)} ${String(t.flies).padStart(5)} ${String(t.lies).padStart(4)}  ${String(t.through).padStart(7)}  ${t.offHandMm === null ? "-" : t.offHandMm.toFixed(0)}  ${t.overPileMm === null ? "-" : t.overPileMm.toFixed(0)}`);
  const sum = (f: (t: TopUpTick) => number) => r.ticks.reduce((a, t) => a + f(t), 0);
  console.log(`SUM over ${r.ticks.length} ticks: pairs drawn through one another ${sum((t) => t.through)} (ticks with any: ${r.ticks.filter((t) => t.through > 0).length}); stacks drawn standing ${sum((t) => t.stands)}, flying with no hand ${sum((t) => t.flies)} (stack ticks); the lowest a riding stack is over a lying one ${Math.min(...r.ticks.map((t) => t.overPileMm ?? Infinity)).toFixed(0)} mm`);
  if (off) off();
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("topupmoney.tool.ts")) void main();
