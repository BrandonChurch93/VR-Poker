// EVERY MAN'S WRISTS, TICK TO TICK, OVER WHOLE NIGHTS AS THE PAGE DRAWS THEM (the lead's B1949 (2), Dec 6, 2026;
// B651: the men's clips and the ways into them are the men's builder's).
//
// What it reads: a whole night of `night.first` (the engine alone, autoplay) WITH THE SOUND'S LIST READ (B810),
// the three built men of a tier drawn at EVERY TICK by their scenes' own `drawAt`, each with his head joined and,
// for Vince and Donnie, with the reach of the right hand made and its giver registered with the table
// (`reachVince` / `reachDonnie`, `registerReach`: what src/scenes/vince and src/scenes/donnie do on the page; a
// man joined without it draws his money clips as the file holds them, which the page never does). At each tick
// the bones hand_L and hand_R in the room; a wrist's step is its way from one tick to the next.
//
// Counted: the ticks at which a wrist goes more than BAR_MM, by the man, the hand, the performance drawn on that
// tick and its step, and apart for: inside a sip (his action is "sip"), after a cut sip (the action that cut a
// sip), other.
//
// It began as the holds' builder's scratch reader (nightwrists.mts, sha256 4d1445f2..., sent Dec 6, 2026 6:09 PM
// MT), which reads one man a run and makes no reach. `reach: false` here reads the men as that reader does.
import { registerSalFine } from "../sal/built/handsteps";
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { headOf } from "../../faces/head";
import { readTheList } from "../../sound/testing/listread";
import { joinDonnie, reachDonnie, seatDonnie } from "../donnie/built/man";
import { seatSal } from "../sal/built/man";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../sal/built/testing";
import { joinVince, reachVince, seatVince } from "../vince/built/man";
import { registerReach, type Reach } from "./reach";

/** The bar's own number (the lead's B843 (2), B1949 (2)): no wrist moves more than this in one tick, millimetres. */
export const BAR_MM = 60;

export const MEN = ["Sal", "Vince", "Donnie"] as const;
export type Man = (typeof MEN)[number];
export type Tier = "rough" | "film";
export type Side = "L" | "R";
export const WHERES = ["sip", "after a cut sip", "other"] as const;
export type Where = (typeof WHERES)[number];

interface Built {
  root: THREE.Object3D;
  drawAt(world: World, tick: number, options?: { play?: { name: string; step: number } }): { now?: { name?: string; step?: number; as?: string } };
}

export interface SeatedMen {
  tier: Tier;
  reach: boolean;
  men: Record<Man, Built>;
  bones: Record<Man, Record<Side, THREE.Object3D>>;
  /** Vince's and Donnie's reach where `reach` is true. */
  reaches: Partial<Record<Man, Reach>>;
  /** The steps of each clip of Vince's and Donnie's body files (15 a second, the last key's step and one). */
  steps: Record<string, number>;
  /** Takes the reaches' givers off the table again. */
  leave(): void;
}

