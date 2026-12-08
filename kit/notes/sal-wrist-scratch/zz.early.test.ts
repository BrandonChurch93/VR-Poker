import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const CUTTERS: readonly { action: string; variant: number; steps: number | null; look?: readonly [number, number, number] }[] = [
  { action: "call for the cards", variant: 0, steps: 13 },
  { action: "deal the draw", variant: 0, steps: 20 },
  { action: "ante", variant: 2, steps: 13 },
  { action: "look at his cards", variant: 1, steps: 20 },
  { action: "idle", variant: 0, steps: null },
  { action: "shuffle", variant: 0, steps: 60 },
  { action: "deal the draw", variant: 0, steps: 20, look: [-0.8591, 1.341, -0.0018] },
];
it("early", async () => {
  const man = await joinFromDisk("rough"); seatSal(man, config);
  const plainMan = await joinFromDisk("rough"); seatSal(plainMan, config);
  const k = 4;
  const FIRST = { action: "deal", variant: 1, steps: 72 };
  const CMIN = Number(process.env.CMIN ?? 1), CMAX = Number(process.env.CMAX ?? 9);
  const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => {
    const out: Before[] = [];
    for (const st of starts) { out.push(st); if ((actionSince - st.since) / k >= 9) break; }
    return out;
  };
  let total = 0;
  CUTTERS.forEach((cutter, ci) => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2), plainWorld = emptyWorld(config, 2);
    tableSystem.init(world, ctx); tableSystem.init(plainWorld, ctx);
    const hands = { R: man.root.getObjectByName("hand_R")!, L: man.root.getObjectByName("hand_L")! };
    const plainHands = { R: plainMan.root.getObjectByName("hand_R")!, L: plainMan.root.getObjectByName("hand_L")! };
    const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() }, prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
    const pc = { R: new THREE.Vector3(), L: new THREE.Vector3() }, pp = { R: new THREE.Vector3(), L: new THREE.Vector3() };
    const points = new Set<string>();
    let worst = "", worstEx = -1e9, near = "", nearEx = -1e9;
    for (const variant of [0, 1, 2]) {
      const name = `sal.action.sip.${variant + 1}`;
      const row = GLASS_ROWS[name]!;
      for (let c = CMIN; c < CMAX; c++) {
        const sipSince = 2000, firstSince = sipSince - FIRST.steps * k, cutAt = sipSince + c * k;
        const idleAt = cutter.steps === null ? Infinity : cutAt + cutter.steps * k;
        const firstB: Before = { action: FIRST.action, variant: FIRST.variant, since: firstSince, line: null, lineSince: -1 };
        const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
        const cutterB: Before = { action: cutter.action, variant: cutter.variant, since: cutAt, line: null, lineSince: -1 };
        const homing = { ...sipB, cutAt };
        let has = false;
        for (let tick = cutAt - k; tick <= cutAt + 64 * k; tick += k) {
          world.tick = tick; plainWorld.tick = tick;
          const s = world.men.Sal as unknown as Record<string, unknown>, ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
          if (tick < cutAt) {
            const st = { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null };
            Object.assign(s, st); Object.assign(ps, st);
          } else if (tick < idleAt) {
            const until = cutter.steps === null ? cutAt + 4000 : idleAt;
            Object.assign(s, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
            Object.assign(ps, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: false, cutOf: null, before: null, befores: [], homing: null });
          } else {
            Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
            Object.assign(ps, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing: null });
          }
          if (cutter.look) { s.lookPoint = [...cutter.look]; ps.lookPoint = [...cutter.look]; }
          man.drawAt(world, tick); plainMan.drawAt(plainWorld, tick);
          for (const h of ["R", "L"] as const) {
            hands[h].getWorldPosition(cur[h]); plainHands[h].getWorldPosition(pc[h]);
            if (has) {
              const mm = cur[h].distanceTo(prev[h]) * 1000;
              const own = tick > cutAt ? pc[h].distanceTo(pp[h]) * 1000 : 0;
              const say = `${name} cut ${c} hand_${h} ${mm.toFixed(1)} (own ${own.toFixed(1)}) after ${(tick - cutAt) / k}`;
              if (mm > 60 && mm > own + 60) { points.add(`${name} cut ${c}`); console.log(`OVER c${ci} ${say}`); if (mm - own > worstEx) { worstEx = mm - own; worst = say; } }
              if (mm > 60 && mm - own > nearEx) { nearEx = mm - own; near = say; }
            }
            prev[h].copy(cur[h]); pp[h].copy(pc[h]);
          }
          has = true;
        }
      }
    }
    total += points.size;
    console.log(`EARLY c${ci} "${cutter.action}"${cutter.look ? " look" : ""}: ${points.size} points; worst ${worst}; nearest ${near} (excess ${nearEx.toFixed(1)})`);
  });
  console.log(`EARLY TOTAL ${total}`);
}, 300000);
