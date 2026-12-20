// kit/13 §5. Controller samples, not a headset. Buy by tapping the card on
// the felt, then use the two squeezes for grips and the triggers for work.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, cross, dot, len, lerp3, norm, qMul, qNorm, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { FLARE_SMOKE_CLEAR_SECONDS } from "../../src/shop/flare";
import { nozzleOf, STREAM } from "../../src/shop/stream";
import { workingEnd } from "../../src/shop/things";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";

it("a held blast reaches the tip of a later strike; release, burnout and a fresh squeeze stay distinct", () => {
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
  for (const item of ["flare", "extinguisher"]) {
    tap("shop.tile:" + item); tap("shop.buy"); tap("shop.back");
    wait(() => w.shop.bought.some(b => b.item === item));
  }
  go("left", restPose("left", config), 40);
  expect(costs).toEqual([20, 40]);
  const take = (s: HandSide, id: string, p: Vec3) => {
    const grab = graspPose(s, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,.17,0]), q: grab.q };
    go(s, { p: [pose[s].p[0], over.p[1], pose[s].p[2]], q: grab.q }, 30);
    go(s, over, 36); go(s, grab, 24);
    squeeze[s] = 1; step(45);
    expect(w.hands[s].holds, JSON.stringify({ grab, wrist: w.hands[s].wrist, id })).toBe(id);
    go(s, over, 24); go(s, { p, q: grab.q }, 36); step(15);
  };
  let flare = w.shop.bought[0].uid;
  const tank = w.shop.bought[1].uid;
  take("left", flare, [-.29,1.12,.54]);
  take("right", tank, [.29,1.20,.57]);
  const tip = () => workingEnd({ ...w.things.list.find(t => t.id === flare)!, ...w.hands.more.left.thing! })!.at;
  const horn = () => nozzleOf({ kind: "extinguisher", ...w.hands.more.right.thing! })!;
  const angle = () => {
    const { from, along } = horn();
    return Math.acos(Math.min(1, dot(norm(sub(tip(), from)), along))) * 180 / Math.PI;
  };
  // Rotate about the wrist, allowing for the offset of the horn from it.
  const aim = () => {
    const { from, along } = horn(), { p, q } = w.hands.right.wrist;
    const offset = sub(from, p), target = sub(tip(), p), d = dot(offset, along);
    const distance = Math.sqrt(d*d + dot(target, target) - dot(offset, offset)) - d;
    const a = norm(add(offset, scale(along, distance))), b = norm(target);
    go("right", { p, q: qMul(qNorm([...cross(a,b), 1 + dot(a,b)]), q) }, 45);
    step(12);
    expect(len(sub(tip(), horn().from))).toBeLessThan(STREAM.extinguisher.rangeM);
    expect(angle()).toBeLessThan(1);
  };
  const pull = (s: HandSide, value: number) => { trigger[s] = value; step(8); };
  const strike = () => { pull("left", 1); pull("left", 0); };
  const hz = config.clock.tickHz, smoke = hz * FLARE_SMOKE_CLEAR_SECONDS;
  const burn = hz * config.shop.flareBurnSeconds;
  const room = shop.engine().recovery.room;
  const strikes = () => shop.dispatchedEvents().filter(e => e.event === "use.flare.strike");
  const sweeps = () => shop.heardByHands().filter(e => e.what === "extinguisher.sweep");
  pull("right", 1); pull("right", 0); // pin
  expect(w.shop.blast).toBeNull();
  pull("right", 1);
  const blast = { ...w.shop.blast! };
  expect(blast.until).toBeNull();
  strike();
  expect(angle()).toBeGreaterThan(STREAM.extinguisher.halfDeg);
  const lit = { ...w.shop.flare! };
  expect(lit.thing).toBe(flare);
  expect(lit.until - lit.since).toBe(burn);
  expect(lit.since).toBeGreaterThan(blast.since);
  expect(strikes()).toHaveLength(1);
  expect(room.flareLitUntilTick).toBe(lit.until);
  expect(sweeps()).toEqual([]);
  aim();
  expect(w.shop.blast).toEqual(blast);
  const work = () => shop.heardByHands().filter(e => /^(flare|extinguisher)\./.test(e.what)).map(e => e.what);
  console.log({ tick: w.tick, lit, blast, angle: angle(), flare: w.shop.flare, work: work() });
  expect(room.flareLitUntilTick).toBeNull();
  expect(room.flareBurnSounding).toBe(false);
  expect(w.shop.flare!.until).toBeLessThanOrEqual(w.tick);
  expect(sweeps()).toHaveLength(1);
  expect(w.shop.flare).toEqual({ ...lit, until: sweeps()[0].tick + 1 });
  expect(work()).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "flare.strike", "extinguisher.sweep"]);
  expect(w.sound.events.filter(e => e.id === "flare.burn" && e.action !== "set").map(e => [e.action, e.key]))
    .toEqual([["play", "flare.burn"], ["stop", "flare.burn"]]);
  expect(w.sound.events.filter(e => e.id === "ext.blast" && e.action !== "set").map(e => e.action)).toEqual(["play"]);
  pull("right", 0);
  step(smoke);
  expect(w.shop.flare).toBeNull();
  expect(w.shop.blast).toBeNull();
  strike(); // No current blast, still pointed at the tip.
  const second = { ...w.shop.flare! };
  expect(second.until - second.since).toBe(burn);
  expect(second.thing).toBe(flare);
  expect(angle()).toBeLessThan(1);
  step(second.until - w.tick);
  expect(room.flareLitUntilTick).toBeNull();
  pull("right", 1); pull("right", 0);
  expect(w.shop.flare).toEqual(second);
  expect(sweeps()).toHaveLength(1);
  step(smoke);
  // Put down the old flare, buy another and light the new order instead.
  squeeze.left = 0; step(30);
  expect(w.hands.left.holds).toBeNull();
  go("left", restPose("left", config), 40);
  tap("shop.tile:flare"); tap("shop.buy"); tap("shop.back");
  wait(() => w.shop.bought.length === 3);
  go("left", restPose("left", config), 40);
  expect(w.shop.bought[2].uid).not.toBe(flare);
  flare = w.shop.bought[2].uid;
  take("left", flare, [-.29,1.12,.54]);
  strike();
  const third = { ...w.shop.flare! };
  expect(third.until - third.since).toBe(burn);
  expect(third.thing).toBe(flare);
  expect(strikes()).toHaveLength(3);
  pull("right", 1);
  expect(w.shop.flare!.until).toBe(w.shop.blast!.since);
  pull("right", 0);
  expect(w.hands.left.holds).toBe(flare);
  expect(w.hands.right.holds).toBe(tank);
  expect(w.game.view!.seats.You.dollars).toBe(cash - 80);
  expect(costs).toEqual([20,40,20]);
  console.log({ tick: w.tick, costs, second, third, end: w.shop.flare, work: work() });
});
