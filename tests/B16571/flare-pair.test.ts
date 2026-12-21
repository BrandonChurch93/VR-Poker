// Controller harness adapted from tests/flare-during-blast/controller.test.ts.
// kit/13 §5. Controller samples, not a headset. Buy by tapping the card on
// the felt, then use the two squeezes for grips and the triggers for work.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, lerp3, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { FLARE_SMOKE_CLEAR_SECONDS } from "../../src/shop/flare";
import { createRandom } from "../../src/core/random";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";

it("two controller triggers on one tick: first hand owns the strike and burn, second needs a fresh pull", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop, first = stillInputs(0, config);
  const pose: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  const pad = (s: HandSide) => {
    const { p, q } = pose[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: trigger[s], squeeze: squeeze[s] };
  };
  night.setSource(controllerHands(() => ({ head: first.head, left: pad("left"), right: pad("right") }), first));
  const taps: string[] = [], costs: number[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      night.engine.step(1);
      if (w.hands.presses.length || w.hands.autoplay) throw Error("unexpected input");
      for (const p of shop.cardTouch().presses) if (!p.startsWith("shop.hover")) taps.push(p);
      for (const e of w.game.happenings) if (e.kind === "money_spent") costs.push(e.dollars);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; !done() && i < 2400; i++) step();
    expect(done(), JSON.stringify({ taps, costs, tick: w.tick })).toBe(true);
  };
  const go = (s: HandSide, to: Pose, n: number) => {
    const from = pose[s];
    for (let i = 1; i <= n; i++) {
      pose[s] = { p: lerp3(from.p, to.p, i/n), q: qSlerp(from.q, to.q, i/n) };
      step();
    }
  };
  const tap = (press: string) => {
    const face = cardPoseOfWorld(w)!;
    const [x, y, a, b] = press === "shop.card.pick" ? [0, 0, 1, 1] :
      getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const p = cardPointOfUv(face, (x + a) / 2, (y + b) / 2);
    const q = qMul(face.q, tapPose("left", p, [0, 1, 0], 0).q);
    const curl = controllerHand("left", pad("left"), first.hands.left).curl;
    const tip = indexTipOf("left", { p: [0, 0, 0], q }, 0, curl);
    const at = (h: number): Pose => ({ p: sub(add(p, rot(face.q, [0, HAND.tipRadius + h, 0])), tip), q });
    go("left", at(.065), 36); step(10);
    go("left", at(-.003), 12); step(5);
    expect(taps.at(-1), taps.join(",")).toBe(press);
    go("left", at(.065), 16); step(12);
  };
  wait(() => w.game.pending?.actor === "You");
  const cash = w.game.view!.seats.You.dollars;
  tap("shop.card.pick"); tap("shop.category:Bad ideas");
  for (const count of [1, 2]) {
    tap("shop.tile:flare"); tap("shop.buy"); tap("shop.back");
    wait(() => w.shop.bought.length === count);
  }
  go("left", restPose("left", config), 40);
  expect(costs).toEqual([20, 20]);
  const take = (s: HandSide, id: string, p: Vec3) => {
    const grab = graspPose(s, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,.17,0]), q: grab.q };
    go(s, { p: [pose[s].p[0], over.p[1], pose[s].p[2]], q: grab.q }, 30);
    go(s, over, 36); go(s, grab, 24);
    squeeze[s] = 1; step(45);
    expect(w.hands[s].holds, JSON.stringify({ grab, wrist: w.hands[s].wrist, id })).toBe(id);
    go(s, over, 24); go(s, { p, q: grab.q }, 36); step(15);
  };
  const orders = () => w.shop.bought.filter(b => b.item === "flare").map(b => b.uid);
  const [left, right] = orders();
  expect(new Set(orders()).size).toBe(2);
  take("left", left, [-.29, 1.12, .54]);
  take("right", right, [.29, 1.20, .57]);
  const held = () => [w.hands.left.holds, w.hands.right.holds];
  expect(held()).toEqual([left, right]);
  expect([w.hands.left.gripBlend, w.hands.right.gripBlend]).toEqual([1, 1]);
  const sounds = () => w.sound.events.filter(e => e.id.startsWith("flare."));
  const events = () => shop.dispatchedEvents().filter(e => e.event === "use.flare.strike");
  const at = (id: string) => [...w.things.list.find(t => t.id === id)!.p];
  const burn = config.clock.tickHz * config.shop.flareBurnSeconds;
  const smoke = config.clock.tickHz * FLARE_SMOKE_CLEAR_SECONDS;
  const launched = (tick: number, id: string) => [
    { tick, id: "flare.strike", action: "play", at: at(id) },
    { tick, id: "flare.burn", action: "play", key: "flare.burn", loop: true, source: "thing:" + id, at: at(id) },
  ];
  const tick = w.tick;
  trigger.left = trigger.right = 1;
  step();
  const lit = { ...w.shop.flare! };
  console.log("simultaneous", JSON.stringify({ tick, costs, left, right, leftAt: at(left), rightAt: at(right), lit,
    sounds: sounds(), events: events(), work: shop.heardByHands().filter(h => h.what === "flare.strike") }));
  expect(events()).toHaveLength(1);
  expect.soft(sounds()).toMatchObject(launched(tick, left));
  expect.soft(lit).toEqual({ thing: left, since: tick, until: tick + burn });
  step(tick + burn + smoke + 3 - w.tick);
  expect(w.shop.flare).toBeNull();
  expect(events()).toHaveLength(1);
  const stops = sounds().filter(e => e.action === "stop");
  expect(stops).toMatchObject([{ id: "flare.burn", key: "flare.burn", tick: tick + burn - 1 }]);
  expect(held()).toEqual([left, right]);
  trigger.right = 0; step(8);
  const again = w.tick;
  trigger.right = 1; step();
  expect(w.shop.flare).toMatchObject({ thing: right, since: again, until: again + burn });
  expect(sounds().filter(e => e.tick >= again)).toMatchObject(launched(again, right));
  expect(events()).toHaveLength(2);
  expect(held()).toEqual([left, right]);
  expect(orders()).toEqual([left, right]);
  expect(costs).toEqual([20, 20]);
  expect(w.game.view!.seats.You.dollars).toBe(cash - 40);
  console.log("stop and reuse", JSON.stringify({ stops, again, flare: w.shop.flare, held: held(), costs }));
}, 90000);

