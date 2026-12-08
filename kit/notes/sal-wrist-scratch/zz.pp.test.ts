import * as THREE from "three";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
describe("pp", () => {
  it("pp", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const L = man.root.getObjectByName("hand_L")!, R = man.root.getObjectByName("hand_R")!;
    const [fa, fv, fs] = (process.env.FIRSTA ?? "show his cards:0:18").split(":");
    const FIRST = { action: fa!, variant: Number(fv), steps: Number(fs) };
    const [ca, cv, cl] = (process.env.CUTTER ?? "push the pot:0:34").split(":");
    const len = Number(cl);
    const N = Number(process.env.N ?? 14);
    for (const spec of (process.env.CASES ?? "2:4").split(",")) {
      const [vs, cs] = spec.split(":"); const variant = Number(vs), c = Number(cs);
      for (const mode of (process.env.MODES ?? "cut,plain").split(",")) {
        const world = emptyWorld(config, 2);
        tableSystem.init(world, ctx);
        if (mode === "noglass") { const g = world.things.list.find((t) => t.id === "glass.Sal")!; (g as unknown as { where: string }).where = "gone"; }
        if (process.env.TRACE) for (const t of world.things.list) if (t.where === "table" && (t.kind === "stack" || t.kind === "roll" || t.kind === "bill") && t.p[2] < 0) console.log(`MONEY ${t.id} ${t.kind} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`);
        const sipSince = 2000, firstSince = sipSince - FIRST.steps * k, cutAt = sipSince + c * k, idleAt = cutAt + len * k;
        const firstB: Before = { action: FIRST.action, variant: FIRST.variant, since: firstSince, line: null, lineSince: -1 };
        const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
        const cutterB: Before = { action: ca!, variant: Number(cv), since: cutAt, line: null, lineSince: -1 };
        const homing = { ...sipB, cutAt };
        const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => { const out: Before[] = []; let nb = actionSince; for (const st of starts) { out.push(st); if ((nb - st.since) / k >= 9) break; nb = st.since; } return out; };
        const p = new THREE.Vector3(), q = new THREE.Vector3(), pr = new THREE.Vector3(), qr = new THREE.Vector3();
        for (let tick = cutAt - 2 * k; tick <= cutAt + N * k; tick += k) {
          world.tick = tick;
          const s = world.men.Sal as unknown as Record<string, unknown>;
          if (tick < cutAt) Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + 400, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null });
          else if (tick < idleAt) {
            if (mode === "cut" || mode === "noglass") Object.assign(s, { action: ca, variant: Number(cv), actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
            else if (mode === "nohoming") Object.assign(s, { action: ca, variant: Number(cv), actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing: null });
            else if (mode === "nofirst") Object.assign(s, { action: ca, variant: Number(cv), actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: [sipB], homing });
            else if (mode === "overfirst") Object.assign(s, { action: ca, variant: Number(cv), actionSince: cutAt, actionUntil: idleAt, cut: false, cutOf: null, before: firstB, befores: [firstB], homing: null });
            else Object.assign(s, { action: ca, variant: Number(cv), actionSince: cutAt, actionUntil: idleAt, cut: false, cutOf: null, before: null, befores: [], homing: null });
          } else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: mode === "cut" || mode === "noglass" ? beforesOf([cutterB, sipB, firstB], idleAt) : [cutterB], homing: mode === "cut" || mode === "noglass" ? homing : null });
          (globalThis as { __salDbg?: boolean }).__salDbg = true;
          const trace: string[] = []; if (process.env.TRACE) (globalThis as { __salTrace?: string[] }).__salTrace = trace;
          const shown = man.drawAt(world, tick) as unknown;
          (globalThis as { __salTrace?: string[] }).__salTrace = undefined;
          for (const t of trace) console.log(`   TR ${(tick - cutAt) / k}: ${t}`);
          (globalThis as { __salDbg?: boolean }).__salDbg = false;
          L.getWorldPosition(p); R.getWorldPosition(pr);
          console.log(`PP sip.${variant + 1}@${c} ${mode} ${(tick - cutAt) / k} after cut ${String(s.action)} L (${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}) ${(p.distanceTo(q) * 1000).toFixed(1)} mm | R (${pr.x.toFixed(3)},${pr.y.toFixed(3)},${pr.z.toFixed(3)}) ${(pr.distanceTo(qr) * 1000).toFixed(1)} mm | ${JSON.stringify((shown as { now: unknown }).now)}`);
          q.copy(p); qr.copy(pr);
        }
      }
    }
  }, 300000);
});
