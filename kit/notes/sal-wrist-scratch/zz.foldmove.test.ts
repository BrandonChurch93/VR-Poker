// SCRATCH, never committed as a row (the lead's B4807 (3), the fourth way; made by gen_move.py from the head of
// zz.foldrise4.test.ts). Needs in man.ts: mend_foldlift.py STAGE=trial FIRST=4, mend_foldmove.py STAGE=trial,
// stage_hook.py, why_hook.py; in sip.ts: deep_hook.py, guard_hook.py, grow_hook.py.
// The third way's table with, on step 8 alone, a move of his wrist in the felt's plane away from the glass's axis:
// the least move in 1 mm steps to 12 mm that leaves the mix read at its half 1 mm clear of the cylinder's side on
// both tiers (0 calls of the guard on step 8 with its cylinder 1 mm wider). Then (a) on the clip alone and on the
// pose as drawn, (b), (c), and on steps 6 to 13 his drawn hand from the wall and from today's drawn pose.
// Env TABLE (lifts, mm), DIR ("x,z"), USE (mm, the move read below), ALL=1 (every move to 12 mm is tried),
// FINAL=1: no search, the table baked in man.ts is read as it stands.
import * as THREE from "three";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE, placeOf } from "../src/scenes/table/layout";

type G = { __zzGuardOff?: boolean; __zzFoldOff?: boolean; __zzFoldRedo?: boolean; __zzFoldLift?: number[]; __zzFoldMove?: [number, number][]; __zzGrow?: number; __zzDeep?: (r: Record<string, unknown>) => void; __zzStage?: (name: string, said?: string) => void; __zzFoldMs?: (ms: number) => void; __zzGuard?: (r: Record<string, unknown>) => void };
const g = globalThis as unknown as G;
const gAt = placeOf("glass.Sal").at;
const glassKind = kindOf("glass");
const yMin = TABLE.feltY, yMax = TABLE.feltY + glassKind.size[1];
const TIERS = ["rough", "film"] as const;
const W = 1280, H = 720;

type Pts = { hand: THREE.Vector3[]; fore: THREE.Vector3[] };
/** The left hand's mesh points (weight 0.25 and more) and the forearm's skin points (weight over 0.01), in the room. */
const points = (man: BuiltSal): Pts => {
  man.root.updateMatrixWorld(true);
  const out: Pts = { hand: [], fore: [] };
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
      if (wH < 0.25 && wF <= 0.01) continue;
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      if (wH >= 0.25) out.hand.push(v);
      if (wF > 0.01) out.fore.push(v);
    }
  });
  return out;
};
/** The row's two numbers with the glass at (cx, cz): the hand's mesh to the 36 mm wall; the forearm's skin in the glass. */
const rowAt = (pts: Pts, cx: number, cz: number): { hand: number; fore: number } => {
  let hand = Infinity, fore = 0;
  for (const v of pts.hand) {
    const dr = Math.hypot(v.x - cx, v.z - cz) - 0.036;
    const dy = v.y < yMin ? yMin - v.y : v.y > yMax ? v.y - yMax : 0;
    const d = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : dr > 0 ? dr : dy > 0 ? dy : Math.max(dr, -Math.min(v.y - yMin, yMax - v.y));
    if (d < hand) hand = d;
  }
  for (const v of pts.fore) {
    const inY = Math.min(v.y - yMin, yMax - v.y), inR = glassKind.size[0] / 2 - Math.hypot(v.x - cx, v.z - cz);
    if (inY > 0 && inR > 0 && Math.min(inY, inR) > fore) fore = Math.min(inY, inR);
  }
  return { hand, fore };
};
const mm = (v: number, d = 1): string => (v * 1000).toFixed(d);

