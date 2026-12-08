import * as THREE from "three";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
describe("money", () => {
  it("money", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const world = emptyWorld(config, 2);
    tableSystem.init(world, ctx);
    const money = world.things.list.filter((t) => t.where === "table" && (t.kind === "stack" || t.kind === "roll" || t.kind === "bill") && t.p[0] >= -0.45 && t.p[0] <= -0.04 && t.p[2] >= -0.46 && t.p[2] <= -0.12);
    let top = 0;
    for (const t of money) top = Math.max(top, t.p[1] + (t.kind === "roll" ? 0.052 : 0.032));
    console.log(`MONEY ${money.length} things, top ${top.toFixed(4)}: ${money.map((t) => `${t.id} ${t.kind} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`).join("; ")}`);
    const names: string[] = [];
    man.root.traverse((o) => { if (/_R$/.test(o.name) && /^(forearm|hand|index|middle|ring|little|thumb)/.test(o.name)) names.push(o.name); });
    const objs = names.map((n) => man.root.getObjectByName(n)!);
    const fore = man.root.getObjectByName("forearm_R")!, hand = man.root.getObjectByName("hand_R")!;
    console.log(`BONES ${names.join(" ")}`);
    const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => { const out: Before[] = []; let nb = actionSince; for (const st of starts) { out.push(st); if ((nb - st.since) / k >= 9) break; nb = st.since; } return out; };
    const cutter = { action: "push the pot", variant: 0, steps: 34 }, first = { action: "show his cards", variant: 0, steps: 18 };
    const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    const worstBy = new Map<string, { mm: number; at: string }>();
    // real money: a stack as an upright cylinder of radius R_STACK, the roll likewise
    const R = Number(process.env.RADIUS ?? 0.02);
    const realBy = new Map<string, { mm: number; at: string }>();
    let stepsIn = 0, steps = 0, sumMm = 0;
    const note = (name: string, p: THREE.Vector3, at: string): number => {
      let d = 0;
      if (p.x >= -0.45 && p.x <= -0.04 && p.z >= -0.46 && p.z <= -0.12 && p.y < top) d = (top - p.y) * 1000;
      const w = worstBy.get(name);
      if (d > 0 && (!w || d > w.mm)) worstBy.set(name, { mm: d, at: `${at} (${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)})` });
      for (const t of money) {
        const tTop = t.p[1] + (t.kind === "roll" ? 0.052 : 0.032);
        const h = Math.hypot(p.x - t.p[0], p.z - t.p[2]);
        if (h < R && p.y < tTop) {
          const rd = Math.min((tTop - p.y) * 1000, (R - h) * 1000);
          const rw = realBy.get(name);
          if (!rw || rd > rw.mm) realBy.set(name, { mm: rd, at: `${at} in ${t.id} (${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)})` });
        }
      }
      return d;
    };
    for (const variant of [0, 1, 2]) {
      const name = `sal.action.sip.${variant + 1}`;
      const row = GLASS_ROWS[name]!;
      for (let c = 1; c < row.steps; c++) {
        const sipSince = 2000, firstSince = sipSince - first.steps * k, cutAt = sipSince + c * k, idleAt = cutAt + cutter.steps * k;
        const firstB: Before = { action: first.action, variant: first.variant, since: firstSince, line: null, lineSince: -1 };
        const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
        const cutterB: Before = { action: cutter.action, variant: cutter.variant, since: cutAt, line: null, lineSince: -1 };
        const homing = { ...sipB, cutAt };
        for (let tick = cutAt; tick <= cutAt + 64 * k; tick += k) {
          world.tick = tick;
          const s = world.men.Sal as unknown as Record<string, unknown>;
          if (tick < idleAt) Object.assign(s, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
          else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
          man.drawAt(world, tick);
          man.root.updateMatrixWorld(true);
          const at = `${name} cut at ${c}, ${(tick - cutAt) / k} after`;
          let most = 0;
          for (let i = 0; i < objs.length; i++) most = Math.max(most, note(names[i]!, objs[i]!.getWorldPosition(v), at));
          fore.getWorldPosition(a); hand.getWorldPosition(b);
          for (const f of [0.25, 0.5, 0.75]) most = Math.max(most, note(`sleeve@${f}`, v.lerpVectors(a, b, f), at));
          steps += 1;
          if (most > 0) { stepsIn += 1; sumMm += most; }
        }
      }
    }
    console.log(`BOX steps with a point under the piles' top inside the box: ${stepsIn} of ${steps}; sum of each step's deepest ${sumMm.toFixed(1)} mm`);
    for (const [n, w] of [...worstBy].sort((x, y) => y[1].mm - x[1].mm)) console.log(`BOX ${n}: ${w.mm.toFixed(1)} mm at ${w.at}`);
    console.log(`REAL (radius ${R}) ${realBy.size} bones inside a pile`);
    for (const [n, w] of [...realBy].sort((x, y) => y[1].mm - x[1].mm)) console.log(`REAL ${n}: ${w.mm.toFixed(1)} mm at ${w.at}`);
  }, 300000);
});