/** The three men of a tier, seated; `reach` (the page's way) makes Vince's and Donnie's reach and registers its giver. */
export const seatThree = async (tier: Tier, reach = true): Promise<SeatedMen> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.${tier}.glb`);
  const sal = await joinFromDisk(tier);
  seatSal(sal, config);
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier, head: headOf("Vince", tier, vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", tier, dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const off: (() => void)[] = [];
  const reaches: Partial<Record<Man, Reach>> = {};
  if (reach) {
    const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
    if (!rv || !rd) throw new Error("a man's reach was not made");
    off.push(registerReach(rv), registerReach(rd));
    // Sal's take of money owed (src/scenes/sal/built/handsteps.ts; the game registers his whole giver, ../sal/built/index.ts).
    off.push(registerSalFine(sal.root, config));
    reaches.Vince = rv;
    reaches.Donnie = rd;
  }
  const steps: Record<string, number> = {};
  for (const a of [...vb.animations, ...db.animations]) steps[a.name] = Math.round(a.duration * 15) + 1;
  const men = { Sal: sal as unknown as Built, Vince: vince as unknown as Built, Donnie: donnie as unknown as Built };
  const bones = {} as Record<Man, Record<Side, THREE.Object3D>>;
  for (const m of MEN) {
    const found: Partial<Record<Side, THREE.Object3D>> = {};
    men[m].root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === "hand_R") found.R = o; else if ((o as THREE.Bone).isBone && o.name === "hand_L") found.L = o; });
    if (!found.L || !found.R) throw new Error(`${m}: no bone hand_L or hand_R`);
    bones[m] = found as Record<Side, THREE.Object3D>;
  }
  return { tier, reach, men, bones, reaches, steps, leave: () => { off.forEach((f) => f()); off.length = 0; } };
};

export interface WristRow { ticks: number; over: number; mostMm: number; at: string }
export interface NightWrists {
  seed: number;
  tier: Tier;
  /** What `readTheList` said of the list. */
  list: string;
  lastTick: number;
  over: boolean;
  /** By man, then "<hand> <where>": the ticks read, those over the bar, the longest step and where it was. */
  by: Record<Man, Record<string, WristRow>>;
  /** By man, then "<hand> <where> | <performance> step <n>": ticks over the bar. */
  overBy: Record<Man, Record<string, number>>;
  /** By man and the same key: the first three such ticks, each with its millimetres and what was drawn on the tick before. */
  overAt: Record<Man, Record<string, string[]>>;
  /** By man, then the drawn performance: its longest tick of the night (either wrist), over the bar or not. */
  longest: Record<Man, Record<string, LongTick>>;
}

/** The longest tick of a drawn performance: where it was and what was drawn on the tick before it. */
export interface LongTick {
  mm: number; tick: number; side: Side; where: Where;
  name: string; step: number; wasName: string; wasStep: number;
  action: string; since: number; cut: boolean;
}

/**
 * What happens at a tick, by what was drawn on it and on the tick before:
 *  - "between two clips": another performance was drawn the tick before (a cut where the game's state says so,
 *    else the next one's first step after the one before);
 *  - "the clip's own move": the same performance, the next step;
 *  - "steps in one": the same performance, more than one of its steps in one drawn step (a held clip letting go
 *    and catching up, or steps the reach leaves out);
 *  - "inside one step": the same performance and step (a look, the reach or a hold moves him between its steps).
 */
export const whatHappens = (t: Readonly<LongTick>): string =>
  t.wasName !== t.name ? `between two clips${t.cut ? " (a cut)" : ""}: ${t.wasName} step ${t.wasStep} -> step ${t.step}`
  : t.step === t.wasStep + 1 ? `the clip's own move, step ${t.wasStep} -> ${t.step}`
  : t.step === t.wasStep ? `inside one step (${t.step})`
  : `steps in one, ${t.wasStep} -> ${t.step}`;

/** The wrist's way in millimetres between two steps of a performance played bare on a seated man (no night, the room's first tick). */
export const madeMm = (seated: SeatedMen, world: World, m: Man, side: Side, name: string, from: number, to: number): number => {
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const man = seated.men[m];
  man.drawAt(world, 0, { play: { name, step: from } }); man.root.updateMatrixWorld(true); seated.bones[m][side].getWorldPosition(a);
  man.drawAt(world, 0, { play: { name, step: to } }); man.root.updateMatrixWorld(true); seated.bones[m][side].getWorldPosition(b);
  return a.distanceTo(b) * 1000;
};

/** A fresh room at its first tick, for `madeMm`. */
export const freshWorld = (seed: number): World => startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }).engine.world as World;

/** The `most` longest ticks of a man by drawn performance, longest first. */
export const longestOf = (n: Readonly<NightWrists>, m: Man, most = 20): LongTick[] => Object.values(n.longest[m]).sort((x, y) => y.mm - x.mm).slice(0, most);