it("zz foldmove", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const out: string[] = [];
  const men: Record<string, BuiltSal> = {};
  const made: string[] = [];
  g.__zzFoldMs = (ms) => made.push(ms.toFixed(3));
  for (const tier of TIERS) {
    made.length = 0;
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    men[tier] = man;
    out.push(`MOVE ${tier}: the table's making at the join, ms: ${made.join(", ")}`);
  }
  const FINAL = process.env.FINAL === "1";
  const setTable = (t: number[] | null, mv?: [number, number][]): void => {
    if (FINAL) return;
    if (t) g.__zzFoldLift = t.map((v) => v / 1000);
    if (mv) g.__zzFoldMove = mv.map((m) => [m[0] / 1000, m[1] / 1000]);
    for (const tier of TIERS) { g.__zzFoldRedo = true; men[tier]!.pose("sal.action.fold.2", 0); }
  };
  // The seat's camera, as src/capture/gamescene.ts aims it (the page's head: p (0, 1.2, 0.9), not turned).
  const cam = new THREE.PerspectiveCamera(eyesFovDegrees(config, W / H), W / H, 0.05, 50);
  cam.up.set(0, 1, 0);
  cam.position.set(0, 1.2, 0.9);
  const v1 = gameViews["room.v1"]!;
  cam.lookAt(v1.aim[0] - v1.from[0], 1.2 + v1.aim[1] - v1.from[1], 0.9 + v1.aim[2] - v1.from[2]);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const px = (v: THREE.Vector3): [number, number] => { const n = v.clone().project(cam); return [(n.x + 1) / 2 * W, (1 - n.y) / 2 * H]; };
  out.push(`MOVE the seat's camera: at (0, 1.2, 0.9) m, upright angle ${cam.fov} degrees, ${W} by ${H} px`);

  let calls = 0;
  let recs: string[] = [];
  let stageNow = "";
  let deep: Record<string, unknown> | null = null;
  g.__zzStage = (name) => { stageNow = name; };
  g.__zzDeep = (r) => { deep = r; };
  g.__zzGuard = (r) => { calls++; recs.push(`[after "${stageNow}"] stage ${r.stage} in ${(Number(r.firstIn) * 1000).toFixed(1)} mm moved ${(Number(r.moved) * 1000).toFixed(1)} mm`); };
  const worlds: Record<string, ReturnType<typeof emptyWorld>> = {};
  for (const tier of TIERS) {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    worlds[tier] = world;
  }
  const since = 6000;
  const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
  type Drawn = { p: THREE.Vector3; calls: number; recs: string; deep: Record<string, unknown> | null };
  type Mode = boolean | "today";
  /** One draw alone. step -1: the idle before; 0 to 11: the fold; 12 on: the idle that follows it. file true: the table off and the guard off; "today": the table off, the guard on. */
  const draw = (tier: string, variant: number, step: number, file: Mode): Drawn => {
    const man = men[tier]!, world = worlds[tier]!;
    g.__zzGuardOff = file === true;
    g.__zzFoldOff = file !== false;
    const tick = since + step * k;
    world.tick = tick;
    const ended: Before = { action: "fold", variant, since, line: null, lineSince: -1 };
    Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 0
      ? { action: "idle", variant: 0, actionSince: 2000, actionUntil: since, cut: false, cutOf: null, before: null, befores: [], homing: null }
      : step < 12
        ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null }
        : { action: "idle", variant: 0, actionSince: since + 12 * k, actionUntil: since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
    calls = 0;
    recs = [];
    stageNow = "";
    deep = null;
    man.drawAt(world, tick, {});
    man.root.updateMatrixWorld(true);
    g.__zzGuardOff = false;
    g.__zzFoldOff = false;
    return { p: man.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3()), calls, recs: recs.join(" & "), deep };
  };
  const files: Record<string, Drawn[]> = {};
  const fileOf = (tier: string, variant: number): Drawn[] => (files[`${tier}.${variant}`] ??= Array.from({ length: 14 }, (_, i) => draw(tier, variant, i - 1, true)));
  /** Each step's length, drawn less the file's, steps 0 to 12. */
  const over = (tier: string, variant: number): { on: Drawn[]; file: Drawn[]; over: number[] } => {
    const file = fileOf(tier, variant);
    const on = Array.from({ length: 14 }, (_, i) => draw(tier, variant, i - 1, false));
    const o: number[] = [];
    for (let i = 1; i < 14; i++) o.push((on[i]!.p.distanceTo(on[i - 1]!.p) - file[i]!.p.distanceTo(file[i - 1]!.p)) * 1000);
    return { on, file, over: o };
  };


  // The third way's table (steps 4 to 11, mm) and, beside it, the fourth way's move of his wrist in the felt's
  // plane on step 8 alone, away from the glass's axis: along the line from the axis to the deepest point of his
  // hand in the mix read at its half (rough, variant 1, the move 0).
  const lifts = (process.env.TABLE ?? "22.0,33.0,40.5,47.5,63.0,46.5,48.0,50.5").split(",").map(Number);
  const zero = (): [number, number][] => lifts.map(() => [0, 0] as [number, number]);
  const I8 = 8 - 4;
  let found = NaN;
  let dir: [number, number] = [0, 0];
  if (!FINAL) {
    setTable(lifts, zero());
    for (const tier of TIERS) for (const variant of [1, 2]) {
      const r = draw(tier, variant, 8, false);
      const dp = r.deep as { at: number[]; glass: number[]; depth: number; underTop: number; bones: string[]; mesh: string } | null;
      if (!dp) { out.push(`MOVEDIR ${tier} v${variant} step 8, the move 0: ${r.calls} calls, no deepest point handed`); continue; }
      const dx = dp.at[0]! - dp.glass[0]!, dz = dp.at[2]! - dp.glass[2]!, n = Math.hypot(dx, dz);
      out.push(`MOVEDIR ${tier} v${variant} step 8, the move 0: ${r.calls} call ${r.recs}; the deepest point ${mm(n)} mm from the axis (x ${mm(dx)}, z ${mm(dz)}), ${mm(dp.depth)} mm in, carried by ${dp.bones.join(", ")}; away from the axis: (${(dx / n).toFixed(3)}, ${(dz / n).toFixed(3)})`);
      if (tier === "rough" && variant === 1) dir = [Math.round(dx / n * 1000) / 1000, Math.round(dz / n * 1000) / 1000];
    }
    if (process.env.DIR) { const [x, z] = process.env.DIR.split(",").map(Number); dir = [x!, z!]; }
    out.push(`MOVE the direction taken (x, z): (${dir[0].toFixed(3)}, ${dir[1].toFixed(3)})`);
    // The least move, 1 mm steps to 12 mm, that leaves step 8 with 0 calls of the guard with its cylinder 1 mm
    // wider (so the mix read at its half, and every other reading of that draw, stands 1 mm clear of its side).
    for (let d = 0; d <= 12; d++) {
      const mv = zero();
      mv[I8] = [dir[0] * d, dir[1] * d];
      setTable(lifts, mv);
      const said: string[] = [];
      let wide = 0;
      for (const tier of TIERS) for (const variant of [1, 2]) {
        g.__zzGrow = 0;
        const a = draw(tier, variant, 8, false);
        g.__zzGrow = 0.001;
        const b = draw(tier, variant, 8, false);
        g.__zzGrow = 0;
        wide += b.calls;
        said.push(`${tier} v${variant}: ${a.calls} / ${b.calls}${b.calls ? ` (${b.recs})` : ""}`);
      }
      out.push(`MOVETRY ${String(d).padStart(2)} mm on step 8 | the guard's calls on step 8 as it is / with its cylinder 1 mm wider: ${said.join("; ")}`);
      if (wide === 0 && Number.isNaN(found)) { found = d; if (!process.env.ALL) break; }
    }
    out.push(`MOVE the least move that leaves the half's reading 1 mm clear on both tiers: ${Number.isNaN(found) ? "NOT FOUND within 12 mm" : `${found} mm = (x ${(dir[0] * found).toFixed(1)}, z ${(dir[1] * found).toFixed(1)}) mm`}`);
    const use = process.env.USE !== undefined ? Number(process.env.USE) : Number.isNaN(found) ? 0 : found;
    const mv = zero();
    mv[I8] = [Math.round(dir[0] * use * 10) / 10, Math.round(dir[1] * use * 10) / 10];
    out.push(`MOVE the table read below: lifts, steps 4 to 11, mm: ${lifts.map((v) => v.toFixed(1)).join(", ")}; the move on step 8, mm: (x ${mv[I8]![0].toFixed(1)}, z ${mv[I8]![1].toFixed(1)})`);
    setTable(lifts, mv);
  } else out.push("MOVE FINAL: the table baked in man.ts is read as it stands");

  for (const tier of TIERS) {
    const man = men[tier]!;
    // (a) by the row's own numbers: on the clip alone (man.pose, as the row reads), and on the pose AS DRAWN.
    const missed: string[] = [];
    for (const name of ["sal.action.fold.2", "sal.action.fold.3"]) for (let st = 0; st < 12; st++) {
      man.pose(name, st);
      const r = rowAt(points(man), gAt[0], gAt[1]);
      if (r.hand < 0.01) missed.push(`${name} s${st} hand ${mm(r.hand)}`);
      if (r.fore > 0.0001) missed.push(`${name} s${st} forearm ${mm(r.fore)} in`);
    }
    out.push(`MOVEBAR (a) ${tier}, the clip alone: the row's numbers on fold.2 and fold.3, steps 0 to 11: ${missed.length} missed${missed.length ? `: ${missed.join("; ")}` : ""}`);
    for (const variant of [0, 1, 2]) {
      const { on, file, over: o } = over(tier, variant);
      let callsAll = 0, worst = -Infinity, worstAt = -1;
      const lines: string[] = [];
      for (let st = 0; st <= 12; st++) {
        const i = st + 1;
        if (st <= 11) callsAll += on[i]!.calls;
        const a = on[i]!.p.distanceTo(on[i - 1]!.p) * 1000, b = file[i]!.p.distanceTo(file[i - 1]!.p) * 1000;
        if (st >= 4 && o[st]! > worst) { worst = o[st]!; worstAt = st; }
        lines.push(`MOVESTEP ${tier} v${variant} s${String(st).padStart(2)} | drawn ${a.toFixed(1).padStart(5)} / the file's ${b.toFixed(1).padStart(5)} mm (${(o[st]! >= 0 ? "+" : "") + o[st]!.toFixed(1)}${o[st]! > 15 ? " OVER 15" : ""}) | wrist above the file's ${((on[i]!.p.y - file[i]!.p.y) * 1000).toFixed(1).padStart(5)} mm, off its place ${(on[i]!.p.distanceTo(file[i]!.p) * 1000).toFixed(1).padStart(5)} mm${on[i]!.calls ? ` | guard ${on[i]!.calls}: ${on[i]!.recs}` : ""}`);
      }
      out.push(`MOVEBAR (b) ${tier} variant ${variant}: the guard's calls that moved his arm on steps 0 to 11: ${callsAll}`);
      out.push(`MOVEBAR (c) ${tier} variant ${variant}: the most any step 4 to 12 is longer than the file's: ${worst.toFixed(1)} mm at step ${worstAt}${worst > 15 ? "  UNMET" : "  met"}`);
      if (variant > 0) out.push(...lines);
    }
    // (a) on the pose as drawn, and steps 6 to 13: his drawn hand from the wall and from today's drawn pose.
    for (const variant of [1, 2]) {
      const missedDrawn: string[] = [], missedToday: string[] = [];
      const lines: string[] = [];
      for (let st = 0; st <= 13; st++) {
        const t = draw(tier, variant, st, "today");
        const rt = rowAt(points(man), gAt[0], gAt[1]);
        const n = draw(tier, variant, st, false);
        const rn = rowAt(points(man), gAt[0], gAt[1]);
        if (st < 12) {
          if (rn.hand < 0.01) missedDrawn.push(`s${st} hand ${mm(rn.hand)}`);
          if (rn.fore > 0.0001) missedDrawn.push(`s${st} forearm ${mm(rn.fore)} in`);
          if (rt.hand < 0.01) missedToday.push(`s${st} hand ${mm(rt.hand)}`);
          if (rt.fore > 0.0001) missedToday.push(`s${st} forearm ${mm(rt.fore)} in`);
        }
        if (st >= 6) lines.push(`MOVEHAND ${tier} v${variant} s${String(st).padStart(2)} | hand from the wall: today ${mm(rt.hand).padStart(5)}, with the table ${mm(rn.hand).padStart(5)} mm (${(rn.hand - rt.hand >= 0 ? "+" : "") + mm(rn.hand - rt.hand)}) | forearm in: today ${mm(rt.fore)}, with the table ${mm(rn.fore)} mm | his wrist from today's drawn: (${mm(n.p.x - t.p.x)}, ${mm(n.p.y - t.p.y)}, ${mm(n.p.z - t.p.z)}) = ${mm(n.p.distanceTo(t.p))} mm | the guard's calls: today ${t.calls}${t.calls ? ` (${t.recs})` : ""}, with the table ${n.calls}${n.calls ? ` (${n.recs})` : ""}`);
      }
      out.push(`MOVEBAR (a) ${tier} variant ${variant}, the pose AS DRAWN, the row's numbers on steps 0 to 11: with the table ${missedDrawn.length} missed${missedDrawn.length ? `: ${missedDrawn.join("; ")}` : ""} | today ${missedToday.length} missed${missedToday.length ? `: ${missedToday.join("; ")}` : ""}`);
      out.push(...lines);
    }
  }
  console.log(out.join("\n"));
  for (const tier of TIERS) men[tier]!.dispose();
  delete g.__zzFoldLift; delete g.__zzFoldMove; delete g.__zzFoldMs; delete g.__zzGuard; delete g.__zzGuardOff; delete g.__zzFoldOff; delete g.__zzGrow; delete g.__zzDeep; delete g.__zzStage;
}, 600_000);
