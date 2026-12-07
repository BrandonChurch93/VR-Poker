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
const ROWS: [string, number, number][] = [
  ["stack", 0.44, 0],
  ["keys", 0.44, 0],
  ["keys", 0.3, -0.33],
  ["stack", 0, -0.3],
];

describe("the last stroke and the table's play (the lead's B1732, 3)", () => {
  it(
    "with the bound's flag on, no tick calls the table's play of a thing let go (restOf, letGoAhead), and the hands' own step takes over 2.0 ms on no tick of a carry past the bound: the mouse's hand sending a stack and the keys, and the made-up player on seeds 1987, 2, 5 and 9",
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
      const worstCall = new Map<
        string,
        { ms: number; run: string; n: number }
      >();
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
              const row = worstCall.get(name) ?? { ms: 0, run, n: 0 };
              row.n++;
              if (ms > row.ms) {
                row.ms = ms;
                row.run = run;
              }
              worstCall.set(name, row);
            }
          }
        };
      }
      const plain: string[] = [];
      const was = HOVER.onArm;
      const wasBound = BOUND.on;
      HOVER.onArm = true;
      BOUND.on = true;
      const slow: {
        run: string;
        ms: number;
        tick: number;
        over: number;
        own: number;
        ownTick: number;
        ownOver: number;
        ownPlain: number;
      }[] = [];
      try {
        const feltY = config.seat.tableHeightM;
        for (const [what, px, pz] of ROWS) {
          run = "";
          const b = bench("left");
          // the hands' own step: the source's `at`, timed about each call (one a tick)
          const src = b.mouse as unknown as {
            at: (tick: number, world: unknown) => unknown;
          };
          const ownAt = src.at.bind(src);
          let ownMs = 0;
          src.at = (tick, world) => {
            const t0 = performance.now();
            try {
              return ownAt(tick, world);
            } finally {
              ownMs = performance.now() - t0;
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
          run = `the mouse, ${what} to (${px}, ${pz})`;
          plain.push(`${run}: ${plainMs.toFixed(2)}`);
          const id =
            what === "keys"
              ? tablePort.all(b.world).find((s) => s.kind === "keys")!.id
              : ownThings(b)[0]!;
          expect(b.take(id), `${run}: taken`).toBe("left");
          b.mark();
          b.to([px, feltY, pz], 0.0001);
          let worst = 0;
          let worstTick = 0;
          let over = 0;
          let own = 0;
          let ownTick = 0;
          let ownOver = 0;
          const timed = (n: number) => {
            for (let i = 0; i < n; i++) {
              const t0 = performance.now();
              b.step(1);
              const ms = performance.now() - t0;
              if (ownMs > TICK_MS) ownOver++;
              if (ownMs > own) {
                own = ownMs;
                ownTick = b.world.tick;
              }
              if (ms > TICK_MS) over++;
              if (ms > worst) {
                worst = ms;
                worstTick = b.world.tick;
              }
            }
          };
          timed(90);
          b.mouse.push(b.world.tick, { type: "up" });
          timed(200);
          slow.push({
            run,
            ms: worst,
            tick: worstTick,
            over,
            own,
            ownTick,
            ownOver,
            ownPlain,
          });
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
      console.log(
        `[stroke-calls] the hands' own step in a tick of each of the mouse's runs, its worst, ms (the bar ${TICK_MS}): ${slow.map((s) => `${s.run}: ${s.own.toFixed(2)} at tick ${s.ownTick}, ${s.ownOver} ticks over ${TICK_MS} (before anything is taken, the worst of 30: ${s.ownPlain.toFixed(2)})`).join("; ")}`,
      );
      console.log(
        `[stroke-calls] the whole world's step in the same ticks, its worst, ms (printed, not judged in this row): ${slow.map((s) => `${s.run}: ${s.ms.toFixed(2)} at tick ${s.tick}, ${s.over} ticks over ${TICK_MS}`).join("; ")}`,
      );
      console.log(
        `[stroke-calls] the worst of 30 whole ticks before anything is taken, ms: ${plain.join("; ")}`,
      );
      const callLines = [...worstCall]
        .sort((a, b) => b[1].ms - a[1].ms)
        .map(
          ([name, r]) =>
            `${name}: ${r.ms.toFixed(2)} ms (${r.run}; ${r.n} calls)`,
        );
      console.log(
        `[stroke-calls] the worst single call of each of the port's functions inside a tick of the mouse's runs: ${callLines.join("; ")}`,
      );
      expect
        .soft(
          lines,
          "runs in which a tick calls the table's play of a thing let go",
        )
        .toEqual([]);
      for (const [name, r] of worstCall)
        expect
          .soft(
            r.ms,
            `the port's ${name}: its worst single call inside a tick, ms (${r.run})`,
          )
          .toBeLessThanOrEqual(TICK_MS);
      for (const s of slow)
        expect
          .soft(
            s.own,
            `${s.run}: the hands' own step, its worst tick, ms (tick ${s.ownTick})`,
          )
          .toBeLessThanOrEqual(TICK_MS);
    },
  );
});