// The two purchases are real shop orders; the served poses alone are fixtures.
// Exercise the two triggers via the production controller adapter, with right
// listed first so a table-list scan cannot decide the simultaneous tie.
function pair() {
  const w = emptyWorld(config, 1987, "live");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const e = sys.engine();
  for (let i = 0; i < 2; i++) {
    e.buyDirect("flare");
    e.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  const grip = (side: HandSide, id: string) => {
    const t = makeThing(w.things, "flare", [side === "left" ? -.31 : .31, .92, .3],
      { id, owner: "You", data: { bought: id, item: "flare" } });
    t.where = "hand";
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    return t;
  };
  const r = grip("right", w.shop.bought[0].uid), l = grip("left", w.shop.bought[1].uid);
  const step = (left: number, right: number) => {
    const input = stillInputs(w.tick, config);
    for (const side of ["left", "right"] as const) {
      input.hands[side] = controllerHand(side, {
        grip: side === "left" ? l : r, squeeze: 1, trigger: side === "left" ? left : right,
      }, input.hands[side]);
    }
    sys.step(w, input, w.tick, ctx);
    w.tick++;
  };
  step(0, 0);
  return { l, r, w, e, step, sys };
}

it.each(["tie", "right first", "stale left"])("%s: first eligible order wins, independently of list order", mode => {
  const { l, r, w, e, step, sys } = pair();
  if (mode === "stale left") {
    l.where = "away";
    e.readWorld(w);
    expect(e.useItem({ item: "flare", kind: "strike" }, { uid: l.id, kind: "flare" }).effect.blocked).toBe(true);
  }
  const tick = w.tick;
  step(mode === "right first" ? 0 : 1, 1);
  step(1, 1);
  const winner = mode === "tie" ? l : r;
  const rows = w.sound.events.filter(s => s.id.startsWith("flare."));
  console.log(mode, JSON.stringify({ tick, expected: winner.id, flare: w.shop.flare, rows }));
  expect(sys.dispatchedEvents().filter(ev => ev.event === "use.flare.strike")).toHaveLength(1);
  expect(rows).toMatchObject([
    { id: "flare.strike", tick, at: winner.p },
    { id: "flare.burn", tick, at: winner.p, source: "thing:" + winner.id, loop: true },
  ]);
  expect(w.shop.flare?.thing).toBe(winner.id);
});
