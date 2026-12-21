import { expect, it } from "vitest";
import { nightKeeper, readyForLobby, startsAgain } from "../../src/capture/remember";
import { startNight } from "../../src/capture/worldtake";
import { stillInputs } from "../../src/core/world";
import { config } from "../../src/core/config";
import type { GameEvent } from "../../src/game/events";
import { plateFromWorld } from "../../src/shop/plate";

// The first camera stays in the room. An ante consumes the last ten needed
// for its duplicate, behind an already charged lighter. No wallet edits.
it.each(["pending", "answered"])("last call: %s", route => {
  const keep = nightKeeper("live", () => null);
  const sit = () => startNight({ mode: "live", seed: 1, byHands: true, memory: keep.start() });
  const n = sit(), w = n.engine.world, shop = n.set.shop.engine();
  const orders = ["camera", "extinguisher", "boombox", "hairspray"];
  const events: GameEvent[] = [];
  const gone: string[] = [];
  const closing: [number, string, string | null][] = [];
  let exitMoves: string[] = [];
  let leave = -1;
  n.setSource({ name: "keys", at(t) {
    const input = stillInputs(t, config);
    const buy = orders[t - 200] ?? (t === 4664 ? "lighter" : t === 4665 ? "camera" : null);
    if (buy) input.presses.push("shop.buy:" + buy);
    if (t === 4666) input.presses.push('move:{"do":"push_stacks","stacks":1}');
    if (t === leave) input.presses.push('move:{"do":"leave"}');
    return input;
  } });
  while (w.tick < 11000 && !readyForLobby(w, false)) {
    n.engine.step(1);
    events.push(...w.game.happenings);
    gone.push(...w.shop.gone);
    if (w.game.happenings.some(e => e.kind === "player_left")) exitMoves = w.hands.moves.map(m => m.do);
    if (w.game.view?.nightOver) for (const l of w.talk.started) closing.push([l.startTick, l.lineId, l.momentId]);
    if (w.tick === 4668) {
      expect(shop.buying.queue.filter(o => o.phase !== "delivered")).toMatchObject([
        { uid: "bought.5", itemId: "lighter", paid: true },
        { uid: "bought.6", itemId: "camera", paid: false, paidDollars: 40 },
      ]);
      expect(w.game.view?.seats.You.dollars).toBe(30);
      if (route === "pending") leave = w.tick;
    }
    if (route === "answered" && leave < 0 && shop.shortOrders.length) {
      expect(plateFromWorld(w.shop, "camera").word).toBe("NO MONEY");
      expect(w.game.happenings.some(e => e.kind === "thing_done" && e.name === "buy.short")).toBe(false);
      leave = w.tick;
    }
  }
  const refunded = route === "pending";
  const cash = refunded ? 40 : 30;
  const relay = events.filter(e => e.kind === "thing_done" && e.name === "buy.short");
  const left = events.filter(e => e.kind === "player_left");
  const dispatch = n.set.shop.dispatchedEvents().filter(e => e.event === "buy.short");
  console.log(JSON.stringify({ route, leave, end: w.tick, gone, refunds: shop.givenBack, short: shop.shortOrders, dispatch, exitMoves, relay, left, closing }));
  expect(startsAgain(w)).toBe(true);
  expect(events.filter(e => e.kind === "money_spent").map(e => e.what)).toEqual([...orders, "lighter"]);
  expect(dispatch).toMatchObject(refunded ? [] : [{ dispatchedTick: leave - 1, givenTick: leave }]);
  expect(relay).toMatchObject(refunded ? [] : [{ tick: leave, happenedTick: leave - 1 }]);
  expect(exitMoves.at(-1)).toBe("leave");
  expect(closing.filter(([tick, , moment]) => tick > leave && moment === "G1.m02")).toEqual([]);
  expect(left).toMatchObject([{ tick: leave, dollars: cash }]);
  if (!refunded) expect(events.indexOf(relay[0])).toBeLessThan(events.indexOf(left[0]));
  expect(events.filter(e => e.kind === "night_ended")).toMatchObject([{ reason: "left", playerDollars: cash }]);
  expect(shop.shortOrders).toMatchObject(refunded ? [] : [{ uid: "bought.6", itemId: "camera" }]);
  expect(shop.givenBack).toMatchObject(refunded ? [{ uid: "bought.5", item: "lighter", dollars: 10 }] : []);
  expect(gone).toEqual([]);
  const delivered = refunded ? orders : [...orders, "lighter"];
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual(delivered.map((item, i) => ["bought." + (i + 1), item]));
  expect(w.shop).toMatchObject({ orders: [], held: [], spends: [], serve: null, card: { dollars: cash } });
  expect(keep.keep(w)).toBe(true);
  expect(keep.keep(w)).toBe(false);
  const next = sit(), f = next.engine.world;
  next.engine.step(500);
  expect(f.game.view).toMatchObject({ nightNumber: 2, seats: { You: { dollars: 200 } } });
  expect(f.shop).toMatchObject({ bought: [], held: [], orders: [], spends: [], short: [], serve: null, card: { dollars: 200 } });
  expect(next.set.shop.engine().givenBack).toEqual([]);
}, 30000);
