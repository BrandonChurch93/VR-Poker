// SCRATCH, never committed (the lead's B4731 (3); needs mend_foldlift.py STAGE=trial in man.ts, deep_hook.py and
// guard_hook.py in sip.ts). Finds the least lift of his left wrist, step by step, that lays sal.action.fold.2
// clear of his standing glass by the row's bars with a margin, on both tiers; then, with one table for both
// tiers, draws the three folds alone and reads bars (b) and (c): the guard's calls on steps 0 to 11, and each
// step of his wrist against the same step of the clip as it lies in the file (the table off, the guard off).
// Env LIFTS ("l7,l8,l9,l10,l11" mm): skip the search and read the bars with this table.
// Env MARGIN (mm, 1): how far outside the guard's own cylinder (r 40 mm, top 86 mm) the arm's skin must stand.
import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE, placeOf } from "../src/scenes/table/layout";

const MARGIN = Number(process.env.MARGIN ?? 1) / 1000;
type G = { __zzGuardOff?: boolean; __zzFoldOff?: boolean; __zzFoldRedo?: boolean; __zzFoldLift?: number[]; __zzFoldMs?: (ms: number) => void; __zzGuard?: (r: Record<string, unknown>) => void };
const g = globalThis as unknown as G;
const gAt = placeOf("glass.Sal").at;
const glassKind = kindOf("glass");
const yMin = TABLE.feltY, yMax = TABLE.feltY + glassKind.size[1];

/** The row's two numbers and the guard's: hand mesh to the 36 mm wall; forearm's skin in the glass; arm's skin in the guard's cylinder grown by the margin. */
const read = (man: BuiltSal): { hand: number; fore: number; safe: number } => {
  man.root.updateMatrixWorld(true);
  let hand = Infinity, fore = 0, safe = 0;
  const v = new THREE.Vector3();
  man.body.root.traverse((o) => {
    if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
    const sm = o as THREE.SkinnedMesh;
    const kind = sm.skeleton.bones.map((b) => (b.name === "forearm_L" ? 2 : /^(hand|index|middle|ring|little|thumb).*_L$/i.test(b.name) ? 1 : 0));
    if (!kind.some((x) => x > 0)) return;
    const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute;
    const si = sm.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
    const sw = sm.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let wH = 0, wF = 0;
      for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w <= 0) continue; const kd = kind[si.getComponent(i, j)]; if (kd === 1) wH += w; else if (kd === 2) wF += w; }
      if (wH + wF <= 0.01) continue;
      v.fromBufferAttribute(pos, i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      const rad = Math.hypot(v.x - gAt[0], v.z - gAt[1]);
      if (wH >= 0.25) {
        const dr = rad - 0.036;
        const dy = v.y < yMin ? yMin - v.y : v.y > yMax ? v.y - yMax : 0;
        const d = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : dr > 0 ? dr : dy > 0 ? dy : Math.max(dr, -Math.min(v.y - yMin, yMax - v.y));
        if (d < hand) hand = d;
      }
      if (wF > 0.01) {
        const inY = Math.min(v.y - yMin, yMax - v.y), inR = glassKind.size[0] / 2 - rad;
        if (inY > 0 && inR > 0 && Math.min(inY, inR) > fore) fore = Math.min(inY, inR);
      }
      const sY = Math.min(v.y - (yMin - 0.001 - MARGIN), yMax + 0.001 + MARGIN - v.y), sR = glassKind.size[0] / 2 + 0.001 + MARGIN - rad;
      if (sY > 0 && sR > 0 && Math.min(sY, sR) > safe) safe = Math.min(sY, sR);
    }
  });
  return { hand, fore, safe };
};
// Env ROWONLY=1: the row's two bars alone (hand's mesh 10 mm from the 36 mm wall; forearm's skin no deeper than 0.1 mm).
const ROWONLY = process.env.ROWONLY === "1";
const ok = (r: { hand: number; fore: number; safe: number }): boolean => ROWONLY ? r.hand >= 0.010 && r.fore <= 0.0001 : r.hand >= 0.010 + MARGIN && r.safe <= 0;
const mm = (v: number, d = 1): string => (v * 1000).toFixed(d);

