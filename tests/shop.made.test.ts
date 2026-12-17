// What a use of a bought thing makes (the lead's ruling B367, point 5). src/shop writes nothing in world.things:
// for one tick it names in world.shop.made what a use made (kind, count, from which thing) and the table's
// system makes the things on the next. The cracked roll itself is named in world.shop.gone on the same tick.
// The names were settled with the table's builder (Dec 4, 2026): `made: { id, kind, count, from }[]`.
import { describe, expect, it } from "vitest";
import { startNight, type StartedNight } from "../src/capture/worldtake";
import { servedPurchase } from "./shop.served";
import { config } from "../src/core/config";
import type { ShopMade } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { createShopEngine, QUARTERS_OUT_OF_A_ROLL } from "../src/shop/engine";

const HZ = config.clock.tickHz;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;

/** Runs a night with a script and gives back every tick on which the shop named something made or sent away. */
const run = (night: StartedNight, ticks: number) => {
  const w = night.engine.world;
  const made: { tick: number; rows: ShopMade[] }[] = [];
  const gone: { tick: number; ids: string[] }[] = [];
  const events: string[] = [];
  let heard = 0;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    if (w.shop.made.length > 0) made.push({ tick: w.tick, rows: w.shop.made.map((m) => ({ ...m })) });
    if (w.shop.gone.length > 0) gone.push({ tick: w.tick, ids: [...w.shop.gone] });
    for (; heard < w.sound.events.length; heard++) events.push(w.sound.events[heard].id);
  }
  return { made, gone, sounds: events, world: w };
};

