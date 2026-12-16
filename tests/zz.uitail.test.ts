// B8843 REPLAY HARNESS, not a gate and not for a join: the gate's own measure (3 runs a seed, first cold), each slow ui.step set beside
// the collector (gc entries), the scheduler (/proc/thread-self/schedstat: time waited for a core, switches)
// and a fixed spin with no game in it run right after each ui.step (host control on the same timeline).
import { beforeAll, describe, expect, it } from "vitest";
import { performance, PerformanceObserver } from "node:perf_hooks";
import * as fs from "node:fs";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
const SEEDS = (process.env.SEEDS ?? "2,1987").split(",").map(Number);
const RUNS = Number(process.env.RUNS ?? 3);
const KEEP_NEST = process.env.KEEP_NEST === "1";
const SLOW = Number(process.env.SLOW ?? 1.5);
beforeAll(async () => { await readTheList(); });
const fd = fs.openSync("/proc/thread-self/schedstat", "r");
const b0 = Buffer.alloc(96), b1 = Buffer.alloc(96);
const parse = (b: Buffer, n: number) => b.toString("latin1", 0, n).trim().split(/\s+/).map(Number);
const steal = () => Number(fs.readFileSync("/proc/stat", "latin1").split("\n")[0]!.trim().split(/\s+/)[8]);
let sink = 0;
// Host control with no game and no sums to compile: read the clock for 0.25 ms and keep the longest gap between two readings.
let gapWorst = 0;
const spin = (_n: number) => { const s = performance.now(); let p = s, g = 0; for (;;) { const q = performance.now(); if (q - p > g) g = q - p; p = q; if (q - s >= 0.25) break; } gapWorst = g; sink++; };
describe("tail", () => {
  it("slow ticks beside gc and host", async () => {
    const gcs: { start: number; dur: number; kind: number }[] = [];
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) gcs.push({ start: e.startTime, dur: e.duration, kind: (e as any).detail?.kind ?? -1 });
    });
    obs.observe({ entryTypes: ["gc"] });
    // spin length for about 0.25 ms
    let N = 20000;
    for (let k = 0; k < 200; k++) spin(N);
    { const t = performance.now(); for (let k = 0; k < 50; k++) spin(N); const per = (performance.now() - t) / 50; N = Math.max(1000, Math.round((N * 0.25) / per)); console.log(`TAIL spin N ${N} for about 0.25 ms (20000 took ${per.toFixed(4)} ms)`); }
    type Row = { seed: number; run: number; tick: number; t0: number; t1: number; grew: number; wait: number; sw: number; what: string };
    const rows: Row[] = [];
    const perRun: string[] = [];
    for (const seed of SEEDS) for (let run = 0; run < RUNS; run++) {
      const n = startNight({ preset: "night.first", seed, captions: true, autoplay: true, mode: "capture" });
      const ui = (n.engine as any).systems.find((x: any) => x.name === "ui");
      const origRaw = ui.step;
      const orig = ui.step.bind(ui);
      let peak = 0, peakTick = -1, sPeak = 0, sOver1 = 0, over = 0, sSum = 0, cnt = 0;
      const st0 = steal();
      ui.step = (...a: unknown[]) => {
        const n0 = fs.readSync(fd, b0, 0, 96, 0);
        const h0 = process.memoryUsage().heapUsed;
        const t0 = performance.now();
        orig(...a);
        const t1 = performance.now();
        const h1 = process.memoryUsage().heapUsed;
        const n1 = fs.readSync(fd, b1, 0, 96, 0);
        const d = t1 - t0;
        if (d > peak) { peak = d; peakTick = n.engine.world.tick; }
        if (d > 2) over++;
        if (d > SLOW) { const p0 = parse(b0, n0), p1 = parse(b1, n1); rows.push({ seed, run, tick: n.engine.world.tick, t0, t1, grew: h1 - h0, wait: (p1[1]! - p0[1]!) / 1e6, sw: p1[2]! - p0[2]!, what: "ui" }); }
        // host control: the same spin after every ui.step
        const m0 = fs.readSync(fd, b0, 0, 96, 0);
        const s0 = performance.now();
        spin(N);
        const s1 = performance.now();
        const m1 = fs.readSync(fd, b1, 0, 96, 0);
        const sd = gapWorst;
        sSum += sd; cnt++;
        if (sd > sPeak) sPeak = sd;
        if (sd > 0.5) sOver1++;
        if (sd > 0.5) { const p0 = parse(b0, m0), p1 = parse(b1, m1); rows.push({ seed, run, tick: n.engine.world.tick, t0: s0, t1: s1, grew: 0, wait: (p1[1]! - p0[1]!) / 1e6, sw: p1[2]! - p0[2]!, what: "spin" }); }
      };
      for (let i = 0; i < 7200 && !n.engine.world.game.over; i++) n.engine.step(1);
      const same = ui.step !== undefined; // the ui system is one object for every night here: put its step back
      if (same) { if (KEEP_NEST) { /* as the gate does: leave the wrapper on */ } else ui.step = origRaw; }
      perRun.push(`TAIL seed ${seed} run ${run}: ui worst ${peak.toFixed(3)} ms at tick ${peakTick}, over 2 ms ${over}; control (clock read for 0.25 ms after each ui.step): mean longest gap ${(sSum / cnt).toFixed(4)}, worst gap ${sPeak.toFixed(3)} ms, gaps over 0.5 ms ${sOver1}; steal ticks in run ${steal() - st0}`);
    }
    await new Promise((r) => setTimeout(r, 50));
    obs.disconnect();
    for (const l of perRun) console.log(l);
    console.log(`TAIL gc entries ${gcs.length} by kind ${JSON.stringify(gcs.reduce((m: Record<string, number>, x) => ((m[x.kind] = (m[x.kind] ?? 0) + 1), m), {}))}; longest ${Math.max(...gcs.map((g) => g.dur)).toFixed(2)} ms`);
    for (const r of rows) {
      const g = gcs.filter((x) => x.start < r.t1 && x.start + x.dur > r.t0);
      console.log(`TAILROW ${r.what} seed ${r.seed} run ${r.run} tick ${r.tick}: ${(r.t1 - r.t0).toFixed(3)} ms${r.what === "spin" ? " (0.25 asked)" : ""}; gc ${g.reduce((a, x) => a + x.dur, 0).toFixed(3)} ms kinds ${g.map((x) => x.kind).join("/") || "-"}; waited for a core ${r.wait.toFixed(3)} ms, switches ${r.sw}; grew ${(r.grew / 1024).toFixed(0)} KB`);
    }
    expect(perRun.length).toBe(SEEDS.length * RUNS);
  }, 600_000);
});
