// THE PLACE A SOURCE NAMES FOR A THING ITS HAND LETS GO (the lead's B1909, 5:19 PM MT, Dec 6: "one optional typed
// field on HandInput in src/core/world.ts, named sentTo, a pair [x, z] in metres on the felt. A source sets it only
// on the tick on which the hand lets go. A source that names no place leaves it out"). The row, B1909 (4):
//   (a) a seeded night with no sentTo anywhere: its world hash is printed with the seed, to be read against the
//       same print on the tip before (the hash is of this tree's night, so it moves with any tip that moves a
//       night; what binds here on any tree is that no tick's hands carry a sentTo or a count of dropped ones);
//   (b) a sentTo on the let-go's tick gives world.hands.more[side].sentTo = { id, at, tick } on that tick and on
//       no other;
//   (c) a sentTo on a tick with no let-go is dropped and counted (world.hands.more.sentToDropped), and the count
//       is printed.
// For (b) and (c) the mouse's left hand takes a stack, carries it to a place within its reach and lets it go;
// the source's answer is given a sentTo on every tick of the run, so one tick is the let-go's and every other
// is a tick with none.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandInput } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { bench, ownThings } from "./hands.mouse-reach.bench";

type Named = { id: string; at: [number, number]; tick: number };
type More = {
  left: { sentTo?: Named };
  right: { sentTo?: Named };
  sentToDropped?: number;
};
const SEED = 1987;
const TICKS = 9300;

describe("a source names the place of a thing let go (the lead's B1909)", () => {
  it(
    "(a) a seeded night whose source names no place carries no sentTo and no count on any tick; its seed and world hash are printed",
    { timeout: 120_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const night = startNight({ preset: "hand.whole", seed: SEED });
      const w = night.engine.world;
      const h = createHash("sha256");
      let carried = 0;
      for (let i = 0; i < TICKS; i++) {
        night.engine.step(1);
        const hands = JSON.stringify(w.hands);
        h.update(hands);
        if (hands.includes('"sentTo')) carried++;
      }
      h.update(JSON.stringify(w));
      console.log(
        `[sentto] (a) seed ${SEED}, hand.whole, ${TICKS} ticks: world hash ${h.digest("hex")} (sha256 over the hands' slice of every tick, then the whole world at the end); ticks whose hands carry a sentTo or a count: ${carried}`,
      );
      expect(carried, "ticks whose hands carry a sentTo or a count").toBe(0);
    },
  );
  it(
    "(b) a sentTo on the tick of the let-go is in the hands' slice on that tick with the thing's id and on no other tick; (c) a sentTo on a tick with no let-go is dropped and counted",
    { timeout: 120_000 },
    async () => {
      const read = await readTheList();
      console.log(`list read: ${read.said}`);
      const feltY = config.seat.tableHeightM;
      const AT: [number, number] = [0.2, -0.1];
      const b = bench("left");
      const id = ownThings(b)[0]!;
      expect(b.take(id), "taken").toBe("left");
      b.to([0.1, feltY, 0.3], 0.0001);
      // every answer of the source from here on names the place
      const src = b.mouse;
      const ownAt = src.at.bind(src);
      let given = 0;
      let lastGiven = -1;
      src.at = (tick, world) => {
        const inputs = ownAt(tick, world);
        if (tick !== lastGiven) given++;
        lastGiven = tick;
        const left: HandInput & { sentTo?: [number, number] } = {
          ...inputs.hands.left,
          sentTo: [AT[0], AT[1]],
        };
        return { ...inputs, hands: { ...inputs.hands, left } };
      };
      const more = () => b.world.hands.more as unknown as More;
      const named: Named[] = [];
      let letGoTick = -1;
      let held = true;
      const go = (n: number) => {
        for (let i = 0; i < n; i++) {
          // (the tick the engine steps is the world's tick as the step begins: src/core/engine.ts)
          const tick = b.world.tick;
          b.step(1);
          const holds = b.world.hands.left.holds;
          if (held && holds === null) letGoTick = tick;
          held = holds !== null;
          const to = more().left.sentTo;
          if (to)
            named.push({ id: to.id, at: [to.at[0], to.at[1]], tick: to.tick });
          expect
            .soft(more().right.sentTo, "the right hand names nothing")
            .toBeUndefined();
        }
      };
      try {
        go(90);
        src.push(b.world.tick, { type: "up" });
        go(200);
      } finally {
        src.at = ownAt;
      }
      const dropped = more().sentToDropped;
      console.log(
        `[sentto] (b) the stack ${id} let go at tick ${letGoTick}; ticks with more.left.sentTo: ${named.length}${named.length ? `: ${named.map((n) => `tick ${n.tick} ${n.id} (${n.at[0]}, ${n.at[1]})`).join("; ")}` : ""}`,
      );
      console.log(
        `[sentto] (c) ticks on which the source named a place: ${given}; of them with no let-go: ${given - 1}; dropped and counted (world.hands.more.sentToDropped): ${dropped === undefined ? "no count" : dropped}`,
      );
      expect.soft(letGoTick, "the tick of the let-go").toBeGreaterThan(0);
      expect.soft(named.length, "(b) ticks with more.left.sentTo").toBe(1);
      expect
        .soft(named[0], "(b) the place named on the let-go's tick")
        .toEqual({ id, at: AT, tick: letGoTick });
      expect.soft(given, "ticks on which the source named a place").toBe(290);
      expect
        .soft(dropped, "(c) places named on a tick with no let-go, dropped")
        .toBe(given - 1);
    },
  );
});
