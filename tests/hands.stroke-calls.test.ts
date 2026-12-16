// THE LAST STROKE ASKS THE TABLE'S PLAY NOTHING INSIDE A TICK (the lead's B1732, 3: the bar for the bound's flag
// ON is "no restOf call inside the step on any tick of four seeds" and "the stroke's worst tick under 2.0 ms").
// The bound's flag stays OFF in the game; this row is what stands between it and ON, and it is committed failing.
//
// How it is read: the port's restOf and letGoAhead (the table's play of a thing let go, src/hands/port.ts) are
// stood in for by themselves with a count that keeps each call's run and tick. Both flags are on, as the mouse's
// rows set them. The mouse's left hand takes a stack and the keys and is sent to places past the bound (the same
// places as tests/hands.mouse-freeplace and tests/hands.mouse-reach), held 90 ticks, the button comes up, 200
// ticks more; the made-up player plays hand.whole on seeds 1987, 2, 5 and 9. Every call counted here is made
// inside a step (nothing else runs between the steps). Each tick of the mouse's runs is timed about its step.
// The time is this machine's, with whatever ran beside it: the count is the bar that does not move with load.
//
// EVERY CALL OF THE PORT INSIDE A TICK (the lead's B1768, 2: "The bar of 2.0 ms binds every call made inside a
// tick."): every function of the table's port is timed about each outermost call in the mouse's runs, and the
// worst single call of each name is printed and held to the same 2.0 ms. Printed beside them, for the reader: the
// worst of 30 whole ticks of the same night before anything is taken (the tick timed here is the whole world's
// step, the table's and the game's with the hands'), so it can be seen how much of a tick is not the stroke's.
//
// TWO TIMES, APART (the lead's B1908, 3: "the row times two things apart and prints both: the hands' own step in a
// tick (bar 2.0 ms, binds) and the whole world's step (printed, not bound in this row)"). The hands' own step is
// the mouse's source asked for the tick's inputs (`at`, src/hands/sources/mouse.ts: the engine calls it once a
// tick, src/core/engine.ts), every call it makes of the port inside it. The whole world's step is the engine's
// tick about it. The whole tick over 2.0 ms stays NOT MET in the whole game's list; it is not judged here. The
// made-up player's own step is not timed here (its source is made inside the night); its calls are counted.
//
// THREE READS OF EACH RUN, AND THE MACHINE BESIDE THEM (the lead's B1950, 2: "Each run is read 3 times and the
// least of the three worsts is bound at 2.0 ms, all three printed. The control loop of 0.24 ms pieces is read
// beside each run and printed, so a stalled machine shows in the row's own print. ... The bar stays 2.0 ms.").
// MEASURED before it, the keys sent to (0.44, 0) read 21 times: the tick the row had named (4011) was 0.23 to
// 0.26 ms on 21 of 21; other ticks of 2.7 to 52 ms fell on 3 of 13 reads, never the same tick twice, with no
// collection of the runtime inside them; and a loop of arithmetic that calls nothing of the game, timed on the same
// machine, had pieces of 32 ms. So each of the mouse's runs is made three times from the start; what binds, for
// the hands' own step and for each function of the port, is the least of the three reads' worsts: work that is
// over the bar is over it on every read, a stall of the machine is not. The control is one piece of plain
// arithmetic (about 0.24 ms on the machine this was written on) timed after every tick of every read; its middle,
// its worst and its count over 2.0 ms are printed for each read and bind nothing.
//
// NO CALL OF THE TABLE'S FREE PLACE FROM THE HANDS (B1950, 1: "the hand names the pointer's place bare and makes
// no freePlace call; the table's let-go finds the free place ... Your row reads the hands' own step, with no
// freePlace call from the hands on any tick, and prints the table's step on the button-up tick beside it."): the
// port's freePlace is counted over every tick of the mouse's runs and bound at 0. Printed for each read: the
// whole world's step less the hands' own (the table's and the game's work) on the tick the button comes up and on
// the tick the hands' slice names the place (the let-go).
import { PerformanceObserver, constants } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { TablePort } from "../src/hands/port";
import { BOUND, HOVER } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { bench, ownThings } from "./hands.mouse-reach.bench";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
/** The stroke's worst tick, ms (the lead's B1732, 3). */
const TICK_MS = 2.0;
/** How many times each of the mouse's runs is read (the lead's B1950, 2). */
const READS = 3;
const ROWS: [string, number, number][] = [
  ["stack", 0.44, 0],
  ["keys", 0.44, 0],
  ["keys", 0.3, -0.33],
  ["stack", 0, -0.3],
];

