// Same paired cut/plain slices as scene.sal.walkhome-cutters, focused on deal the draw.
import * as THREE from "three";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../../src/core/world";
import glassSteps from "../../src/scenes/sal/built/glass.json";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { system as tableSystem } from "../../src/scenes/table";
const BEFORES_STEPS = 9;
const man = await joinFromDisk("rough"), plain = await joinFromDisk("rough");
seatSal(man, config); seatSal(plain, config);
// Optional comparison with a checkout of the pinned production sources.
const baseRoot = process.env.SAL_COMPARE_ROOT;
const loader: typeof import("../../src/scenes/sal/built/testing") | null = baseRoot
  ? await import(pathToFileURL(resolve(baseRoot, "src/scenes/sal/built/testing.ts")).href) : null;
const base = loader ? await loader.joinFromDisk("rough") : null;
if (base) seatSal(base, config);
const witness = { right: 0, fixedLeft: 0, grip: 0, approach: 0, returning: 0, peakRight: 0, peakFixed: 0 };
const delta = (a: THREE.Object3D, b: THREE.Object3D) => {
  a.updateWorldMatrix(true, false); b.updateWorldMatrix(true, false);
  return Math.max(...a.matrixWorld.elements.map((v,i) => Math.abs(v - b.matrixWorld.elements[i]!)));
};
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
const world = emptyWorld(config, 2);
const plainWorld = emptyWorld(config, 2);
tableSystem.init(world, ctx);
tableSystem.init(plainWorld, ctx);
const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => {
  const out: Before[] = [];
  let nextBegan = actionSince;
  for (const st of starts) {
    out.push(st);
    if ((nextBegan - st.since) / k >= BEFORES_STEPS) break;
    nextBegan = st.since;
  }
  return out;
};
const first = { action: "deal", variant: 1, steps: 72 };
const failures: string[] = [];
let cases = 0;
for (const look of [false,true]) {
  const cutter = { action: "deal the draw", variant: 0, steps: 20, look: look ? [-0.8591,1.341,-0.0018] : null };
  for (const variant of [0,1,2]) {
    const name = "sal.action.sip." + (variant+1);
    const row = glassSteps.performances[name as keyof typeof glassSteps.performances];
    for (const c of [1,2,3,4,5,6,7,8,9,29,35,36]) {
      const sipSince = 2000;
      const firstSince = sipSince - first.steps * k;
      const cutAt = sipSince + c * k;
      const idleAt = cutter.steps === null ? Infinity : cutAt + cutter.steps * k;
      const firstB: Before = { action: first.action, variant: first.variant, since: firstSince, line: null, lineSince: -1 };
      const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
      const cutterB: Before = { action: cutter.action, variant: cutter.variant, since: cutAt, line: null, lineSince: -1 };
      const homing = { ...sipB, cutAt };
      const label = `${name} cut at step ${c}`;
      const prev = new THREE.Vector3(), prevPlain = new THREE.Vector3();
      for (let tick = cutAt - k; tick <= cutAt + 40*k; tick+=k) {
        world.tick = tick;
        plainWorld.tick = tick;
        const s = world.men.Sal as unknown as Record<string, unknown>;
        const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
        if (tick < cutAt) {
          const st = { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null };
          Object.assign(s, st);
          Object.assign(ps, st);
        } else if (tick < idleAt) {
          const until = cutter.steps === null ? cutAt + 4000 : idleAt;
          Object.assign(s, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
          Object.assign(ps, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: false, cutOf: null, before: null, befores: [], homing: null });
        } else {
          Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
          Object.assign(ps, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing: null });
        }
        if (cutter.look) {
          s.lookPoint = [...cutter.look];
          ps.lookPoint = [...cutter.look];
        }
        const after = (tick-cutAt)/k;
        const detail = (variant===0 && c===8 && after<=9 || variant===2 && c===35 && after>=22 && after<=29) && look;
        const out = man.drawAt(world,tick);
        if (base) {
          base.drawAt(world,tick);
          const armDelta = (side: "R" | "L") => Math.max(delta(man.body.holds[side], base.body.holds[side]),
            delta(man.root.getObjectByName("hand_"+side)!, base.root.getObjectByName("hand_"+side)!));
          const left = armDelta("L");
          witness.peakRight = Math.max(witness.peakRight, armDelta("R"));
          witness.right++;
          if (after >= 5 && after < cutter.steps) witness.grip++;
          if (c > (BEFORES_STEPS + 1) / 2 && c < BEFORES_STEPS && after > 0 && after < 5) {
            if (left > 1e-10) witness.approach++;
          } else if (c >= BEFORES_STEPS && after >= cutter.steps && after < cutter.steps + BEFORES_STEPS) {
            if (left > 1e-10) witness.returning++;
          } else {
            witness.peakFixed = Math.max(witness.peakFixed, left);
            witness.fixedLeft++;
          }
        }
        plain.drawAt(plainWorld,tick);
        const p = man.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3());
        const r = plain.root.getObjectByName("hand_L")!.getWorldPosition(new THREE.Vector3());
        const mm = prev.distanceTo(p)*1000, own = after > 0 ? prevPlain.distanceTo(r)*1000 : 0;
        if (after >= 0) {
          cases++;
          if (mm > 60 && mm - own > (c < BEFORES_STEPS ? 60 : 30))
            failures.push(`${look} ${label} +${after}: ${mm} vs ${own}`);
          if (detail || mm>60) console.log(look,name,c,after,mm.toFixed(3),own.toFixed(3),p.toArray().map(x=>Math.round(x*1000)),out.order.join(","));
        }
        prev.copy(p); prevPlain.copy(r);
      }
    }
  }
}
man.dispose(); plain.dispose();
if (base) {
  base.dispose();
  console.log("matrix comparison", witness);
  assert.equal(witness.right, 72 * 42);
  assert.equal(witness.grip, 72 * 15);
  assert.ok(witness.approach > 0 && witness.returning > 0);
  assert.ok(witness.peakRight < 1e-10 && witness.peakFixed < 1e-10);
}
console.log("paired steps", cases, "failures", failures.length);
assert.equal(cases, 2 * 3 * 12 * 41);
assert.deepEqual(failures, []);
