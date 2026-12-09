// SCRATCH, never committed (the lead's B4791 (3); needs mend_foldlift.py STAGE=trial FIRST=5 and stage_hook.py in
// man.ts, deep_hook.py and guard_hook.py in sip.ts). ONE print, no draw of a picture: what the standing glass's
// guard reads on the fold's step 8 that added room does not clear, and on step 12 (the first step of the idle that
// follows the fold). For each case: the mix as man.ts names it, where his left wrist stands before and after the
// guard, the row's two numbers on the pose before and after the guard, each call of the guard (stage, how deep,
// how far under the top, the push, how far it moved his wrist) and the deepest point of his arm's skin as the
// guard's first measure found it (its place from the glass's axis and from the felt, the bones that carry it).
// Needs why_hook.py too (the reading a call was made in). Each case is drawn once more with the glass's guard off,
// to read what the guard's calls leave in the pose as drawn.
// Env VARIANT (1). Env ROOMS ("0.5,6" mm over the least 62.5 on step 8). Env FAR (40): the room searched to, 1 mm steps.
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

type G = { __zzGuardOff?: boolean; __zzFoldOff?: boolean; __zzFoldRedo?: boolean; __zzFoldLift?: number[]; __zzGuard?: (r: Record<string, unknown>) => void; __zzDeep?: (r: Record<string, unknown>) => void; __zzStage?: (name: string, said?: string) => void };
const g = globalThis as unknown as G;
const gAt = placeOf("glass.Sal").at;
const glassKind = kindOf("glass");
const yMin = TABLE.feltY, yMax = TABLE.feltY + glassKind.size[1];
const TIERS = ["rough", "film"] as const;
const BAKED = [19.0, 31.5, 41.5, 63.0, 46.5, 48.0, 50.5];

/** The row's two numbers on the pose as it stands: the hand's mesh (weight 0.25 and more) to the 36 mm wall; the forearm's skin (weight over 0.01) in the glass. */
const rowNow = (man: BuiltSal): { hand: number; fore: number } => {
  man.root.updateMatrixWorld(true);
  let hand = Infinity, fore = 0;
  const v = new THREE.Vector3();
  man.body.root.traverse((o) => {
    if (!(o as THREE.SkinnedMesh).isSkinnedMesh) return;
    const sm = o as THREE.SkinnedMesh;
    const kind = sm.skeleton.bones.map((b) => (b.name === "forearm_L" ? 2 : /^(hand|index|middle|ring|little|thumb).*_L$/i.test(b.name) ? 1 : 0));
    if (!kind.some((x) => x > 0)) return;
    sm.skeleton.update();
    const pos = sm.geometry.getAttribute("position") as THREE.BufferAttribute;
    const si = sm.geometry.getAttribute("skinIndex") as THREE.BufferAttribute;
    const sw = sm.geometry.getAttribute("skinWeight") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let wH = 0, wF = 0;
      for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w <= 0) continue; const kd = kind[si.getComponent(i, j)]; if (kd === 1) wH += w; else if (kd === 2) wF += w; }
      if (wH < 0.25 && wF <= 0.01) continue;
      v.fromBufferAttribute(pos, i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      if (wH >= 0.25) {
        const dr = Math.hypot(v.x - gAt[0], v.z - gAt[1]) - 0.036;
        const dy = v.y < yMin ? yMin - v.y : v.y > yMax ? v.y - yMax : 0;
        const d = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : dr > 0 ? dr : dy > 0 ? dy : Math.max(dr, -Math.min(v.y - yMin, yMax - v.y));
        if (d < hand) hand = d;
      }
      if (wF > 0.01) {
        const inY = Math.min(v.y - yMin, yMax - v.y), inR = glassKind.size[0] / 2 - Math.hypot(v.x - gAt[0], v.z - gAt[1]);
        if (inY > 0 && inR > 0 && Math.min(inY, inR) > fore) fore = Math.min(inY, inR);
      }
    }
  });
  return { hand, fore };
};
const mm = (v: number, d = 1): string => (v * 1000).toFixed(d);