describe("what a use makes (world.shop.made)", () => {
  it("is empty in a new world and on every tick of a night in which nothing is used", () => {
    const r = run(servedPurchase("quarters", []).night, 12 * HZ);
    expect(r.world.shop.bought.map((b) => b.item)).toEqual(["quarters"]);
    expect(r.made).toEqual([]);
    expect(r.gone).toEqual([]);
  });

  it("a roll cracked: for one tick, loose quarters out of the roll and the roll itself sent away; a quarter can still be thrown after", () => {
    const { night, ready } = servedPurchase("quarters", [
      { tick: 0, presses: [use({ item: "quarters", kind: "crack_roll" })] },
      { tick: 120, presses: [use({ item: "quarters", kind: "throw_at_man", man: "Donnie" })] },
      // a second crack: there is no roll left to crack, so nothing more is made
      { tick: 240, presses: [use({ item: "quarters", kind: "crack_roll" })] },
    ]);
    const r = run(night, 16 * HZ);
    const count = Math.min(QUARTERS_OUT_OF_A_ROLL, config.shop.maxLooseOfAKind);
    expect(count).toBeGreaterThan(0);
    expect(r.made).toHaveLength(1);
    expect(r.made[0].rows).toEqual([{ id: "made.1", kind: "quarter", count, from: "bought.1" }]);
    // the roll is named in `gone` on the same tick, and only then
    expect(r.gone).toEqual([{ tick: r.made[0].tick, ids: ["bought.1"] }]);
    expect(r.made[0].tick).toBe(ready + 1);
    // the kind is a row of the table's list
    expect(Object.prototype.hasOwnProperty.call(KINDS, "quarter")).toBe(true);
    // the throw after the crack was not refused: its sound was made
    expect(r.sounds).toContain("coins.break");
    expect(r.sounds).toContain("coins.single");
  });

  it("the camera: each shot makes one print out of the camera, and a print no longer kept is sent away by its made name", () => {
    const every = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
    const shots = config.shop.printsKept + 1;
    const { night, ready } = servedPurchase("camera", Array.from({ length: shots }, (_, i) => ({
      tick: i * every, presses: [use({ item: "camera", kind: "snap", centerMan: null })],
    })));
    const r = run(night, shots * every + 60);
    expect(r.made.map(m => m.tick)).toEqual(Array.from({ length: shots }, (_, i) => ready + i * every + 1));
    expect(r.made.map((m) => m.rows)).toEqual(Array.from({ length: shots }, (_, i) => [{ id: `made.${i + 1}`, kind: "print", count: 1, from: "bought.1" }]));
    // the first print is the one dropped when the one past shop.printsKept comes out; the camera stays
    expect(r.gone).toEqual([{ tick: r.made[shots - 1].tick, ids: ["made.1"] }]);
    expect(r.world.shop.prints).toHaveLength(config.shop.printsKept);
    expect(Object.prototype.hasOwnProperty.call(KINDS, "print")).toBe(true);
  });

  it("a shot while the flash recharges makes nothing", () => {
    const { night, ready } = servedPurchase("camera", [
      { tick: 0, presses: [use({ item: "camera", kind: "snap", centerMan: null })] },
      { tick: 20, presses: [use({ item: "camera", kind: "snap", centerMan: null })] },
    ]);
    const r = run(night, 12 * HZ);
    expect(r.made.map(m => m.tick)).toEqual([ready + 1]);
    expect(r.made.map((m) => m.rows.map((x) => x.id))).toEqual([["made.1"]]);
  });

  it("one cracker pulled off the string and thrown: one firecracker out of the string, and the string stays", () => {
    const { night, ready } = servedPurchase("firecrackers", [
      { tick: 0, presses: [use({ item: "firecrackers", kind: "throw_single", man: "Sal" })] },
      { tick: 100, presses: [use({ item: "firecrackers", kind: "throw_single", man: "Sal" })] },
    ]);
    const r = run(night, 13 * HZ);
    expect(r.made.map(m => m.tick)).toEqual([ready + 1, ready + 101]);
    expect(r.made.map((m) => m.rows)).toEqual([[{ id: "made.1", kind: "firecracker", count: 1, from: "bought.1" }], [{ id: "made.2", kind: "firecracker", count: 1, from: "bought.1" }]]);
    expect(r.gone).toEqual([]);
    expect(Object.prototype.hasOwnProperty.call(KINDS, "firecracker")).toBe(true);
  });

  it("the same night played twice names the same things on the same ticks", () => {
    const buys = [
      { tick: 30, presses: ["shop.buy:quarters"] },
      { tick: 31, presses: ["shop.buy:firecrackers"] },
    ];
    // The uses are pressed once both things are his: the tick the second is handed over is measured on a night of
    // the two presses alone (Dec 16, 2026: it was inside tick 900 until Sal took each price in his hand before the
    // next thing was sold, B8470), and is inside the 5,400 ticks no order may take (B8526).
    const both = startNight({ preset: "night.later", script: buys });
    let handed = 0;
    while (both.engine.world.shop.bought.length < 2 && handed < 31 + 5_400) { both.engine.step(1); handed += 1; }
    expect(both.engine.world.shop.bought.map((x) => x.item), `both handed over by tick ${handed}`).toEqual(["quarters", "firecrackers"]);
    console.log(`MEASURED the same night twice: the second thing is handed over on tick ${handed} of the night; the uses are pressed 60 and 120 ticks after`);
    const script = [
      ...buys,
      { tick: handed + 60, presses: [use({ item: "firecrackers", kind: "throw_single", man: "Vince" })] },
      { tick: handed + 120, presses: [use({ item: "quarters", kind: "crack_roll" })] },
    ];
    const a = run(startNight({ preset: "night.later", script }), handed + 120 + 10 * HZ);
    const b = run(startNight({ preset: "night.later", script }), handed + 120 + 10 * HZ);
    expect(a.made.length).toBe(2);
    expect(b.made).toEqual(a.made);
    expect(b.gone).toEqual(a.gone);
    expect(a.made.flatMap((m) => m.rows.map((x) => x.id))).toEqual(["made.1", "made.2"]);
  });

  it("a use that names no bought thing in the room makes nothing, and a new night counts from 1 again", () => {
    const engine = createShopEngine();
    // no thing held, a thing of another kind, a name that is not loose in the room
    engine.useItem({ item: "quarters", kind: "crack_roll" });
    engine.useItem({ item: "quarters", kind: "crack_roll" }, { uid: "bought.1", kind: "camera" });
    engine.useItem({ item: "quarters", kind: "crack_roll" }, { uid: "bought.77", kind: "quarters" });
    engine.useItem({ item: "firecrackers", kind: "throw_single", man: "Sal" }, { uid: "bought.77", kind: "firecrackers" });
    const world = startNight({ preset: "night.later" }).engine.world;
    engine.syncWorld(world);
    expect(world.shop.made).toEqual([]);
    expect(world.shop.gone).toEqual([]);
    expect(engine.looseQuartersMade).toBe(0);
  });
});