/** One whole night, the list read; `mostTicks` stops it early (a short read says so in `over`). */
export const nightWrists = async (seed: number, seated: SeatedMen, mostTicks = 400_000): Promise<NightWrists> => {
  const read = await readTheList();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const out: NightWrists = { seed, tier: seated.tier, list: String(read.said), lastTick: 0, over: false, by: { Sal: {}, Vince: {}, Donnie: {} }, overBy: { Sal: {}, Vince: {}, Donnie: {} }, overAt: { Sal: {}, Vince: {}, Donnie: {} }, longest: { Sal: {}, Vince: {}, Donnie: {} } };
  const drawnWas = {} as Record<Man, string>;
  const was = {} as Record<Man, Partial<Record<Side, THREE.Vector3>>>;
  for (const m of MEN) was[m] = {};
  const p = new THREE.Vector3();
  for (let i = 0; i < mostTicks && !world.game.over; i++) {
    night.engine.step(1);
    for (const m of MEN) {
      const man = seated.men[m];
      const shown = man.drawAt(world, world.tick);
      man.root.updateMatrixWorld(true);
      const s = world.men[m];
      const where: Where = s.action === "sip" ? "sip" : s.cut === true && s.cutOf?.action === "sip" ? "after a cut sip" : "other";
      for (const side of ["L", "R"] as const) {
        seated.bones[m][side].getWorldPosition(p);
        const before = was[m][side];
        if (!before) { was[m][side] = p.clone(); continue; }
        const mm = p.distanceTo(before) * 1000;
        const row = (out.by[m][`${side} ${where}`] ??= { ticks: 0, over: 0, mostMm: 0, at: "" });
        row.ticks++;
        const drawn = `${shown.now?.name ?? "?"} step ${shown.now?.step ?? "?"}`;
        if (mm > BAR_MM) {
          row.over++;
          const key = `${side} ${where} | ${drawn}`;
          out.overBy[m][key] = (out.overBy[m][key] ?? 0) + 1;
          const at = (out.overAt[m][key] ??= []);
          if (at.length < 3) at.push(`tick ${world.tick} ${mm.toFixed(1)} mm, ${s.action}.${s.variant} begun at ${s.actionSince}, the tick before drew ${drawnWas[m] ?? "?"}`);
        }
        if (mm > row.mostMm) { row.mostMm = mm; row.at = `tick ${world.tick}, ${s.action}.${s.variant}, drawn ${drawn}`; }
        const name = shown.now?.name ?? "?";
        const long = out.longest[m][name];
        if (!long || mm > long.mm) {
          const [wasName, wasStep] = (drawnWas[m] ?? "? step -1").split(" step ");
          out.longest[m][name] = { mm, tick: world.tick, side, where, name, step: shown.now?.step ?? -1, wasName: wasName!, wasStep: Number(wasStep), action: `${s.action}.${s.variant}`, since: s.actionSince, cut: s.cut === true };
        }
        before.copy(p);
      }
      drawnWas[m] = `${shown.now?.name ?? "?"} step ${shown.now?.step ?? "?"}`;
    }
  }
  out.lastTick = world.tick;
  out.over = world.game.over;
  return out;
};

/** The lines a night is said in. */
export const sayNight = (n: Readonly<NightWrists>): string[] => {
  const lines = [`NIGHT seed ${n.seed}, ${n.tier}, list read (${n.list.slice(0, 80)}): last tick ${n.lastTick}, ${n.over ? "over" : "NOT over"}`];
  for (const m of MEN) {
    for (const key of Object.keys(n.by[m]).sort()) { const r = n.by[m][key]!; lines.push(`  ${m} ${key}: ${r.ticks} ticks, over ${BAR_MM} mm at ${r.over}, the longest ${r.mostMm.toFixed(1)} mm (${r.at})`); }
    const by = Object.entries(n.overBy[m]).sort((x, y) => y[1] - x[1]);
    lines.push(`  ${m} over ${BAR_MM} mm by hand, where, drawn performance and step: ${by.map(([c, k]) => `${c}: ${k}`).join("; ") || "none"}`);
    if (m !== "Sal") for (const [c] of by) lines.push(`    ${m} ${c}: ${n.overAt[m][c]!.join(" / ")}`);
  }
  return lines;
};
