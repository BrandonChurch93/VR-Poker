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
interface Mv { id: string; kind: string; first: number; coming: boolean; worldDone: number; lastMoved: number; touch: number; letGo: number; lands: number; alone: boolean; noSteps: boolean; gap: number; action: string }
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
    const was = new Map<string, number[]>();
    // arm inside a box drawn standing, by what the world says of the same stack
    const box = { same: { ticks: 0, over2: 0, deepest: 0, where: "" }, drawnOnly: { ticks: 0, over2: 0, deepest: 0, where: "" } };
    let worldOnly = 0; // ticks a stack of his stands in the world and is drawn elsewhere (over 1 mm away)
    let worldOnlyMost = 0;
    while (!world.game.over) {
      night.engine.step(1);
      const tick = world.tick;
      const s = world.men.Sal;
      const drawnStanding: { id: string; p: readonly number[]; q: readonly number[]; same: boolean }[] = [];
      let any = false;
      for (const t of world.things.list as Thing[]) {
        if (!t || t.kind !== "stack") continue;
        const mine = t.id.startsWith("stack.Sal.");
        const here = inPlace(t.p[0], t.p[2]);
        const d = t.data ?? {};
        const toHere = d.path === true && inPlace(Number(d.toX), Number(d.toZ));
        const fromHere = Number.isFinite(Number(d.mvFx)) && inPlace(Number(d.mvFx), Number(d.mvFz));
        if (!mine && !here && !toHere && !fromHere) continue;
        const dr = drawnOnMove(world, t, tick);
        const p = dr ? dr.p : t.p;
        const q = dr ? dr.q : t.q;
        const gap = Math.hypot(p[0] - t.p[0], p[1] - t.p[1], p[2] - t.p[2]) * 1000;
        if (typeof d.mvSeat === "string" && Number.isFinite(Number(d.mvFirst)) && (d.mvSeat === "Sal")) {
          const key = `${t.id}@${d.mvFirst}`;
          let m = moves.get(key);
          if (!m) {
            const on = stepsOnMove(world.things.list as Thing[], t);
            m = { id: t.id, kind: String(d.mvKind), first: Number(d.mvFirst), coming: toHere || inPlace(Number(d.toX), Number(d.toZ)), worldDone: -1, lastMoved: -1, touch: on ? on.steps.touch : NaN, letGo: on ? on.steps.letGo : NaN, lands: on ? landingTickOf(on.move, on.steps, config.clock.tickHz) : NaN, alone: !!on?.alone, noSteps: !on, gap: 0, action: s.action };
            moves.set(key, m);
          }
          if (m.worldDone < 0 && d.path !== true && tick > m.first) m.worldDone = tick;
          const w = was.get(key);
          if (w && Math.hypot(p[0] - w[0]!, p[1] - w[1]!, p[2] - w[2]!) > 1e-6) m.lastMoved = tick;
          was.set(key, [p[0], p[1], p[2]]);
          if (gap > m.gap) m.gap = gap;
        }
        const standsDrawn = dr ? !dr.hidden && (dr.part === "stands" || dr.part === "landed") : t.where === "table";
        const standsWorld = t.where === "table" && d.path !== true;
        if (standsDrawn && (mine || inPlace(p[0], p[2]))) {
          drawnStanding.push({ id: t.id, p, q, same: standsWorld && gap < 0.01 });
          any = true;
        }
        if (mine && standsWorld && gap > 1) {
          worldOnly++;
          if (gap > worldOnlyMost) worldOnlyMost = gap;
        }
      }
      if (!any) continue;
      man.drawAt(world, tick);
      const pts: [number, number, number][] = [];
      for (const g of groups) {
        g.mesh.skeleton.update();
        worldPoints(g, (x, y, z) => {
          if (y < 0.9 && x < 0.1 && z < 0) pts.push([x, y, z]);
        });
      }
      let deepSame = 0, deepOnly = 0, idSame = "", idOnly = "";
      for (const t of drawnStanding) {
        qInv.set(t.q[0]!, t.q[1]!, t.q[2]!, t.q[3]!).invert();
        for (const [wx, wy, wz] of pts) {
          if (Math.abs(wy - t.p[1]!) >= half[1] || Math.abs(wx - t.p[0]!) >= boundR || Math.abs(wz - t.p[2]!) >= boundR) continue;
          loc.set(wx - t.p[0]!, wy - t.p[1]!, wz - t.p[2]!).applyQuaternion(qInv);
          const ex = Math.abs(loc.x) - half[0], ey = Math.abs(loc.y) - half[1], ez = Math.abs(loc.z) - half[2];
          if (ex < 0 && ey < 0 && ez < 0) {
            const deep = -Math.max(ex, ey, ez) * 1000;
            if (t.same) { if (deep > deepSame) { deepSame = deep; idSame = t.id; } }
            else if (deep > deepOnly) { deepOnly = deep; idOnly = t.id; }
          }
        }
      }
      const where = `tick ${tick}, "${s.action}" since ${s.actionSince}`;
      for (const [b, deep, id] of [[box.same, deepSame, idSame], [box.drawnOnly, deepOnly, idOnly]] as const) {
        if (deep > 0) {
          b.ticks++;
          if (deep > 2) b.over2++;
          if (deep > b.deepest) { b.deepest = deep; b.where = `${deep.toFixed(2)} mm in ${id} at ${where}`; }
        }
      }
    }
    unreg();
    man.dispose();
    const by = new Map<string, Mv[]>();
    for (const m of moves.values()) {
      const key = `${m.kind} ${m.coming ? "to his place" : "from his place"}${m.noSteps ? " (no steps)" : m.alone ? " (alone)" : ""}`;
      by.set(key, [...(by.get(key) ?? []), m]);
    }
    const range = (xs: number[]): string => { const f = xs.filter((x) => Number.isFinite(x)); return f.length ? `${Math.min(...f)} to ${Math.max(...f)}` : "none"; };
    for (const [key, ms] of [...by].sort()) {
      const done = ms.filter((m) => m.worldDone >= 0 && m.lastMoved >= 0);
      const worst = done.slice().sort((a, b) => (b.lastMoved - b.worldDone) - (a.lastMoved - a.worldDone))[0];
      console.log(`DRAWN seed ${SEED}, ${key}: ${ms.length} stacks; the world's way in ticks (worldDone less first) ${range(done.map((m) => m.worldDone - m.first))}; touch less first ${range(done.map((m) => m.touch - m.first))}; late (drawn last moved less worldDone) ${range(done.map((m) => m.lastMoved - m.worldDone))}; part 1 (let go less worldDone) ${range(done.map((m) => m.letGo - m.worldDone))}; part 4 (last moved less let go) ${range(done.map((m) => m.lastMoved - m.letGo))}; lands less worldDone ${range(done.map((m) => m.lands - m.worldDone))}; the largest gap drawn to world ${Math.max(...ms.map((m) => m.gap)).toFixed(1)} mm${worst ? `; the latest: ${worst.id}, first ${worst.first}, worldDone ${worst.worldDone}, touch ${worst.touch}, let go ${worst.letGo}, lands ${worst.lands}, last moved ${worst.lastMoved}, during "${worst.action}"` : ""}`);
    }
    console.log(`DRAWN seed ${SEED}, his arm's points inside a box DRAWN standing that the world has standing at the same place: ${box.same.ticks} ticks, over 2 mm ${box.same.over2}, deepest ${box.same.where || "0"}`);
    console.log(`DRAWN seed ${SEED}, his arm's points inside a box DRAWN standing that the world does not have standing there (on a way in the world, or elsewhere): ${box.drawnOnly.ticks} ticks, over 2 mm ${box.drawnOnly.over2}, deepest ${box.drawnOnly.where || "0"}`);
    console.log(`DRAWN seed ${SEED}, stack-ticks a stack of his stands in the world and is drawn over 1 mm away (the clear reads a place the drawn stack is not at): ${worldOnly}, the largest ${worldOnlyMost.toFixed(1)} mm`);
    expect(moves.size).toBeGreaterThan(0);
  }, 900_000);
});
