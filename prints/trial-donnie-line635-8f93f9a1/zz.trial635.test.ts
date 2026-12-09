// SCRATCH PROBE, never committed to a line (the lead's B5250 (3)): ONE trial, one man. Donnie's line 635's else with the
// read's tick taken, joined smooth, at his body's last whole step of then (the trial's commit; here a hooked scratch copy of
// its file), beside the file as it is at aa3c5c76 (a hooked scratch copy): the file joined in steps, the file joined smooth,
// the trial joined smooth, on the same world, rough, the list read first, every tick drawn, his reach made as the game makes
// it. Read against the six bars of prints/bars/reach-start-line635.bars.txt. A count, not a proof.
import { appendFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
import { registerReach } from "../src/scenes/men/reach";
import { joinDonnie, reachDonnie, seatDonnie } from "./zz.donniemanP";
import { joinDonnie as joinTrial, reachDonnie as reachTrial, seatDonnie as seatTrial } from "./zz.donnieman635";

const OUT = "/tmp/scratch/p12/trial635.R.txt";
const SAME = 1e-9;
const SAME_M = 1e-6;
const SITES = ["417", "434", "472", "514", "635 walk known", "635 else"];
const JOINS = ["steps", "smooth", "trial"] as const;
const PAIRS = [["steps", "smooth"], ["steps", "trial"], ["smooth", "trial"]] as const;
type J = (typeof JOINS)[number];
type Rd = { site: string; tick: number; at: number; answer: number; at0?: number };
type Pc = { tick: number; yaw: number; pace?: { before: number } | null };
type Reached = { share: number; shortM?: number; late?: number; from?: readonly [number, number, number] } | null | undefined;
type Shown = { now?: { name: string; step: number; as: string }; reached?: Reached };
const G = globalThis as { __rd?: Rd[]; __pace?: Pc[] };
type Man = { stepped: boolean; drawAt: (w: never, t: number) => Shown; root: THREE.Object3D };
type Cmp = { n: number; most: number; at: number; alone: number; runs: string[]; was: number };
const cmp = (): Cmp => ({ n: 0, most: 0, at: -1, alone: 0, runs: [], was: -9 });
const note = (c: Cmp, tick: number, d: number, alone: boolean, action: string, same = SAME): void => {
  if (alone) c.alone++;
  if (d > c.most) { c.most = d; c.at = tick; }
  if (!(alone || d > same)) return;
  c.n++;
  if (tick !== c.was + 1) c.runs.push(`${tick} (${action})`);
  c.was = tick;
};
const say = (c: Cmp, unit = "rad", k = 1, dp = 6): string => `${c.n} ticks in ${c.runs.length} runs, most ${(c.most * k).toFixed(dp)} ${unit}${c.at >= 0 ? ` (tick ${c.at})` : ""}${c.alone ? `, on one alone on ${c.alone}` : ""}${c.runs.length ? `, runs begin ${c.runs.slice(0, 4).join(", ")}${c.runs.length > 4 ? " ..." : ""}` : ""}`;
const mm = (m: number): string => (m * 1000).toFixed(4);

const run = async (seed: number): Promise<void> => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const offs: (() => void)[] = [];
  const make = async (stepped: boolean, trial: boolean): Promise<Man> => {
    const b = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
    const h = await parseGlb(repoPath("public", "assets", "men", "donnie-head.rough.glb"));
    const o = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Donnie", "rough", h.scene), lines, stepped } as never;
    const m = trial ? joinTrial(o) : joinDonnie(o);
    if (trial) seatTrial(m as never, config); else seatDonnie(m as never, config);
    // his reach, as the game makes it (src/scenes/donnie/built/index.ts); its giver and namer go to the table from the join in steps alone
    const reach = trial ? reachTrial(m as never, config) : reachDonnie(m as never, config);
    if (!reach) throw new Error("his reach was not made");
    if (stepped) offs.push(registerReach(reach));
    return m as unknown as Man;
  };
  const men: Record<J, Man> = { steps: await make(true, false), smooth: await make(false, false), trial: await make(false, true) };
  expect(men.steps.stepped).toBe(true);
  expect(men.smooth.stepped).toBe(false);
  expect(men.trial.stepped).toBe(false);
  const bones = {} as Record<J, THREE.Object3D[]>;
  const hand = {} as Record<J, THREE.Object3D>;
  for (const j of JOINS) {
    const l: THREE.Object3D[] = [];
    men[j].root.traverse((o) => { if ((o as THREE.Bone).isBone) l.push(o); });
    bones[j] = l;
    const hd = l.find((o) => o.name === "hand_R");
    if (!hd) throw new Error("no bone hand_R");
    hand[j] = hd;
  }
  expect(bones.trial.length).toBe(bones.smooth.length);
  expect(bones.trial.length).toBeGreaterThan(20);
  const w = night.engine.world as World;
  const site: Record<string, Cmp> = {}, yaw: Record<string, Cmp> = {}, pb: Record<string, Cmp> = {}, wrist: Record<string, Cmp> = {}, wristOn: Record<string, Cmp> = {}, start: Record<string, Cmp> = {};
  for (const [a, b] of PAIRS) { const p = `${a} | ${b}`; yaw[p] = cmp(); pb[p] = cmp(); wrist[p] = cmp(); wristOn[p] = cmp(); start[p] = cmp(); for (const s of SITES) site[`${s} | ${p}`] = cmp(); }
  const reads: Record<string, number> = {};
  const bone = { n: 0, most: 0, at: -1, name: "", outside: 0, outsideFirst: -1 };
  const over = { n: 0, most: 0, at: -1 }; // the trial's wrist further from the file's smooth join than the file's two joins are from each other
  const step = { ticks: 0, larger: 0, most: 0, at: -1 }; // bar 4, on the ticks the file's two joins stand apart and the tick each such run begins
  const moved = { reads: 0, back: 0, mostBack: 0 };
  const rows: string[] = [];
  let runsListed = 0, onTicks = 0;
  const at = { steps: new THREE.Vector3(), smooth: new THREE.Vector3(), trial: new THREE.Vector3() };
  const was = { smooth: new THREE.Vector3(), trial: new THREE.Vector3() };
  let hasWas = false, inRun = -9;
  let ticks = 0, last = -1;
  for (; !w.game.over; night.engine.step(1)) {
    ticks++; last = w.tick;
    const ans = {} as Record<J, Rd[]>;
    const pcs = {} as Record<J, Pc | undefined>;
    const sh = {} as Record<J, Shown>;
    for (const j of JOINS) {
      G.__rd = []; G.__pace = [];
      sh[j] = men[j].drawAt(w as never, w.tick);
      ans[j] = G.__rd; pcs[j] = G.__pace[0];
      G.__rd = undefined; G.__pace = undefined;
      men[j].root.updateMatrixWorld(true);
      hand[j].getWorldPosition(at[j]);
    }
    const action = String((w.men.Donnie as unknown as { action: string }).action);
    const on = !!sh.steps.reached || !!sh.smooth.reached || !!sh.trial.reached;
    if (on) onTicks++;
    const dist: Record<string, number> = {};
    for (const [a, b] of PAIRS) {
      const p = `${a} | ${b}`;
      const x = pcs[a], y = pcs[b];
      if (!x || !y) throw new Error(`no drawn yaw on tick ${w.tick}`);
      note(yaw[p]!, w.tick, Math.abs(x.yaw - y.yaw), false, action);
      note(pb[p]!, w.tick, x.pace && y.pace ? Math.abs(x.pace.before - y.pace.before) : 0, !!x.pace !== !!y.pace, action);
      const d = at[a].distanceTo(at[b]);
      dist[p] = d;
      note(wrist[p]!, w.tick, d, false, action, SAME_M);
      if (on) note(wristOn[p]!, w.tick, d, false, action, SAME_M);
      const fa = sh[a].reached?.from, fb = sh[b].reached?.from;
      if (fa || fb) note(start[p]!, w.tick, fa && fb ? Math.hypot(fa[0] - fb[0], fa[1] - fb[1], fa[2] - fb[2]) : 0, !fa !== !fb, action, SAME_M);
      for (const s of SITES) {
        const q1 = ans[a].filter((r) => r.site === s), q2 = ans[b].filter((r) => r.site === s);
        if (q1.length === 0 && q2.length === 0) continue;
        if (q1.length === 0 || q2.length === 0) { note(site[`${s} | ${p}`]!, w.tick, 0, true, action); continue; }
        let dd = q1.length !== q2.length ? 9 : 0;
        for (let i = 0; i < Math.min(q1.length, q2.length); i++) dd = Math.max(dd, Math.abs(q1[i]!.answer - q2[i]!.answer));
        note(site[`${s} | ${p}`]!, w.tick, dd, false, action);
      }
    }
    for (const j of JOINS) for (const r of ans[j]) reads[`${j} | ${r.site}`] = (reads[`${j} | ${r.site}`] ?? 0) + 1;
    for (const r of ans.trial) if (r.site === "635 else") { moved.reads++; if (r.at0 !== undefined && r.at !== r.at0) { moved.back++; moved.mostBack = Math.max(moved.mostBack, r.at0 - r.at); } }
    const fileApart = dist["steps | smooth"]!;
    const apartNow = fileApart > SAME;
    // bar 3: every bone's own turn and place, the trial against the file's smooth join
    let worst = 0, name = "";
    for (let i = 0; i < bones.trial.length; i++) {
      const x = bones.trial[i]!, y = bones.smooth[i]!;
      const d = Math.max(Math.abs(x.quaternion.x - y.quaternion.x), Math.abs(x.quaternion.y - y.quaternion.y), Math.abs(x.quaternion.z - y.quaternion.z), Math.abs(x.quaternion.w - y.quaternion.w), Math.abs(x.position.x - y.position.x), Math.abs(x.position.y - y.position.y), Math.abs(x.position.z - y.position.z));
      if (d > worst) { worst = d; name = x.name; }
    }
    if (worst > SAME) {
      bone.n++;
      if (worst > bone.most) { bone.most = worst; bone.at = w.tick; bone.name = name; }
      if (!apartNow) { bone.outside++; if (bone.outsideFirst < 0) bone.outsideFirst = w.tick; }
    }
    const ts = dist["smooth | trial"]!;
    if (ts > fileApart + SAME) { over.n++; if (ts - fileApart > over.most) { over.most = ts - fileApart; over.at = w.tick; } }
    // bar 4: the wrist's step onto this tick, joined smooth: the file's and the trial's
    const stepFile = hasWas ? at.smooth.distanceTo(was.smooth) : 0, stepTrial = hasWas ? at.trial.distanceTo(was.trial) : 0;
    if (apartNow && hasWas) {
      step.ticks++;
      if (stepTrial > stepFile + SAME_M) { step.larger++; if (stepTrial - stepFile > step.most) { step.most = stepTrial - stepFile; step.at = w.tick; } }
      if (w.tick !== inRun + 1) runsListed++;
      inRun = w.tick;
      if (runsListed <= 3) {
        const z = (j: J): string => { const r = ans[j].filter((q) => q.site === "635 else")[0]; return r ? `${r.answer.toFixed(6)} (tick ${r.at})` : "none"; };
        const nw = sh.smooth.now;
        rows.push(`T seed ${seed} | tick ${w.tick} | ${action} | ${nw ? `${nw.name} step ${nw.step} (${nw.as})` : "?"} | share ${sh.smooth.reached ? sh.smooth.reached.share.toFixed(4) : "none"} | the wrist apart, mm: steps-smooth ${mm(fileApart)}, steps-trial ${mm(dist["steps | trial"]!)}, smooth-trial ${mm(ts)} | the wrist's step onto this tick joined smooth, mm: the file ${mm(stepFile)}, the trial ${mm(stepTrial)} | line 635's answer: steps ${z("steps")}, smooth ${z("smooth")}, trial ${z("trial")}`);
      }
    }
    was.smooth.copy(at.smooth); was.trial.copy(at.trial); hasWas = true;
  }
  for (const off of offs) off();
  const out: string[] = [`T seed ${seed} | Donnie, rough, his reach made | ticks 0 to ${last}: ${ticks} drawn on the three (steps = the file joined in steps; smooth = the file joined smooth; trial = the trial joined smooth) | a reach on, on ${onTicks} ticks`];
  out.push(`T seed ${seed} | the trial's line 635 else: ${moved.reads} reads, the read's tick moved back on ${moved.back} (most ${moved.mostBack} ticks)`);
  for (const [a, b] of PAIRS) out.push(`T seed ${seed} | BAR 1, line 635 else | reads: ${a} ${reads[`${a} | 635 else`] ?? 0}, ${b} ${reads[`${b} | 635 else`] ?? 0} | ${a} against ${b}: the answer apart on ${say(site[`635 else | ${a} | ${b}`]!)}`);
  for (const [a, b] of PAIRS) out.push(`T seed ${seed} | BAR 2, the right wrist (hand_R), bar ${mm(SAME_M)} mm | ${a} against ${b}: over the bar on ${say(wrist[`${a} | ${b}`]!, "mm", 1000, 4)} | of them with a reach on: ${wristOn[`${a} | ${b}`]!.n} | the way's start over the bar on ${say(start[`${a} | ${b}`]!, "mm", 1000, 4)}`);
  out.push(`T seed ${seed} | BAR 3, every bone (${bones.trial.length}), its own turn and place | trial against smooth: apart (over 1e-9) on ${bone.n} ticks${bone.n ? `, most ${bone.most.toFixed(9)} (${bone.name}, tick ${bone.at})` : ""} | of them on ticks where the file's two wrists are NOT apart: ${bone.outside}${bone.outside ? ` (first tick ${bone.outsideFirst})` : ""} | the trial's wrist further from the file's smooth join than the file's two joins from each other: on ${over.n} ticks${over.n ? `, most ${mm(over.most)} mm more (tick ${over.at})` : ""}`);
  for (const [a, b] of PAIRS) out.push(`T seed ${seed} | BAR 3, drawn | ${a} against ${b}: the shoulders' yaw apart on ${say(yaw[`${a} | ${b}`]!)} | pace.before apart on ${say(pb[`${a} | ${b}`]!)}`);
  out.push(`T seed ${seed} | BAR 4, the wrist's step joined smooth on the ${step.ticks} ticks where the file's two wrists are apart | the trial's step larger than the file's by over ${mm(SAME_M)} mm on ${step.larger} ticks${step.larger ? `, most ${mm(step.most)} mm more (tick ${step.at})` : ""}`);
  for (const s of SITES) if (s !== "635 else") for (const [a, b] of PAIRS) out.push(`T seed ${seed} | BAR 5, line ${s} | reads: ${a} ${reads[`${a} | ${s}`] ?? 0}, ${b} ${reads[`${b} | ${s}`] ?? 0} | ${a} against ${b}: the answer apart on ${say(site[`${s} | ${a} | ${b}`]!)}`);
  out.push(`T seed ${seed} | THE TICKS where the file's two wrists are apart (over 1e-9 m), ${step.ticks} in ${runsListed} runs; the first 3 runs listed:`);
  for (const r of rows) out.push(r);
  for (const l of out) console.log(l);
  appendFileSync(OUT, out.join("\n") + "\n");
};

describe("B5250 (3): the one trial at Donnie's line 635's else, the whole list-read nights", () => {
  beforeAll(async () => { appendFileSync(OUT, `TRIAL 635 Donnie | LISTREAD ${(await readTheList()).said}\n`); });
  for (const seed of [1987, 2, 3]) it(`seed ${seed}`, async () => { await run(seed); }, 900_000);
});
