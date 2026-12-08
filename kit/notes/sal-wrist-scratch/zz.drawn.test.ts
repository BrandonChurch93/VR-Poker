import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { landingTickOf } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

interface ArmPoints { mesh: THREE.SkinnedMesh; count: number; pos: Float32Array; idx: Uint16Array; wt: Float32Array }
/** The 17 bones of B1344 (3) (src/scenes/sal/built/sip.ts, RIGHT_ARM_PROP_BONES): his right forearm (the cuff rides it) and his right hand. */
const RIGHT_ARM_BONES: ReadonlySet<string> = new Set(["forearm_R", "hand_R", ...["index", "little", "middle", "ring", "thumb"].flatMap((f) => [1, 2, 3].map((n) => `${f}_${n}_R`))]);
/** Every point of a skinned mesh under `root` that one of those bones carries with a weight over 0.01 (as tests/scene.sal.sip-glass picks them). */
const armPoints = (root: THREE.Object3D): ArmPoints[] => {
  const groups: ArmPoints[] = [];
  const p = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !m.skeleton) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight"), gp = m.geometry.getAttribute("position");
    if (!si || !sw || !gp) return;
    const picked: number[] = [];
    for (let i = 0; i < si.count; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) if (RIGHT_ARM_BONES.has(m.skeleton.bones[si.getComponent(i, j)]?.name ?? "")) sum += sw.getComponent(i, j);
      if (sum > 0.01) picked.push(i);
    }
    if (picked.length === 0) return;
    const n = picked.length;
    const pos = new Float32Array(n * 3), idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const vi = picked[v]!;
      p.fromBufferAttribute(gp, vi).applyMatrix4(m.bindMatrix);
      pos[v * 3] = p.x;
      pos[v * 3 + 1] = p.y;
      pos[v * 3 + 2] = p.z;
      for (let j = 0; j < 4; j++) {
        idx[v * 4 + j] = si.getComponent(vi, j);
        wt[v * 4 + j] = sw.getComponent(vi, j);
      }
    }
    groups.push({ mesh: m, count: n, pos, idx, wt });
  });
  return groups;
};
const _skin = new THREE.Matrix4(), _pt = new THREE.Vector3();
/** Each of those points in the room, as the skin is drawn: matrixWorld * bindMatrixInverse * (the bones' weighted sum on the bound point). The skeleton is updated by the caller. */
const worldPoints = (g: ArmPoints, each: (x: number, y: number, z: number) => void): void => {
  const bm = g.mesh.skeleton.boneMatrices!;
  _skin.multiplyMatrices(g.mesh.matrixWorld, g.mesh.bindMatrixInverse);
  for (let v = 0; v < g.count; v++) {
    const bx = g.pos[v * 3]!, by = g.pos[v * 3 + 1]!, bz = g.pos[v * 3 + 2]!;
    let sx = 0, sy = 0, sz = 0;
    for (let j = 0; j < 4; j++) {
      const w = g.wt[v * 4 + j]!;
      if (w === 0) continue;
      const o = g.idx[v * 4 + j]! * 16;
      sx += w * (bm[o]! * bx + bm[o + 4]! * by + bm[o + 8]! * bz + bm[o + 12]!);
      sy += w * (bm[o + 1]! * bx + bm[o + 5]! * by + bm[o + 9]! * bz + bm[o + 13]!);
      sz += w * (bm[o + 2]! * bx + bm[o + 6]! * by + bm[o + 10]! * bz + bm[o + 14]!);
    }
    _pt.set(sx, sy, sz).applyMatrix4(_skin);
    each(_pt.x, _pt.y, _pt.z);
  }
};


