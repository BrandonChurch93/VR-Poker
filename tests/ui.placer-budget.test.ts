import { beforeAll, describe, expect, it } from "vitest";
import { performance } from "node:perf_hooks";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";

function measureUiStep(seed: number, maxTicks = 7200) {
  const night = startNight({ preset: "night.first", seed, captions: true, autoplay: true, mode: "capture" });
  const { engine } = night;
  const times: number[] = [];
  let over2ms = 0;
  let peak = 0;
  let peakTick = -1;

  // Instrument engine.systems' ui slot directly by timing ui.step via wrapper on the night's step
  const uiSys = (engine as unknown as { systems: Array<{ name: string; step: (...a: unknown[]) => void }> }).systems.find(
    (s) => s.name === "ui",
  );
  if (!uiSys) throw new Error("ui system not found on engine");
  const origStep = uiSys.step.bind(uiSys);
  uiSys.step = (...args: unknown[]) => {
    const t0 = performance.now();
    origStep(...args);
    const dt = performance.now() - t0;
    times.push(dt);
    if (dt > 2.0) over2ms++;
    if (dt > peak) {
      peak = dt;
      peakTick = engine.world.tick;
    }
  };

  for (let i = 0; i < maxTicks && !engine.world.game.over; i++) {
    engine.step(1);
  }
  times.sort((a, b) => a - b);
  const pct = (p: number) => (times.length === 0 ? 0 : times[Math.min(times.length - 1, Math.floor(times.length * p))]);
  return {
    seed,
    ticks: times.length,
    p50Ms: +pct(0.5).toFixed(3),
    p95Ms: +pct(0.95).toFixed(3),
    p99Ms: +pct(0.99).toFixed(3),
    peakMs: +peak.toFixed(3),
    peakTick,
    over2ms,
  };
}

describe("B1677 (4) ui.step 2.0 ms bar on night.first seeds 2 and 1987", () => {
  let s2: ReturnType<typeof measureUiStep>;
  let s1987: ReturnType<typeof measureUiStep>;

  beforeAll(async () => {
    await readTheList();
    s2 = measureUiStep(2);
    s1987 = measureUiStep(1987);
  }, 60000);

  it("ui.step stays <= 2.0 ms on every tick of night.first seed 2", () => {
    console.log("MEASURED B1677(4) ui.step night.first s2:", s2);
    expect(s2.over2ms).toBe(0);
    expect(s2.peakMs).toBeLessThanOrEqual(2.0);
  });

  it("ui.step stays <= 2.0 ms on every tick of night.first seed 1987", () => {
    console.log("MEASURED B1677(4) ui.step night.first s1987:", s1987);
    expect(s1987.over2ms).toBe(0);
    expect(s1987.peakMs).toBeLessThanOrEqual(2.0);
  });
});