describe("the last stroke and the table's play (the lead's B1732, 3)", () => {
  it(
    "with the bound's flag on, no tick calls the table's play of a thing let go (restOf, letGoAhead) and none calls the port's freePlace from the hands, on a carry past the bound (the milliseconds are printed, B8045): the mouse's hand sending a stack and the keys, and the made-up player on seeds 1987, 2, 5 and 9",
    { timeout: 600_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const port = tablePort as {
        restOf?: TablePort["restOf"];
        letGoAhead?: TablePort["letGoAhead"];
      };
      const ownRest = tablePort.restOf;
      const ownAhead = tablePort.letGoAhead;
      const calls: { run: string; tick: number; what: string }[] = [];
      let run = "";
      if (ownRest)
        port.restOf = (...a: Parameters<NonNullable<TablePort["restOf"]>>) => {
          calls.push({ run, tick: a[0].tick, what: "restOf" });
          return ownRest(...a);
        };
      if (ownAhead)
        port.letGoAhead = (
          ...a: Parameters<NonNullable<TablePort["letGoAhead"]>>
        ) => {
          calls.push({ run, tick: a[0].tick, what: "letGoAhead" });
          return ownAhead(...a);
        };
      // every function of the port, timed about its outermost call
      const all = tablePort as unknown as Record<string, unknown>;
      const ownAll: Record<string, unknown> = {};
      let worstCall = new Map<string, { ms: number; n: number }>();
      let depth = 0;
      for (const name of Object.keys(all)) {
        const f = all[name];
        if (typeof f !== "function") continue;
        ownAll[name] = f;
        all[name] = (...a: unknown[]) => {
          const t0 = performance.now();
          depth++;
          try {
            return (f as (...x: unknown[]) => unknown)(...a);
          } finally {
            depth--;
            if (depth === 0 && run.startsWith("the mouse")) {
              const ms = performance.now() - t0;
              const row = worstCall.get(name) ?? { ms: 0, n: 0 };
              row.n++;
              if (ms > row.ms) row.ms = ms;
              worstCall.set(name, row);
            }
          }
        };
      }
      const was = HOVER.onArm;
      const wasBound = BOUND.on;
      HOVER.onArm = true;
      BOUND.on = true;
      // the control: plain arithmetic that calls nothing of the game
      const work = (n: number) => {
        let x = 0;
        for (let i = 0; i < n; i++) x += Math.sin(i * 0.001) * Math.cos(x);
        return x;
      };
      for (let i = 0; i < 2000; i++) work(12000);
      type Read = {
        own: number;
        ownTick: number;
        ownOver: number;
        ms: number;
        tick: number;
        over: number;
        plain: number;
        ownPlain: number;
        calls: Map<string, { ms: number; n: number }>;
        ctl: { mid: number; worst: number; over: number };
        up: { own: number; rest: number };
        letGo: { after: number; own: number; rest: number } | null;
      };
      const reads: { run: string; reads: Read[] }[] = [];
      // A LONE READ OVER THE BAR AND THE MACHINE'S OWN CLEARING UP (printed, binds nothing). MEASURED in three gates
      // of four on Dec 6: one read of a run stood over 2.0 ms (22.97, 5.88, 7.43) on a tick on which the other two
      // reads stood under it, with the control clean; the control is plain arithmetic that makes nothing and so
      // cannot see a garbage collection. Here each collection of the run is written down with its start and its
      // length (Node's own record), and for each tick whose hands' step stood over the bar the line below says what
      // collection lay inside that step.
      // CLOSED AS NOT THE HANDS' CODE (the lead's B2060 (4), Dec 6, 2026), on three probes:
      //  1. this print, the row alone on the scratch merge 2a4e5d44 (the join 81685149 with 6e144ba9 reverted, the
      //     table's 1e041168, the hands' 3c9413ca), MEASURED by the hands' builder: steps of 12.14 ms (tick 3820)
      //     and 14.37 ms (tick 3812) held 0 collections; of 3480 timed steps 27 held one, the longest such step
      //     1.41 ms, so the two clocks are one.
      //  2. a CPU profile of this row on the same tree (the inspector's Profiler, 158 us between samples in the
      //     middle), MEASURED by the hands' builder: a step of 4.24 ms held 0 samples and a step of 3.91 ms held
      //     one gap of 3,297 us between two samples; no sample named the garbage collector.
      //  3. the page's builder's probe on the same tree, STATED by the lead: 0 of 3,480 timed steps over 2.0 ms,
      //     the longest step that held a collection 1.64 ms.
      // What a lone read costs on a real headset is UNKNOWN. Nothing further is read here; the bar is as it was.
      const collections: { start: number; ms: number; kind: number }[] = [];
      const watcher = new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          collections.push({
            start: e.startTime,
            ms: e.duration,
            kind:
              (e as unknown as { detail?: { kind?: number } }).detail?.kind ??
              0,
          });
      });
      watcher.observe({ entryTypes: ["gc"] });
      const overs: {
        run: string;
        read: number;
        tick: number;
        t0: number;
        ms: number;
      }[] = [];
      // (every timed step of the hands, its start and its length: the check that the two clocks are one)
      const steps: number[] = [];
      try {
        const feltY = config.seat.tableHeightM;
        for (const [what, px, pz] of ROWS) {
          const name = `the mouse, ${what} to (${px}, ${pz})`;
          const three: Read[] = [];
          for (let k = 0; k < READS; k++) {
            run = "";
            const b = bench("left");
            // the hands' own step: the source's `at`, timed about each call (one a tick)
            const src = b.mouse as unknown as {
              at: (tick: number, world: unknown) => unknown;
            };
            const ownAt = src.at.bind(src);
            let ownMs = 0;
            let ownT0 = 0;
            src.at = (tick, world) => {
              const t0 = performance.now();
              try {
                return ownAt(tick, world);
              } finally {
                ownMs = performance.now() - t0;
                ownT0 = t0;
              }
            };
            let plainMs = 0;
            let ownPlain = 0;
            for (let i = 0; i < 30; i++) {
              const t0 = performance.now();
              b.step(1);
              plainMs = Math.max(plainMs, performance.now() - t0);
              ownPlain = Math.max(ownPlain, ownMs);
            }
            run = name;
            worstCall = new Map();
            const id =
              what === "keys"
                ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
                : ownThings(b)[0]!;
            expect(b.take(id), `${run}: taken`).toBe("left");
            b.mark();
            b.to([px, feltY, pz], 0.0001);
            const r: Read = {
              own: 0,
              ownTick: 0,
              ownOver: 0,
              ms: 0,
              tick: 0,
              over: 0,
              plain: plainMs,
              ownPlain,
              calls: worstCall,
              ctl: { mid: 0, worst: 0, over: 0 },
              up: { own: 0, rest: 0 },
              letGo: null,
            };
            const ctl: number[] = [];
            const timed = (n: number, afterUp: boolean) => {
              for (let i = 0; i < n; i++) {
                const t0 = performance.now();
                b.step(1);
                const ms = performance.now() - t0;
                steps.push(ownT0, ownMs);
                if (ownMs > TICK_MS) {
                  r.ownOver++;
                  overs.push({
                    run: name,
                    read: k + 1,
                    tick: b.world.tick,
                    t0: ownT0,
                    ms: ownMs,
                  });
                }
                if (ownMs > r.own) {
                  r.own = ownMs;
                  r.ownTick = b.world.tick;
                }
                if (ms > TICK_MS) r.over++;
                if (ms > r.ms) {
                  r.ms = ms;
                  r.tick = b.world.tick;
                }
                if (afterUp && i === 0) r.up = { own: ownMs, rest: ms - ownMs };
                const sent = (
                  b.world.hands.more as unknown as Record<
                    string,
                    { sentTo?: { tick: number } | null } | undefined
                  >
                ).left?.sentTo;
                if (afterUp && !r.letGo && sent)
                  r.letGo = { after: i, own: ownMs, rest: ms - ownMs };
                const c0 = performance.now();
                work(12000);
                ctl.push(performance.now() - c0);
              }
            };
            timed(90, false);
            b.mouse.push(b.world.tick, { type: "up" });
            timed(200, true);
            run = "";
            const sorted = [...ctl].sort((x, y) => x - y);
            r.ctl = {
              mid: sorted[sorted.length >> 1]!,
              worst: sorted[sorted.length - 1]!,
              over: ctl.filter((m) => m > TICK_MS).length,
            };
            three.push(r);
          }
          reads.push({ run: name, reads: three });
        }
        for (const seed of SEEDS) {
          run = `the made-up player, seed ${seed}`;
          const night = startNight({ preset: "hand.whole", seed });
          night.engine.step(TICKS);
        }
      } finally {
        HOVER.onArm = was;
        BOUND.on = wasBound;
        if (ownRest) port.restOf = ownRest;
        if (ownAhead) port.letGoAhead = ownAhead;
        for (const name of Object.keys(ownAll)) all[name] = ownAll[name];
      }
      const by = new Map<string, { run: string; tick: number; n: number }>();
      const runs = new Map<string, { rest: number; ahead: number }>();
      for (const k of calls) {
        const key = `${k.run}|${k.tick}`;
        const row = by.get(key);
        if (row) row.n++;
        else by.set(key, { run: k.run, tick: k.tick, n: 1 });
        const r = runs.get(k.run) ?? { rest: 0, ahead: 0 };
        if (k.what === "restOf") r.rest++;
        else r.ahead++;
        runs.set(k.run, r);
      }
      const ticksOf = (name: string) =>
        [...by.values()].filter((r) => r.run === name);
      const lines = [...runs].map(([name, n]) => {
        const ts = ticksOf(name);
        const most = ts.reduce((a, r) => (r.n > a.n ? r : a), ts[0]!);
        return `${name}: restOf ${n.rest}, letGoAhead ${n.ahead}, on ${ts.length} ticks, the most ${most.n} on tick ${most.tick}`;
      });
      console.log(
        `[stroke-calls] the port ${ownRest ? "offers" : "does not offer"} restOf and ${ownAhead ? "offers" : "does not offer"} letGoAhead; calls by run: ${lines.join("; ") || "none"}`,
      );
      const f2 = (x: number) => x.toFixed(2);
      // (Node hands the collections over after the running piece of the test has ended: wait for them)
      await new Promise((done) => setTimeout(done, 200));
      watcher.disconnect();
      const kindOf = (k: number) =>
        k === constants.NODE_PERFORMANCE_GC_MAJOR
          ? "major"
          : k === constants.NODE_PERFORMANCE_GC_MINOR
            ? "minor"
            : k === constants.NODE_PERFORMANCE_GC_INCREMENTAL
              ? "incremental"
              : k === constants.NODE_PERFORMANCE_GC_WEAKCB
                ? "weak callbacks"
                : `kind ${k}`;
      const inside = (o: { t0: number; ms: number }) =>
        collections.filter(
          (g) => g.start < o.t0 + o.ms && g.start + g.ms > o.t0,
        );
      let withOne = 0;
      let longestWithOne = 0;
      for (let i = 0; i < steps.length; i += 2) {
        const o = { t0: steps[i]!, ms: steps[i + 1]! };
        if (inside(o).length) {
          withOne++;
          longestWithOne = Math.max(longestWithOne, o.ms);
        }
      }
      console.log(
        `[stroke-calls] the hands' own steps over ${TICK_MS} ms in the mouse's runs and the garbage collections inside them (printed, binds nothing): ${
          overs.length
            ? overs
                .map((o) => {
                  const g = inside(o);
                  return `${o.run}, read ${o.read}, tick ${o.tick}: ${f2(o.ms)} ms, ${g.length ? g.map((x) => `a ${kindOf(x.kind)} collection of ${f2(x.ms)} ms`).join(" and ") + ` inside it, ${f2(o.ms - g.reduce((a, x) => a + x.ms, 0))} ms without` : "no collection inside it"}`;
                })
                .join(" | ")
            : "none"
        }; collections seen in the whole row: ${collections.length}, ${collections.filter((g) => g.kind === constants.NODE_PERFORMANCE_GC_MAJOR).length} of them major, the longest ${f2(Math.max(0, ...collections.map((g) => g.ms)))} ms; of the ${steps.length / 2} timed steps of the hands, ${withOne} hold a collection (the two clocks are one if this is over 0), the longest such step ${f2(longestWithOne)} ms`,
      );
      const least = (xs: number[]) => Math.min(...xs);
      console.log(
        `[stroke-calls] the hands' own step in a tick of each of the mouse's runs, its worst in each of ${READS} reads, ms (the bar ${TICK_MS} binds the least): ${reads.map((s) => `${s.run}: ${s.reads.map((r) => `${f2(r.own)} at tick ${r.ownTick} (${r.ownOver} ticks over ${TICK_MS})`).join(", ")}; the least ${f2(least(s.reads.map((r) => r.own)))}`).join(" | ")}`,
      );
      console.log(
        `[stroke-calls] the control beside each read (a piece of plain arithmetic timed after every tick; binds nothing), ms, its middle / its worst / pieces over ${TICK_MS}: ${reads.map((s) => `${s.run}: ${s.reads.map((r) => `${r.ctl.mid.toFixed(3)} / ${f2(r.ctl.worst)} / ${r.ctl.over}`).join(", ")}`).join(" | ")}`,
      );
      console.log(
        `[stroke-calls] the whole world's step less the hands' own (the table's and the game's), ms, in each read, on the tick the button comes up: ${reads.map((s) => `${s.run}: ${s.reads.map((r) => `${f2(r.up.rest)} (the hands' own ${f2(r.up.own)})`).join(", ")}`).join(" | ")}; on the tick the hands' slice names the place: ${reads.map((s) => `${s.run}: ${s.reads.map((r) => (r.letGo ? `${f2(r.letGo.rest)} (${r.letGo.after} ticks after the button; the hands' own ${f2(r.letGo.own)})` : "no place named")).join(", ")}`).join(" | ")}`,
      );
      console.log(
        `[stroke-calls] the whole world's step in the same ticks, its worst in each read, ms (printed, not judged in this row): ${reads.map((s) => `${s.run}: ${s.reads.map((r) => `${f2(r.ms)} at tick ${r.tick} (${r.over} over ${TICK_MS})`).join(", ")}`).join(" | ")}`,
      );
      console.log(
        `[stroke-calls] before anything is taken, the worst of 30 ticks in each read, ms, the whole world's step / the hands' own: ${reads.map((s) => `${s.run}: ${s.reads.map((r) => `${f2(r.plain)} / ${f2(r.ownPlain)}`).join(", ")}`).join(" | ")}`,
      );
      // each function of the port: its worst single call in each read of each run; the least of the reads binds
      const names = new Set<string>();
      for (const s of reads)
        for (const r of s.reads) for (const n of r.calls.keys()) names.add(n);
      const callRows = [...names]
        .map((n) => {
          const by = reads.map((s) => {
            const each = s.reads.map((r) => r.calls.get(n)?.ms ?? 0);
            return {
              run: s.run,
              each,
              least: least(each),
              calls: s.reads.map((r) => r.calls.get(n)?.n ?? 0),
            };
          });
          return {
            name: n,
            by,
            top: by.reduce((x, y) => (y.least > x.least ? y : x), by[0]!),
          };
        })
        .sort((x, y) => y.top.least - x.top.least);
      console.log(
        `[stroke-calls] the worst single call of each of the port's functions inside a tick, ms, the run whose least of ${READS} reads is greatest (the bar ${TICK_MS} binds the least): ${callRows.map((c) => `${c.name}: ${c.top.each.map(f2).join(", ")}; the least ${f2(c.top.least)} (${c.top.run}; ${c.top.calls.join(", ")} calls)`).join(" | ")}`,
      );
      const freeCalls = reads.map(
        (s) =>
          `${s.run}: ${s.reads.map((r) => r.calls.get("freePlace")?.n ?? 0).join(", ")}`,
      );
      console.log(
        `[stroke-calls] calls of the port's freePlace from the hands in each read (the bar 0, B1950, 1): ${freeCalls.join(" | ")}`,
      );
      expect
        .soft(
          lines,
          "runs in which a tick calls the table's play of a thing let go",
        )
        .toEqual([]);
      expect
        .soft(
          reads
            .filter((s) =>
              s.reads.some((r) => (r.calls.get("freePlace")?.n ?? 0) > 0),
            )
            .map((s) => s.run),
          "runs in which the hands call the port's freePlace on a tick",
        )
        .toEqual([]);
      // WALL TIME BINDS NOTHING HERE (the lead's B8045, Dec 15, 2026: "Eliminate wall-time pass/fail from
      // stroke-calls, retain per-tick functional assertions"; kit/05-ARCHITECTURE.md, Tests: a test asserts by
      // ticks, seconds are printed as measures). What still binds, on every tick: no call of the table's play of a
      // thing let go, and no call of the port's freePlace from the hands. The milliseconds are printed as measures.
      const overCalls = callRows.flatMap((c) => c.by.filter((by) => by.least > TICK_MS).map((by) => `${c.name} ${f2(by.least)} ms (${by.run})`));
      const overOwn = reads.filter((s) => least(s.reads.map((r) => r.own)) > TICK_MS).map((s) => `${s.run} ${f2(least(s.reads.map((r) => r.own)))} ms`);
      console.log(
        `[stroke-calls] measures over ${TICK_MS} ms, the least of ${READS} reads (printed, binds nothing; B8045): calls of the port: ${overCalls.join(", ") || "none"}; the hands' own step: ${overOwn.join(", ") || "none"}`,
      );
    },
  );
});