it("zz foldlift", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const out: string[] = [];
  const men: Record<string, BuiltSal> = {};
  const made: string[] = [];
  g.__zzFoldMs = (ms) => made.push(ms.toFixed(3));
  for (const tier of ["rough", "film"] as const) {
    made.length = 0;
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    men[tier] = man;
    out.push(`FOLDLIFT ${tier}: the table's making at the join, ms: ${made.join(", ")}`);
  }
  // (6) fold.2 against fold.3 as posed (the table off), steps 0 to 11: every bone's place and turn.
  for (const tier of ["rough", "film"] as const) {
    const man = men[tier]!;
    g.__zzFoldOff = true;
    let most = 0;
    for (let st = 0; st < 12; st++) {
      man.pose("sal.action.fold.2", st);
      const a = man.bones.map((b) => [...b.position.toArray(), ...b.quaternion.toArray(), ...b.scale.toArray()]);
      man.pose("sal.action.fold.3", st);
      man.bones.forEach((b, i) => { const n = [...b.position.toArray(), ...b.quaternion.toArray(), ...b.scale.toArray()]; for (let j = 0; j < n.length; j++) most = Math.max(most, Math.abs(n[j]! - a[i]![j]!)); });
    }
    g.__zzFoldOff = false;
    out.push(`FOLDSAME ${tier}: sal.action.fold.2 against sal.action.fold.3 posed with man.pose on steps 0 to 11 (the table off), ${man.bones.length} bones' place, turn and size: the largest difference of any number ${most === 0 ? "0 (the same number for number)" : most.toExponential(3)}`);
  }
  let table: number[];
  if (process.env.LIFTS) table = process.env.LIFTS.split(",").map((x) => Number(x) / 1000);
  else {
    const least: Record<string, number[]> = {};
    for (const tier of ["rough", "film"] as const) {
      const man = men[tier]!;
      least[tier] = [0];
      for (let st = 8; st <= 11; st++) {
        const at = (lift: number): { hand: number; fore: number; safe: number } => {
          const t = [0, 0, 0, 0, 0];
          t[st - 7] = lift;
          g.__zzFoldLift = t;
          g.__zzFoldRedo = true;
          man.pose("sal.action.fold.2", st);
          return read(man);
        };
        const r0 = at(0);
        let lo = 0, hi = 0.12;
        const rHi = at(hi);
        if (ok(r0)) { least[tier]!.push(0); out.push(`FOLDLIFT ${tier} step ${st}: clear with no lift (hand ${mm(r0.hand)} mm from the wall)`); continue; }
        if (!ok(rHi)) { least[tier]!.push(NaN); out.push(`FOLDLIFT ${tier} step ${st}: NOT CLEAR even at 120 mm of lift (hand ${mm(rHi.hand)}, safe ${mm(rHi.safe)})`); continue; }
        // The need may not fall steadily with the lift: walk up in 1 mm steps to the first lift that is clear, then halve below it.
        let first = hi;
        for (let l = 0.001; l <= 0.12; l += 0.001) if (ok(at(l))) { first = l; break; }
        lo = first - 0.001; hi = first;
        for (let i = 0; i < 4; i++) { const mid = (lo + hi) / 2; if (ok(at(mid))) hi = mid; else lo = mid; }
        const r = at(hi);
        least[tier]!.push(hi);
        out.push(`FOLDLIFT ${tier} step ${st}: with no lift hand ${mm(r0.hand)} mm from the wall, forearm ${mm(r0.fore)} mm in; the least lift that is clear (margin ${mm(MARGIN)} mm) ${mm(hi, 2)} mm: hand ${mm(r.hand)} mm from the wall, forearm ${mm(r.fore)} mm in`);
      }
    }
    table = [0, 1, 2, 3, 4].map((i) => Math.ceil(Math.max(least.rough![i]!, least.film![i]!) * 2000) / 2000);
    if (process.env.LIFT7) table[0] = Number(process.env.LIFT7) / 1000;
  }
  out.push(`FOLDLIFT the table read below, steps 7 to 11, mm: ${table.map((v) => mm(v)).join(", ")}`);
  g.__zzFoldLift = table;
  let calls = 0;
  let recs: string[] = [];
  g.__zzGuard = (r) => { calls++; recs.push(`stage ${r.stage} in ${(Number(r.firstIn) * 1000).toFixed(1)} mm moved ${(Number(r.moved) * 1000).toFixed(1)} mm`); };
  for (const tier of ["rough", "film"] as const) {
    const man = men[tier]!;
    g.__zzFoldRedo = true;
    // (a) by the row's own numbers.
    const missed: string[] = [];
    for (const name of ["sal.action.fold.2", "sal.action.fold.3"]) for (let st = 0; st < 12; st++) {
      man.pose(name, st);
      const r = read(man);
      if (r.hand < 0.01) missed.push(`${name} s${st} hand ${mm(r.hand)}`);
      if (r.fore > 0.0001) missed.push(`${name} s${st} forearm ${mm(r.fore)} in`);
    }
    out.push(`FOLDBAR (a) ${tier}: the row's numbers on fold.2 and fold.3, steps 0 to 11: ${missed.length} missed${missed.length ? `: ${missed.join("; ")}` : ""}`);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    const hand = man.root.getObjectByName("hand_L")!;
    const since = 6000;
    const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
    const draw = (variant: number, step: number, file: boolean): { p: THREE.Vector3; calls: number; recs: string } => {
      g.__zzGuardOff = file;
      g.__zzFoldOff = file;
      const tick = since + step * k;
      world.tick = tick;
      Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 0
        ? { action: "idle", variant: 0, actionSince: 2000, actionUntil: since, cut: false, cutOf: null, before: null, befores: [], homing: null }
        : { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
      calls = 0;
      recs = [];
      man.drawAt(world, tick, {});
      man.root.updateMatrixWorld(true);
      g.__zzGuardOff = false;
      g.__zzFoldOff = false;
      return { p: hand.getWorldPosition(new THREE.Vector3()), calls, recs: recs.join(" & ") };
    };
    for (const variant of [0, 1, 2]) {
      const on = [], file = [];
      for (let st = -1; st <= 11; st++) on.push(draw(variant, st, false));
      for (let st = -1; st <= 11; st++) file.push(draw(variant, st, true));
      let callsAll = 0, worst = -Infinity, worstAt = -1;
      const lines: string[] = [];
      for (let i = 1; i < on.length; i++) {
        const st = i - 1;
        callsAll += on[i]!.calls;
        const a = on[i]!.p.distanceTo(on[i - 1]!.p) * 1000, b = file[i]!.p.distanceTo(file[i - 1]!.p) * 1000;
        if (a - b > worst) { worst = a - b; worstAt = st; }
        lines.push(`s${st} ${a.toFixed(1)}/${b.toFixed(1)} (${(a - b >= 0 ? "+" : "") + (a - b).toFixed(1)}${a - b > 15 ? " OVER 15" : ""}${on[i]!.calls ? `, guard ${on[i]!.calls}: ${on[i]!.recs}` : ""}; lift drawn ${((on[i]!.p.y - file[i]!.p.y) * 1000).toFixed(1)}, off the file's place ${(on[i]!.p.distanceTo(file[i]!.p) * 1000).toFixed(1)})`);
      }
      out.push(`FOLDBAR (b) ${tier} variant ${variant}: the guard's calls that moved his arm on steps 0 to 11: ${callsAll}`);
      out.push(`FOLDBAR (c) ${tier} variant ${variant}: his wrist's step, drawn / the clip as it lies in the file (mm): ${lines.join("; ")} | the most over the file's: ${worst.toFixed(1)} mm at step ${worstAt}${worst > 15 ? "  UNMET" : ""}`);
    }
  }
  console.log(out.join("\n"));
  for (const tier of ["rough", "film"]) men[tier]!.dispose();
  delete g.__zzFoldLift; delete g.__zzFoldMs; delete g.__zzGuard; delete g.__zzGuardOff; delete g.__zzFoldOff; delete g.__zzFoldRedo;
}, 600_000);
