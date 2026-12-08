// SCRATCH, never committed: the night's state of a sip cut by idle, replayed with fields changed.
import * as THREE from "three";
import { readFileSync } from "node:fs";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
describe("idle", () => {
  it("idle", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const L = man.root.getObjectByName("hand_L")!;
    const base = JSON.parse(readFileSync(process.env.STATE ?? "/tmp/state_53640.json", "utf8")) as Record<string, any>;
    const cutAt = base.actionSince as number;
    const N = Number(process.env.N ?? 6);
    for (const mode of (process.env.MODES ?? "asis").split(",")) {
      const world = emptyWorld(config, 2);
      tableSystem.init(world, ctx);
      const p = new THREE.Vector3(), q = new THREE.Vector3(), hp = new THREE.Vector3(), hq = new THREE.Vector3();
      for (let tick = cutAt - 3 * k; tick <= cutAt + N * k; tick += k) {
        world.tick = tick;
        const st = JSON.parse(JSON.stringify(base)) as Record<string, any>;
        if (tick < cutAt) Object.assign(st, { action: "sip", variant: base.cutOf.variant, actionSince: base.cutOf.since, actionUntil: base.cutOf.since + 400, cut: false, cutOf: null, before: null, befores: [], homing: null });
        for (const m of mode.split("+")) {
          if (m === "noline") Object.assign(st, { lineId: null, lineSince: -1, lineUntil: -1, lineAtStart: null, lastLineId: null });
          if (m === "nolinepre" && tick < cutAt) Object.assign(st, { lineId: null, lineSince: 0, lineUntil: 0, lastLineId: null });
          if (m === "nolook") { delete st.lookPoint; delete st.lookAt; delete st.lookSince; delete st.lookUntil; delete st.lookFromPoint; delete st.lookFromEyes; delete st.lookFromShoulders; delete st.lookFromStand; }
          if (m === "longuntil" && tick >= cutAt) st.actionUntil = cutAt + 4000;
          if (m === "nocarried") { delete st.carried; delete st.from; }
          if (m === "bare") { for (const key of Object.keys(st)) if (!["action", "variant", "actionSince", "actionUntil", "cut", "cutOf", "before", "befores", "homing"].includes(key)) delete st[key]; }
        }
        const s = world.men.Sal as unknown as Record<string, unknown>;
        for (const key of Object.keys(s)) delete s[key];
        Object.assign(s, st);
        const shown = man.drawAt(world, tick) as unknown as { now: unknown };
        L.getWorldPosition(p); man.body.holds.L.getWorldPosition(hp);
        console.log(`ID ${mode} ${(tick - cutAt) / k} ${String(st.action)} L (${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}) ${(p.distanceTo(q) * 1000).toFixed(1)} mm hold ${(hp.distanceTo(hq) * 1000).toFixed(1)} mm ${JSON.stringify(shown.now)}`);
        q.copy(p); hq.copy(hp);
      }
    }
  }, 300000);
});
