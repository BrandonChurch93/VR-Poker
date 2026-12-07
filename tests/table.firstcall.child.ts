/**
 * Run by tests/table.firstcall.test.ts in a process of its own (a fresh engine: nothing of the call's code has
 * been read before): sets a table up, deals the hand, takes the thing named in the left hand and calls
 * freePlaceNear once in each of the ticks asked for, the table's own step between the calls. Prints one line
 * of JSON: what the first call cost, the median, the worst, how many were over 2.0 ms, and the answer.
 * Arguments: the thing's id, x, z, the margin in metres, the ticks.
 */
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { HAND, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, freePlaceNear, hold, system, thingById } from "../src/scenes/table";

const [id = "keys", x = "0.44", z = "0", room = "0", ticks = "200"] = process.argv.slice(2);
const clock = clockNumbers();
const world: World = emptyWorld(config, 1987);
const ctx: Ctx = { config, random: createRandom(1987), clock };
const s0 = performance.now();
system.init(world, ctx);
const setUpMs = performance.now() - s0;
let tick = 0;
const step = (n = 1) => {
  for (let i = 0; i < n; i++, tick++) {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
  }
};
step(5);
const deck = deckCards(world.things).reverse().map(cardOfThing);
const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
const o = HAND.gripOffset;
const grip = { p: [0.1, TABLE.feltY + 0.2, 0.25] as [number, number, number], q: [...(thingById(world.things, id)?.q ?? [0, 0, 0, 1])] as Quat };
world.hands.left.wrist = { p: [grip.p[0] - o[0], grip.p[1] - o[1], grip.p[2] - o[2]], q: [0, 0, 0, 1] };
world.hands.left.holds = id;
hold(world.things, id, "left", grip);
step(1);
const n = Number(ticks);
const ms: number[] = [];
let answer: [number, number] | null = null;
for (let i = 0; i < n; i++) {
  const t0 = performance.now();
  answer = freePlaceNear(world.things, id, [Number(x), Number(z)], Number(room));
  ms.push(performance.now() - t0);
  step(1);
}
const sorted = [...ms].sort((a, b) => a - b);
console.log(JSON.stringify({ first: ms[0], median: sorted[n >> 1], worst: sorted[n - 1], over2: ms.filter((v) => v > 2).length, answer, setUpMs }));
