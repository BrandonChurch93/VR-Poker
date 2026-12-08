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
it("sev", async () => {
  const man = await joinFromDisk("rough"); seatSal(man, config);
  const k = 4;
  const FIRST = { action: "deal", variant: 1, steps: 72 };
  const cutter = { action: process.env.CUTTER ?? "deal the draw", variant: Number(process.env.CVAR ?? 0), steps: Number(process.env.CSTEPS ?? 20) };
  const look = process.env.NOLOOK ? null : (process.env.LOOK ? process.env.LOOK.split(",").map(Number) : [-0.8591, 1.341, -0.0018]);
  const world = emptyWorld(config, 2);
  if (!process.env.NOGLASS) tableSystem.init(world, { config, random: createRandom(config.seed), clock: clockNumbers() } as Ctx);
  const names = (process.env.BONES ?? "hand_R,hand_L").split(",");
  const H = names.map((n) => man.root.getObjectByName(n)!);
  const P = names.map(() => new THREE.Vector3()), C = names.map(() => new THREE.Vector3());
  const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => {
    const out: Before[] = [];
    for (const st of starts) { out.push(st); if ((actionSince - st.since) / k >= 9) break; }
    return out;
  };
  const only = process.env.ONLY ? process.env.ONLY.split(":").map(Number) : null; // variant:cut
  const upto = Number(process.env.UPTO ?? 64);
  for (const variant of [0, 1, 2]) {
    const name = `sal.action.sip.${variant + 1}`;
    const row = GLASS_ROWS[name]!;
    for (let c = 1; c < Number(process.env.CMAX ?? 9); c++) {
      if (only && (only[0] !== variant || only[1] !== c)) continue;
      const sipSince = 2000, firstSince = sipSince - FIRST.steps * k, cutAt = sipSince + c * k, idleAt = cutAt + cutter.steps * k;
      const firstB: Before = { action: FIRST.action, variant: FIRST.variant, since: firstSince, line: null, lineSince: -1 };
      const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
      const cutterB: Before = { action: cutter.action, variant: cutter.variant, since: cutAt, line: null, lineSince: -1 };
      const homing = { ...sipB, cutAt };
      let has = false;
      for (let tick = cutAt - (only ? 3 : 1) * k; tick <= cutAt + upto * k; tick += k) {
        world.tick = tick;
        const s = world.men.Sal as unknown as Record<string, unknown>;
        if (tick < cutAt) Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null });
        else if (tick < idleAt) Object.assign(s, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
        else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
        if (look) s.lookPoint = [...look];
        if (only && process.env.SAY) console.log(`== after ${(tick - cutAt) / k}`);
        const shown = man.drawAt(world, tick);
        const parts: string[] = [];
        H.forEach((h, i) => {
          h.getWorldPosition(C[i]!);
          const mm = has ? C[i]!.distanceTo(P[i]!) * 1000 : 0;
          parts.push(`${names[i]} ${mm.toFixed(1)} (${C[i]!.x.toFixed(3)},${C[i]!.y.toFixed(3)},${C[i]!.z.toFixed(3)})`);
          if (!only && mm > 60) console.log(`OVER ${name} cut ${c} after ${(tick - cutAt) / k} ${names[i]} ${mm.toFixed(1)}`);
          P[i]!.copy(C[i]!);
        });
        if (only) console.log(`after ${(tick - cutAt) / k} ${shown.now.name}@${shown.now.step} ${shown.now.as} | ${parts.join(" | ")}`);
        has = true;
      }
    }
  }
}, 120000);
