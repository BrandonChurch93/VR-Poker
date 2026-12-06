// THE FULL ROOM ON THE TABLE'S OWN mayTakeOff (the lead's B1427, 4).
//
// Five rows written before Sal's take-off play a full room with an order that has no room: three in
// tests/shop.cap.test.ts (the wait through the game's own spend, the guard on an order not paid for and on one paid
// for), the still-head night of tests/shop.guard.test.ts and the keys lost with a price held in
// tests/shop.heldback.test.ts. Those rows are read on a table that gives no thing, with their pinned numbers as they
// were. Here the same nights are played with nothing set on the engine: it asks the table's own `mayTakeOff`
// (src/scenes/table), as src/shop/system.ts gives it.
//
//   (1) the night of eight single things in the still head's view (tests/shop.cap.test.ts, liveNightOfEight), the
//       camera the ninth order and a flare behind it;
//   (2) the still-head night of seed 1 with the whole menu round and round (tests/shop.guard.test.ts), the list read.
//
// On a tree whose table exports no `mayTakeOff` this file fails at its first line, and is meant to.
// Not here: the keys lost with a price held, on the table's own answer (owed).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Thing } from "../src/core/world";
import * as tableScene from "../src/scenes/table";
import { SHOP_CAP } from "../src/shop/cap";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";

const LIMIT = 1_800;
const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;
const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};

// MEASURED on afa34036 + the table's 0e2b90f1 (Dec 6, 2026), ticks from the preset's start. The camera is pressed on
// 2,610 and waits; from 3,260 (650 ticks after its press) Sal takes off the lighter, the glass and the ball, 228
// ticks each, one after another: no one thing and no pair of the felt's things makes the camera's room. Its price is
// asked on 3,946 and it is handed over by 4,175, 1,565 ticks after its press. The flare, pressed on 2,910, is first in
// line from there; 600 ticks on, the one thing named for it is the camera itself, 601 ticks after it was handed
// over; the flare is handed over by 5,233.
const PINNED_LOG: string[] = [
  "3260 named bought.1 lighter", "3488 done bought.1 lighter",
  "3489 named bought.2 glass", "3717 done bought.2 glass",
  "3718 named bought.7 ball", "3946 done bought.7 ball",
  "4776 named bought.9 camera", "5004 done bought.9 camera",
];
/** The camera's price asked, the camera handed over, the flare's price asked, the flare handed over. */
const PINNED_TICKS: number[] = [3946, 4175, 5004, 5233];

