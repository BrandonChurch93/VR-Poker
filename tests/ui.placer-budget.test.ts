import { beforeAll, describe, expect, it } from "vitest";
import { performance } from "node:perf_hooks";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";

const BAR_MS = 2.0;
const RUNS = 3;

interface RunReading {
  readonly run: number;
  readonly ticks: number;
  readonly p50Ms: number;
  readonly p95Ms: number;
  readonly p99Ms: number;
  readonly peakMs: number;
  readonly peakTick: number;
  readonly over2ms: number;
}

/** Control loop calling nothing of the game (B1950 (2) / B1961 (4)): measures host/V8 timing noise beside ui.step. */
function measureControlLoop(ticks = 7200) {
  const worsts: number[] = [];
  let sink = 0;
  for (let run = 0; run < RUNS; run++) {
    let peak = 0;
    for (let i = 0; i < ticks; i++) {
      const t0 = performance.now();
      sink = (sink + i) | 0;
      const dt = performance.now() - t0;
      if (dt > peak) peak = dt;
    }
    worsts.push(+peak.toFixed(3));
  }
  return { ticks, runs: RUNS, worstsMs: worsts, leastWorstMs: Math.min(...worsts), sink };
}

function measureUiStepOnce(seed: number, run: number, maxTicks = 7200): RunReading {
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
    if (dt > BAR_MS) over2ms++;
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
    run,
    ticks: times.length,
    p50Ms: +pct(0.5).toFixed(3),
    p95Ms: +pct(0.95).toFixed(3),
    p99Ms: +pct(0.99).toFixed(3),
    peakMs: +peak.toFixed(3),
    peakTick,
    over2ms,
  };
}

function measureUiStep3x(seed: number, maxTicks = 7200) {
  const runs: RunReading[] = [];
  for (let run = 0; run < RUNS; run++) {
    runs.push(measureUiStepOnce(seed, run, maxTicks));
  }
  const worstsMs = runs.map((r) => r.peakMs);
  const leastWorstMs = Math.min(...worstsMs);
  return { seed, barMs: BAR_MS, worstsMs, leastWorstMs, runs };
}

describe("B1677 (4) / B1961 (4) ui.step 2.0 ms bar on night.first seeds 2 and 1987 (3 runs, min of worsts + control)", () => {
  let control: ReturnType<typeof measureControlLoop>;
  let s2: ReturnType<typeof measureUiStep3x>;
  let s1987: ReturnType<typeof measureUiStep3x>;

  beforeAll(async () => {
    await readTheList();
    control = measureControlLoop(7200);
    s2 = measureUiStep3x(2);
    s1987 = measureUiStep3x(1987);
  }, 60000);

  it("ui.step least of 3 worsts stays <= 2.0 ms on night.first seed 2", () => {
    console.log("MEASURED B1961(4) control loop (no game):", control);
    console.log("MEASURED B1961(4) ui.step night.first s2 (3 runs):", s2);
    expect(s2.worstsMs.length).toBe(RUNS);
    expect(s2.leastWorstMs).toBeLessThanOrEqual(BAR_MS);
  });

  it("ui.step least of 3 worsts stays <= 2.0 ms on night.first seed 1987", () => {
    console.log("MEASURED B1961(4) control loop (no game):", control);
    console.log("MEASURED B1961(4) ui.step night.first s1987 (3 runs):", s1987);
    expect(s1987.worstsMs.length).toBe(RUNS);
    expect(s1987.leastWorstMs).toBeLessThanOrEqual(BAR_MS);
  });
});
