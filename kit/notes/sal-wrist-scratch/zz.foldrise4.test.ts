// THE THIRD WAY (the lead's B4791 (3)): made from zz.foldrise.test.ts by gen_rise4.py; the table begun on step 4
// with an even rise over steps 4, 5, 6 and 7 (needs mend_foldlift.py STAGE=trial FIRST=4). What follows is the
// second way's header, true of this file but for the first step and the rise's four steps.
// SCRATCH, never committed (the lead's B4757 (1) and (2); needs mend_foldlift.py STAGE=trial FIRST=5 in man.ts,
// deep_hook.py and guard_hook.py in sip.ts). The second way: the table begun on step 5 with an even rise over
// steps 5, 6 and 7, then the least lift of steps 8 to 11 with the least added room (0.5 mm steps, at most 6 mm)
// that brings the guard's calls to 0 on steps 8, 10 and 11. Reads bars (a), (b), (c) on steps 0 to 12 (step 12:
// the first step of the idle that follows the fold), the wrist's rise in mm and in px from the seat, and (2): how
// far and which way glass.Sal would have to stand for the three folds as the clips have them to clear.
// Env LEAST ("62.5,46.5,42.5,45.5" mm, steps 8..11), INCS (the even rise's step, mm, tried in turn),
// FINAL=1: no search, the table baked in man.ts is read as it stands (and the making's ms at the join is its own).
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

type G = { __zzGuardOff?: boolean; __zzFoldOff?: boolean; __zzFoldRedo?: boolean; __zzFoldLift?: number[]; __zzFoldMs?: (ms: number) => void; __zzGuard?: (r: Record<string, unknown>) => void };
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