describe("the full room on the table's own mayTakeOff (B1427, 4)", () => {
  it("the table exports mayTakeOff and the take-off waits 600 ticks", () => {
    expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
    expect(TAKE_OFF.waitTicks).toBe(600);
  });

  it("the night of eight in the still head's view, the camera the ninth order and a flare behind it: no order is dropped by the guard, nothing is named to go by the floor; Sal takes three things off for the camera and the camera itself for the flare, each order is paid for once and handed over, and never more than eight things stand", () => {
    const eye = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const buys: ShopItemId[] = ["glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
    const night = startNight({ preset: "shop.lighter", seed: config.seed });
    const world = night.engine.world;
    const shop = night.set.shop.engine();
    expect(shop.mayTakeOff === own, "the engine asks the table's own mayTakeOff").toBe(true);
    const cameraPressed = 300 + buys.length * 330;
    const flarePressed = cameraPressed + 300;
    const presses = new Map<number, string>(buys.map((item, i) => [night.startTick + 300 + i * 330, `shop.buy:${item}`]));
    presses.set(night.startTick + cameraPressed, "shop.buy:camera");
    presses.set(night.startTick + flarePressed, "shop.buy:flare");
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        inputs.head = { p: eye, q: headQ(0, -35) } as typeof inputs.head;
        const press = presses.get(tick);
        if (press) inputs.presses.push(press);
        return inputs;
      },
    });
    const at = { camera: { paying: 0, spends: 0, served: 0 }, flare: { paying: 0, spends: 0, served: 0 } };
    const gone: string[] = [];
    let most = 0;
    let tick = 0;
    while (tick < flarePressed + 2 * LIMIT && at.flare.served === 0) {
      night.engine.step(1);
      tick = world.tick - night.startTick;
      const standing = world.things.list.filter(isBought).length;
      most = Math.max(most, standing);
      expect(standing, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
      gone.push(...world.shop.gone);
      for (const item of ["camera", "flare"] as const) {
        const o = shop.buying.queue.find((q) => q.itemId === item);
        if (o?.phase === "taking_payment" && at[item].paying === 0) at[item].paying = tick;
        at[item].spends += world.shop.spends.filter((sp) => sp.what === item).length;
        if (at[item].served === 0 && world.shop.bought.some((b) => b.item === item)) at[item].served = tick;
      }
    }
    const itemOf = (thing: string | null): string => {
      const t = world.things.list.find((x) => x.id === thing);
      const uid = typeof t?.data?.bought === "string" ? t.data.bought : thing;
      return world.shop.bought.find((b) => b.uid === uid)?.item ?? "?";
    };
    const log = shop.takeOffLog.map((l) => `${l.tick - night.startTick} ${l.did} ${l.thing} ${itemOf(l.thing)}`);
    console.log(`MEASURED the night of eight, the head still, the table's own mayTakeOff: the camera pressed on ${cameraPressed}, its price asked on ${at.camera.paying}, handed over by ${at.camera.served}; the flare pressed on ${flarePressed}, its price asked on ${at.flare.paying}, handed over by ${at.flare.served}; the take-off: ${log.join("; ")}; most things standing ${most}`);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    expect(gone, "named to go by the floor").toEqual([]);
    expect(at.camera.spends).toBe(1);
    expect(at.flare.spends).toBe(1);
    expect(at.camera.served, "the camera is handed over").toBeGreaterThan(0);
    expect(at.flare.served, "the flare is handed over").toBeGreaterThan(0);
    // each from its press to its hand-over inside the guard's limit
    expect(at.camera.served - cameraPressed).toBeLessThan(LIMIT);
    expect(shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done").map((l) => `${l.did} ${l.thing}`), "take-offs that ended any way but done").toEqual([]);
    expect(log).toEqual(PINNED_LOG);
    expect([at.camera.paying, at.camera.served, at.flare.paying, at.flare.served]).toEqual(PINNED_TICKS);
    expect(most).toBe(8);
  }, 60_000);

  it("the still-head night of seed 1, the whole menu round and round, the list read: the night ends, no order is first in line, \"queued\" or \"waiting\", over 1,800 ticks, and the guard drops none", async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
    const seed = 1;
    const night = startNight({ preset: "night.later", seed, autoplay: true });
    const world = night.engine.world;
    const shop = night.set.shop.engine();
    expect(shop.mayTakeOff === own, "the engine asks the table's own mayTakeOff").toBe(true);
    const items = SHOP_ITEMS.map((i) => i.id);
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        const n = (tick - night.startTick - 30) / 300;
        if (n >= 0 && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
        return inputs;
      },
    });
    const first = new Map<string, number>();
    const served = new Set<string>();
    let longestFirst = 0; let longestWas = ""; let most = 0;
    while (!world.game.over && world.tick - night.startTick < 400_000) {
      night.engine.step(1);
      const tick = world.tick - night.startTick;
      const standing = world.things.list.filter(isBought).length;
      most = Math.max(most, standing);
      expect(standing, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
      const o = shop.buying.queue[0];
      if (o && (o.phase === "queued" || o.phase === "waiting")) {
        const n = (first.get(o.orderId) ?? 0) + 1;
        first.set(o.orderId, n);
        if (n > longestFirst) { longestFirst = n; longestWas = `${o.itemId} (${o.orderId})`; }
        expect(n, `tick ${tick}: ${o.itemId} (${o.orderId}) has been first in line, "queued" or "waiting", this many ticks`).toBeLessThanOrEqual(LIMIT);
      }
      for (const b of world.shop.bought) served.add(b.uid);
    }
    const ticks = world.tick - night.startTick;
    const named = shop.takeOffLog.filter((l) => l.did === "named").length;
    const done = shop.takeOffLog.filter((l) => l.did === "done").length;
    const other = shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done").map((l) => `${l.did} ${l.thing} tick ${l.tick - night.startTick}`);
    console.log(`MEASURED the still-head night of seed 1, the table's own mayTakeOff: ${ticks} ticks, ${served.size} served, ${shop.fullOrders.length} dropped by the guard; things named ${named}, taken off ${done}, other ends ${other.join("; ") || "none"}; the longest first in line ${longestFirst} ticks, ${longestWas}; most things standing ${most}`);
    expect(world.game.over, "the night ends").toBe(true);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    expect(other, "take-offs that ended any way but done").toEqual([]);
    expect(done).toBe(named);
  }, 120_000);
});

