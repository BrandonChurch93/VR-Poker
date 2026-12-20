// Real case, hands and solver. These joint/controller poses exercise the grip
// in both hands, not the seated player's ability to reach across with the right.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide } from "../../src/core/world";
import { handsBench, skinDepth, thumbFromSeat } from "../../src/hands/bench";
import { add, lerp3, qSlerp } from "../../src/hands/math";
import { CURLS, sideTurn, wristFor } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { controllerHands } from "../../src/hands/sources/controllers";
import { BEER_OUT } from "../../src/hands/sources/mouse";
import { trackedHands } from "../../src/hands/sources/tracked";
import { moreOf } from "../../src/hands/system";
import { beerCaseAt } from "../../src/scenes/table/beer";
import { HAND } from "../../src/scenes/table/queries";
import { emulatedController } from "../../tools/emulator/controllers-map";

for (const source of ["tracked", "controller"] as const) {
  it.each(["left", "right"] as const)(source + " %s: case close to seated wrap", (side) => {
    const first = stillInputs(0, config);
    const rest = first.hands[side].wrist;
    let wrist = rest, curl = CURLS.open;
    const input = (s: HandSide) => s === side ? { wrist, pinch: 0, curl } : first.hands[s];
    const joints = (s: HandSide) => {
      const h = input(s);
      return jointsOf(s, h.wrist, h.pinch, h.curl);
    };
    const read = source === "tracked"
      ? trackedHands(() => ({ head: first.head, left: joints("left"), right: joints("right") }), first)
      : controllerHands(() => ({
        head: first.head, left: emulatedController(input("left")), right: emulatedController(input("right")),
      }), first);
    const { world, table, tick } = handsBench({ seed: config.seed, real: true, source: read });
    const crate = table.port.shape(world, "beer_case")!;
    const at = add(crate.p, [0, crate.halfHeight + BEER_OUT.midOverM, 0]);
    const q = sideTurn(side, config, at);
    const p = wristFor(q, HAND.gripOffset, at);
    const over = add(p, [0, BEER_OUT.fromM, 0]);
    for (let i = 1; i <= 60; i++) {
      wrist = { p: lerp3(rest.p, over, i / 60), q: qSlerp(rest.q, q, i / 60) };
      tick();
    }
    for (let i = 1; i <= 20; i++) {
      wrist = { p: lerp3(over, p, i / 20), q };
      tick();
    }
    for (let i = 0; i < 8; i++) tick();
    const bottles = () => world.things.list.filter(t => t.kind === "beer_bottle");
    expect(bottles()).toHaveLength(0);
    const madeAt = world.tick;
    curl = CURLS.fist;
    tick();
    const beer = bottles()[0]!;
    expect(beer).toMatchObject({
      owner: "You", where: "air", heldBy: null, q: [0, 0, 0, 1],
      data: { madeAt, from: crate.id, sealed: true, fill: 1 },
    });
    expect(beerCaseAt(world.things, beer.p)?.id).toBe(crate.id);
    const { checks } = config.hands;
    const ticks = Math.round(checks.blendInSeconds * config.clock.tickHz);
    const depths: number[] = [], cues: string[] = [];
    for (let i = 1; i <= ticks; i++) {
      tick();
      expect(world.hands[side].holds).toBe(beer.id);
      expect(beer.heldBy).toBe(side);
      expect(moreOf(world)[side].wrapped).toBe(true);
      expect(world.hands[side].gripBlend).toBeCloseTo(i / ticks, 6);
      depths.push(1000 * skinDepth(world, side, table));
      for (const row of world.things.happened) {
        if (row.id === beer.id || row.on === beer.id) {
          expect(row.what).toBe("activity");
          cues.push(row.cue!);
        }
      }
    }
    const thumb = thumbFromSeat(world, side, table);
    expect(thumb).not.toBeNull();
    console.log(JSON.stringify({ source, side, madeAt, taken: beer.data.takenTick, depths, thumbMm: 1000 * thumb! }));
    expect(cues).toEqual(["beer.take"]);
    expect(beer.data.takenTick).toBe(madeAt + 1);
    expect(bottles()).toHaveLength(1);
    expect(1000 * thumb!).toBeLessThanOrEqual(checks.thumbSeatMm);
    expect(Math.max(...depths)).toBeLessThanOrEqual(checks.skinDeepMm);
  });
}
