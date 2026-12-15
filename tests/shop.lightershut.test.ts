// THE LIGHTER'S LID SHUTS WHEN THE HAND LETS GO OF IT LIT (src/shop/hears.ts worksHeard, mem.litHeld; src/shop/items.ts,
// the use "shut"). Before: once flicked, world.shop.lighterLit stayed true for the rest of the night whatever became
// of the lighter (only the extinguisher put it out): a lighter dropped, put down or thrown across the room kept its
// flame. kit/13-SHOP.md has no word for shutting it; the shop's own default, as the clippers stop when let go.
//
// THE ROWS. (1) a whole night through every system (startNight, night.later): the left hand takes the room's
// lighter, closes its index finger on it twice (the hands' way to flick it), holds it, and drops it: lit while held,
// through the second closing too; not lit after the drop; the flame went out once. (2) NOT ON NOTHING: a flame a
// script raised with no hand on a lighter is not shut by this: it stays lit. (3) the rule alone: flick, shut.
// Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { createShopEngine } from "../src/shop/engine";
import { usePress } from "../src/shop/gags";

/** A night whose inputs are the hands' own scripted source; `press` is pressed once, on tick 30; `work` closes the left index finger twice from a tick on. */
const nightByHands = (press: string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let work: { from: number; ticks: number } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (press !== null && n === 30) inputs.presses.push(press);
      if (work && n >= work.from && n < work.from + work.ticks) {
        // The index finger open, closed, open, closed, open, open: sixths of the stay.
        const h = (n - work.from) / work.ticks;
        inputs.hands.left.pinch = h < 2 / 3 && Math.floor(h * 6) % 2 === 1 ? 1 : 0;
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  /** How many times world.shop.lighterLit went from true to not true. */
  const shuts = { n: 0 };
  let was = false;
  const play = (ticks: number): { held: number; lit: number } => {
    let held = 0;
    let lit = 0;
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      if (world.hands.left.holds === "lighter") held++;
      const now = world.shop.lighterLit === true;
      if (now) lit++;
      if (was && !now) shuts.n++;
      was = now;
    }
    return { held, lit };
  };
  return { night, world, hands, play, shuts, workLeft: (ticks: number) => (work = { from: n, ticks }) };
};

describe("the lighter's lid shuts when the hand lets go of it lit", () => {
  it("(1) taken, flicked by two closings of the index finger, held, dropped: lit while held, out after the drop, the flame went out once", () => {
    const n = nightByHands(null);
    const { world } = n;
    expect(world.things.list.some((t) => t.id === "lighter"), "the room has its lighter").toBe(true);
    n.play(120);
    n.hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    const taken = n.play(150);
    expect(world.hands.left.holds, `the left hand holds the lighter (held ${taken.held} of 150 ticks)`).toBe("lighter");
    expect(world.shop.lighterLit === true, "not lit before the finger closes").toBe(false);
    n.workLeft(60);
    const flicked = n.play(60);
    expect(world.shop.lighterLit, `lit after the two closings (lit on ${flicked.lit} of 60 ticks)`).toBe(true);
    const kept = n.play(120);
    expect(kept, "held and lit on every one of 120 ticks more").toEqual({ held: 120, lit: 120 });
    expect(n.shuts.n, "the flame has not gone out while it is held").toBe(0);
    n.hands.add([{ do: "drop", hand: "left" }]);
    let outAfter: number | null = null;
    let letGoAt: number | null = null;
    for (let i = 0; i < 300 && outAfter === null; i++) {
      n.play(1);
      if (letGoAt === null && world.hands.left.holds !== "lighter") letGoAt = i;
      if (letGoAt !== null && world.shop.lighterLit !== true) outAfter = i - letGoAt;
    }
    console.log(`MEASURED the lighter: lit on ${flicked.lit} of the 60 ticks of the two closings; let go ${letGoAt} ticks after the drop was asked; the flame out ${outAfter} ticks after the hand let go`);
    expect(letGoAt, "the hand let go within 300 ticks").not.toBeNull();
    expect(outAfter, "the flame is out within 3 ticks of the let-go").not.toBeNull();
    expect(outAfter!).toBeLessThanOrEqual(3);
    n.play(120);
    expect(world.shop.lighterLit === true, "and it stays out").toBe(false);
    expect(n.shuts.n, "the flame went out once").toBe(1);
  });

  it("(2) a flame raised by a script with no hand on a lighter is not shut", () => {
    const n = nightByHands(usePress({ item: "lighter", kind: "flick" }));
    const got = n.play(400);
    expect(got.held, "no hand held the lighter").toBe(0);
    expect(n.world.shop.lighterLit, "lit at the end").toBe(true);
    expect(got.lit, "lit on every tick from the press on").toBeGreaterThanOrEqual(400 - 32);
    expect(n.shuts.n).toBe(0);
  });

  it("(3) the rule: flick lights it, shut puts it out and raises no event and no sound", () => {
    const shop = createShopEngine();
    shop.useItem({ item: "lighter", kind: "flick" });
    expect(shop.recovery.room.lighterLit).toBe(true);
    const shut = shop.useItem({ item: "lighter", kind: "shut" });
    expect(shop.recovery.room.lighterLit).toBe(false);
    expect(shut.resolutions.map((r) => r.event)).toEqual([]);
  });
});
