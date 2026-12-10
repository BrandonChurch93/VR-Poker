// PROBE of the men's builder (the lead's B5516 (2)): what the drawer mixes on the steps of the cuts row 1 of
// tests/scene.sal.idle-sipcut still reads over the bar with the mend 20df2b6b. No file of the line is changed.
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const CASES: { action: string; variant: number; steps: number; idle: number; sip: number; cut: number }[] = JSON.parse(process.env.SW_CASES ?? "[]");
const OUT = process.env.SW_OUT ?? "/tmp/sipwhy.json";
const FROM = Number(process.env.SW_FROM ?? -2);
const TO = Number(process.env.SW_TO ?? 9);
const BONES = (process.env.SW_BONES ?? "hand_L,hand_R,lowerarm_L,upperarm_L,clavicle_L,spine_03").split(",");

describe("probe: the mix on the steps of a cut", () => {
  let man: BuiltSal | null = null;
  beforeAll(async () => {
    man = await joinFromDisk("rough");
    seatSal(man, config);
  });
  afterAll(() => man?.dispose());
  it("reads", () => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    const names = BONES.filter((b) => man!.root.getObjectByName(b));
    const objs = names.map((b) => man!.root.getObjectByName(b)!);
    const holds = { "hold L": man!.body.holds.L as unknown as THREE.Object3D, "hold R": man!.body.holds.R as unknown as THREE.Object3D };
    const out: unknown[] = [];
    const since = 2000;
    for (const c of CASES) {
      const idleAt = since + c.steps * k;
      const sipAt = idleAt + c.idle * k;
      const cutAt = sipAt + c.cut * k;
      const endedB: Before = { action: c.action, variant: c.variant, since, line: null, lineSince: -1 };
      const idleB: Before = { action: "idle", variant: 0, since: idleAt, line: null, lineSince: -1 };
      const sipB: Before = { action: "sip", variant: c.sip, since: sipAt, line: null, lineSince: -1 };
      const rows: unknown[] = [];
      const prev = new Map<string, THREE.Vector3>();
      const prevQ = new Map<string, THREE.Quaternion>();
      for (let tick = cutAt + FROM * k; tick <= cutAt + TO * k; tick += k) {
        world.tick = tick;
        const s = world.men.Sal as unknown as Record<string, unknown>;
        if (tick < sipAt) Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: endedB, befores: [endedB], homing: null });
        else if (tick < cutAt) Object.assign(s, { action: "sip", variant: c.sip, actionSince: sipAt, actionUntil: sipAt + 4000, cut: false, cutOf: null, before: idleB, befores: [idleB, endedB], homing: null });
        else Object.assign(s, { action: "idle", variant: 0, actionSince: cutAt, actionUntil: cutAt + 4000, cut: true, cutOf: sipB, before: sipB, befores: [sipB, idleB, endedB], homing: { ...sipB, cutAt } });
        (globalThis as unknown as { __sw?: Record<string, unknown> }).__sw = {};
        const shown = man!.drawAt(world, tick, process.env.SW_FULL ? { sipGuardByShare: false } : undefined);
        const sw = (globalThis as unknown as { __sw?: Record<string, unknown> }).__sw ?? {};
        const stage: Record<string, unknown> = { guard: sw.guard };
        {
          const names2 = ["atAction", "beforeBody", "beforeGlass", "afterGlass", "afterMoney", "end"];
          for (let i = 1; i < names2.length; i++) {
            const a = sw[names2[i - 1]!] as (number[] | null)[] | undefined;
            const b = sw[names2[i]!] as (number[] | null)[] | undefined;
            if (!a || !b) continue;
            stage[`${names2[i - 1]}>${names2[i]}`] = [0, 1].map((h) => (a[h] && b[h] ? Math.round(Math.hypot(b[h]![0]! - a[h]![0]!, b[h]![1]! - a[h]![1]!, b[h]![2]! - a[h]![2]!) * 10000) / 10 : null));
          }
          stage.at = sw;
        }
        const mm: Record<string, number> = {};
        const deg: Record<string, number> = {};
        const local: Record<string, number> = {};
        const all = [...names.map((n, i) => [n, objs[i]!] as const), ...Object.entries(holds)];
        for (const [n, o] of all) {
          const p = o.getWorldPosition(new THREE.Vector3());
          const q = o.getWorldQuaternion(new THREE.Quaternion());
          if (prev.has(n)) {
            mm[n] = Math.round(p.distanceTo(prev.get(n)!) * 10000) / 10;
            deg[n] = Math.round(THREE.MathUtils.radToDeg(q.angleTo(prevQ.get(n)!)) * 10) / 10;
          }
          prev.set(n, p);
          prevQ.set(n, q);
          local[n] = Math.round(THREE.MathUtils.radToDeg(2 * Math.acos(Math.min(1, Math.abs(o.quaternion.w)))) * 10) / 10;
        }
        const pose = (p: { name: string; step: number; as: string }): string => `${p.name.replace("sal.action.", "").replace("sal.", "")}@${Math.round(p.step * 100) / 100}${p.as === "HOLD" ? "h" : ""}`;
        rows.push({
          step: (tick - cutAt) / k,
          now: pose(shown.now),
          mix: shown.mix ? `${shown.mix.chain.map((l) => `${pose(l.pose)} w${l.weight.toFixed(3)}`).join(" | ")} || ${pose(shown.mix.base)}` : null,
          mm,
          deg,
          order: shown.order.join(","),
          stage,
        });
      }
      out.push({ label: `"${c.action}" variant ${c.variant}, the idle ${c.idle} steps, sip variant ${c.sip} cut on its step ${c.cut}`, rows });
    }
    writeFileSync(OUT, JSON.stringify(out, null, 1));
    expect(out.length).toBe(CASES.length);
  });
});
