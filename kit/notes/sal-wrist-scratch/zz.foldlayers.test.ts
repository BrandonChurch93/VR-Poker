// SCRATCH, never committed as a row (the lead's B4822 (3); made by gen_layers.py from the head of
// zz.foldmove.test.ts). Needs in man.ts: mend_foldlift.py STAGE=trial FIRST=4 and mend_foldmove.py STAGE=trial with
// the fourth way's table baked, stage_hook.py, why_hook.py, layers_hook.py; in sip.ts: deep_hook.py, guard_hook.py,
// grow_hook.py. A print: step 8 of fold variants 1 and 2, both tiers, the table as baked and today: his wrist and
// his hand's distance from the row's wall on the clip alone, after each part of the draw in the draw's own order
// (the mix, the half's shed, the action's end, the look on his body, the shoulders' turn, the breath, before and
// after the standing glass's guard, as drawn), and as drawn with one thing left out in turn; and the two tiers'
// bones and nearest hand points beside each other.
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

it("zz foldlayers", async () => {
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
    out.push(`LAYER ${tier}: the table's making at the join, ms: ${made.join(", ")}`);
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
  out.push(`LAYER the seat's camera: at (0, 1.2, 0.9) m, upright angle ${cam.fov} degrees, ${W} by ${H} px`);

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
  let plainFold = false;
  let noGuard = false;
  /** One draw alone. step -1: the idle before; 0 to 11: the fold; 12 on: the idle that follows it. file true: the table off and the guard off; "today": the table off, the guard on. */
  const draw = (tier: string, variant: number, step: number, file: Mode): Drawn => {
    const man = men[tier]!, world = worlds[tier]!;
    g.__zzGuardOff = file === true || noGuard;
    g.__zzFoldOff = file !== false;
    const tick = since + step * k;
    world.tick = tick;
    const ended: Before = { action: "fold", variant, since, line: null, lineSince: -1 };
    Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 0
      ? { action: "idle", variant: 0, actionSince: 2000, actionUntil: since, cut: false, cutOf: null, before: null, befores: [], homing: null }
      : step < 12
        ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: plainFold ? null : longIdle, befores: plainFold ? [] : [longIdle], homing: null }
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



  // Step 8 of variants 1 and 2, the table as baked in man.ts (and, second, today: the table off): his wrist and his
  // hand's distance from the row's wall on the clip alone, then after each part of the draw in the draw's own order,
  // then the pose as drawn with one thing left out in turn.
  const gn = globalThis as unknown as { __zzNo?: Record<string, boolean> };
  type Near = { d: number; said: string; at: THREE.Vector3; count: number };
  const HAND = /^(hand|index|middle|ring|little|thumb).*_L$/i;
  /** The nearest point of the left hand's mesh (weight 0.25 and more) to the row's wall: 36 mm about the glass's axis, the felt to 85 mm over it. */
  const near = (man: BuiltSal): Near => {
    man.root.updateMatrixWorld(true);
    const best: Near = { d: Infinity, said: "", at: new THREE.Vector3(), count: 0 };
    man.body.root.traverse((o) => {
      if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
      const sm = o as THREE.SkinnedMesh;
      const isHand = sm.skeleton.bones.map((b) => HAND.test(b.name));
      if (!isHand.some(Boolean)) return;
      const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute;
      const si = sm.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
      const sw = sm.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let wH = 0;
        for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0 && isHand[si.getComponent(i, j)]) wH += w; }
        if (wH < 0.25) continue;
        best.count++;
        const v = new THREE.Vector3().fromBufferAttribute(pos, i);
        sm.applyBoneTransform(i, v);
        v.applyMatrix4(sm.matrixWorld);
        const dr = Math.hypot(v.x - gAt[0], v.z - gAt[1]) - 0.036;
        const dy = v.y < yMin ? yMin - v.y : v.y > yMax ? v.y - yMax : 0;
        const dd = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : dr > 0 ? dr : dy > 0 ? dy : Math.max(dr, -Math.min(v.y - yMin, yMax - v.y));
        if (dd < best.d) {
          const bones: string[] = [];
          for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0) bones.push(`${sm.skeleton.bones[si.getComponent(i, j)]!.name} ${w.toFixed(3)}`); }
          best.d = dd;
          best.at.copy(v);
          best.said = `mesh ${sm.name} point ${i} of ${pos.count}; ${mm(Math.hypot(v.x - gAt[0], v.z - gAt[1]))} mm from the axis (x ${mm(v.x - gAt[0])}, z ${mm(v.z - gAt[1])}), so ${mm(dr)} mm outside the wall's radius; ${mm(v.y - yMin)} mm over the felt, so ${mm(v.y - yMax)} mm over the glass's top; carried by ${bones.join(", ")}`;
        }
      }
    });
    return best;
  };
  const v3 = (v: THREE.Vector3): string => `(${mm(v.x)}, ${mm(v.y)}, ${mm(v.z)})`;
  const sgn = (v: number): string => (v >= 0 ? "+" : "") + mm(v);
  type Part = { name: string; said: string; p: THREE.Vector3; chest: THREE.Vector3; d: number };
  const layered = (tier: string, variant: number, mode: Mode, no: Record<string, boolean>, read: boolean): { parts: Part[]; p: THREE.Vector3; n: Near; calls: number; recs: string } => {
    const man = men[tier]!;
    const hand = man.root.getObjectByName("hand_L")!, chest = man.root.getObjectByName("chest")!;
    const parts: Part[] = [];
    const plain = g.__zzStage;
    if (read) g.__zzStage = (name, said) => {
      plain?.(name);
      if (name.startsWith("posing") || name === "the mix read at its half") return;
      const n = near(man);
      parts.push({ name, said: said ?? "", p: hand.getWorldPosition(new THREE.Vector3()), chest: chest.getWorldPosition(new THREE.Vector3()), d: n.d });
    };
    gn.__zzNo = no;
    const r = draw(tier, variant, 8, mode);
    gn.__zzNo = {};
    g.__zzStage = plain;
    const n = near(man);
    parts.push({ name: "drawn", said: "", p: r.p.clone(), chest: chest.getWorldPosition(new THREE.Vector3()), d: n.d });
    return { parts, p: r.p, n, calls: r.calls, recs: r.recs };
  };
  const bonesAt: Record<string, Map<string, THREE.Vector3>> = {};
  for (const [mode, way] of [[false, "the table as baked"], ["today", "today (the table off)"]] as [Mode, string][]) for (const tier of TIERS) for (const variant of [1, 2]) {
    const man = men[tier]!;
    const name = `sal.action.fold.${variant + 1}`;
    g.__zzFoldOff = mode !== false;
    man.pose(name, 8);
    g.__zzFoldOff = false;
    const alone = near(man);
    const aloneP = man.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3());
    const aloneChest = man.root.getObjectByName("chest")!.getWorldPosition(new THREE.Vector3());
    const tag = `LAYER ${tier} v${variant} step 8, ${way}`;
    out.push(`${tag} | the clip alone (man.pose): his wrist ${v3(aloneP)} mm; hand ${mm(alone.d)} mm from the wall; ${alone.count} hand points; the nearest: ${alone.said}`);
    const full = layered(tier, variant, mode, {}, true);
    const bare = layered(tier, variant, mode, {}, false);
    out.push(`${tag} | drawn, read by parts: his wrist ${v3(full.p)} mm, hand ${mm(full.n.d)} mm from the wall; drawn with no read between its parts: ${v3(bare.p)} mm, hand ${mm(bare.n.d)} mm (the reads change the draw by ${mm(full.p.distanceTo(bare.p), 2)} mm); the guard's calls ${bare.calls}${bare.calls ? ` (${bare.recs})` : ""}`);
    out.push(`${tag} | drawn against the clip alone: his wrist ${v3(bare.p.clone().sub(aloneP))} = ${mm(bare.p.distanceTo(aloneP))} mm; hand from the wall ${mm(alone.d)} -> ${mm(bare.n.d)} mm (${sgn(bare.n.d - alone.d)}); the nearest drawn: ${bare.n.said}`);
    let prevP = aloneP, prevD = alone.d, prevC = aloneChest;
    for (const part of full.parts) {
      out.push(`${tag} | after "${part.name}"${part.said ? ` [${part.said}]` : ""}: his wrist ${v3(part.p)}, this part moved it ${v3(part.p.clone().sub(prevP))} = ${mm(part.p.distanceTo(prevP))} mm; his chest moved ${v3(part.chest.clone().sub(prevC))}; hand from the wall ${mm(part.d)} mm (${sgn(part.d - prevD)})`);
      prevP = part.p; prevD = part.d; prevC = part.chest;
    }
    const outs: [string, () => void, () => void][] = [
      ["the look on his body (applyBody)", () => { gn.__zzNo = {}; }, () => {}],
    ];
    void outs;
    const leave = (said: string, no: Record<string, boolean>, set?: () => void, unset?: () => void): void => {
      set?.();
      const r = layered(tier, variant, mode, no, false);
      unset?.();
      out.push(`${tag} | LEFT OUT ${said}: his wrist ${v3(r.p)}, from the drawn ${v3(r.p.clone().sub(bare.p))} = ${mm(r.p.distanceTo(bare.p))} mm; hand from the wall ${mm(r.n.d)} mm (${sgn(r.n.d - bare.n.d)} against the drawn ${mm(bare.n.d)}); the guard's calls ${r.calls}`);
    };
    leave("the look on his body (applyBody)", { body: true });
    leave("the shoulders' turn on his chest", { yaw: true });
    leave("the breath on his chest", { breath: true });
    leave("the shoulders' turn and the breath", { yaw: true, breath: true });
    leave("the look, the shoulders' turn and the breath", { body: true, yaw: true, breath: true });
    leave("the idle before the fold (no mix: the fold begun out of nothing)", {}, () => { plainFold = true; }, () => { plainFold = false; });
    leave("the idle before and the look, the turn and the breath", { body: true, yaw: true, breath: true }, () => { plainFold = true; }, () => { plainFold = false; });
    leave("the standing glass's guard", {}, () => { noGuard = true; }, () => { noGuard = false; });
    if (mode === false && variant === 1) {
      layered(tier, variant, mode, {}, false);
      const m = new Map<string, THREE.Vector3>();
      man.root.traverse((o) => { if (HAND.test(o.name) || o.name === "forearm_L" || o.name === "chest") m.set(o.name, o.getWorldPosition(new THREE.Vector3())); });
      bonesAt[tier] = m;
    }
  }
  {
    const a = bonesAt.rough!, b = bonesAt.film!;
    let most = 0, at = "";
    for (const [name, p] of a) { const q = b.get(name); if (!q) { out.push(`LAYERTIER bone ${name} is in rough's body and not in film's`); continue; } const dd = p.distanceTo(q); if (dd > most) { most = dd; at = name; } }
    out.push(`LAYERTIER the two bodies' bones on the drawn step 8 (variant 1, the table as baked): ${a.size} bones of rough's left hand, forearm and chest, ${b.size} of film's; the furthest apart between the tiers: ${mm(most, 2)} mm${at ? ` (${at})` : ""}`);
    out.push(`LAYERTIER the wall the row reads is one number on both tiers: 36 mm about (${mm(gAt[0])}, ${mm(gAt[1])}) mm, from the felt (${mm(yMin)} mm) to ${mm(yMax)} mm; the kind's size ${glassKind.size.map((v) => mm(v)).join(" by ")} mm`);
  }
  console.log(out.join("\n"));
  for (const tier of TIERS) men[tier]!.dispose();
  delete g.__zzFoldLift; delete g.__zzFoldMove; delete g.__zzFoldMs; delete g.__zzGuard; delete g.__zzGuardOff; delete g.__zzFoldOff; delete g.__zzGrow; delete g.__zzDeep; delete g.__zzStage; delete gn.__zzNo;
}, 600_000);
