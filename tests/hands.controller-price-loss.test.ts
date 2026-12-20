// Like hands.controller-price, drive only real controller frames. Losing the
// free grip above the printed button and finding it on the print is not a tap.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { HAND_SIDES, stillInputs, type HandSide, type Pose } from "../src/core/world";
import { add, lerp3, qSlerp, rot, scale, sub } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHand, controllerHands, type ControllerState } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { readingPose, tapPose } from "../src/shop/cardhands";
import { TOUCH, cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

beforeAll(async () => { await readTheList(); });

for (const holder of HAND_SIDES) it("card in " + holder + ": returning on Buy needs withdrawal and a new tap", () => {
  const free = holder === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const head: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
  const rest = (s: HandSide): Pose => ({ p: [s === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  const wrist = { left: rest("left"), right: rest("right") };
  let held = false, lost = false;
  const state = (s: HandSide): ControllerState => {
    const { p, q } = wrist[s];
    return { grip: lost && s === free ? null : { p: sub(p, rot(q, GRIP_TO_WRIST)), q },
      trigger: 0, squeeze: held && s === holder ? 1 : 0 };
  };
  const first = stillInputs(0, config);
  n.setSource(controllerHands(() => ({ head, left: state("left"), right: state("right") }), first));
  const open = controllerHand(free, state(free), first.hands[free]).curl;
  for (let i = 0; i < 1800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const card = w.things.list.find(t => t.kind === "house_card")!;
  const presses: string[] = [], spent: number[] = [];
  let watching = false, recoveredOnBuy = 0;
  const step = () => {
    engine.step(1);
    if (watching && w.hands[holder].holds !== card.id) throw Error("card dropped");
    const seen = n.set.shop.cardTouch();
    const more = w.hands.more[free];
    const on = seen.fingers.find(f => f.side === free && f.touching && f.hit.press === "shop.buy");
    if (on && w.hands[free].tracked && more.recoveryStep) recoveredOnBuy++;
    for (const p of seen.presses) if (!p.startsWith("shop.hover:")) {
      presses.push(p);
      console.log("PRICE", holder, w.tick, p, "tracked", w.hands[free].tracked, "recovery", !!more.recoveryStep, "gap", on?.gapM);
    }
    for (const e of w.game.happenings) if (e.kind === "money_spent") spent.push(e.dollars);
  };
  const move = (s: HandSide, to: Pose, ticks: number) => {
    const from = wrist[s];
    for (let i = 1; i <= ticks; i++) {
      wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  };
  const g = graspPose(holder, config, tablePort.shape(w, card.id)!);
  move(holder, { p: add(g.p, [0, 0.1, 0]), q: g.q }, 30);
  move(holder, g, 20);
  held = true;
  move(holder, g, 20);
  expect(w.hands[holder].holds).toBe(card.id);
  watching = true;
  move(holder, readingPose(holder, config, tablePort, w, head.p)!, 50);
  move(holder, wrist[holder], 20);
  const target = (press: string) => {
    const [a, b, x, y] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const cp = cardPoseOfWorld(w)!;
    const point = cardPointOfUv(cp, (a + x) / 2, (b + y) / 2), normal = rot(cp.q, [0, 1, 0]);
    return (off: number): Pose => {
      const q = tapPose(free, point, normal, off).q;
      const tip = handPoints(free, { p: [0, 0, 0], q }, 0, open).tips[1];
      return { p: sub(add(point, scale(normal, HAND.tipRadius + off)), tip), q };
    };
  };
  const tap = (at: ReturnType<typeof target>) => {
    move(free, at(-0.002), 9);
    move(free, at(-0.002), 6);
    move(free, at(0.06), 15);
  };
  for (const key of ["shop.category:Bad ideas", "shop.tile:flare"]) {
    const at = target(key);
    move(free, at(0.05), 27);
    tap(at);
    expect(presses.at(-1)).toBe(key);
  }
  const buy = target("shop.buy");
  move(free, buy(0.05), 27);
  const face = () => [w.shop.card.category, w.shop.card.selected, w.shop.card.view, w.shop.card.dollars];
  const before = face(), money = w.game.view!.seats.You.dollars, count = presses.length;
  expect(before).toEqual(["Bad ideas", "flare", "detail", money]);
  lost = true;
  move(free, buy(-0.002), 12);
  expect(w.hands[free].tracked).toBe(false);
  lost = false;
  move(free, buy(-0.002), 90);
  expect(w.hands[free].tracked).toBe(true);
  expect(w.hands.more[free].recoveryStep).not.toBe(true);
  const finger = () => n.set.shop.cardTouch().fingers.find(f => f.side === free)!;
  expect(finger().touching).toBe(true);
  // A small rebound crosses the contact plane but never clears the rearm distance.
  move(free, buy((TOUCH.touchM + TOUCH.armM) / 2), 5);
  expect(finger().gapM).toBeGreaterThan(TOUCH.touchM);
  expect(finger().gapM).toBeLessThan(TOUCH.armM);
  move(free, buy(-0.002), 5);
  expect(finger().touching).toBe(true);
  console.log("RETURN", holder, recoveredOnBuy, face(), spent, w.shop.orders.length, w.shop.serve?.item);
  expect(recoveredOnBuy).toBeGreaterThan(0);
  expect(presses.slice(count)).toEqual([]);
  expect(face()).toEqual(before);
  expect([w.shop.orders, w.shop.serve, w.shop.bought, spent]).toEqual([[], null, [], []]);
  expect(w.game.view!.seats.You.dollars).toBe(money);
  move(free, buy(0.06), 15);
  expect(finger().gapM).toBeGreaterThan(TOUCH.armM);
  expect(presses).toHaveLength(count);
  tap(buy);
  for (let i = 0; i < SERVED_BY_TICKS && !w.shop.bought.length; i++) step();
  expect(presses.slice(count)).toEqual(["shop.buy"]);
  expect(spent).toEqual([20]);
  expect(w.game.view!.seats.You.dollars).toBe(money - 20);
  expect(w.shop.bought.map(b => b.item)).toEqual(["flare"]);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  console.log("DELIBERATE", holder, spent, w.shop.bought, w.game.pending);
}, 30000);
