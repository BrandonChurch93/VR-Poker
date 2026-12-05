// THE TAKE-OFF AND THE PRICE ON A WHOLE NIGHT (the lead's B1077, 1; src/shop/takeoff.ts).
//
// Seed 2 of the ten nights as pipeline/look/bench/shop_tools/capnights.ts makes them (`--menu all --to end --head
// sweep --takeoff standin`): the made-up player plays, a buy is pressed every 300 ticks from tick 30 through the
// whole menu, the head looks round every 704 ticks, and a stand-in for the table takes the named thing out of the
// room 196 ticks after its naming. The sound's list is read first (the lead's B813), so it is the page's night.
//
// On that night a lighter is ordered on tick 15,631 and is first in line from tick 16,347. The player's dollars
// are 0 against its $10 when it has waited 600 ticks for room (tick 16,948, the gate open). Up to 9b6be548 a thing
// (bought.13) was named for it there and was away by tick 17,176; the order then left the line unserved, the
// player's dollars still 0. Now nothing is named for an order whose price the player's dollars do not cover on
// that tick, and nothing leaves the felt for it.
//
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 2;
const EVERY = 300;
const FIRST = 30;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The made-up look round of the tool: 600 ticks at the table, 22 ticks turning, 60 away, 22 back. */
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};

/** The night's ticks this test names. If the night itself changes (another unit's commit), they are found anew. */
const PRESSED = 15_631;
const WOULD_BE_NAMED = 16_948;
const TO = 17_700;

describe("the take-off and the price on seed 2's night, the head looking round (B1077, 1)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it(`the lighter ordered on tick ${PRESSED}: on tick ${WOULD_BE_NAMED} it has waited ${TAKE_OFF.waitTicks} ticks for room with the player's dollars at 0 against its price; nothing is named for it on that tick or any other, nothing leaves the felt for it, and it leaves the line unserved. Over the night to tick ${TO}: no thing is taken off for an order that is then not served`, () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const items = SHOP_ITEMS.map((i) => i.id);
    const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
    const world = night.engine.world;
    const shop = night.set.shop.engine();
    shop.mayTakeOff = () => true;
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        const now = tick - night.startTick;
        const yaw = sweepYaw(now);
        inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
        const n = (now - FIRST) / EVERY;
        if (now >= FIRST && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + SEED) % items.length]}`);
        return inputs;
      },
    });
    interface Row { orderId: string; item: string; price: number; from: number; lastPhase: string; left: number | null; served: boolean }
    const orders = new Map<string, Row>();
    let tick = 0;
    let dollarsThen = -1;
    let fieldThen: unknown = "not read";
    let firstThen = "";
    while (tick < TO && !world.game.over) {
      night.engine.step(1);
      tick = world.tick - night.startTick;
      for (const o of shop.buying.queue) {
        let row = orders.get(o.orderId);
        if (!row) { row = { orderId: o.orderId, item: o.itemId, price: o.paidDollars, from: tick, lastPhase: o.phase, left: null, served: false }; orders.set(o.orderId, row); }
        row.lastPhase = o.phase;
      }
      const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
      for (const row of orders.values()) if (row.left === null && !inLine.has(row.orderId)) { row.left = tick; row.served = row.lastPhase === "sliding"; }
      // the stand-in for the table's part of a take-off, as the tool has it
      const off = world.shop.takeOff;
      if (off && shop.tick >= off.since + TAKE_OFF.awayTicks) {
        const t = world.things.list.find((x) => x && x.id === off.thing);
        if (t && t.where !== "away") { t.where = "away"; t.heldBy = null; t.v = [0, 0, 0]; t.w = [0, 0, 0]; }
      }
      if (tick === WOULD_BE_NAMED) {
        dollarsThen = world.game.view?.seats.You.dollars ?? -1;
        fieldThen = world.shop.takeOff;
        const first = shop.buying.queue[0];
        firstThen = first ? `${first.itemId}:${first.phase}:${first.paid}:${tick - first.phaseSinceTick}` : "none";
      }
    }
    expect(tick, "the night runs past the order's end").toBe(TO);
    const lighter = [...orders.values()].find((o) => o.from === PRESSED);
    expect(lighter?.item, `the order in the line from tick ${PRESSED}`).toBe("lighter");
    // the case: first in line, waiting for room for the take-off's wait, the gate open, and no dollars
    expect(firstThen, `tick ${WOULD_BE_NAMED}: the first order, its phase, paid or not, ticks waited`).toBe(`lighter:waiting:false:${TAKE_OFF.waitTicks}`);
    expect(dollarsThen, `tick ${WOULD_BE_NAMED}: the player's dollars`).toBe(0);
    expect(lighter!.price).toBe(10);
    // nothing is named for it, then or later
    expect(fieldThen, `tick ${WOULD_BE_NAMED}: world.shop.takeOff`).toBeNull();
    expect(shop.takeOffLog.filter((l) => l.orderId === lighter!.orderId)).toEqual([]);
    // it leaves the line unserved, and not by the guard
    expect(lighter!.left, "it has left the line").not.toBeNull();
    expect(lighter!.served).toBe(false);
    expect(shop.fullOrders.some((f) => f.orderId === lighter!.orderId), "not dropped by the guard").toBe(false);
    // the night's bar: every thing taken off by hand was taken off for an order that was served
    const done = shop.takeOffLog.filter((l) => l.did === "done");
    expect(done.length, "things taken off by hand on this night up to here").toBeGreaterThan(0);
    for (const l of done) expect(orders.get(String(l.orderId))?.served, `${l.thing}, taken off by tick ${l.tick - night.startTick} for ${l.orderId}`).toBe(true);
  }, 60_000);
});
