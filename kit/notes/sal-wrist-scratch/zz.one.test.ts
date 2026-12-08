import * as THREE from "three";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
describe("one", () => {
  it("one", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    const variant = Number(process.env.V ?? 1), c = Number(process.env.C ?? 3), len = Number(process.env.LEN ?? 6);
    const FIRST = { action: "deal", variant: 1, steps: 72 };
    const sipSince = 2000, firstSince = sipSince - FIRST.steps * k, cutAt = sipSince + c * k, idleAt = cutAt + len * k;
    const firstB: Before = { action: FIRST.action, variant: FIRST.variant, since: firstSince, line: null, lineSince: -1 };
    const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
    const cutterB: Before = { action: "call the ante", variant: 0, since: cutAt, line: null, lineSince: -1 };
    const homing = { ...sipB, cutAt };
    const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => { const out: Before[] = []; for (const st of starts) { out.push(st); if ((actionSince - st.since) / k >= 9) break; } return out; };
    const L = man.root.getObjectByName("hand_L")!; const p = new THREE.Vector3(), q = new THREE.Vector3();
    for (let tick = cutAt - 2 * k; tick <= cutAt + 12 * k; tick += k) {
      world.tick = tick;
      const s = world.men.Sal as unknown as Record<string, unknown>;
      if (tick < cutAt) Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + 400, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null });
      else if (tick < idleAt) Object.assign(s, { action: "call the ante", variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
      else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
      (globalThis as { __salDbg?: boolean }).__salDbg = true;
      man.drawAt(world, tick);
      (globalThis as { __salDbg?: boolean }).__salDbg = false;
      L.getWorldPosition(p);
      console.log(`ONE tick ${tick} (${(tick - cutAt) / k} after cut) ${s.action} L (${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}) step ${(p.distanceTo(q) * 1000).toFixed(1)} mm befores ${(s.befores as Before[]).map((b) => b.action).join(",")}`);
      q.copy(p);
    }
  }, 120000);
});
