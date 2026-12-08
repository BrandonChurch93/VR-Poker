// SCRATCH, never committed. The exact count of drawn puppet steps on which the steps form (3b4851e5) changes
// what is drawn, on the whole nights of seeds 2, 1987 and 3: each step is drawn twice, once with the form off
// (hook `__zzOff`: `cutReachJust` says false, as on 62f97980) and once as committed; the wrists' places compared.
import * as THREE from "three";
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
describe("ncount", () => {
  for (const seed of (process.env.SEEDS ?? "2,1987,3").split(",").map(Number)) {
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      if (process.env.SILENT !== "1") { const read = await readTheList(); console.log(read.said.slice(0, 90)); }
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      const hands = { R: man.root.getObjectByName("hand_R")!, L: man.root.getObjectByName("hand_L")! };
      const off = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const on = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      let steps = 0, justN = 0, gmN = 0, movedN = 0, movedL = 0, movedR = 0;
      let most = { mm: 0, say: "" };
      const g = globalThis as any;
      const list: string[] = [];
      while (!world.game.over) {
        night.engine.step(k);
        steps++;
        g.__zzOff = true; g.__zzC = null;
        man.drawAt(world, world.tick);
        for (const h of ["R", "L"] as const) hands[h].getWorldPosition(off[h]);
        const c = { just: 0, gm: 0 };
        g.__zzOff = false; g.__zzC = c;
        man.drawAt(world, world.tick);
        for (const h of ["R", "L"] as const) hands[h].getWorldPosition(on[h]);
        if (c.just) justN++;
        if (c.gm) gmN++;
        const dL = on.L.distanceTo(off.L) * 1000, dR = on.R.distanceTo(off.R) * 1000;
        if (dL > 1e-6 || dR > 1e-6) {
          movedN++;
          if (dL > 1e-6) movedL++;
          if (dR > 1e-6) movedR++;
          const s = world.men.Sal;
          const say = `tick ${world.tick} "${s.action}" after ${s.cutOf?.action ?? s.before?.action ?? "-"}: L ${dL.toFixed(1)} mm, R ${dR.toFixed(1)} mm`;
          if (list.length < 6) list.push(say);
          if (Math.max(dL, dR) > most.mm) most = { mm: Math.max(dL, dR), say };
        }
      }
      g.__zzOff = false; g.__zzC = null;
      console.log(`NCOUNT seed ${seed}: ${steps} drawn puppet steps (to tick ${world.tick}) | just-cut true at the last guard on ${justN} | the push's grip weight differs from the old form's on ${gmN} | a wrist drawn elsewhere than with the form off on ${movedN} (hand_L ${movedL}, hand_R ${movedR}) | largest difference ${most.mm.toFixed(1)} mm (${most.say}) | first: ${list.join(" ; ")}`);
    }, 900000);
  }
});
