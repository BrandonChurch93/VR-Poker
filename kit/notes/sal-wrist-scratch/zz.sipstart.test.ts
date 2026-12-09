// SCRATCH, never committed (needs stage_hook.py laid in man.ts): a sip begun out of a young idle after an ended
// action, as tests/scene.sal.idle-start row 2 draws it, his left wrist (hand_L) step by step and BY PARTS: where
// it stands after the mix (with the wrist guard), after the half's shed is laid on, after the lift (the end of
// the action's part), after the face and the body, after the standing glass's guard, and as drawn.
// Env OFF=1: the B2798 term off (sipGuardByShare false). Env LAST: the last step read (9).
// Env CALLS=1 (needs guard_hook.py laid in sip.ts): every call of the standing glass's guard that moved his arm.
// Env CARRY=1 (needs trial_sipcarry.py laid in man.ts): the trial on.
// Env RAMP=0.24 (needs trial_ramp.py laid in sip.ts): the trial's width, metres.
// Env CASES: "fold:1:1,fold:2:1,fold:0:1,fold:1:2" (ended action : variant : the idle's steps).
import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const STEPS: Record<string, number> = { fold: 12, "look at his cards": 20, shuffle: 57, call: 13 };
const CASES = (process.env.CASES ?? "fold:1:1,fold:2:1,fold:0:1,fold:1:2").split(",").map((c) => { const [action, variant, idle] = c.split(":"); return { action: action!, variant: Number(variant), idle: Number(idle) }; });
const LAST = Number(process.env.LAST ?? 9);
const STAGES = ["mix", "shed", "action", "body", "glass", "drawn"] as const;
it("zz sipstart", async () => {
  if (process.env.RAMP) (globalThis as unknown as { __zzRamp?: number }).__zzRamp = Number(process.env.RAMP);
  if (process.env.CARRY) (globalThis as unknown as { __zzSipCarry?: boolean }).__zzSipCarry = true;
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const world = emptyWorld(config, 2);
  tableSystem.init(world, ctx);
  const hand = man.root.getObjectByName("hand_L")!;
  const g = globalThis as unknown as { __zzStage?: (name: string, said?: string) => void };
  let at: Record<string, THREE.Vector3> = {};
  let said = "";
  let phase = "before the mix's end";
  let calls: string[] = [];
  const f = (v: unknown, d = 1): string => (typeof v === "number" ? (v * 1000).toFixed(d) : "-");
  (globalThis as unknown as { __zzGuard?: (r: Record<string, unknown>) => void }).__zzGuard = (r) => {
    const nearDx = r.nearDx as number, nearDz = r.nearDz as number, share = r.gripShare as number;
    const u = Math.max(0, Math.min(1, (nearDx + 0.04) / 0.12));
    const uReach = Math.max(0, Math.min(1, (nearDz + 0.12) / 0.14));
    const gm = share * (r.justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : u);
    const dir = r.dir as number[] | undefined;
    calls.push(`[${phase}] stage ${r.stage}${r.stage === 1 ? ` (the elbow's swivel alone, lift ${(r.lift as number).toFixed(3)})` : ` (the push, ${r.iters} turns, dir ${dir!.map((v) => v.toFixed(2)).join(", ")}, pole ${(r.pole as number).toFixed(2)})`}; share ${share.toFixed(3)}; his hold from the glass x ${f(nearDx)} z ${f(nearDz)} mm; u ${u.toFixed(3)}, uReach ${uReach.toFixed(3)}, the grip's weight in the push ${gm.toFixed(3)}; in the glass ${f(r.firstIn)} mm, under its top ${f(r.firstTopInY)} mm; the call moved his wrist ${f(r.moved)} mm`);
  };
  g.__zzStage = (name, text) => {
    phase = `after "${name}"`;
    man.root.updateMatrixWorld(true);
    at[name] = hand.getWorldPosition(new THREE.Vector3());
    if (text) said = text;
  };
  const since = 2000;
  const draw = (tick: number, state: Record<string, unknown>): Record<string, THREE.Vector3> => {
    world.tick = tick;
    Object.assign(world.men.Sal as unknown as Record<string, unknown>, state);
    at = {};
    said = "";
    phase = "before the mix's end";
    calls = [];
    man.drawAt(world, tick, process.env.OFF ? { sipGuardByShare: false } : {});
    man.root.updateMatrixWorld(true);
    at.drawn = hand.getWorldPosition(new THREE.Vector3());
    return at;
  };
  const mm = (a?: THREE.Vector3, b?: THREE.Vector3): string => (a && b ? (a.distanceTo(b) * 1000).toFixed(1).padStart(6) : "     -");
  // The sip's own: begun out of an idle long begun.
  const own: number[] = [];
  const ownCalls: string[] = [];
  {
    const startAt = since + 4000;
    const longIdle: Before = { action: "idle", variant: 0, since, line: null, lineSince: -1 };
    let prev: THREE.Vector3 | null = null;
    for (let tick = startAt - k; tick <= startAt + LAST * k; tick += k) {
      const a = draw(tick, tick < startAt ? { action: "idle", variant: 0, actionSince: since, actionUntil: startAt, cut: false, cutOf: null, before: null, befores: [], homing: null } : { action: "sip", variant: 0, actionSince: startAt, actionUntil: startAt + 4000, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
      if (prev && tick >= startAt) own.push(a.drawn!.distanceTo(prev) * 1000);
      if (process.env.CALLS && tick >= startAt) for (const c of calls) ownCalls.push(`SIPCALL    the sip's own, step ${String((tick - startAt) / k).padStart(2)} ${c}`);
      prev = a.drawn!;
    }
  }
  const out: string[] = [`SIPSTART the sip's own (out of an idle long begun), hand_L mm a step, steps 0 on: ${own.map((v) => v.toFixed(1)).join(", ")}`];
  out.push(...ownCalls);
  for (const c of CASES) {
    const steps = STEPS[c.action]!;
    const idleAt = since + steps * k;
    const startAt = idleAt + c.idle * k;
    const endedB: Before = { action: c.action, variant: c.variant, since, line: null, lineSince: -1 };
    const idleB: Before = { action: "idle", variant: 0, since: idleAt, line: null, lineSince: -1 };
    out.push(`SIPSTART "${c.action}" variant ${c.variant}, the idle ${c.idle} steps, then the sip variant 0. Each line: the sip's step; hand_L's move from the step before as it stands after each part (${STAGES.join(", ")}); what each part moved it ON this step from the part before (shed, action, body, glass, drawn); the sip's own; over its own.`);
    let prev: Record<string, THREE.Vector3> | null = null;
    for (let tick = startAt - k; tick <= startAt + LAST * k; tick += k) {
      const a = draw(tick, tick < startAt ? { action: "idle", variant: 0, actionSince: idleAt, actionUntil: startAt, cut: false, cutOf: null, before: endedB, befores: [endedB], homing: null } : { action: "sip", variant: 0, actionSince: startAt, actionUntil: startAt + 4000, cut: false, cutOf: null, before: idleB, befores: [idleB, endedB], homing: null });
      const step = (tick - startAt) / k;
      if (prev) {
        const moves = STAGES.map((n) => mm(a[n], prev![n])).join(" ");
        const parts = STAGES.slice(1).map((n, i) => mm(a[n], a[STAGES[i]!])).join(" ");
        const o = own[step] ?? 0;
        const d = a.drawn!.distanceTo(prev.drawn!) * 1000;
        // The guard's own: what it moved his wrist on this step (a vector, mm), how far that vector changed from the
        // step before, and how much of the drawn move is the guard's change (drawn move less the move before the guard).
        const gv = a.glass && a.body ? a.glass.clone().sub(a.body).multiplyScalar(1000) : null;
        const gp = prev.glass && prev.body ? prev.glass.clone().sub(prev.body).multiplyScalar(1000) : null;
        const bodyMove = a.body && prev.body ? a.body.clone().sub(prev.body).multiplyScalar(1000) : null;
        if (gv && gp && bodyMove) {
          const dg = gv.clone().sub(gp);
          const along = bodyMove.length() > 1e-6 ? dg.dot(bodyMove) / bodyMove.length() : 0;
          out.push(`SIPGUARD   step ${String(step).padStart(2)} | the guard moved his wrist (x, y, z) ${gv.x.toFixed(1)}, ${gv.y.toFixed(1)}, ${gv.z.toFixed(1)} mm (${gv.length().toFixed(1)}) | changed from the step before by ${dg.length().toFixed(1)} mm, of it ${along.toFixed(1)} mm along the wrist's own way | the step before the guard ${bodyMove.length().toFixed(1)}, after it ${(a.glass!.distanceTo(prev.glass!) * 1000).toFixed(1)}`);
        }
        if (process.env.CALLS) for (const c of calls) out.push(`SIPCALL    step ${String(step).padStart(2)} ${c}`);
        out.push(`SIPSTART   step ${String(step).padStart(2)} | moves ${moves} | parts ${parts} | own ${o.toFixed(1).padStart(5)} | over own ${(d - o).toFixed(1).padStart(6)}${d > 60 && d > o + 60 ? "  OVER THE BAR" : ""} | ${said}`);
      }
      prev = a;
    }
  }
  console.log(out.join("\n"));
  delete g.__zzStage;
  delete (globalThis as unknown as { __zzGuard?: unknown }).__zzGuard;
  man.dispose();
}, 600_000);
