// SCRATCH, never committed (the lead's B4694; needs deep_hook.py and guard_hook.py laid in sip.ts): the fold's
// steps 8 to 11 drawn alone (out of an idle long begun, nothing after), each with the standing glass's guard on
// and off: where his left wrist (hand_L), forearm (forearm_L) and hold (sal_hold_L) stand, what the guard moved
// each, each step's wrist move from the step before both ways, every call of the guard that moved his arm, and
// the deepest point of his arm's skin in the glass with the bones that carry it.
// Env TIER (rough). Env VARIANTS ("0,1,2"). Env FIRST, LAST (8, 11).
import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const TIER = (process.env.TIER ?? "rough") as "rough" | "film";
const VARIANTS = (process.env.VARIANTS ?? "0,1,2").split(",").map(Number);
const FIRST = Number(process.env.FIRST ?? 8), LAST = Number(process.env.LAST ?? 11);
const BONES = ["hand_L", "forearm_L", "sal_hold_L"] as const;
it("zz foldlast", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const man = await joinFromDisk(TIER);
  seatSal(man, config);
  const world = emptyWorld(config, 2);
  tableSystem.init(world, ctx);
  const G = globalThis as unknown as { __zzGuardOff?: boolean; __zzGuard?: (r: Record<string, unknown>) => void; __zzDeep?: (r: Record<string, unknown>) => void };
  const objs = BONES.map((n) => man.root.getObjectByName(n)!);
  let calls: string[] = [];
  let deeps: string[] = [];
  const f = (v: number, d = 1): string => (v * 1000).toFixed(d);
  const v3 = (v: THREE.Vector3): string => `(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`;
  G.__zzGuard = (r) => {
    const dir = r.dir as number[] | undefined;
    calls.push(`stage ${r.stage}${r.stage === 1 ? ` (the elbow's swivel alone)` : ` (the push, ${r.iters} turns, dir ${dir!.map((x) => x.toFixed(2)).join(", ")})`}, share ${(r.gripShare as number).toFixed(3)}, in the glass ${f(r.firstIn as number)} mm, under its top ${f(r.firstTopInY as number)} mm, moved his wrist ${f(r.moved as number)} mm`);
  };
  G.__zzDeep = (r) => {
    const at = r.at as number[], gl = r.glass as number[];
    const dx = at[0]! - gl[0]!, dz = at[2]! - gl[2]!;
    deeps.push(`deepest point: ${f(r.depth as number)} mm in, ${f(r.underTop as number)} mm under the top; mesh "${r.mesh}" point ${r.vert} of ${r.of}; at (${f(at[0]!)}, ${f(at[1]!)}, ${f(at[2]!)}) mm, from the glass's axis ${f(Math.hypot(dx, dz))} mm (x ${f(dx)}, z ${f(dz)}), over the felt ${f(at[1]! - (gl[1]! - 0.0425))} mm; carried by ${(r.bones as string[]).join(", ")}`);
  };
  const glass = world.things.list.find((t) => t.id === "glass.Sal");
  const out: string[] = [`FOLDLAST tier ${TIER}; k ${k}; glass.Sal ${glass ? `${glass.where} on ${String((glass.data as { on?: unknown }).on)} at (${f(glass.p[0])}, ${f(glass.p[1])}, ${f(glass.p[2])}) mm` : "NOT IN THE WORLD"}`];
  const since = 6000;
  const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
  type Read = { p: THREE.Vector3[]; calls: string[]; deeps: string[] };
  const draw = (variant: number, step: number, off: boolean): Read => {
    G.__zzGuardOff = off;
    const tick = since + step * k;
    world.tick = tick;
    Object.assign(world.men.Sal as unknown as Record<string, unknown>, { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
    calls = [];
    deeps = [];
    man.drawAt(world, tick, {});
    man.root.updateMatrixWorld(true);
    G.__zzGuardOff = false;
    return { p: objs.map((o) => o.getWorldPosition(new THREE.Vector3())), calls, deeps };
  };
  for (const variant of VARIANTS) {
    out.push(`FOLDLAST "fold" variant ${variant} (clip sal.action.fold.${variant + 1}), drawn alone out of an idle long begun`);
    const on: Read[] = [], off: Read[] = [];
    for (let step = FIRST - 1; step <= LAST; step++) on.push(draw(variant, step, false));
    for (let step = FIRST - 1; step <= LAST; step++) off.push(draw(variant, step, true));
    // The same again the other way about: on after off, to see that the order of the draws changes nothing.
    let orderMost = 0;
    for (let step = FIRST - 1; step <= LAST; step++) { const again = draw(variant, step, false); orderMost = Math.max(orderMost, again.p[0]!.distanceTo(on[step - FIRST + 1]!.p[0]!) * 1000); }
    for (let i = 1; i < on.length; i++) {
      const step = FIRST - 1 + i;
      const a = on[i]!, b = off[i]!;
      for (let j = 0; j < BONES.length; j++) {
        const d = a.p[j]!.clone().sub(b.p[j]!);
        out.push(`FOLDLAST   v${variant} step ${String(step).padStart(2)} ${BONES[j]!.padEnd(10)} | guard on ${v3(a.p[j]!)} | off ${v3(b.p[j]!)} | on less off ${v3(d)} = ${f(d.length())} mm, lift (y) ${f(d.y)} mm`);
      }
      const mOn = a.p[0]!.distanceTo(on[i - 1]!.p[0]!) * 1000, mOff = b.p[0]!.distanceTo(off[i - 1]!.p[0]!) * 1000;
      out.push(`FOLDLAST   v${variant} step ${String(step).padStart(2)} wrist's move from the step before | on ${mOn.toFixed(1)} mm | off ${mOff.toFixed(1)} mm | on less off ${(mOn - mOff).toFixed(1)} mm${mOn - mOff > 15 ? "  MORE THAN 15 FURTHER" : ""}`);
      out.push(`FOLDLAST   v${variant} step ${String(step).padStart(2)} guard's calls that moved his arm: ${a.calls.length}${a.calls.map((c) => `\n FOLDCALL     ${c}`).join("")}`);
      for (const d of a.deeps) out.push(`FOLDDEEP     v${variant} step ${String(step).padStart(2)} ${d}`);
      if (b.calls.length || b.deeps.length) out.push(`FOLDLAST   v${variant} step ${step} WITH THE GUARD OFF it still called: ${b.calls.length} ${b.deeps.length}`);
    }
    out.push(`FOLDLAST   v${variant} drawn again with the guard on after the draws with it off: the wrist differs by at most ${orderMost.toFixed(4)} mm`);
  }
  console.log(out.join("\n"));
  delete G.__zzGuard; delete G.__zzDeep; delete G.__zzGuardOff;
  man.dispose();
}, 600_000);
