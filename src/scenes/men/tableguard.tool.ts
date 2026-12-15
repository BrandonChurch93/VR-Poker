// MAKES src/scenes/men/tableguard.rows.ts: the wrist's move on every step of the clips whose file takes a hand
// through the table (src/scenes/men/tableguard.ts; the lead's B8024 (4)(i), Dec 15, 2026).
//
// Run: npx tsx src/scenes/men/tableguard.tool.ts            (prints what it finds; writes nothing)
//      npx tsx src/scenes/men/tableguard.tool.ts --write    (and writes the rows)
//
// What it reads: Vince and Donnie of both tiers, seated, no reach, each clip named in GUARDED posed bare on each
// step (`pose`, the file's own). Every vertex weighted most to a joint of the hand, of both tiers together.
//
// What it finds, for each clip: a move of the wrist for each step, in the upright plane through the wrist and the
// table's middle (out from the middle and up), on a 5 mm grid, such that
//   1. every vertex of the hand, moved with the wrist, is over the table's top by CLEAR.upM where it is inside the
//      table's edge, or outside the edge by CLEAR.outM (the table as tests/men.resthands.test.ts reads it; the
//      rail's height is taken from CLEAR.railInM inside the felt's edge on);
//   2. the wrist is no further from the shoulder than CLEAR.stretchMost of the arm;
//   3. no step of the moved wrist is longer than CLEAR.stepMostM, or than the file's own step where that is longer;
//   4. the first and the last step are not moved;
// and of all such, the one with the least sum of the moves' squares and of SMOOTH times the squares of their
// changes from step to step (the hand's own way is kept as far as the table lets it). The form is exact on the
// grid (every lay-out is weighed). A clip with no such lay-out is said and not written.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { TABLE } from "../table/layout";
import { repoPath } from "../sal/built/testing";
import { seatThree, type Man, type SeatedMen } from "./nightwrists.tool";
import type { GuardRows, GuardSide } from "./tableguard";

export const GUARDED: readonly { man: Man; clip: string; side: GuardSide }[] = [
  { man: "Vince", clip: "vince.action.top-up-his-money.1", side: "R" },
  { man: "Donnie", clip: "donnie.action.top-up-his-money.1", side: "R" },
];

export const CLEAR = { upM: 0.006, outM: 0.012, railInM: 0.012, stretchMost: 0.985, stepMostM: 0.055, gridM: 0.005, outFromM: -0.1, outToM: 0.25, upFromM: -0.05, upToM: 0.28 } as const;
const SMOOTH = 1.5;

const HAND = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/;

interface StepRead { wrist: THREE.Vector3; shoulder: THREE.Vector3; armM: number; out: THREE.Vector3; verts: Float32Array /* rho, tau, y */ }

const handVerts = (root: THREE.Object3D, side: GuardSide): { s: THREE.SkinnedMesh; i: number }[] => {
  const list: { s: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < s.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      const mt = HAND.exec(s.skeleton.bones[si.getComponent(i, best)]?.name ?? "");
      if (mt && mt[3] === side) list.push({ s, i });
    }
  });
  return list;
};

type Posed = { root: THREE.Object3D; pose(name: string, step: number): void; bones: readonly THREE.Object3D[] };

const readSteps = (tiers: SeatedMen[], man: Man, clip: string, side: GuardSide): StepRead[] => {
  const out: StepRead[] = [];
  const v = new THREE.Vector3();
  const n = tiers[0]!.steps[clip]!;
  const lists = tiers.map((t) => handVerts(t.men[man].root, side));
  for (let step = 0; step < n; step++) {
    let read: StepRead | null = null;
    const all: number[] = [];
    tiers.forEach((t, ti) => {
      const m = t.men[man] as unknown as Posed;
      m.pose(clip, step);
      m.root.updateMatrixWorld(true);
      const bone = (name: string) => m.bones.find((o) => o.name === name)!;
      const wrist = bone(`hand_${side}`).getWorldPosition(new THREE.Vector3());
      if (!read) {
        const shoulder = bone(`upper_arm_${side}`).getWorldPosition(new THREE.Vector3());
        const elbow = bone(`forearm_${side}`).getWorldPosition(new THREE.Vector3());
        const outward = new THREE.Vector3(wrist.x, 0, wrist.z).normalize();
        read = { wrist, shoulder, armM: shoulder.distanceTo(elbow) + elbow.distanceTo(wrist), out: outward, verts: new Float32Array(0) };
      }
      const seen = new Set<THREE.Skeleton>();
      for (const q of lists[ti]!) {
        if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
        q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
        all.push(v.x * read.out.x + v.z * read.out.z, -v.x * read.out.z + v.z * read.out.x, v.y);
      }
    });
    read!.verts = Float32Array.from(all);
    out.push(read!);
  }
  return out;
};

