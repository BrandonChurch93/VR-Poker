// B8843 REPLAY HARNESS, not a gate and not for a join: placeCaption alone on the heavy ticks: least time over warm runs, middle KB grown.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { performance } from "node:perf_hooks";
const rec = { kb: 0, ms: 0, n: 0 };
vi.mock("../src/ui/placer", async (orig) => {
  const m: any = await orig();
  return {
    ...m,
    placeCaption: (...a: unknown[]) => {
      const h0 = process.memoryUsage().heapUsed;
      const t0 = performance.now();
      const r = m.placeCaption(...a);
      rec.ms += performance.now() - t0;
      rec.kb += (process.memoryUsage().heapUsed - h0) / 1024;
      rec.n++;
      return r;
    },
  };
});
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
const SEED = Number(process.env.SEED ?? 2);
const RUNS = Number(process.env.RUNS ?? 8);
beforeAll(async () => { await readTheList(); });
describe("placeCaption on heavy ticks", () => {
  it("ms and kb", () => {
    const pm: number[][] = [], pk: number[][] = [], sm: number[][] = [], sk: number[][] = [];
    for (let run = 0; run < RUNS; run++) {
      const n = startNight({ preset: "night.first", seed: SEED, captions: true, autoplay: true, mode: "capture" });
      const ui = (n.engine as any).systems.find((x: any) => x.name === "ui");
      const orig = ui.step;
      let i = 0;
      ui.step = (...a: unknown[]) => {
        rec.kb = 0; rec.ms = 0; rec.n = 0;
        const h0 = process.memoryUsage().heapUsed;
        const t0 = performance.now();
        orig.apply(ui, a);
        const d = performance.now() - t0;
        const k = (process.memoryUsage().heapUsed - h0) / 1024;
        if (run > 0) { (pm[i] ??= []).push(rec.ms); (pk[i] ??= []).push(rec.kb); (sm[i] ??= []).push(d); (sk[i] ??= []).push(k); }
      };
      for (i = 0; i < 7200 && !n.engine.world.game.over; i++) n.engine.step(1);
      ui.step = orig;
    }
    const mid = (v: number[]) => { const w = v.filter((x) => x >= 0).sort((a, b) => a - b); return w.length ? w[Math.floor(w.length / 2)]! : -1; };
    const rows = pm.map((v, i) => ({ i, p: Math.min(...v), s: Math.min(...sm[i]!), pk: mid(pk[i]!), sk: mid(sk[i]!) }));
    const top = [...rows].sort((a, b) => b.s - a.s).slice(0, 12);
    const sum = (f: (r: (typeof rows)[number]) => number) => top.reduce((x, r) => x + f(r), 0);
    console.log(`PT seed ${SEED}, 12 heaviest ticks, least over ${RUNS - 1} warm runs: placeCaption summed ${sum((r) => r.p).toFixed(3)} ms (worst ${Math.max(...top.map((r) => r.p)).toFixed(3)}), ui.step summed ${sum((r) => r.s).toFixed(3)} ms (worst ${top[0]!.s.toFixed(3)}); middle KB placeCaption ${(sum((r) => r.pk) / 12).toFixed(0)}, ui.step ${(sum((r) => r.sk) / 12).toFixed(0)}`);
    console.log(`PT seed ${SEED} all ticks: placeCaption summed least ${rows.reduce((x, r) => x + r.p, 0).toFixed(1)} ms, ui.step summed least ${rows.reduce((x, r) => x + r.s, 0).toFixed(1)} ms; ticks ${top.map((r) => "i" + r.i).join(" ")}`);
    expect(rows.length).toBeGreaterThan(0);
  }, 300_000);
});
