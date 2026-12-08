// SCRATCH, never committed.
import * as THREE from "three";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { mouseHands, tablePort } from "../src/hands";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { BEFORES_MOST, BEFORES_STEPS } from "../src/scenes/sal/puppet/system";
type B = { since: number; action?: string };
describe("knock", () => {
  it("knock", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: Number(process.env.SEED ?? 1902), systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(5);
    const baseTick = engine.world.tick;
    const N = Number(process.env.N ?? 1000);
    for (let i = 0; i < N; i += 2) {
      const code = i % 4 === 0 ? "Space" : "KeyK";
      mouse.push(baseTick + i, { type: "key", code, down: true });
      mouse.push(baseTick + i + 1, { type: "key", code, down: false });
    }
    const hands = { R: man.root.getObjectByName("hand_R")!, L: man.root.getObjectByName("hand_L")! };
    const at = (w: unknown, tick: number) => { man.drawAt(w as never, tick); man.root.updateMatrixWorld(true); return { R: hands.R.getWorldPosition(new THREE.Vector3()), L: hands.L.getWorldPosition(new THREE.Vector3()) }; };
    let full: B[] = [];
    let lastSince = -1, longest = 0, drops = 0, dropPending: B[] | null = null;
    let prev: { R: THREE.Vector3; L: THREE.Vector3 } | null = null;
    let worstStep = { mm: 0, s: "" }, worstDropStep = { mm: 0, s: "" }, worstJump = { mm: 0, s: "" };
    const out: string[] = [];
    for (let i = 0; i < N + 200; i++) {
      engine.step(1);
      const w = engine.world;
      const s = w.men.Sal as unknown as { action: string; variant: number; actionSince: number; befores: B[] };
      if (s.actionSince !== lastSince) {
        // the rule with no most
        const starts = [s.befores[0]!, ...full.filter((b) => b.since < s.befores[0]!.since)];
        const list: B[] = []; let above = s.actionSince;
        for (const b of starts) { list.push(b); if (above - b.since >= BEFORES_STEPS * k) break; above = b.since; }
        full = list;
        if (full.length > s.befores.length) { drops++; dropPending = full; out.push(`DROP tick ${w.tick} start ${s.action}#${s.variant} since ${s.actionSince}: kept ${s.befores.length}, with no most ${full.length}`); }
        lastSince = s.actionSince;
      }
      longest = Math.max(longest, s.befores.length);
      if (w.tick % k !== 0) continue;
      const cur = at(w, w.tick);
      if (prev) {
        for (const h of ["R", "L"] as const) {
          const mm = prev[h].distanceTo(cur[h]) * 1000;
          if (mm > worstStep.mm) worstStep = { mm, s: `${h} tick ${w.tick} ${s.action}#${s.variant} since ${s.actionSince} list ${s.befores.length}` };
          if (dropPending && mm > worstDropStep.mm) worstDropStep = { mm, s: `${h} tick ${w.tick}` };
        }
      }
      if (dropPending) {
        const alt = at({ ...w, men: { ...w.men, Sal: { ...(w.men.Sal as object), befores: dropPending, before: dropPending[0] } } }, w.tick);
        for (const h of ["R", "L"] as const) {
          const mm = alt[h].distanceTo(cur[h]) * 1000;
          out.push(`  drawn at tick ${w.tick} ${h}: step ${(prev ? prev[h].distanceTo(cur[h]) * 1000 : 0).toFixed(1)} mm; from where the list with no most draws it ${mm.toFixed(2)} mm`);
          if (mm > worstJump.mm) worstJump = { mm, s: `${h} tick ${w.tick}` };
        }
        at(w, w.tick);
        dropPending = null;
      }
      prev = cur;
    }
    console.log(out.slice(0, 60).join("\n"));
    console.log(`KNOCK: most ${BEFORES_MOST}, longest list ${longest}, drops ${drops}; largest drawn wrist step of the walk ${worstStep.mm.toFixed(1)} mm (${worstStep.s}); largest on a step where an oldest start went ${worstDropStep.mm.toFixed(1)} mm (${worstDropStep.s}); farthest from the list with no most ${worstJump.mm.toFixed(2)} mm (${worstJump.s})`);
  }, 300000);
});