/** The top of the table under a point `r` from its middle, for the guard: the rail's from a little inside the felt's edge. */
const topAt = (r: number): number => (r >= TABLE.feltRadius - CLEAR.railInM ? TABLE.feltY + TABLE.railRise : TABLE.feltY);

/** The least `up` with which a hand moved `outM` out is clear, or -Infinity where all of it is outside the edge. */
const leastUp = (s: StepRead, outM: number): number => {
  let least = -Infinity;
  for (let i = 0; i < s.verts.length; i += 3) {
    const r = Math.hypot(s.verts[i]! + outM, s.verts[i + 1]!);
    if (r >= TABLE.radius + CLEAR.outM) continue;
    const need = topAt(r) + CLEAR.upM - s.verts[i + 2]!;
    if (need > least) least = need;
  }
  return least;
};

export interface Planned { clip: string; side: GuardSide; ok: boolean; stepMostM: number; moves: THREE.Vector3[]; longestStepM: number; fileLongestStepM: number }

export const plan = (steps: StepRead[], clip: string, side: GuardSide, stepMostM: number = CLEAR.stepMostM): Planned => {
  const g = CLEAR.gridM;
  const na = Math.round((CLEAR.outToM - CLEAR.outFromM) / g) + 1, nb = Math.round((CLEAR.upToM - CLEAR.upFromM) / g) + 1;
  const aOf = (i: number) => CLEAR.outFromM + i * g, bOf = (j: number) => CLEAR.upFromM + j * g;
  const n = steps.length, S = na * nb;
  const zero = Math.round(-CLEAR.outFromM / g) * nb + Math.round(-CLEAR.upFromM / g);
  // which states a step may stand in, and where its wrist is in each
  const may: Uint8Array[] = [], wx: Float32Array[] = [], wy: Float32Array[] = [], wz: Float32Array[] = [];
  for (let k = 0; k < n; k++) {
    const s = steps[k]!;
    const m = new Uint8Array(S), x = new Float32Array(S), y = new Float32Array(S), z = new Float32Array(S);
    for (let i = 0; i < na; i++) {
      const a = aOf(i);
      const least = k === 0 || k === n - 1 ? 0 : leastUp(s, a);
      for (let j = 0; j < nb; j++) {
        const b = bOf(j), id = i * nb + j;
        x[id] = s.wrist.x + s.out.x * a; y[id] = s.wrist.y + b; z[id] = s.wrist.z + s.out.z * a;
        if (k === 0 || k === n - 1) { m[id] = id === zero ? 1 : 0; continue; }
        if (b < least) continue;
        if (Math.hypot(x[id]! - s.shoulder.x, y[id]! - s.shoulder.y, z[id]! - s.shoulder.z) > s.armM * CLEAR.stretchMost) continue;
        m[id] = 1;
      }
    }
    may.push(m); wx.push(x); wy.push(y); wz.push(z);
  }
  let cost = new Float64Array(S).fill(Infinity);
  cost[zero] = 0;
  const back: Int32Array[] = [];
  let fileLongest = 0;
  const win = Math.ceil(0.13 / g);
  for (let k = 1; k < n; k++) {
    const own = steps[k]!.wrist.distanceTo(steps[k - 1]!.wrist);
    fileLongest = Math.max(fileLongest, own);
    const most = Math.max(stepMostM, own + 1e-6), most2 = most * most;
    const next = new Float64Array(S).fill(Infinity), from = new Int32Array(S).fill(-1);
    const m = may[k]!, x1 = wx[k]!, y1 = wy[k]!, z1 = wz[k]!, x0 = wx[k - 1]!, y0 = wy[k - 1]!, z0 = wz[k - 1]!;
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
      const id = i * nb + j;
      if (!m[id]) continue;
      const a = aOf(i), b = bOf(j);
      let best = Infinity, bestFrom = -1;
      for (let i0 = Math.max(0, i - win); i0 <= Math.min(na - 1, i + win); i0++) for (let j0 = Math.max(0, j - win); j0 <= Math.min(nb - 1, j + win); j0++) {
        const id0 = i0 * nb + j0, c0 = cost[id0]!;
        if (c0 === Infinity) continue;
        const dx = x1[id]! - x0[id0]!, dy = y1[id]! - y0[id0]!, dz = z1[id]! - z0[id0]!;
        if (dx * dx + dy * dy + dz * dz > most2) continue;
        const da = a - aOf(i0), db = b - bOf(j0);
        const c = c0 + SMOOTH * (da * da + db * db);
        if (c < best) { best = c; bestFrom = id0; }
      }
      if (bestFrom < 0) continue;
      next[id] = best + a * a + b * b;
      from[id] = bestFrom;
    }
    cost = next;
    back.push(from);
  }
  const moves: THREE.Vector3[] = [];
  if (cost[zero] === Infinity) return { clip, side, ok: false, stepMostM, moves, longestStepM: 0, fileLongestStepM: fileLongest };
  let id = zero;
  const ids: number[] = [id];
  for (let k = n - 1; k >= 1; k--) { id = back[k - 1]![id]!; ids.unshift(id); }
  let longest = 0;
  for (let k = 0; k < n; k++) {
    const a = aOf(Math.floor(ids[k]! / nb)), b = bOf(ids[k]! % nb);
    moves.push(new THREE.Vector3(steps[k]!.out.x * a, b, steps[k]!.out.z * a));
    if (k > 0) longest = Math.max(longest, Math.hypot(wx[k]![ids[k]!]! - wx[k - 1]![ids[k - 1]!]!, wy[k]![ids[k]!]! - wy[k - 1]![ids[k - 1]!]!, wz[k]![ids[k]!]! - wz[k - 1]![ids[k - 1]!]!));
  }
  return { clip, side, ok: true, stepMostM, moves, longestStepM: longest, fileLongestStepM: fileLongest };
};

