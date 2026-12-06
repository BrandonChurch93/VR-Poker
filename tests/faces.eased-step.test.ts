// B1298 (4): The drawn face on the live page and under a headset's cameras is eased between adjacent 15 Hz steps
// at the page's own frame rate (mouth, lids, brows, laugh) instead of held frozen for 67 ms.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { readPerformance } from "../src/faces/performance";
import { SAL } from "../src/scenes/sal/character";
import { VINCE } from "../src/scenes/vince/character";
import { DONNIE } from "../src/scenes/donnie/character";
import { faceBodyOf } from "../src/scenes/sal/puppet/pose";

const loadPerf = (id: string) => readPerformance(JSON.parse(readFileSync(join("public/faces", `${id}.json`), "utf8")));

describe("B1298 (4): face easing between 15 Hz steps (mouth, lids, brows, laugh)", () => {
  it("mouth moves smoothly inside a 4-tick (67 ms) step instead of holding flat", () => {
    const p = loadPerf("D1.79");
    const w = emptyWorld(config, 2);
    w.men.Sal.lineId = "D1.79";
    w.men.Sal.lineSince = 120;
    w.men.Sal.lineUntil = 300;
    // Find a 4-tick step where the mouth changes between step start and next step
    let movedSteps = 0;
    let maxStepFlatness = 0;
    for (let s = 32; s < 55; s++) {
      const t0 = s * 4;
      const v = [0, 1, 2, 3].map((dt) => faceAt({ man: "Sal", world: w, tick: t0 + dt, config, performance: p, stepped: false }).shapes.jawOpen ?? 0);
      const vStepped = [0, 1, 2, 3].map((dt) => faceAt({ man: "Sal", world: w, tick: t0 + dt, config, performance: p, stepped: true }).shapes.jawOpen ?? 0);
      expect(vStepped[1]).toBe(vStepped[0]);
      expect(vStepped[2]).toBe(vStepped[0]);
      const span = Math.max(...v) - Math.min(...v);
      if (span > 0.005) {
        movedSteps++;
        maxStepFlatness = Math.max(maxStepFlatness, span);
      }
    }
    expect(movedSteps).toBeGreaterThan(5);
    expect(maxStepFlatness).toBeGreaterThan(0.02);
  });

  it("lids move smoothly across ticks inside a blink instead of holding for 67 ms", () => {
    const w = emptyWorld(config, 1987);
    let smoothSteps = 0;
    for (let t = 60; t < 600; t += 4) {
      const v = [0, 1, 2, 3].map((dt) => faceAt({ man: "Vince", world: w, tick: t + dt, config, stepped: false }).shapes.eyeBlinkLeft ?? 0);
      if (Math.max(...v) - Math.min(...v) > 0.05) smoothSteps++;
    }
    expect(smoothSteps).toBeGreaterThan(2);
  });

  it("brows and laugh ease between 15 Hz steps via faceBodyOf and faceAt(stepped: false)", () => {
    const cases = [
      { man: "Sal" as const, ch: SAL },
      { man: "Vince" as const, ch: VINCE },
      { man: "Donnie" as const, ch: DONNIE },
    ];
    for (const { man, ch } of cases) {
      const w = emptyWorld(config, 2);
      const s = w.men[man];
      s.action = "laugh";
      s.variant = 0;
      s.actionSince = 120;
      s.actionUntil = 240;
      let browEased = 0;
      let laughEased = 0;
      for (let t = 120; t < 200; t += 4) {
        const b = [0, 1, 2, 3].map((dt) => faceBodyOf(s, t + dt, 2, ch, config, false));
        const faces = [0, 1, 2, 3].map((dt) =>
          faceAt({
            man,
            world: w,
            tick: t + dt,
            config,
            body: { puff: b[dt]!.puff, smile: b[dt]!.smile, brow: b[dt]!.brow, laugh: { since: 120, until: 240, open: b[dt]!.mouthOpen } },
            stepped: false,
          }),
        );
        const browVals = faces.map((f) => (f.shapes.browDownLeft ?? 0) + (f.shapes.browInnerUp ?? 0) + (f.shapes.browOuterUpLeft ?? 0));
        const mouthVals = faces.map((f) => (f.shapes.jawOpen ?? 0) + (f.shapes.mouthSmileLeft ?? 0));
        if (Math.max(...browVals) - Math.min(...browVals) > 0.001) browEased++;
        if (Math.max(...mouthVals) - Math.min(...mouthVals) > 0.005) laughEased++;
      }
      expect(laughEased, `${man} laugh eased inside 4-tick steps`).toBeGreaterThan(2);
      // Test brow easing via an action that ramps brow ("call for the cards", brow 0 -> 0.6)
      s.action = "call for the cards";
      s.variant = 0;
      s.actionSince = 120;
      s.actionUntil = 200;
      for (let t = 120; t < 160; t += 4) {
        const b = [0, 1, 2, 3].map((dt) => faceBodyOf(s, t + dt, 2, ch, config, false));
        const faces = [0, 1, 2, 3].map((dt) =>
          faceAt({
            man,
            world: w,
            tick: t + dt,
            config,
            body: { puff: b[dt]!.puff, smile: b[dt]!.smile, brow: b[dt]!.brow },
            stepped: false,
          }),
        );
        const browVals = faces.map((f) => (f.shapes.browDownLeft ?? 0) + (f.shapes.browInnerUp ?? 0) + (f.shapes.browOuterUpLeft ?? 0));
        if (Math.max(...browVals) - Math.min(...browVals) > 0.001) browEased++;
      }
      expect(browEased, `${man} brow eased inside 4-tick steps`).toBeGreaterThan(0);
    }
  });

  it("measures per-frame CPU cost of eased vs stepped across all 3 men", () => {
    const p = loadPerf("D1.79");
    const w = emptyWorld(config, 2);
    w.men.Sal.lineId = "D1.79";
    w.men.Sal.lineSince = 100;
    w.men.Sal.lineUntil = 400;
    const N = 1200;
    const bench = (stepped: boolean): number => {
      const t0 = performance.now();
      for (let i = 0; i < N; i++) {
        const tick = 100 + (i % 240);
        for (const [man, ch] of [["Sal", SAL], ["Vince", VINCE], ["Donnie", DONNIE]] as const) {
          const b = faceBodyOf(w.men[man], tick, 2, ch, config, stepped);
          faceAt({
            man,
            world: w,
            tick,
            config,
            performance: man === "Sal" ? p : null,
            body: { puff: b.puff, smile: b.smile, brow: b.brow },
            stepped,
          });
        }
      }
      return (performance.now() - t0) / N;
    };
    const msStepped = bench(true);
    const msEased = bench(false);
    console.log(`MEASURED B1298 (4) CPU cost (3 men / frame, ${N} frames): stepped=${msStepped.toFixed(4)} ms, eased=${msEased.toFixed(4)} ms, delta=${(msEased - msStepped).toFixed(4)} ms`);
    expect(msEased).toBeLessThan(2.0);
  });
});
