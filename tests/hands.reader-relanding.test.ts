// THE READER DOES NOT READ A TOLD STACK AGAIN WHEN IT ONLY COMES TO REST ANEW (the lead's B1776, 2, Dec 6, 2026: "the
// mover ... Nothing is named until they pass or their mover is named with its owner").
//
// MEASURED on a merge of this branch with the table's f18eb4f9 (tests/hands.bet.test.ts, "a bet at his next turn of
// the round, of two stacks laid one after the other"): his two stacks, read as one push of 2 at tick 5157, lay on
// the pot's stacks (y 0.755, two levels up). The game took one for the bet and Donnie's stack under them was taken
// on tick 5158: both dropped one level, 6.0 mm, awake for 6 ticks. The reader's count of what sleeps past his line
// went 2, 0, 1 and it read the one left as a new push of 1 at tick 5259, which the game refused (out of turn).
//
// The row plays the reader alone against a port whose two answers are set by hand:
//   1. two stacks asleep past his line are read as one push of 2;
//   2. the game takes one; the other is awake for 6 ticks with no hand on it and sleeps again where it lay: no
//      further push is read in the commit's time and 60 ticks more;
//   3. he lays one more past his line: it is read as a push of 1 (what is fresh is still read).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Inputs, Pose } from "../src/core/world";
import { handsBench, handsSystem, movesSystem } from "../src/hands";
import type { PastTheLine, TablePort } from "../src/hands/port";
import { restPose } from "../src/hands/poses";

const HEAD: Pose = { p: [0, 1.25, 0.75], q: [0, 0, 0, 1] };

describe("the reader and a told stack that comes to rest anew (the lead's B1776, 2)", () => {
  it("a stack already told that wakes with no hand on it and sleeps again past his line is not read again; a fresh one after it is", () => {
    const bench = handsBench({ seed: 2101 });
    bench.world.ui.screen = "seated";
    let money: PastTheLine["money"] = [];
    let busy = false;
    const real = bench.table.port;
    const port: TablePort = {
      ...real,
      pastTheLine: (world) => ({ ...real.pastTheLine(world), money, cards: [] }),
      playerCards: () => [],
      playerThingsBusy: (world, what) => (what === "money" ? busy : real.playerThingsBusy(world, what)),
    };
    const hands = handsSystem(real);
    const moves = movesSystem(port);
    hands.init?.(bench.world, bench.engine.ctx);
    moves.init?.(bench.world, bench.engine.ctx);
    const left = restPose("left", config);
    const right = restPose("right", config);
    let tick = 0;
    const pushes: string[] = [];
    const play = (n: number) => {
      for (let i = 0; i < n; i++) {
        const inputs: Inputs = {
          tick,
          head: HEAD,
          hands: {
            left: { tracked: true, wrist: { p: left.p, q: left.q }, pinch: 0, curl: left.curl, joints: null },
            right: { tracked: true, wrist: { p: right.p, q: right.q }, pinch: 0, curl: right.curl, joints: null },
          },
          presses: [],
        };
        hands.step?.(bench.world, inputs, tick, bench.engine.ctx);
        moves.step?.(bench.world, inputs, tick, bench.engine.ctx);
        for (const m of bench.world.hands.moves) if (m.do === "push_stacks") pushes.push(`tick ${tick}: ${m.stacks}`);
        tick++;
      }
    };
    const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);
    play(5);
    // 1. two stacks asleep past his line
    money = [
      { id: "stack.You.12", units: 1 },
      { id: "stack.You.13", units: 1 },
    ];
    play(commit + 5);
    expect(pushes.length, `the two are read as one push: ${pushes.join("; ")}`).toBe(1);
    expect(pushes[0], "of 2 stacks").toMatch(/: 2$/);
    // 2. the game takes one; the other is awake past his line for 6 ticks, no hand on it, and sleeps again there
    money = [];
    busy = true;
    play(6);
    money = [{ id: "stack.You.13", units: 1 }];
    busy = false;
    play(commit + 60);
    console.log(`[reader] pushes read through the waking: ${pushes.join("; ")}`);
    expect(pushes.length, `no further push is read of the stack already told: ${pushes.join("; ")}`).toBe(1);
    // 3. one more laid past his line is fresh
    busy = true;
    play(20);
    money = [
      { id: "stack.You.13", units: 1 },
      { id: "stack.You.11", units: 1 },
    ];
    busy = false;
    play(commit + 5);
    expect(pushes.length, `the fresh stack is read: ${pushes.join("; ")}`).toBe(2);
    expect(pushes[1], "as a push of 1").toMatch(/: 1$/);
  }, 60_000);
});
