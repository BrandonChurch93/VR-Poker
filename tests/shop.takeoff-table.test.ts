// THE TEN NIGHTS WITH THE TABLE'S OWN mayTakeOff (the lead's B1070 as kept by B1421: "a test's line once the
// table's own mayTakeOff replaces the stand-in: over the ten nights no order waits over 5,400 ticks"; and "the one
// thing taken off and not served is NOT MET until 0").
//
// The ten nights as tests/shop.takeoff-night.test.ts plays them (seeds 1 to 10, the made-up player, a buy pressed
// every 300 ticks from tick 30 through the whole menu, the head looking round every 704 ticks), with ONE
// difference: nothing here stands in for the table. The engine asks what src/shop/system.ts gave it (the table's
// `mayTakeOff`, exported by src/scenes/table), and the named thing leaves by the table's own step, or does not.
// This test writes no row of `world.things` and sets no field of the engine.
//
// What it holds, on whatever nights these are on the tree it runs on (no tick of a night is written here):
//   (a) the engine's `mayTakeOff` is the table's own function. On a tree whose table exports none this fails, and
//       is meant to: the count below is not this test's without it.
//   (b) every night is over before tick 60,000;
//   (c) no order is longer than 5,400 ticks from the tick it is first in the queue (the tick after its press) to
//       its end: served, gone from the queue unserved, or the night's last tick;
//   (d) no thing taken off was taken off for an order that then left the queue unserved;
//   (e) no take-off is given up (the table took every thing the shop named).
//
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import * as tableScene from "../src/scenes/table";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

const EVERY = 300;
const FIRST = 30;
const WAIT_BOUND = 5_400;
const NIGHT_BOUND = 60_000;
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

interface Row { orderId: string; item: string; from: number; lastPhase: string; left: number | null; served: boolean; byGuard: boolean }

const playNight = (seed: number) => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  const asked = shop.mayTakeOff;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      const yaw = sweepYaw(now);
      inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      const n = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });
  const orders = new Map<string, Row>();
  let tick = 0;
  while (tick < NIGHT_BOUND && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) { row = { orderId: o.orderId, item: o.itemId, from: tick, lastPhase: o.phase, left: null, served: false, byGuard: false }; orders.set(o.orderId, row); }
      row.lastPhase = o.phase;
    }
    const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
    for (const row of orders.values()) {
      if (row.left !== null || inLine.has(row.orderId)) continue;
      row.left = tick;
      row.served = row.lastPhase === "sliding";
    }
  }
  const byGuard = new Set(shop.fullOrders.map((f) => String(f.orderId)));
  for (const row of orders.values()) row.byGuard = byGuard.has(row.orderId);
  return { tick, over: world.game.over, orders: [...orders.values()], asked, askedStill: shop.mayTakeOff, log: shop.takeOffLog, startTick: night.startTick };
};

const tenNights: { seed: number; ticks: number; orders: number; served: number; unserved: number; byGuard: number; named: number; done: number; longest: number }[] = [];

describe("the ten nights, the head looking round, the table's own mayTakeOff (B1070 as kept by B1421)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    it(`seed ${seed}'s night to its end, the table's own mayTakeOff asked: no order is over ${WAIT_BOUND} ticks from the queue to its end, no thing is taken off for an order that leaves unserved, and no take-off is given up`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;
      expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
      const { tick, over, orders, asked, askedStill, log, startTick } = playNight(seed);
      // (a)
      expect(asked === own && askedStill === own, "the engine asks the table's own mayTakeOff, at the night's start and at its end").toBe(true);
      // (b)
      expect(over, `the night ends before tick ${NIGHT_BOUND} (it stood at ${tick})`).toBe(true);
      // (c)
      const took = (o: Row): number => (o.left ?? tick) - o.from;
      const how = (o: Row): string => (o.served ? "served" : o.left === null ? "still in the queue on the last tick" : o.byGuard ? "dropped by the guard" : "gone unserved");
      for (const o of orders) expect(took(o), `${o.item} (${o.orderId}): in the queue from tick ${o.from}, ${how(o)} on tick ${o.left ?? tick}`).toBeLessThanOrEqual(WAIT_BOUND);
      // (d)
      const done = log.filter((l) => l.did === "done");
      for (const l of done) {
        const o = orders.find((r) => r.orderId === String(l.orderId));
        expect(o !== undefined && !(o.left !== null && !o.served), `${l.thing}, taken off by tick ${l.tick - startTick} for ${l.orderId} (${o?.item}), which left the queue on tick ${o?.left} served ${o?.served}`).toBe(true);
      }
      // (e)
      const named = log.filter((l) => l.did === "named");
      const gaveUp = log.filter((l) => l.did !== "named" && l.did !== "done");
      expect(gaveUp.map((l) => `${l.did} ${l.thing} tick ${l.tick - startTick}`), "take-offs that ended any way but done").toEqual([]);
      expect(done.length, "things taken off against things named").toBe(named.length);
      const longest = orders.reduce((a, o) => (took(o) > took(a) ? o : a), orders[0]);
      const row = { seed, ticks: tick, orders: orders.length, served: orders.filter((o) => o.served).length, unserved: orders.filter((o) => !o.served).length, byGuard: orders.filter((o) => o.byGuard).length, named: named.length, done: done.length, longest: longest ? took(longest) : 0 };
      tenNights.push(row);
      console.log(`MEASURED seed ${seed}, ${tick} ticks, the table's own mayTakeOff: ${row.orders} orders, served ${row.served}, not served ${row.unserved} (by the guard ${row.byGuard}); things named to go ${row.named}, taken off ${row.done}; the longest from the queue to its end ${row.longest} ticks (${longest ? `${longest.item}, from tick ${longest.from}, ${how(longest)}` : "no order"}).`);
    }, 60_000);
  }

  it(`over the nights played above: no order over ${WAIT_BOUND} ticks, and every thing named was taken off`, () => {
    expect(tenNights.length, "nights played in this run of the file").toBeGreaterThan(0);
    const sum = (pick: (r: (typeof tenNights)[number]) => number): number => tenNights.reduce((a, r) => a + pick(r), 0);
    expect(Math.max(...tenNights.map((r) => r.longest))).toBeLessThanOrEqual(WAIT_BOUND);
    expect(sum((r) => r.done)).toBe(sum((r) => r.named));
    console.log(`MEASURED over ${tenNights.length} nights (seeds ${tenNights.map((r) => r.seed).join(", ")}), the table's own mayTakeOff: orders ${sum((r) => r.orders)}, served ${sum((r) => r.served)}, not served ${sum((r) => r.unserved)} (by the guard ${sum((r) => r.byGuard)}); things named to go ${sum((r) => r.named)} (a night: ${tenNights.map((r) => r.named).join(", ")}), taken off ${sum((r) => r.done)}; the longest from the queue to its end, a night: ${tenNights.map((r) => r.longest).join(", ")} ticks.`);
  });
});