it("zz foldrise4", async () => {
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
    out.push(`RISE ${tier}: the table's making at the join, ms: ${made.join(", ")}`);
  }
  const FINAL = process.env.FINAL === "1";
  const setTable = (t: number[] | null): void => {
    if (FINAL) return;
    if (t) g.__zzFoldLift = t.map((v) => v / 1000);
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
  out.push(`RISE the seat's camera: at (0, 1.2, 0.9) m, upright angle ${cam.fov} degrees, ${W} by ${H} px`);

  let calls = 0;
  let recs: string[] = [];
  g.__zzGuard = (r) => { calls++; recs.push(`stage ${r.stage} in ${(Number(r.firstIn) * 1000).toFixed(1)} mm moved ${(Number(r.moved) * 1000).toFixed(1)} mm`); };
  const worlds: Record<string, ReturnType<typeof emptyWorld>> = {};
  for (const tier of TIERS) {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    worlds[tier] = world;
  }
  const since = 6000;
  const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
  type Drawn = { p: THREE.Vector3; calls: number; recs: string };
  /** One draw alone. step -1: the idle before; 0 to 11: the fold; 12 on: the idle that follows it. file: the table off and the guard off. */
  const draw = (tier: string, variant: number, step: number, file: boolean): Drawn => {
    const man = men[tier]!, world = worlds[tier]!;
    g.__zzGuardOff = file;
    g.__zzFoldOff = file;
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
    man.drawAt(world, tick, {});
    man.root.updateMatrixWorld(true);
    g.__zzGuardOff = false;
    g.__zzFoldOff = false;
    return { p: man.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3()), calls, recs: recs.join(" & ") };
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

  let table: number[] = [];
  if (!FINAL) {
    const least = (process.env.LEAST ?? "62.5,46.5,42.5,45.5").split(",").map(Number);
    // The least added room that brings the guard's calls to 0 on steps 8, 10 and 11 (variants 1 and 2, both tiers).
    const room = [0, 0, 0, 0];
    for (const st of [8, 10, 11]) {
      let found = NaN;
      const tried: string[] = [];
      for (let r = 0; r <= 6.0001; r += 0.5) {
        const t = [0, 0, 0, 0, ...least];
        t[st - 4] = least[st - 8]! + r;
        setTable(t);
        let n = 0;
        const by: string[] = [];
        for (const tier of TIERS) for (const variant of [1, 2]) { const d = draw(tier, variant, st, false); n += d.calls; if (d.calls) by.push(`${tier} v${variant}: ${d.recs}`); }
        tried.push(`${r.toFixed(1)}: ${n}${n ? ` (${by[0]})` : ""}`);
        if (n === 0) { found = r; break; }
      }
      room[st - 8] = found;
      out.push(`RISEROOM step ${st}: the guard's calls on both tiers and variants 1 and 2 by added room (mm: calls): ${tried.join("; ")} | the least room ${Number.isNaN(found) ? "NOT FOUND within 6 mm" : `${found.toFixed(1)} mm`}`);
    }
    // Step 8: no room within 6 mm brings its calls to 0 (see RISEROOM); ROOM8 (0.5) is the room it is given.
    if (Number.isNaN(room[0]!)) room[0] = Number(process.env.ROOM8 ?? 0.5);
    const top = least.map((v, i) => v + room[i]!);
    out.push(`RISE the lift of steps 8 to 11 with the room, mm: ${top.map((v) => v.toFixed(1)).join(", ")}`);
    // The even rise over steps 5, 6 and 7 AS DRAWN: the table's three numbers are found so that his wrist, drawn
    // out of the long idle (the fold's first steps are still mixed with the idle before it), stands a, 2a and 3a
    // above the file's on steps 5, 6 and 7 (rough, variant 1). Each try's steps 4 to 12 against the file's.
    const liftDrawn = (st: number): number => (draw("rough", 1, st, false).p.y - fileOf("rough", 1)[st + 1]!.p.y) * 1000;
    const solve = (a: number): number[] => {
      const t = [a, 2 * a, 3 * a, 4 * a];
      for (let it = 0; it < 6; it++) {
        setTable([...t, ...top]);
        for (let i = 0; i < 4; i++) { const got = liftDrawn(4 + i); if (got > 0.01) t[i] = t[i]! * ((i + 1) * a) / got; }
      }
      return t;
    };
    const incs = (process.env.INCS ?? "9,9.5,10,10.25,10.5,10.75,11,11.5,12").split(",").map(Number);
    let best: number[] = [], bestMost = Infinity;
    for (const inc of incs) {
      const t = solve(inc);
      setTable([...t, ...top]);
      let most = -Infinity;
      const by: string[] = [];
      for (const tier of TIERS) {
        const o = over(tier, 1).over;
        for (let st = 4; st <= 12; st++) most = Math.max(most, o[st]!);
        by.push(`${tier} s4 ${o[4]!.toFixed(1)} s5 ${o[5]!.toFixed(1)} s6 ${o[6]!.toFixed(1)} s7 ${o[7]!.toFixed(1)} s8 ${o[8]!.toFixed(1)} s9 ${o[9]!.toFixed(1)} s12 ${o[12]!.toFixed(1)}`);
      }
      out.push(`RISETRY even rise as drawn ${inc.toFixed(2)} mm a step (table ${t.map((v) => v.toFixed(2)).join(", ")}; drawn above the file's ${[4, 5, 6, 7].map((st) => liftDrawn(st).toFixed(1)).join(", ")}): mm longer than the file's: ${by.join(" | ")} | the most on steps 4 to 12: ${most.toFixed(1)}${most > 15 ? " OVER 15" : ""}`);
      if (most < bestMost - 1e-9) { bestMost = most; best = t; }
    }
    if (process.env.RISE) best = process.env.RISE.split(",").map(Number);
    // The table is written to the half mm.
    table = [...best.map((v) => Math.round(v * 2) / 2), ...top];
    out.push(`RISE the table read below, steps 4 to 11, mm: ${table.map((v) => v.toFixed(1)).join(", ")}`);
    setTable(table);
  } else out.push("RISE FINAL: the table baked in man.ts is read as it stands");

  for (const tier of TIERS) {
    const man = men[tier]!;
    // (a) by the row's own numbers.
    const missed: string[] = [];
    for (const name of ["sal.action.fold.2", "sal.action.fold.3"]) for (let st = 0; st < 12; st++) {
      man.pose(name, st);
      const r = rowAt(points(man), gAt[0], gAt[1]);
      if (r.hand < 0.01) missed.push(`${name} s${st} hand ${mm(r.hand)}`);
      if (r.fore > 0.0001) missed.push(`${name} s${st} forearm ${mm(r.fore)} in`);
    }
    out.push(`RISEBAR (a) ${tier}: the row's numbers on fold.2 and fold.3, steps 0 to 11: ${missed.length} missed${missed.length ? `: ${missed.join("; ")}` : ""}`);
    for (const variant of [0, 1, 2]) {
      const { on, file, over: o } = over(tier, variant);
      let callsAll = 0, worst = -Infinity, worstAt = -1;
      const lines: string[] = [];
      for (let st = 0; st <= 12; st++) {
        const i = st + 1;
        if (st <= 11) callsAll += on[i]!.calls;
        const a = on[i]!.p.distanceTo(on[i - 1]!.p) * 1000, b = file[i]!.p.distanceTo(file[i - 1]!.p) * 1000;
        if (st >= 4 && o[st]! > worst) { worst = o[st]!; worstAt = st; }
        const pa = px(on[i]!.p), pb = px(file[i]!.p), pPrev = px(on[i - 1]!.p);
        lines.push(`RISESTEP ${tier} v${variant} s${String(st).padStart(2)} | drawn ${a.toFixed(1).padStart(5)} / the file's ${b.toFixed(1).padStart(5)} mm (${(o[st]! >= 0 ? "+" : "") + o[st]!.toFixed(1)}${o[st]! > 15 ? " OVER 15" : ""}) | wrist above the file's ${((on[i]!.p.y - file[i]!.p.y) * 1000).toFixed(1).padStart(5)} mm, off its place ${(on[i]!.p.distanceTo(file[i]!.p) * 1000).toFixed(1).padStart(5)} mm | from the seat (${pa[0].toFixed(1)}, ${pa[1].toFixed(1)}) px, the file's (${pb[0].toFixed(1)}, ${pb[1].toFixed(1)}) px, above the file's ${(pb[1] - pa[1]).toFixed(1)} px, this step ${Math.hypot(pa[0] - pPrev[0], pa[1] - pPrev[1]).toFixed(1)} px${on[i]!.calls ? ` | guard ${on[i]!.calls}: ${on[i]!.recs}` : ""}`);
      }
      out.push(`RISEBAR (b) ${tier} variant ${variant}: the guard's calls that moved his arm on steps 0 to 11: ${callsAll}`);
      out.push(`RISEBAR (c) ${tier} variant ${variant}: the most any step 4 to 12 is longer than the file's: ${worst.toFixed(1)} mm at step ${worstAt}${worst > 15 ? "  UNMET" : "  met"}`);
      if (variant > 0) out.push(...lines);
    }
  }

  // (2) How far glass.Sal would have to stand from its place for the three folds as the clips have them (the
  // table off) to pass the row's two bars on steps 0 to 11 on both tiers. Rings of 1 mm about its place.
  {
    g.__zzFoldOff = true;
    const all: Pts = { hand: [], fore: [] };
    for (const tier of TIERS) for (const name of ["sal.action.fold.1", "sal.action.fold.2", "sal.action.fold.3"]) for (let st = 0; st < 12; st++) {
      men[tier]!.pose(name, st);
      const p = points(men[tier]!);
      const near = (v: THREE.Vector3): boolean => v.y > yMin - 0.02 && v.y < yMax + 0.02 && Math.hypot(v.x - gAt[0], v.z - gAt[1]) < 0.4;
      all.hand.push(...p.hand.filter(near));
      all.fore.push(...p.fore.filter(near));
    }
    g.__zzFoldOff = false;
    const home = rowAt(all, gAt[0], gAt[1]);
    let found: string | null = null;
    for (let rho = 1; rho <= 300 && !found; rho++) {
      const n = Math.ceil(2 * Math.PI * rho);
      let bestHand = -Infinity, at = "";
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI;
        const dx = rho * Math.cos(a) / 1000, dz = rho * Math.sin(a) / 1000;
        const r = rowAt(all, gAt[0] + dx, gAt[1] + dz);
        if (r.hand >= 0.01 && r.fore <= 0.0001 && r.hand > bestHand) { bestHand = r.hand; at = `${rho} mm from its place, by x ${(dx * 1000).toFixed(1)} mm and z ${(dz * 1000).toFixed(1)} mm (to (${mm(gAt[0] + dx)}, ${mm(gAt[1] + dz)}) mm); there the hand's mesh stands ${mm(r.hand)} mm from the wall and the forearm's skin ${mm(r.fore)} mm in`; }
      }
      if (at) found = at;
    }
    out.push(`RISEGLASS the three folds as the clips have them, steps 0 to 11, both tiers (${all.hand.length} hand points and ${all.fore.length} forearm points near the glass's height): at its place (${mm(gAt[0])}, ${mm(gAt[1])}) mm hand ${mm(home.hand)} mm from the wall, forearm ${mm(home.fore)} mm in; the nearest place that passes the row's two bars: ${found ?? "NONE within 300 mm"}`);
  }
  console.log(out.join("\n"));
  for (const tier of TIERS) men[tier]!.dispose();
  delete g.__zzFoldLift; delete g.__zzFoldMs; delete g.__zzGuard; delete g.__zzGuardOff; delete g.__zzFoldOff; delete g.__zzFoldRedo;
}, 600_000);
