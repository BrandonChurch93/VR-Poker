// THE TAKE OF A BOUGHT THING AND THE WHISKEY BOTTLE (found Dec 11, 2026 by scratch counts; a fault's rows, written to
// be seen failing first: the standing ruling, and the lead's B6023 (4), "a second fault is a second row, seen failing,
// mailed before any mend").
//
// FOUND, MEASURED on scratch/shop_wire_builder-rocket 1c6baf8b (kit/notes/shop/LENS-FRAMES-WAYS.md, sections 94 to
// 96): over 900 starts (5 things, seeds 1987 and 1 to 89, both hands, night.later, the thing bought half a second
// in, the take asked 2 s after it lies asleep), the made-up player's right hand, taking the bought quarters or the
// bought flare, leaves the whiskey bottle away from its place in 90 of 90 starts each, up to 659 mm, and it does
// so before the hold in every start that has one. The bottle stands 0.28 m high with a radius of 0.046 m; the
// quarters come to lie 0.111 m flat from its middle and the flare 0.0872 m; at the hold the hand's grip point is
// 0.0847 m and 0.0569 m flat from where the bottle's middle stood.
//
// WHOSE: where a bought thing is laid is the table's (src/scenes/table/landing.ts, bought.ts; src/shop/things.ts,
// lines 1 to 5); the push of a hand on a standing thing is the table's (src/scenes/table/queries.ts, pushWith); the
// way and the grasp are the hands' (src/hands/sources/scripted.ts). None is the shop's, so no mend follows from
// the shop's builder. The rows say what a player's night must hold, whoever mends it.
//
// THE MEASURE: the whiskey bottle's middle, flat (x and z), against where it stood on the tick the take is asked,
// on every tick from the asking to the tick of the hold; where the thing is never held, to 4.5 s after the asking.
// THE BAR: no more than 1 mm. The number is the lead's own for "moved from its place" (his B6234 (3) and (5)). No
// new number is in a bar. No time limit is set here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const hz = config.clock.tickHz;
/** How long the read goes on where the thing is never held: 4.5 s of the night's clock. The read's, not a bar. */
const AFTER_TICKS = Math.round(4.5 * hz);
/** How long the serve is waited for. The read's, not a bar. */
const SERVE_TICKS = 40 * hz;
/** The lead's own number for "moved from its place" (B6234 (3), (5)). */
const MOVED_M = 0.001;

interface Read {
  /** The bought thing came to lie asleep on the felt. */
  served: boolean;
  /** The hand came to hold it. */
  held: boolean;
  /** The ticks from the asking to the hold, or -1. */
  holdTick: number;
  /** The most the bottle's middle lay, flat, from where it stood at the asking, over the read. */
  mostM: number;
  /** The first tick after the asking on which it lay over MOVED_M from there, or -1. */
  firstTick: number;
}

const takeOf = (order: string, hand: HandSide, seed: number): Read => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const i = hands.at(tick, w);
      if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`);
      n++;
      return i;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= 1 && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id === null) return { served: false, held: false, holdTick: -1, mostM: 0, firstTick: -1 };
  for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  const bottle = world.things.list.find((x) => x.id === "whiskey_bottle")!;
  const stood: [number, number] = [bottle.p[0], bottle.p[2]];
  hands.add([{ do: "take", hand, thing: id }]);
  let mostM = 0;
  let firstTick = -1;
  let holdTick = -1;
  for (let i = 1; i <= AFTER_TICKS && holdTick < 0; i++) {
    night.engine.step(1);
    const off = Math.hypot(bottle.p[0] - stood[0], bottle.p[2] - stood[1]);
    if (off > mostM) mostM = off;
    if (firstTick < 0 && off > MOVED_M) firstTick = i;
    if (world.hands[hand].holds === id) holdTick = i;
  }
  return { served: true, held: holdTick >= 0, holdTick, mostM, firstTick };
};

describe("the take of a bought thing leaves the whiskey bottle where it stands (found Dec 11, 2026; the lead's B6023 (4))", () => {
  for (const order of ["quarters", "flare"]) {
    for (const seed of [1987, 2]) {
      it(`the bought ${order}, the made-up player's right hand, night.later, seed ${seed}: from the asking to the hold the whiskey bottle lies no more than 1 mm from where it stood`, () => {
        const r = takeOf(order, "right", seed);
        expect(r.served, `the ${order} did not come to lie asleep on the felt within ${SERVE_TICKS} ticks`).toBe(true);
        expect(
          r.mostM * 1000,
          `the whiskey bottle lay ${(r.mostM * 1000).toFixed(1)} mm from where it stood; first over 1 mm on tick ${r.firstTick} after the asking; ${r.held ? `the hold on tick ${r.holdTick}` : "the thing never held"}`,
        ).toBeLessThanOrEqual(MOVED_M * 1000);
      });
    }
  }
});