const SEED = Number(process.env.ZZ_SEED ?? 2);
const inPlace = (x: number, z: number): boolean => x >= -0.45 && x <= -0.04 && z >= -0.46 && z <= -0.12;
interface Mv { id: string; kind: string; first: number; coming: boolean; worldDone: number; known: number; touch: number; letGo: number; lands: number; how: string; gap: number; ps: number[][]; t0: number; drawnDone: number; done: boolean }
interface Box { ticks: number; over2: number; deepest: number; where: string }
const newBox = (): Box => ({ ticks: 0, over2: 0, deepest: 0, where: "" });
describe("scratch: Sal's stacks as the table draws them", () => {
  it(`seed ${SEED}`, async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const unreg = registerSalHandSteps(man, config);
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const groups = armPoints(man.root);
    const half = kindOf("stack").size.map((v) => v / 2) as [number, number, number];
    const boundR = Math.hypot(half[0], half[2]);
    const qInv = new THREE.Quaternion(), loc = new THREE.Vector3();
    const moves = new Map<string, Mv>();
    // boxes his arm's points are read against, by what is drawn and what the world says
    const boxes: Record<string, Box> = {
      "A. drawn standing where the world has it standing, his own (stack.Sal.*)": newBox(),
      "B. drawn standing where the world has it standing, won (another man's id)": newBox(),
      "C. drawn standing in his place, the world has it on a way or elsewhere (the clear does not read it standing)": newBox(),
      "D. the world has it standing in his place, drawn elsewhere or not yet (my rows count it, no one sees it)": newBox(),
      "E. drawn going alone (let go, on its way), any place": newBox(),
    };
    while (!world.game.over) {
      night.engine.step(1);
      const tick = world.tick;
      const s = world.men.Sal;
      const read: { id: string; p: readonly number[]; q: readonly number[]; box: string }[] = [];
      for (const t of world.things.list as Thing[]) {
        if (!t || t.kind !== "stack") continue;
        const mine = t.id.startsWith("stack.Sal.");
        const d = t.data ?? {};
        const bySal = d.mvSeat === "Sal";
        const dr = drawnOnMove(world, t, tick);
        const p = dr ? dr.p : t.p;
        const q = dr ? dr.q : t.q;
        const hereW = inPlace(t.p[0], t.p[2]);
        const hereD = inPlace(p[0], p[2]);
        if (!mine && !bySal && !hereW && !hereD) continue;
        const gap = Math.hypot(p[0] - t.p[0], p[1] - t.p[1], p[2] - t.p[2]) * 1000;
        if (bySal && Number.isFinite(Number(d.mvFirst))) {
          const key = `${t.id}@${d.mvFirst}`;
          let m = moves.get(key);
          if (!m) {
            m = { id: t.id, kind: String(d.mvKind), first: Number(d.mvFirst), coming: false, worldDone: -1, known: NaN, touch: NaN, letGo: NaN, lands: NaN, how: "no steps", gap: 0, ps: [], t0: tick, drawnDone: -1, done: false };
            moves.set(key, m);
          }
          if (!m.done) {
            if (m.worldDone < 0 && d.path !== true && tick > m.first) m.worldDone = tick;
            const on = stepsOnMove(world.things.list as Thing[], t);
            if (on) {
              m.how = on.alone ? "alone" : "hand";
              m.touch = on.steps.touch; m.letGo = on.steps.letGo; m.lands = landingTickOf(on.move, on.steps, config.clock.tickHz);
            }
            if (Number.isFinite(Number(d.mvKnown))) m.known = Number(d.mvKnown);
            m.ps.push([p[0], p[1], p[2]]);
            if (gap > m.gap) m.gap = gap;
            if (m.worldDone >= 0 && dr === null) {
              // the drawn stack is where the world has it, at rest: the move is over
              m.done = true;
              m.coming = inPlace(t.p[0], t.p[2]);
              const end = m.ps[m.ps.length - 1]!;
              let last = -1;
              for (let i = 0; i < m.ps.length; i++) if (Math.hypot(m.ps[i]![0]! - end[0]!, m.ps[i]![1]! - end[1]!, m.ps[i]![2]! - end[2]!) > 1e-5) last = i;
              m.drawnDone = m.t0 + last + 1;
              m.ps = [];
            }
          }
        }
        const part = dr ? (dr.hidden ? "hidden" : dr.part) : t.where === "table" && d.path !== true ? "rest" : "world";
        const standsDrawn = part === "stands" || part === "landed" || part === "rest";
        const standsWorld = t.where === "table" && d.path !== true;
        if (standsDrawn && hereD) read.push({ id: t.id, p, q, box: standsWorld && gap < 0.01 ? (mine ? "A" : "B") : "C" });
        if (standsWorld && hereW && gap >= 0.01) read.push({ id: t.id, p: t.p, q: t.q, box: "D" });
        if (part === "goes") read.push({ id: t.id, p, q, box: "E" });
      }
      if (read.length === 0) continue;
      man.drawAt(world, tick);
      const pts: [number, number, number][] = [];
      for (const g of groups) {
        g.mesh.skeleton.update();
        worldPoints(g, (x, y, z) => {
          if (y < 0.9) pts.push([x, y, z]);
        });
      }
      const deep: Record<string, { mm: number; id: string }> = {};
      for (const t of read) {
        qInv.set(t.q[0]!, t.q[1]!, t.q[2]!, t.q[3]!).invert();
        for (const [wx, wy, wz] of pts) {
          if (Math.abs(wy - t.p[1]!) >= half[1] || Math.abs(wx - t.p[0]!) >= boundR || Math.abs(wz - t.p[2]!) >= boundR) continue;
          loc.set(wx - t.p[0]!, wy - t.p[1]!, wz - t.p[2]!).applyQuaternion(qInv);
          const ex = Math.abs(loc.x) - half[0], ey = Math.abs(loc.y) - half[1], ez = Math.abs(loc.z) - half[2];
          if (ex < 0 && ey < 0 && ez < 0) {
            const mm = -Math.max(ex, ey, ez) * 1000;
            if (!deep[t.box] || mm > deep[t.box]!.mm) deep[t.box] = { mm, id: t.id };
          }
        }
      }
      for (const name of Object.keys(boxes)) {
        const dd = deep[name[0]!];
        if (!dd) continue;
        const b = boxes[name]!;
        b.ticks++;
        if (dd.mm > 2) b.over2++;
        if (dd.mm > b.deepest) { b.deepest = dd.mm; b.where = `${dd.mm.toFixed(2)} mm in ${dd.id} at tick ${tick}, "${s.action}" since ${s.actionSince}`; }
      }
    }
    unreg();
    man.dispose();
    const by = new Map<string, Mv[]>();
    for (const m of moves.values()) {
      if (!m.done) continue;
      const key = `${m.kind} ${m.coming ? "to his place" : "from his place"}, ${m.how}`;
      by.set(key, [...(by.get(key) ?? []), m]);
    }
    const range = (xs: number[]): string => { const f = xs.filter((x) => Number.isFinite(x) && Math.abs(x) < 1e9); return f.length ? `${Math.min(...f)} to ${Math.max(...f)}` : "none"; };
    for (const [key, ms] of [...by].sort()) {
      const worst = ms.slice().sort((a, b) => (b.drawnDone - b.worldDone) - (a.drawnDone - a.worldDone))[0]!;
      console.log(`DRAWN2 seed ${SEED}, ${key}: ${ms.length} stacks; world's way ${range(ms.map((m) => m.worldDone - m.first))} ticks; his action written ${range(ms.map((m) => m.known - m.first))} after first; touch less first ${range(ms.map((m) => m.touch - m.first))}; LATE (drawn at rest less worldDone) ${range(ms.map((m) => m.drawnDone - m.worldDone))}; part 1 (let go less worldDone) ${range(ms.map((m) => m.letGo - m.worldDone))}; part 4 (drawn at rest less let go) ${range(ms.map((m) => m.drawnDone - m.letGo))}; largest gap drawn to world ${Math.max(...ms.map((m) => m.gap)).toFixed(1)} mm; the latest: ${worst.id}, first ${worst.first}, worldDone ${worst.worldDone}, known ${worst.known}, touch ${worst.touch}, let go ${worst.letGo}, lands ${worst.lands}, drawn at rest ${worst.drawnDone}`);
    }
    console.log(`DRAWN2 seed ${SEED}, moves not over at the night's end: ${[...moves.values()].filter((m) => !m.done).length} of ${moves.size}`);
    for (const [name, b] of Object.entries(boxes)) console.log(`DRAWN2 seed ${SEED}, arm inside ${name}: ${b.ticks} ticks, over 2 mm ${b.over2}, deepest ${b.where || "0"}`);
    expect(moves.size).toBeGreaterThan(0);
  }, 900_000);
});
