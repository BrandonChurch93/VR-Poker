import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { FiveFingers, Vec3 } from "../../src/core/world";
import { dist, lerp3, qSlerp, rot } from "../../src/hands/math";
import type { HandPose } from "../../src/hands/poses";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { insideReach } from "../../src/scenes/table/layout";
import { homeOf } from "../../src/scenes/table/queries";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

it("a missed shove returns under a still finger; the first fresh tap opens and one felt purchase leaves the same turn", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", autoplay: false, byHands: true });
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const menu = thing("house_card");
  const [x, z] = homeOf(w.things, menu)!.at;
  const deadline = Math.round(config.shop.returnSeconds * config.clock.tickHz);
  let sweep = -1, left: HandPose | undefined;
  // As in cardhands, the pointing hand is empty, not asking for a grip.
  n.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      assert.equal(input.presses.length, 0);
      const h = input.hands.left;
      if (left) {
        h.wrist = { p: [...left.p], q: [...left.q] };
        h.pinch = left.pinch;
        h.curl = [...left.curl];
        h.holds = null;
      }
      return input;
    },
  });
  const turn = () => {
    const v = w.game.view!;
    return JSON.stringify([v.handNumber, v.stage, w.game.stepNumber, w.game.pending?.actor, w.game.pending?.what,
      v.potDollars, potOf(w.things).map(t => t.id).sort(), v.seats.You.cards,
      w.things.list.filter(t => t.owner === "You" && t.kind === "card").map(t => t.id).sort()]);
  };
  const finger = () => fingerOnCard(w, "left", cardPoseOfWorld(w)!, cardStateOfWorld(w));
  const trace = (event: string) => console.log(JSON.stringify({ tick: w.tick, event, phase, menu: menu.p, where: menu.where,
    asleep: menu.asleep, tip: finger().tip, gap: finger().gapM, uv: finger().uv, open: w.shop.cardOpen,
    selected: w.shop.card.selected, dollars: w.game.view!.seats.You.dollars, orders: w.shop.orders, serve: w.shop.serve?.phase, bought: w.shop.bought,
    step: w.game.stepNumber, pending: w.game.pending?.what, pot: w.game.view!.potDollars }));
  let phase = "prepare", baseline = "", dollars = 0, outside = -1, buy = -1, landed = -1;
  const returns: string[] = [], taps: string[] = [], spends: number[] = [];
  let last = "";
  const step = () => {
    n.engine.step(1);
    const key = JSON.stringify([menu.where, menu.asleep, menu.data.path, w.shop.cardOpen, w.shop.orders, w.shop.serve?.phase, w.shop.bought.length]);
    if (key !== last && sweep >= 0) { trace("transition"); last = key; }
    for (const p of n.set.shop.cardTouch().presses) {
      trace(p);
      if (p.startsWith("shop.hover:")) continue;
      assert.equal(p, phase);
      taps.push(p);
      if (p === "shop.buy") buy = w.tick;
    }
    for (const h of w.game.happenings) if (h.kind === "money_spent") {
      trace("spent " + h.what + " " + h.dollars);
      assert(buy >= 0 && w.tick >= buy);
      assert.deepEqual([h.what, h.to, h.dollars], ["lighter", "house", 10]);
      spends.push(w.tick);
    }
    if (sweep < 0) return;
    assert.equal(turn(), baseline);
    assert.equal(thing(menu.id), menu);
    assert.equal(w.things.list.filter(t => t.kind === "house_card" || t.id === menu.id).length, 1);
    assert.equal(menu.owner, "You");
    assert.equal(menu.heldBy, null);
    if (taps.length === 0) assert.equal(w.shop.cardOpen, false);
    if (buy < 0) {
      assert.equal(w.game.view!.seats.You.dollars, dollars);
      assert.equal(w.shop.orders.length + w.shop.bought.length, 0);
    }
    if (outside < 0 && !insideReach([menu.p[0], menu.p[2]])) { outside = w.tick; trace("outside"); }
    for (const e of w.things.happened) if (e.id === menu.id && e.what === "came_back") {
      trace("came_back " + e.on);
      assert(outside >= 0 && ["Vince", "Sal", "Donnie"].includes(String(e.on)));
      returns.push(String(e.on));
    }
    if (outside >= 0 && landed < 0 && menu.where === "table" && menu.asleep && Math.hypot(menu.p[0]-x, menu.p[2]-z) < .001) {
      landed = w.tick;
      trace("home");
    }
  };
  const wait = (done: () => boolean, max: number, label: string) => {
    for (let j = 0; j < max && !done(); j++) step();
    trace(label);
    assert(done(), label);
  };
  const hold = (ticks: number) => { for (let i = 0; i < ticks; i++) step(); };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante", 3000, "ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn", 5000, "turn");
  // The pot now occupies the middle. Clear the lane to its right by hand.
  hands.add([{ do: "take", hand: "right", thing: "glass.You" }, { do: "put", hand: "right", at: [.33,.335] },
    { do: "take", hand: "right", thing: "whiskey_bottle" }, { do: "put", hand: "right", at: [.39,.213] },
    { do: "rest", hand: "right" }]);
  hold(1);
  wait(() => hands.idle(), 700, "glass and bottle moved");
  console.log("lane", thing("glass.You").p, thing("whiskey_bottle").p);
  hands.add([{ do: "take", hand: "right", thing: "dice.0" }, { do: "put", hand: "right", at: [0.245, 0.355] }, { do: "rest", hand: "right" }]);
  wait(() => thing("dice.0").heldBy === "right", 200, "dice up");
  wait(() => hands.idle() && thing("dice.0").asleep, 370, "dice clear");
  hands.add([{ do: "take", hand: "right", thing: "ranking_card" }]);
  wait(() => hands.idle() && thing("ranking_card").heldBy === "right", 400, "guide up");
  assert.equal(w.game.pending?.actor, "You");
  assert.equal(w.game.pending?.what, "turn");
  assert(menu.asleep && insideReach([menu.p[0], menu.p[2]]));
  baseline = turn();
  console.log("turn", baseline);
  dollars = w.game.view!.seats.You.dollars;
  const home = cardPoseOfWorld(w)!;
  phase = "clear lane";
  const move = (to: HandPose, ticks: number) => {
    const h = w.hands.left;
    const from = left ?? { ...h.wrist, pinch: h.pinch, curl: h.curl };
    for (let i = 1; i <= ticks; i++) {
      const u = i / ticks;
      left = { p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u), pinch: from.pinch * (1-u) + to.pinch*u,
        curl: from.curl.map((a,j) => a + (to.curl[j]-a)*u) as FiveFingers };
      step();
    }
  };
  const palm = (a: number, b: number, y = .759): HandPose =>
    ({ p: [a,y,b+.08], q: [0,0,0,1], pinch: 0, curl: [0,0,0,0,0] });
  const heap = () => console.log("heap", w.tick, potOf(w.things).map(t => [t.id,...t.p]));
  heap();
  move(palm(.178,0,.89), 21);
  move(palm(.178,0), 8);
  move(palm(.044,0), 28);
  move(palm(.044,0,.89), 8);
  hold(12);
  heap();
  assert.equal(turn(), baseline);
  assert.equal(w.game.view!.seats.You.dollars, dollars);
  assert(Math.hypot(menu.p[0]-x,menu.p[2]-z) < .001);
  phase = "miss";
  sweep = w.tick;
  move(palm(-.058,.343,.852), 18);
  move(palm(-.058,.343), 9);
  // Brush right, then follow through forward, clear of the live pot.
  for (let j = 1; j <= 36 && menu.p[0] < .169; j++) {
    move(palm(-.058 + .009*j,.343 - .0035*j), 1);
    if (j % 6 === 0) trace("brush");
  }
  trace("bend");
  // Centre of the lane between the right edge of the pot and Donnie's pile.
  // Move the wrist, never the menu. Let the table resolve speed and skid.
  for (let j = 0; j < 11; j++) {
    const p = left!.p;
    const correction = Math.max(-.009, Math.min(.009, .185-menu.p[0]));
    move(palm(p[0]+correction, p[2]-.08-.022), 1);
    if (j % 2 === 0) trace("forward");
  }
  const end = left!.p;
  trace("follow through");
  move(palm(end[0], end[2]-.08,.90), 5);
  phase = "approach";
  move(tapPose("left", cardPointOfUv(home, .5, .5), rot(home.q, [0,1,0]), .002), 17);
  phase = "stationary";
  const still = w.tick;
  const tip: Vec3 = [...finger().tip!];
  let drift = 0;
  while (w.tick < sweep + 300 && (landed < 0 || w.tick < landed + 20)) {
    step();
    drift = Math.max(drift, dist(tip, finger().tip!));
  }
  console.log({ sweep, outside, still, landed, elapsed: landed-outside, deadline, drift, returns });
  trace("resting contact");
  assert(outside > sweep && landed >= still + 5 && landed-outside <= deadline);
  assert.equal(returns.length, 1);
  assert(drift < .0001 && finger().touching);
  assert.equal(taps.length, 0);
  for (const action of ["shop.card.pick", "shop.tile:lighter", "shop.buy"]) {
    const pose = cardPoseOfWorld(w)!;
    const box = action === "shop.card.pick" ? [.4,.4,.6,.6] :
      getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === action)!.uv;
    const point = cardPointOfUv(pose, (box[0]+box[2])/2, (box[1]+box[3])/2);
    const at = (gap: number) => tapPose("left", point, rot(pose.q, [0,1,0]), gap);
    phase = "clear";
    move(at(.05), 27);
    trace("armed");
    phase = action;
    const before = taps.length;
    move(at(-.002), 8);
    hold(6);
    assert.equal(taps.length, before + 1);
    assert.equal(w.shop.cardOpen, true);
    if (action === "shop.tile:lighter") assert.equal(w.shop.card.selected, "lighter");
    phase = "withdraw";
    move(at(.06), 15);
    hold(36);
  }
  assert.deepEqual(taps, ["shop.card.pick", "shop.tile:lighter", "shop.buy"]);
  wait(() => w.shop.bought.length > 0, buy + SERVED_BY_TICKS - w.tick, "served");
  hold(60);
  const [order] = w.shop.bought;
  trace("receipt");
  assert.equal(spends.length, 1);
  assert(order.tick > spends[0] && order.tick-buy <= SERVED_BY_TICKS);
  assert.equal(order.item, "lighter");
  assert.equal(w.shop.bought.length, 1);
  assert.deepEqual(w.things.list.filter(t => t.id.startsWith("bought")).map(t => [t.id,t.kind,t.where,t.heldBy]),
    [[order.uid,"lighter","table",null]]);
  assert.equal(w.shop.orders.length + w.shop.held.length, 0);
  assert.equal(w.shop.serve, null);
  assert.equal(w.game.view!.seats.You.dollars, dollars-10);
  assert.equal(w.shop.card.dollars, dollars-10);
  assert.equal(worthOf(moneyOf(w.things, "You")), w.game.view!.seats.You.stacks);
  assert.equal(returns.length, 1);
  assert.deepEqual(n.set.shop.refusedPresses(), []);
}, 120_000);
