// VINCE'S BREATH LAYS NO LAUGH (the lead's B4063, Dec 8, 2026: "D2.r04 (F1.17) is a breath and goes OUT of the body
// laugh's table. Under it Vince's body lays no laugh overlay (16.5 mm of chest and 74.1 mm of head are a laugh's
// travel, not a breath's) ... (a) a red row first: D2.r04 lays the laugh overlay on 0 steps over the seeds your
// line-662 row walks; then the table's change in a commit of its own").
// WHY A BREATH: the sound's owner's measure of the take as it ships (his B4057 line, 2:14 PM MT that day, on his
// 5725bf62; his counter, not this file's): 0.740 s, ONE level pulse at 165 ms, 0 voiced frames of 61; beside it by
// the same counter D2.r02 7 pulses and 39 of 67 frames voiced, D1.r03 7 and 65 of 128, F1.31 9 and 75 of 118. The
// lead's B1549 keeps a row in the table of beats at 2 or more voiced pulses. How the row sounds is UNKNOWN.
// WHAT IS READ: the puppet's nights of tests/men.test.ts's seeds (config.seed, 2, 3; playMenNight, SILENT LENGTHS,
// no list read: the nights the row of that file about a line's act walks, its line 662 when this was written), the
// engine alone, nothing drawn. On every puppet step where Vince's line is D2.r04: does the rule that lays a laugh
// over what he does (`laughOverOf`, src/scenes/men/laughs.ts, the one each man's drawer asks) answer a laugh.
// THE BARS, said here and not tuned toward: 0 such steps; and the row is said to him at least once over the three
// nights with at least one puppet step of it read (an empty read is red). MEASURED when this was written: the
// night of seed 3 does not say the row at all, so the floor is over the three nights and not a night's.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { laughOverOf, laughOverTicks } from "../src/scenes/men/laughs";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEEDS = [config.seed, 2, 3];
const ROW = "D2.r04";
const LAID_STEPS_MOST = 0;
const SAID_LEAST = 1;

describe(`Vince's breath (${ROW}) lays no laugh over him (B4063 (a))`, () => {
  it(`over the puppet's nights of seeds ${SEEDS.join(", ")} (silent lengths) the rule lays a laugh over him on ${LAID_STEPS_MOST} puppet steps of the row, and the row is said to him ${SAID_LEAST} time or more over them`, () => {
    const laid: string[] = [];
    const prints: string[] = [];
    let saidAll = 0, stepsAll = 0;
    for (const seed of SEEDS) {
      let said = 0, steps = 0, laidHere = 0, was = -1, last = 0;
      const under = new Set<string>();
      playMenNight({
        seed,
        each: (world) => {
          const w = world as World;
          last = w.tick;
          const m = w.men.Vince;
          if (m.lineId !== ROW) return;
          if (m.lineSince !== was) { was = m.lineSince; said++; under.add(`since ${m.lineSince} at ${m.action}`); }
          if (w.tick % K !== 0) return;
          steps++;
          const over = laughOverOf(m as never, w.tick, K);
          if (over !== null) { laidHere++; laid.push(`seed ${seed} tick ${w.tick} (the row since ${m.lineSince}, his action ${m.action} ${m.actionSince} to ${m.actionUntil}): size ${over.size.toFixed(3)}`); }
        },
      });
      const ticks = was >= 0 ? laughOverTicks(ROW, was, K) : null;
      prints.push(`seed ${seed} (last tick ${last}): said ${said} time(s) (${[...under].join("; ") || "never"}), ${steps} puppet steps of the row read, a laugh laid on ${laidHere}; the rule's ticks for the row: ${ticks ? `from ${ticks.from - was}, stop ${ticks.stop - was}, end ${ticks.end - was}` : "none (no row of the table)"}`);
      saidAll += said;
      stepsAll += steps;
    }
    console.log(`BREATHROW ${ROW}, Vince, the puppet's nights (playMenNight, silent lengths):\n  ${prints.join("\n  ")}`);
    expect(saidAll, "times the row is said to him over the three nights (an empty read is red)").toBeGreaterThanOrEqual(SAID_LEAST);
    expect(stepsAll, "puppet steps of the row read (an empty read is red)").toBeGreaterThan(0);
    expect(laid).toEqual([]);
    expect(laid.length).toBeLessThanOrEqual(LAID_STEPS_MOST);
  }, 120_000);
});
