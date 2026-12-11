// THE TAKE OF A BOUGHT THING AND DONNIE'S GLASS AND ROLL (found Dec 11, 2026 by scratch counts; a fault's row, written
// to be seen failing first: the standing ruling, the lead's B6023 (4), and his B6478 (3): "one row that reads Donnie's
// glass and Donnie's roll through the right hand's quarters and flare starts, not tipped and not moved; red by name
// today").
//
// FOUND, MEASURED on scratch/shop_wire_builder-rocket 1c6baf8b (kit/notes/shop/LENS-FRAMES-WAYS.md, sections 128 and
// 130): in the 93 starts of 900 in which the made-up player's right hand, taking the bought quarters or the bought
// flare, leaves the whiskey bottle tipped before the hold, Donnie's roll (roll.Donnie.0) is tipped 3 s after the
// asking in 89 and Donnie's glass (glass.Donnie) in 49; in 49 of the 49 the table's own row reads "hit of
// whiskey_bottle on glass.Donnie", and the bottle is tipped before the glass.
//
// WHOSE: as tests/shop.bottlestays.test.ts says. Where a bought thing is laid and the push of a hand are the
// table's; the way and the grasp are the hands'. None is the shop's, so no mend follows from the shop's builder.
// The row says what a player's night must hold, whoever mends it.
//
// THE STARTS, six (night.later, the thing bought half a second in, the take asked 2 s after it lies asleep, the
// right hand): the bottle rows' own four (the quarters and the flare, seeds 1987 and 2), and for each of the two
// things the lowest seed in which section 130's print reads Donnie's glass tipped (the quarters 6, the flare 12).
//
// THE MEASURE: glass.Donnie and roll.Donnie.0, each: the table's tipped mark (data.tip), and the middle, flat (x and
// z), against where it lay on the tick the take is asked; on every tick from the asking to 4.5 s after it, held
// or not.
// THE BAR: neither carries the tipped mark on any tick and neither lies over 1 mm from where it lay. The 1 mm is the
// lead's own for "moved from its place" (his B6234 (3) and (5)); the 4.5 s is the bottle rows' own length of read.
// No new number is in the bar. No time limit is set here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const hz = config.clock.tickHz;
/** How long the read goes on after the asking: 4.5 s of the night's clock, as the bottle rows'. The read's, not a bar. */
const AFTER_TICKS = Math.round(4.5 * hz);
/** How long the serve is waited for. The read's, not a bar. */
const SERVE_TICKS = 40 * hz;
/** The lead's own number for "moved from its place" (B6234 (3), (5)). */
const MOVED_M = 0.001;
/** Donnie's things the row reads. */
const DONNIES = ["glass.Donnie", "roll.Donnie.0"] as const;
/** The starts: the bottle rows' own four, and the lowest seed of each thing in which Donnie's glass was read tipped. */
const STARTS: readonly { order: string; seed: number }[] = [
  { order: "quarters", seed: 1987 },
  { order: "quarters", seed: 2 },
  { order: "quarters", seed: 6 },
  { order: "flare", seed: 1987 },
  { order: "flare", seed: 2 },
  { order: "flare", seed: 12 },
];

/** What went wrong in one start, in words; none when Donnie's things stood as they stood. */
const faultsOf = (order: string, hand: HandSide, seed: number): string[] => {
  const name = `the bought ${order}, seed ${seed}`;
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
  if (id === null) return [`${name}: the ${order} did not come to lie asleep on the felt within ${SERVE_TICKS} ticks`];
  for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  const tipped = (tid: string): boolean => (world.things.list.find((x) => x.id === tid)?.data as { tip?: boolean } | undefined)?.tip === true;
  const faults: string[] = [];
  const read = DONNIES.map((tid) => {
    const t = world.things.list.find((x) => x.id === tid);
    if (!t) faults.push(`${name}: ${tid} is not on the table's list at the asking`);
    else if (tipped(tid)) faults.push(`${name}: ${tid} carries the tipped mark at the asking`);
    return { tid, stood: t ? ([t.p[0], t.p[2]] as [number, number]) : null, mostM: 0, movedTick: -1, tipTick: -1 };
  });
  hands.add([{ do: "take", hand, thing: id }]);
  let holdTick = -1;
  for (let i = 1; i <= AFTER_TICKS; i++) {
    night.engine.step(1);
    if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
    for (const r of read) {
      if (r.stood === null) continue;
      const t = world.things.list.find((x) => x.id === r.tid);
      if (!t) {
        if (r.movedTick < 0) r.movedTick = i;
        r.mostM = Number.POSITIVE_INFINITY;
        continue;
      }
      const off = Math.hypot(t.p[0] - r.stood[0], t.p[2] - r.stood[1]);
      if (off > r.mostM) r.mostM = off;
      if (r.movedTick < 0 && off > MOVED_M) r.movedTick = i;
      if (r.tipTick < 0 && tipped(r.tid)) r.tipTick = i;
    }
  }
  const held = holdTick >= 0 ? `the hold on tick ${holdTick}` : "the thing never held";
  for (const r of read) {
    if (r.stood === null) continue;
    if (r.tipTick >= 0) faults.push(`${name}: ${r.tid} carries the tipped mark from tick ${r.tipTick} after the asking (${held})`);
    if (r.mostM > MOVED_M) faults.push(`${name}: ${r.tid} lay ${(r.mostM * 1000).toFixed(1)} mm from where it lay, first over 1 mm on tick ${r.movedTick} after the asking (${held})`);
  }
  return faults;
};

describe("the take of a bought thing leaves Donnie's glass and Donnie's roll as they stood (found Dec 11, 2026; the lead's B6478 (3))", () => {
  it("the bought quarters and the bought flare, the made-up player's right hand, night.later, six starts: to 4.5 s after the asking Donnie's glass and Donnie's roll are not tipped and lie no more than 1 mm from where they lay", () => {
    const faults = STARTS.flatMap(({ order, seed }) => faultsOf(order, "right", seed));
    expect(faults, `Donnie's things did not stand as they stood:\n${faults.join("\n")}`).toEqual([]);
  });
});
