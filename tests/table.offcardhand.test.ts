// A THING THAT SLIDES OFF A CARD, AND A STILL OPEN HAND (the lead's B4033 (3), Dec 8, 2026: "The thing that
// slides off a card through the place of a still open hand (84.1 mm): after the clean read, a red row with
// that number, no mend before the row.").
//
// A bought beer stands on the felt at (0.1, 0.3), as the roll's row of tests/table.struck.test.ts lays a
// thing: over the house card's east edge (the card at (0.005, 0.286), 0.19 by 0.125), asleep. The hands' unit
// of this branch is stepped before the table. The open right hand (no turn, never closed) is led level from
// 0.25 m on the player's side to 10 mm over the beer's middle, and stops there. It pushes the beer ahead of
// it; woken, the beer slides off the card (things.ts, OFF_THE_CARD) to the nearest clear place, which lies
// behind the hand: MEASURED before this row, its axis passes the still hand's grip point and it stops
// 84.1 mm on the player's side of where it stood (tools/table-scratch/bowl-seat/print-beer.txt, part 4).
//
// THE BAR, in the code's own numbers and no new one: a moving hand pushes a standing thing from
// HAND.pushRadiusM + its radius off its axis; a still open hand is asked to be as much of a wall to a thing
// that slides off a card as a standing thing is (things.ts: "a way that runs into one is not taken; one that
// it was put down against, and goes away from, is no wall"). So from the tick the hand stops, the thing's
// axis comes no nearer the hand's grip point, flat, than it was on that tick or than that reach, whichever
// is less (1 mm of room). RED when written: no mend is made before the row.
// MEASURED in Node; Headset: UNKNOWN; a tracked hand: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";
import { HAND, TABLE, gripPointOf, kindOf, makeThing, system } from "../src/scenes/table";

const clock = clockNumbers();
const hz = clock.tickHz;
const NO_TURN: Quat = [0, 0, 0, 1];
const flat = (a: Vec3, b: Vec3) => Math.sqrt((a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2);

describe("a thing that slides off a card does not pass through a still open hand (B4033 (3))", () => {
  it("a bought beer standing over the house card's edge, pushed by an open hand that comes level at 0.2 and 0.6 m/s and stops at its place: from the tick the hand stops, the beer's axis comes no nearer the hand's grip point than it was then or than the reach a hand pushes it from (1 mm of room)", () => {
    const kind = "beer_bottle";
    const half = kindOf(kind).size[1] / 2;
    const radius = kindOf(kind).size[0] / 2;
    const lay: Vec3 = [0.1, TABLE.feltY + half, 0.3];
    const aim: Vec3 = [lay[0], lay[1] + 0.01, lay[2]];
    const points: Vec3[] = [[aim[0], aim[1], aim[2] + 0.25], aim];
    const lines: string[] = [];
    const read: { pace: number; atStop: number; least: number }[] = [];
    for (const pace of [0.2, 0.6]) {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const hands = handsSystem(tablePort);
      hands.init?.(world, ctx);
      system.init?.(world, ctx);
      let wrist: Vec3 = [0.3, 1.1, 0.75];
      let beer: Thing | null = null;
      let at = 0;
      let stopped = -1;
      let atStop = -1;
      let least = Infinity;
      let leastTick = -1;
      let slid = 0;
      let held = false;
      for (let tick = 0; tick < 900; tick++) {
        world.tick = tick;
        if (tick === 3) beer = makeThing(world.things, kind, lay, { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "beer" } });
        const inputs = stillInputs(tick, config);
        const gp = gripPointOf({ p: wrist, q: NO_TURN });
        if (tick >= 10 && stopped < 0) {
          const want = points[at]!;
          const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
          const k = Math.min(1, pace / hz / Math.max(Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 1e-9));
          wrist = [wrist[0] + d[0] * k, wrist[1] + d[1] * k, wrist[2] + d[2] * k];
          if (k >= 1 && ++at >= points.length) stopped = tick;
        }
        inputs.hands.right = { tracked: true, wrist: { p: wrist, q: NO_TURN }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null };
        hands.step(world, inputs, tick, ctx);
        system.step(world, inputs, tick, ctx);
        if (world.hands.right.holds !== null) held = true;
        const b = beer;
        if (b && stopped >= 0) {
          const far = flat(b.p, gripPointOf(world.hands.right.wrist));
          if (tick === stopped) atStop = far;
          else if (far < least) {
            least = far;
            leastTick = tick;
          }
          if (typeof b.data.offCardM === "number") slid = Math.max(slid, b.data.offCardM);
          if (tick > stopped + 120) break;
        }
      }
      const b = beer!;
      lines.push(
        `${pace} m/s: the hand stopped on tick ${stopped} with the beer's axis ${(atStop * 1000).toFixed(1)} mm from its grip point; after that the axis came to ${(least * 1000).toFixed(1)} mm from it (tick ${leastTick}); ` +
          `the beer slid ${(slid * 1000).toFixed(1)} mm off the card and stands ${((b.p[2] - lay[2]) * 1000).toFixed(1)} mm toward the player and ${((b.p[0] - lay[0]) * 1000).toFixed(1)} mm east of where it stood, upright ${(1 - 2 * (b.q[0] ** 2 + b.q[2] ** 2)).toFixed(3)}`,
      );
      expect(held, `${pace} m/s: the open hand held nothing`).toBe(false);
      expect(stopped, `${pace} m/s: the hand came to its place`).toBeGreaterThan(0);
      read.push({ pace, atStop, least });
    }
    console.log(`MEASURED a bought beer over the house card's edge, an open hand led level to its place and stopped there (the reach a hand pushes it from: ${((HAND.pushRadiusM + radius) * 1000).toFixed(1)} mm):\n  ${lines.join("\n  ")}`);
    for (const r of read) expect(r.least, `${r.pace} m/s: the nearest the beer's axis came to the still hand's grip point, metres`).toBeGreaterThanOrEqual(Math.min(r.atStop, HAND.pushRadiusM + radius) - 0.001);
  });
});
