// THE TAKE-OFF AND THE PRICE ON A WHOLE NIGHT (the lead's B1077, 1; src/shop/takeoff.ts).
//
// Seed 2 of the ten nights as pipeline/look/bench/shop_tools/capnights.ts makes them (`--menu all --to end --head
// sweep --takeoff standin`): the made-up player plays, a buy is pressed every 300 ticks from tick 30 through the
// whole menu, the head looks round every 704 ticks, and a stand-in for the table takes the named thing out of the
// room 196 ticks after its naming. The sound's list is read first (the lead's B813), so it is the page's night.
//
// What the test holds, on whatever night seed 2 is on the tree it runs on (the night's ticks move with other
// units' commits, so no tick of the night is written here):
//   (a) on every tick a thing is newly named to go, the order it is named for is paid or the player's dollars are
//       at or over its price on that tick;
//   (b) no thing taken off by hand was taken off for an order that then left the line unserved.
//
// MEASURED on agent/shop-unit alone at 9b6be548 (the tool's rows): a lighter pressed on tick 15,631 was first in
// line from 16,347; it had waited 600 ticks for room on tick 16,948 with the player's dollars 0 against its $10, a
// thing (bought.13) was named for it there and was away by tick 17,176, and the order left unserved. On that tree
// this test fails on 9b6be548's src/shop at (a) and passes from the naming line on. MEASURED on the scratch merge
// with origin/agent/whole-game at 2b9aa60e: the same lighter waits 474 ticks and leaves on tick 17,501 before any
// naming is due, so there (a) and (b) hold with 9b6be548's src/shop as well; the case itself is held on every tree
// by the two "the price" tests of tests/shop.takeoff.test.ts.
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

/** The night is played to here: past the last take-off of seed 2's first evening on both trees measured. */
const TO = 17_700;

describe("the take-off and the price on seed 2's night, the head looking round (B1077, 1)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it(`over the night to tick ${TO}: on every tick a thing is newly named to go, the order it is named for is paid or the player's dollars cover its price; and no thing taken off by hand was taken off for an order that then left the line unserved`, () => {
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
    const namings: { tick: number; thing: string; order: string; item: string; paid: boolean; dollars: number; price: number }[] = [];
    let named = "";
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
      // a naming: the field holds a thing it did not hold on the tick before; it is for the first order in line
      const now = world.shop.takeOff ? `${world.shop.takeOff.thing}@${world.shop.takeOff.since}` : "";
      if (now && now !== named) {
        const first = shop.buying.queue[0];
        namings.push({ tick, thing: world.shop.takeOff!.thing, order: first?.orderId ?? "none", item: first?.itemId ?? "none", paid: first?.paid ?? false, dollars: world.game.view?.seats.You.dollars ?? -1, price: first?.paidDollars ?? -1 });
      }
      named = now;
    }
    expect(tick, "the night runs past the order's end").toBe(TO);
    expect(namings.length, "things named to go on this night up to here").toBeGreaterThan(0);
    // (a) nothing is named for an order whose price the player's dollars do not cover on that tick
    for (const n of namings) expect(n.paid || n.dollars >= n.price, `tick ${n.tick}: ${n.thing} named for ${n.order} (${n.item}, $${n.price}, paid ${n.paid}) with the player's dollars at ${n.dollars}`).toBe(true);
    // (b) no thing taken off by hand was taken off for an order that then left the line unserved
    const done = shop.takeOffLog.filter((l) => l.did === "done");
    expect(done.length, "things taken off by hand on this night up to here").toBeGreaterThan(0);
    for (const l of done) {
      const o = orders.get(String(l.orderId));
      expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - night.startTick} for ${l.orderId} (${o?.item}), which left the line on tick ${o?.left} served ${o?.served}`).toBe(true);
    }
    const unserved = [...orders.values()].filter((o) => o.left !== null && !o.served);
    console.log(`MEASURED seed 2's night to tick ${TO}, the head looking round, a stand-in table: ${orders.size} orders in the line; things named to go ${namings.length} (${namings.map((n) => `tick ${n.tick} ${n.thing} for ${n.item} at $${n.dollars} against $${n.price}`).join("; ")}); taken off by hand ${done.length}; orders that left unserved ${unserved.length} (${unserved.map((o) => `${o.item} in line from ${o.from}, left on ${o.left} from ${o.lastPhase}`).join("; ") || "none"})`);
  }, 60_000);
});