const main = async (): Promise<void> => {
  const write = process.argv.includes("--write");
  const tiers = [await seatThree("rough", false), await seatThree("film", false)];
  const rows: Record<string, { side: GuardSide; steps: [number, number, number][] }> = {};
  const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
  for (const g of GUARDED) {
    const steps = readSteps(tiers, g.man, g.clip, g.side);
    let p = plan(steps, g.clip, g.side);
    for (let most = CLEAR.stepMostM + 0.005; !p.ok && most <= 0.0601; most += 0.005) p = plan(steps, g.clip, g.side, most);
    if (!p.ok) { console.log(`${g.clip}: NO LAY-OUT with a wrist step of 60 mm or less. Not written.`); continue; }
    console.log(`${g.clip} ${g.side}: ${steps.length} steps, ${steps[0]!.verts.length / 3} hand points of both tiers; the moved wrist's longest step ${(p.longestStepM * 1000).toFixed(1)} mm (the file's own ${(p.fileLongestStepM * 1000).toFixed(1)} mm; the most allowed ${(p.stepMostM * 1000).toFixed(0)} mm)`);
    const inv = tiers[0]!.men[g.man].root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const out: [number, number, number][] = [];
    p.moves.forEach((m, k) => {
      const s = steps[k]!;
      console.log(`  step ${String(k).padStart(2)}: out ${(m.x * s.out.x + m.z * s.out.z) * 1000 >= 0 ? "+" : ""}${((m.x * s.out.x + m.z * s.out.z) * 1000).toFixed(0)} mm, up ${m.y >= 0 ? "+" : ""}${(m.y * 1000).toFixed(0)} mm`);
      const l = m.clone().applyQuaternion(inv);
      out.push([r6(l.x), r6(l.y), r6(l.z)]);
    });
    rows[g.clip] = { side: g.side, steps: out };
  }
  if (write) {
    const file = repoPath("src", "scenes", "men", "tableguard.rows.ts");
    const body = Object.entries(rows).map(([clip, r]) => `  ${JSON.stringify(clip)}: { side: ${JSON.stringify(r.side)}, steps: [${r.steps.map((s) => `[${s.join(", ")}]`).join(", ")}] },`).join("\n");
    writeFileSync(file, `// Made by \`npx tsx src/scenes/men/tableguard.tool.ts --write\`. Do not edit by hand.\n// By clip: the wrist's move on each step, in the man's own frame, metres (src/scenes/men/tableguard.ts).\nimport type { GuardRows } from "./tableguard";\n\nexport const TABLE_GUARD_ROWS: GuardRows = {\n${body}\n};\n`);
    console.log(`written: ${file}`);
  }
  for (const t of tiers) t.leave();
};

if (process.argv[1] && process.argv[1].endsWith("tableguard.tool.ts")) void main();
