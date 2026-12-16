// B8836: a fast fault locator, not a replacement for any scene.sal.body-wholestep row.
// Same sound list, autoplay, full input prefix and smooth rough body. Read only the roll window.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

describe("Sal, break window (B8836)", () => {
  for (const [seed, since] of [[2, 66952], [1987, 27092], [3, 32056]] as const) {
    it(`night.first seed ${seed}: locate the two hands and the idle tail`, async () => {
      await readTheList();
      const sal = await joinFromDisk("rough", { stepped: false });
      seatSal(sal, config);
      const unregister = registerSalHandSteps(sal, config);
      try {
        const { engine } = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const w = engine.world;
        const parts = [sal.body.holds.L, sal.body.holds.R, sal.root.getObjectByName("forearm_R")!];
        let prev: THREE.Vector3[] = [];
        const K = config.clock.tickHz / config.clock.puppetStepHz;
        let action = "", rollState = "";
        let read = 0;
        while (w.tick <= since + 101) {
          engine.step(1);
          if (w.tick < since - 6) continue;
          const s = w.men.Sal;
          if (w.tick === since) expect([s.action, s.actionSince]).toEqual(["break a roll", since]);
          const shown = sal.drawAt(w, w.tick);
          const now = parts.map(o => o.getWorldPosition(new THREE.Vector3()));
          const delta = now.map((p, i) => prev[i] ? p.distanceTo(prev[i]!) * 1000 : 0);
          const label = [s.action, s.actionSince, shown.order.includes("slide") ? "slide" : "ordinary"].join("/");
          const rolls = w.things.list.filter(t => t.kind === "roll" && t.id.startsWith("roll.You.")).map(t =>
            [t.id,t.heldBy,t.owner,t.where,t.data.spot,t.data.mvKind,drawnOnMove(w,t,w.tick)?.part].join("/")).join(" ");
          const off = sinceBodyStep(w.tick, s.actionSince, K);
          if (label !== action || rolls !== rollState || (off && delta.some(mm => mm > 0.01))) {
            console.log(`B8836 seed ${seed} ${w.tick} (+${w.tick-since}) ${label} off=${off} L/R/elbow mm ${delta.map(mm=>mm.toFixed(3)).join("/")} ${rolls === rollState ? "" : rolls}`);
          }
          action = label;
          rollState = rolls;
          prev = now;
          read++;
        }
        expect(read).toBe(109);
      } finally {
        unregister();
        sal.dispose();
      }
    });
  }
});