it("zz foldwhy", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const variant = Number(process.env.VARIANT ?? 1);
  const rooms = (process.env.ROOMS ?? "0.5,6").split(",").map(Number);
  const far = Number(process.env.FAR ?? 40);
  const out: string[] = [];
  out.push(`WHY the glass: axis at (${mm(gAt[0])}, ${mm(gAt[1])}) mm, felt at y ${mm(TABLE.feltY)} mm, the kind's size ${glassKind.size.map((v) => mm(v)).join(" by ")} mm; the row's wall r 36.0 mm; the guard's own cylinder is 1 mm wider and 1 mm taller than sip.ts's GLASS_OUTER_R and GLASS_TALL at each end`);
  for (const tier of TIERS) {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    const handL = man.root.getObjectByName("hand_L")!;
    const at = (): THREE.Vector3 => { man.root.updateMatrixWorld(true); return handL.getWorldPosition(new THREE.Vector3()); };
    const since = 6000;
    const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
    type Read = { lines: string[]; calls: number; at: THREE.Vector3 };
    const draw = (step: number, way: string, lifts: number[] | null, quiet = false, guardOff = false): Read => {
      g.__zzFoldOff = way === "today";
      g.__zzGuardOff = guardOff;
      if (lifts) g.__zzFoldLift = lifts.map((v) => v / 1000); else delete g.__zzFoldLift;
      g.__zzFoldRedo = true;
      man.pose("sal.action.fold.2", 0);
      const tick = since + step * k;
      world.tick = tick;
      const ended: Before = { action: "fold", variant, since, line: null, lineSince: -1 };
      Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 12
        ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null }
        : { action: "idle", variant: 0, actionSince: since + 12 * k, actionUntil: since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
      const lines: string[] = [];
      let calls = 0, phase = "the draw's start", deep: Record<string, unknown> | null = null;
      let before: THREE.Vector3 | null = null;
      g.__zzDeep = (r) => { deep = r; };
      g.__zzGuard = (r) => {
        calls++;
        if (quiet) return;
        const d = deep as null | { mesh: string; vert: number; of: number; at: number[]; glass: number[]; depth: number; underTop: number; bones: string[] };
        const dir = r.dir as number[] | undefined;
        lines.push(`    call ${calls} [after "${phase}"]: stage ${r.stage}${r.stage === 2 ? ` (the push, ${r.iters} turns, direction ${dir!.map((v) => v.toFixed(2)).join(", ")}, pole ${Number(r.pole).toFixed(2)})` : ` (the elbow's swivel alone, lift ${Number(r.lift).toFixed(3)})`}; share toward the grip ${Number(r.gripShare).toFixed(3)}; deepest ${mm(Number(r.firstIn))} mm in, ${mm(Number(r.firstTopInY))} mm under the cylinder's top; his hold from the axis x ${mm(Number(r.nearDx))} z ${mm(Number(r.nearDz))} mm; the call moved his wrist ${mm(Number(r.moved))} mm`);
        if (d) {
          const rad = Math.hypot(d.at[0]! - d.glass[0]!, d.at[2]! - d.glass[2]!);
          lines.push(`      the deepest point: mesh ${d.mesh}, point ${d.vert} of ${d.of} in its pack; ${mm(rad)} mm from the axis (by x ${mm(d.at[0]! - d.glass[0]!)}, z ${mm(d.at[2]! - d.glass[2]!)}), ${mm(d.at[1]! - TABLE.feltY)} mm over the felt; carried by ${d.bones.join(", ")}`);
        }
        deep = null;
      };
      g.__zzStage = (name, said) => {
        phase = name;
        if (quiet) return;
        if (name === "mix" && said) { phase = "the mix as drawn"; lines.push(`    the mix: ${said}`); }
        if (name === "body") {
          before = at();
          const r = rowNow(man);
          lines.push(`    before the guard: his wrist at (${mm(before.x)}, ${mm(before.y)}, ${mm(before.z)}) mm; the row's numbers on this pose: hand ${mm(r.hand)} mm from the wall, forearm ${mm(r.fore)} mm in`);
        }
        if (name === "glass" && before) {
          const a = at();
          const r = rowNow(man);
          lines.push(`    after the guard:  his wrist at (${mm(a.x)}, ${mm(a.y)}, ${mm(a.z)}) mm, moved (${mm(a.x - before.x)}, ${mm(a.y - before.y)}, ${mm(a.z - before.z)}) = ${mm(a.distanceTo(before))} mm; the row's numbers: hand ${mm(r.hand)} mm from the wall, forearm ${mm(r.fore)} mm in`);
        }
      };
      man.drawAt(world, tick, {});
      delete g.__zzStage; delete g.__zzGuard; delete g.__zzDeep;
      g.__zzFoldOff = false;
      g.__zzGuardOff = false;
      const a = at();
      if (!quiet) lines.push(`    as drawn: his wrist at (${mm(a.x)}, ${mm(a.y)}, ${mm(a.z)}) mm; calls that moved his arm: ${calls}`);
      return { lines, calls, at: a };
    };
    const say = (title: string, r: Read, off?: Read): void => {
      out.push(`WHY ${tier} ${title}`);
      out.push(...r.lines);
      if (off) out.push(`    the same drawn with the glass's guard off: his wrist at (${mm(off.at.x)}, ${mm(off.at.y)}, ${mm(off.at.z)}) mm; what the guard's calls leave in the pose as drawn: (${mm(r.at.x - off.at.x)}, ${mm(r.at.y - off.at.y)}, ${mm(r.at.z - off.at.z)}) = ${mm(r.at.distanceTo(off.at))} mm`);
    };
    // The clip alone (man.pose, no mix, no guard of the glass): the row's own read.
    for (const st of [8, 11]) {
      delete g.__zzFoldLift; g.__zzFoldRedo = true; g.__zzFoldOff = false;
      man.pose("sal.action.fold.2", st);
      const r = rowNow(man);
      const a = at();
      out.push(`WHY ${tier} the clip alone with the table (man.pose, no mix), step ${st}: his wrist at (${mm(a.x)}, ${mm(a.y)}, ${mm(a.z)}) mm; hand ${mm(r.hand)} mm from the wall, forearm ${mm(r.fore)} mm in`);
    }
    say(`step 8, the guard as today (the table off)`, draw(8, "today", null), draw(8, "today", null, true, true));
    for (const room of rooms) say(`step 8, the table with ${(62.5 + room).toFixed(1)} mm on step 8 (room ${room.toFixed(1)} mm over the least 62.5)`, draw(8, "table", BAKED.map((v, i) => (i === 3 ? 62.5 + room : v))), draw(8, "table", BAKED.map((v, i) => (i === 3 ? 62.5 + room : v)), true, true));
    const tried: string[] = [];
    let found = NaN;
    for (let room = 7; room <= far + 1e-9; room += 1) {
      const n = draw(8, "table", BAKED.map((v, i) => (i === 3 ? 62.5 + room : v)), true).calls;
      tried.push(`${room}: ${n}`);
      if (n === 0) { found = room; break; }
    }
    out.push(`WHY ${tier} step 8, the calls by room from 7 mm on in 1 mm steps (mm: calls): ${tried.join("; ")} | ${Number.isNaN(found) ? `NOT FOUND to ${far} mm` : `the first room with 0 calls: ${found} mm (lift ${(62.5 + found).toFixed(1)} mm)`}`);
    if (!Number.isNaN(found)) say(`step 8, the table with ${(62.5 + found).toFixed(1)} mm on step 8 (room ${found} mm)`, draw(8, "table", BAKED.map((v, i) => (i === 3 ? 62.5 + found : v))));
    say(`step 12 (the idle's first step after the fold), the guard as today (the table off)`, draw(12, "today", null), draw(12, "today", null, true, true));
    say(`step 12, the table as baked`, draw(12, "table", null), draw(12, "table", null, true, true));
    delete g.__zzFoldLift; g.__zzFoldRedo = true; man.pose("sal.action.fold.2", 0);
    man.dispose();
  }
  console.log(out.join("\n"));
}, 300_000);
