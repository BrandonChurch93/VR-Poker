// kit/13-SHOP §5. Play the natural offer as in table.vincebowl-night, but accept
// it. Poker keeps running while the free right hand empties the side bowl.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Thing, Vec3 } from "../../src/core/world";
import type { MoneySpent, ThingDone } from "../../src/game/events";
import { add, lerp3, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { mouthOf, peanutBowlAt, peanutsLeft } from "../../src/scenes/table/peanut";
import { gripPointOf } from "../../src/scenes/table/queries";
import { vinceBowlWay } from "../../src/scenes/table/vincebowl";

it("takes Vince's E4.08 bowl, eats the last side nut, then buys a separate full bowl across the next ante", () => {
  const night = startNight({ preset: "night.first", mode: "capture", seed: 5, autoplay: true });
  const w = night.engine.world;
  const find = (id: string | null) => w.things.list.find(t => t.id === id);
  const offers: SpokenLine[] = [];
  const eaten: { id: string; tick: number }[] = [];
  const bites: ThingDone[] = [];
  const buys: ThingDone[] = [];
  const prices: MoneySpent[] = [];
  const orders = new Map<string, string>();
  const takes: NonNullable<typeof w.things.owedTaken>[] = [];
  const antes: number[] = [];
  let watchLeft = false;
  function step(ticks: number, stop = () => false) {
    for (let i = 0; i < ticks && !w.game.over; i++) {
      night.engine.step(1);
      for (const line of w.talk.started) if (line.lineId === "E4.08") offers.push(line);
      if (!offers.length) continue;
      if (watchLeft && w.hands.left.holds !== "bowl.Vince") throw Error("Lost Vince's bowl at " + w.tick);
      for (const e of w.things.happened) {
        if (e.what === "eaten" && e.on === "You") eaten.push({ id: e.id, tick: w.tick - 1 });
      }
      for (const e of w.game.happenings) {
        if (e.kind === "thing_done" && e.name === "peanut.eat") bites.push(e);
        if (e.kind === "thing_done" && e.name.startsWith("buy.")) buys.push(e);
        if (e.kind === "money_spent") prices.push(e);
        if (e.kind === "ante_paid" && e.seat === "You") antes.push(e.hand);
      }
      for (const t of w.things.owedTakes ?? []) {
        if (t.tick === w.tick - 1 && t.kind === "purchase") takes.push(t);
      }
      for (const o of night.set.shop.engine().buying.queue) orders.set(o.orderId, o.uid);
      if (stop()) break;
    }
  }

  step(180_000, () => offers.length > 0);
  expect(offers).toHaveLength(1);
  const offer = offers[0];
  expect(offer).toMatchObject({ speaker: "Vince", momentId: "E4.m02", what: "line", cutTick: null });
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  let right: { p: Vec3; closed: boolean } | null = null;
  let press = -1;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const frame = hands.at(tick, world);
      if (right) {
        // Steer the wrist and fingers only. The table decides what this closure took.
        const h = frame.hands.right;
        h.wrist = { p: [...right.p], q: h.wrist.q };
        delete h.holds;
        h.joints = null;
        if (right.closed) { h.pinch = 1; h.curl = [1, 1, 1, 1, 1]; }
      }
      if (tick === press) frame.presses.push("shop.buy:peanuts");
      return frame;
    },
  });
  step(220, () => w.tick > (vinceBowlWay(w)?.downTick ?? Infinity) + 4);
  const way = vinceBowlWay(w)!;
  expect(way).toMatchObject({ lineStart: offer.startTick, madeTick: offer.startTick + 1, held: true, given: false });
  const side = find("peanut_bowl")!;
  const vince = find("bowl.Vince")!;
  expect(vince).toMatchObject({ kind: "peanut_bowl", where: "air", owner: null });
  hands.add([{ do: "take", hand: "left", thing: vince.id }]);
  step(182, () => hands.idle());
  expect(hands.skipped).toEqual([]);
  expect(way).toMatchObject({ given: true, back: false });
  expect(vince).toMatchObject({ where: "hand", owner: "You", heldBy: "left" });
  watchLeft = true;
  expect([peanutsLeft(side), peanutsLeft(vince)]).toEqual([30, 30]);

  const rest: Vec3 = [...w.hands.right.wrist.p];
  function move(to: Vec3, closed: boolean, ticks: number) {
    const from: Vec3 = [...w.hands.right.wrist.p];
    for (let i = 1; i <= ticks; i++) {
      right = { p: lerp3(from, to, i / ticks), closed };
      step(1);
    }
  }
  function closeIn(bowl: Thing) {
    const wrist = w.hands.right.wrist;
    const to = add(sub(wrist.p, gripPointOf(wrist)), add(bowl.p, [0, 0.02, 0]));
    move(add(to, [0, 0.17, 0]), false, 28);
    move(to, false, 14);
    expect(w.hands.right.holds).toBeNull();
    expect(peanutBowlAt(w.things, gripPointOf(w.hands.right.wrist), "right")?.id).toBe(bowl.id);
    move(to, true, 9);
  }
  function eat(bowl: Thing, left: number) {
    const before = eaten.length;
    closeIn(bowl);
    const nut = find(w.hands.right.holds)!;
    expect(nut).toMatchObject({ kind: "peanut", heldBy: "right", data: { from: bowl.id } });
    const mouth = add(w.hands.right.wrist.p, sub(mouthOf(w), nut.p));
    move(mouth, true, 40);
    move(mouth, true, 5);
    move(mouth, false, 8);
    expect(eaten.slice(before)).toEqual([{ id: nut.id, tick: nut.data.eaten }]);
    expect(bites).toHaveLength(before + 1);
    expect(bites[before].happenedTick).toBe(nut.data.eaten);
    expect(peanutsLeft(bowl)).toBe(left);
    expect(peanutsLeft(vince)).toBe(30);
  }
  for (let i = 1; i <= 30; i++) eat(side, 30 - i);
  const made = w.things.made.peanut;
  closeIn(side);
  expect(w.hands.right.pinch).toBe(1);
  expect(w.hands.right.holds).toBeNull();
  move(rest, false, 30);
  move(rest, false, 30);
  right = null;
  expect(w.things.made.peanut).toBe(made);
  expect([peanutsLeft(side), eaten.length, bites.length]).toEqual([0, 30, 30]);

  const hand = w.game.view!.handNumber;
  press = w.tick;
  step(5400, () => w.shop.bought.length > 0);
  step(90);
  // The game also takes an ante: read the shop's actual debit, not the bankroll delta.
  expect(prices).toHaveLength(1);
  expect(prices[0]).toMatchObject({ hand, what: "peanuts", to: "house", stacks: 1, dollars: 10 });
  expect(prices[0].tick).toBeGreaterThan(press);
  expect(takes).toHaveLength(1);
  expect(takes[0]).toMatchObject({ hand: "Sal", what: "peanuts", spent: prices[0].tick, left: 0 });
  expect(takes[0].things).toHaveLength(1);
  expect(takes[0].tick).toBeGreaterThan(prices[0].tick);
  expect(antes).toContain(hand + 1);
  expect(buys.map(e => e.name)).toEqual(["buy.card", "buy.peanuts"]);
  expect(buys[1].hand).toBe(hand + 1);
  expect(w.shop.bought).toHaveLength(1);
  const sale = w.shop.bought[0];
  expect(sale.item).toBe("peanuts");
  expect(sale.tick).toBeGreaterThan(takes[0].tick);
  expect([...orders.values()]).toEqual([sale.uid]);
  const paid = find(sale.uid)!;
  expect(paid).toMatchObject({ kind: "peanut_bowl", owner: "You", where: "table", heldBy: null, asleep: true, data: { bought: sale.uid } });
  expect(paid.data.path).not.toBe(true);
  expect(side.where).toBe("table");
  const counts = () => [peanutsLeft(side), peanutsLeft(vince), peanutsLeft(paid)];
  expect(counts()).toEqual([0, 30, 30]);
  eat(paid, 29);
  expect(new Set(eaten.map(e => e.id)).size).toBe(31);
  expect(counts()).toEqual([0, 30, 29]);
  expect(offers).toHaveLength(1);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  console.log({ line: offer.startTick, given: way.givenTick, last: eaten[29], press, hand,
    debit: prices[0].tick, taken: takes[0].tick, sale, deliveredHand: buys[1].hand, firstPaid: eaten[30], counts: counts() });
}, 240_000);
