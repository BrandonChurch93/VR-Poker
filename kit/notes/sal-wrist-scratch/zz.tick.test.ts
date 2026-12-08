// SCRATCH, never committed: the night read tick by tick around a tick, the hold of his left hand and his wrist.
import * as THREE from "three";
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
describe("tick", () => {
  for (const spec of (process.env.AT ?? "3:1056:1100,2:53600:53640").split(",")) {
    const [seed, from, to] = spec.split(":").map(Number) as [number, number, number];
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough", { stepped: process.env.STEPPED !== "0" });
      seatSal(man, config);
      const hand = man.root.getObjectByName("hand_L")!;
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      while (world.tick < from - k) night.engine.step(k);
      const p = new THREE.Vector3(), q = new THREE.Vector3(), hp = new THREE.Vector3(), hq = new THREE.Vector3();
      let has = false, worstH = 0, worstW = 0, worstAt = -1;
      const out: string[] = [];
      while (world.tick < to) {
        night.engine.step(1);
        const s = world.men.Sal;
        const shown = man.drawAt(world, world.tick);
        hand.getWorldPosition(p); man.body.holds.L.getWorldPosition(hp);
        if (has) {
          const w = p.distanceTo(q) * 1000, h = hp.distanceTo(hq) * 1000;
          if (h > worstH) { worstH = h; worstAt = world.tick; }
          if (w > worstW) worstW = w;
          out.push(`T seed ${seed} tick ${world.tick} ${s.action}#${s.variant} since ${s.actionSince} line ${String(s.lineId)} shown ${shown.now.name}@${shown.now.step} hold ${h.toFixed(1)} wrist ${w.toFixed(1)} holdY ${(hp.y * 1000).toFixed(1)}`);
        }
        q.copy(p); hq.copy(hp); has = true;
      }
      console.log(out.join("\n"));
      console.log(`TICKS ${process.env.COUNT_LABEL ?? "x"} seed ${seed} ticks ${from}..${to}: the hold's largest move in one tick ${worstH.toFixed(1)} mm at tick ${worstAt}; the wrist's largest ${worstW.toFixed(1)} mm`);
      man.dispose();
    }, 900_000);
  }
});
