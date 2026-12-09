// SCRATCH, never committed (B3926; zz.cost4 with ACT=<action>: the marks of pot_hook.py on the ticks of that
// action inside the windows AT, and on every other tick of them).
// SCRATCH, never committed (B3371): sal.draw's cost a tick over a whole night by the count of won stacks standing
// in his place, and (PARTS=1, with the scratch marks of /tmp/zz/cost3_hook.py in man.ts) by its parts.
import { performance } from "node:perf_hooks";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { SALS_PLACE as B } from "../src/scenes/sal/built/moneyway";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const TIERS = (process.env.TIERS ?? "film,rough").split(",") as ("film" | "rough")[];
const PARTS = process.env.PARTS === "1";
const WIN = 1000;
const SPOT = (process.env.SPOT ?? "").split(",").filter((x) => x !== "").map((x) => x.split("-").map(Number)).map(([a, b]) => [a!, b ?? a!] as const);
const END = Number(process.env.END ?? 1e9);
const AT = (process.env.AT ?? "").split(",").filter((x) => x !== "").map(Number);
const COUNTS = [1, 3, 6, 12];
const ACT = process.env.ACT ?? "";
type T = { b: Record<string, number>; r: Record<string, number>; c: Record<string, number>; last: number; ticks: number; ms: number; p: number; pd: number; mx: number; u: Record<string, number>; un: Record<string, number> };
const g = globalThis as any;
if (PARTS) {
  const seen = new Set<string>();
  g.__zzSeen = seen;
  g.__zzPose = (name: string, step: number): void => { const t: T | null = g.__zzT; if (!t) return; t.p++; seen.add(`${name}|${step}`); };
  g.__zzW = (name: string, ms: number): void => { const t: T | null = g.__zzT; if (!t) return; t.u[name] = (t.u[name] ?? 0) + ms; t.un[name] = (t.un[name] ?? 0) + 1; };
  g.__zzMix = (): void => { const t: T | null = g.__zzT; if (t) t.mx++; };
  let depth = 0;
  g.__zzRoot = (root: any, body: any): void => {
    for (const [o, label] of [[root, "the man's whole tree"], [body, "the body's tree"]] as const) {
      const orig = o.updateMatrixWorld;
      o.updateMatrixWorld = function (force?: boolean): void {
        const t: T | null = g.__zzT;
        if (!t || depth > 0) { depth++; try { orig.call(this, force); } finally { depth--; } return; }
        depth++;
        const t0 = performance.now();
        try { orig.call(this, force); } finally { depth--; }
        const key = `${label}${g.__zzIn ? ` inside ${g.__zzIn}` : ""}`;
        t.u[key] = (t.u[key] ?? 0) + (performance.now() - t0);
        t.un[key] = (t.un[key] ?? 0) + 1;
      };
    }
  };
  g.__zzMark = (name: string): void => {
    const t: T | null = g.__zzT;
    if (!t) return;
    const now = performance.now();
    if (name !== "start") t.b[name] = (t.b[name] ?? 0) + (now - t.last);
    g.__zzLast = name;
    t.last = now;
  };
  g.__zzWrap = (o: any, pre: string): any => {
    const out: any = {};
    for (const key of Object.keys(o)) {
      const f = o[key];
      if (typeof f !== "function") { out[key] = f; continue; }
      out[key] = (...a: unknown[]) => {
        const t: T | null = g.__zzT;
        if (!t) return f(...a);
        const inWas = g.__zzIn; g.__zzIn = pre + key;
        const t0 = performance.now();
        const v = f(...a);
        const zzD = performance.now() - t0;
        t.r[pre + key] = (t.r[pre + key] ?? 0) + zzD;
        if (g.__zzLast === "6 the standing glass's guard") { const k7 = `7: ${pre + key}`; t.u[k7] = (t.u[k7] ?? 0) + zzD; t.un[k7] = (t.un[k7] ?? 0) + 1; }
        g.__zzIn = inWas;
        t.c[pre + key] = (t.c[pre + key] ?? 0) + 1;
        return v;
      };
    }
    return out;
  };
}
describe(`pot seed ${SEED}`, () => {
  for (const tier of TIERS) {
    it(`${tier}`, async () => {
      { const ac: any = await import("../src/scenes/sal/built/posedcheck"); if (ac.askCheck && process.env.ASKCHECK === "1") { ac.askCheck.on = true; ac.askCheck.made = 0; ac.askCheck.leftOut = 0; ac.askCheck.differ = 0; ac.askCheck.first = ""; } }
      const listRead = await readTheList(); console.log(String((listRead as any).said ?? "").slice(0, 120));
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = await builtSal({ site: "/", standIn: () => { throw new Error("stand-in asked"); }, load: () => joinFromDisk(tier) })(SAL, stage, ctx);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const ms: number[] = [], won: number[] = [], near: number[] = [];
      const firstAt = new Map<number, number>(); // count -> index of the first tick with at least that many
      const wins = new Map<string, T>();
      const acts = new Map<string, { n: number; s: number }>(), actsAt = new Map<string, { n: number; s: number }>();
      const top: { d: number; i: number; w: number; key: string }[] = [];
      let spikes = 0, spikeMs = 0;
      const winOf = (name: string): T => { let t = wins.get(name); if (!t) { t = { b: {}, r: {}, c: {}, last: 0, ticks: 0, ms: 0, p: 0, pd: 0, mx: 0, u: {}, un: {} }; wins.set(name, t); } return t; };
      while (!world.game.over && ms.length < END) {
        n.engine.step(1);
        let w = 0;
        for (const t of world.things.list as any[]) if (t.where === "table" && t.kind === "stack" && !(typeof t.id === "string" && t.id.startsWith("stack.Sal.")) && t.p[0] >= B.x0 && t.p[0] <= B.x1 && t.p[2] >= B.z0 && t.p[2] <= B.z1) w++;
        const i = ms.length;
        for (const c of COUNTS) if (w >= c && !firstAt.has(c)) firstAt.set(c, i);
        let cur: T | null = null;
        if (PARTS) {
          // The windows: the WIN ticks from the first tick with at least c standing; "0" = every tick before the first won stack.
          if (!firstAt.has(1)) cur = winOf("0 standing (all ticks before the first)");
          for (const c of COUNTS) { const f = firstAt.get(c); if (f !== undefined && i - f < WIN) cur = winOf(`from the first tick with ${c}`); }
          for (const at of AT) if (i >= at && i < at + WIN) cur = winOf(`the window from ${at}`);
          for (const [a, b] of SPOT) if (i >= a && i <= b) cur = winOf(`the ticks ${a} to ${b}`);
          if (ACT) { const sm0 = (world.men as any).Sal; for (const at of AT) if (i >= at && i < at + WIN) cur = (ACT.endsWith(" (cut in)") ? `${sm0.action}${sm0.cut ? " (cut in)" : ""}` === ACT : sm0.action === ACT) ? winOf(`"${ACT}" in the window from ${at}`) : winOf(`every other tick of the window from ${at}`); }
        }
        g.__zzT = cur;
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier, diagnostic: "none", captions: false };
        if (cur) g.__zzMark("start");
        const t0 = performance.now();
        sal.draw(world, f);
        const d = performance.now() - t0;
        if (cur) { g.__zzMark("9 tail"); cur.ticks++; cur.ms += d; cur.pd += g.__zzSeen.size; }
        g.__zzSeen?.clear();
        ms.push(d); won.push(w);
        {
          const sm = (world.men as any).Sal;
          const key = `${sm.action}${sm.cut ? " (cut in)" : ""}`;
          const e = acts.get(key) ?? { n: 0, s: 0 }; e.n++; e.s += d; acts.set(key, e);
          for (const at of AT) if (i >= at && i < at + WIN) { const ka = `${at}|${key}`; const e2 = actsAt.get(ka) ?? { n: 0, s: 0 }; e2.n++; e2.s += d; actsAt.set(ka, e2); }
          if (d > 4) { spikes++; spikeMs += d; if (top.length < 6 || d > top[top.length - 1]!.d) { top.push({ d, i, w, key }); top.sort((x, y) => y.d - x.d); if (top.length > 6) top.pop(); } }
        }
      }
      g.__zzT = null;
      sal.dispose?.();
      const N = ms.length;
      const mean = (a: number, b: number): number => { let s = 0; for (let i = a; i < b; i++) s += ms[i]!; return s / Math.max(1, b - a); };
      // by count
      const by = new Map<number, { n: number; s: number }>();
      for (let i = 0; i < N; i++) { const e = by.get(won[i]!) ?? { n: 0, s: 0 }; e.n++; e.s += ms[i]!; by.set(won[i]!, e); }
      const byRows = [...by.entries()].sort((a, b) => a[0] - b[0]).map(([c, e]) => `${c}: ${(e.s / e.n).toFixed(3)} (${e.n})`);
      // the WIN ticks from the first tick with at least c
      const fromRows = COUNTS.map((c) => { const f = firstAt.get(c); if (f === undefined || f + WIN > N) return `${c}: never`; let lo = 99, hi = 0; for (let i = f; i < f + WIN; i++) { lo = Math.min(lo, won[i]!); hi = Math.max(hi, won[i]!); } return `${c}: ${mean(f, f + WIN).toFixed(3)} (tick ${f + 1}, ${lo} to ${hi} standing)`; });
      const f1 = firstAt.get(1) ?? N;
      // every window of WIN ticks in a row: the worst, and the worst among windows with none standing
      let run = 0; for (let i = 0; i < WIN; i++) run += ms[i]!;
      let worst = { m: run / WIN, at: 0 }, worst0 = { m: f1 >= WIN ? run / WIN : 0, at: 0 };
      const over = { film: 2.0, rough: 1.6 }[tier];
      let overN = 0, wins_ = 1;
      for (let a = 1; a + WIN <= N; a++) {
        run += ms[a + WIN - 1]! - ms[a - 1]!;
        const m = run / WIN; wins_++;
        if (m > worst.m) worst = { m, at: a };
        if (a + WIN <= f1 && m > worst0.m) worst0 = { m, at: a };
        if (m > over) overN++;
      }
      let lo = 99, hi = 0; for (let i = worst.at; i < worst.at + WIN; i++) { lo = Math.min(lo, won[i]!); hi = Math.max(hi, won[i]!); }
      console.log(`COST3 ${tier} seed ${SEED}${PARTS ? " (marks on)" : ""}: ${N} ticks drawn, mean ${mean(0, N).toFixed(3)} ms a tick | before the first won stack (${f1} ticks): ${mean(0, f1).toFixed(3)}; after: ${mean(f1, N).toFixed(3)} | the ${WIN} ticks from the first tick with at least c standing: ${fromRows.join("; ")} | every ${WIN} ticks in a row (${wins_} windows): worst ${worst.m.toFixed(3)} from tick ${worst.at + 1} (${lo} to ${hi} standing); worst with none standing ${worst0.m.toFixed(3)} from tick ${worst0.at + 1}; windows over ${over}: ${overN}`);
      console.log(`COST3 ${tier} seed ${SEED} by count standing, ms a tick (ticks): ${byRows.join(" | ")}`);
      console.log(`COST3A ${tier} seed ${SEED} by what Sal does, ms a tick (ticks), by the time it takes in all: ${[...acts.entries()].sort((x, y) => y[1].s - x[1].s).slice(0, 14).map(([k2, e]) => `${k2} ${(e.s / e.n).toFixed(3)} (${e.n})`).join(" | ")}`);
      for (const at of AT) console.log(`COST3A ${tier} seed ${SEED} the window from ${at}: ${[...actsAt.entries()].filter(([k2]) => k2.startsWith(`${at}|`)).sort((x, y) => y[1].s - x[1].s).map(([k2, e]) => `${k2.split("|")[1]} ${(e.s / e.n).toFixed(3)} (${e.n})`).join(" | ")}`);
      console.log(`COST3A ${tier} seed ${SEED} ticks over 4 ms: ${spikes}, ${spikeMs.toFixed(0)} ms in all of ${(mean(0, N) * N).toFixed(0)}; the largest: ${top.map((x) => `${x.d.toFixed(1)} ms at ${x.i} (${x.w} standing, ${x.key})`).join("; ")}`);
      { const ac: any = await import("../src/scenes/sal/built/posedcheck"); if (ac.askCheck) { console.log(`ASKCHECK ${tier}: ${JSON.stringify(ac.askCheck)}`); ac.askCheck.on = false; } }
      for (const [name, t] of wins) {
        const per = (x: number): string => (x / t.ticks).toFixed(3);
        const secs = Object.keys(t.b).sort().map((k) => `${k} ${per(t.b[k]!)}`).join("; ");
        const rig = Object.keys(t.r).sort((a, b) => t.r[b]! - t.r[a]!).filter((k) => t.r[k]! / t.ticks >= 0.002).map((k) => `${k} ${per(t.r[k]!)} (${(t.c[k]! / t.ticks).toFixed(2)} calls)`).join("; ");
        const ups = Object.keys(t.u).sort((x, y) => t.u[y]! - t.u[x]!).map((k2) => `${k2} ${per(t.u[k2]!)} (${(t.un[k2]! / t.ticks).toFixed(2)})`).join("; ");
        console.log(`COST4 ${tier} seed ${SEED} | ${name} | ${t.ticks} draws, ${per(t.ms)} ms a draw | the mix written ${(t.mx / t.ticks).toFixed(2)} times a draw; poses posed in it ${(t.p / t.ticks).toFixed(2)} a draw, different ones ${(t.pd / t.ticks).toFixed(2)} | timers, each inclusive, ms a draw (times a draw): ${ups}`);
        console.log(`COST3P ${tier} seed ${SEED} | ${name} | ${t.ticks} ticks, sal.draw ${per(t.ms)} ms a tick | sections in order: ${secs} | of which, by call: ${rig}`);
      }
      expect(N).toBeGreaterThan(WIN);
    }, 900_000);
  }
});
