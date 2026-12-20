// One controller holds the paper. Only the other disappears. No menu, hand,
// wallet or poker state is supplied to the game, just the headset frames.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, graspPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { getHouseCardLayout } from "../../src/shop/card";
import { readingPose, tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf, TOUCH } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

for (const down of [true, false]) it("held card: reconnect and slide, trigger " + (down ? "down" : "up"), () => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 2, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const head: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
  const rest = (s: HandSide): Pose => ({ p: [s === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  const wrist = { left: rest("left"), right: rest("right") };
  let missing = false, trigger = 0, hold = false, ante = false;
  const controller = (side: HandSide) => {
    const { p, q } = wrist[side];
    if (missing && side === "left") return noHeadsetHand();
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, joints: null,
      trigger: side === "left" ? trigger : 0, squeeze: Number(side === "left" ? ante : hold) };
  };
  n.setSource(headsetSource(() => ({ head, left: controller("left"), right: controller("right") }), stillInputs(0, config)));
  const paper = w.things.list.find(t => t.kind === "house_card")!;
  const presses: string[] = [], spent: number[] = [], moves: string[] = [], trace: unknown[] = [];
  let watching = false, dealt = 0;
  const finger = () => n.set.shop.cardTouch().fingers.find(f => f.side === "left")!;
  const log = () => JSON.stringify({ down, tick: w.tick, finger: finger(), presses, spent, moves, trace });
  function step(count = 1) {
    for (let j = 0; j < count; j++) {
      engine.step(1);
      if (w.hands.autoplay || engine.lastInputs!.presses.length || w.hands.left.tracked === missing) throw Error("input " + log());
      if (watching && (paper.heldBy !== "right" || w.hands.right.holds !== paper.id || !w.shop.cardOpen))
        throw Error("lost paper " + log());
      for (const p of n.set.shop.cardTouch().presses) if (!p.startsWith("shop.hover:")) {
        presses.push(p);
        trace.push([w.tick, p, trigger, missing, !!w.hands.more.left.awaitingOpen]);
      }
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") { spent.push(e.dollars); trace.push([w.tick, e.what, e.dollars]); }
        if (e.kind === "move_refused" || (e.kind === "thing_done" && e.name === "buy.short")) throw Error(log());
        if (e.kind === "ante_paid" && e.seat === "You") moves.push("ante:" + e.dollars);
        if (e.kind === "move" && e.seat === "You") moves.push(e.move);
        if (e.kind === "deal_done") dealt++;
      }
    }
  }
  function until(ok: () => boolean) {
    for (let i = 0; i < 4000 && !ok(); i++) step();
    expect(ok(), log()).toBe(true);
  }
  function go(side: HandSide, to: Pose, ticks: number) {
    const from = wrist[side];
    for (let i = 1; i <= ticks; i++) {
      wrist[side] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  }
  const left = (pose: Pose, ticks: number) => go("left", pose, ticks);
  const above = (pose: Pose): Pose => ({ p: add(pose.p, [0, 0.13, 0]), q: pose.q });
  function aim(key: string, gap: number, pinch = trigger): Pose {
    const card = cardPoseOfWorld(w)!;
    const [a,b,x,y] = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === key)!.uv;
    const point = cardPointOfUv(card, (a + x) / 2, (b + y) / 2), normal = rot(card.q, [0, 1, 0]);
    const q = tapPose("left", point, normal, gap).q;
    const tip = indexTipOf("left", { p: [0,0,0], q }, pinch, [0.3 + 0.3 * pinch, 0.25, 0.3, 0.3, 0.3]);
    return { p: sub(add(point, scale(normal, HAND.tipRadius + gap)), tip), q };
  }
  function tap(key: string) {
    const before = presses.length;
    left(aim(key, 0.06), 25);
    expect(finger().gapM, log()).toBeGreaterThan(TOUCH.armM);
    const away = wrist.left;
    left(aim(key, -0.002), 9);
    step(6);
    left(away, 15);
    expect(presses.slice(before), log()).toEqual([key]);
  }
  function slide(start: string, finish: string) {
    const before = presses.length, view = w.shop.card.view, selected = w.shop.card.selected;
    left(aim(start, 0.06), 25);
    missing = true;
    trigger = Number(down);
    left(aim(start, -0.002), 12);
    missing = false;
    step(32);
    function check(key: string) {
      expect(finger().touching && finger().hit.press === key, log()).toBe(true);
      expect(!!w.hands.more.left.recoveryStep).toBe(false);
      expect(!!w.hands.more.left.awaitingOpen).toBe(down);
      trace.push([w.tick, "contact", key, trigger, finger().gapM]);
    }
    check(start);
    left(aim(finish, -0.002), 20);
    check(finish);
    if (down) {
      // Clear and touch again while STILL latched. Distinguishes a recovery
      // guard from mere debounce of a finger sliding along the print.
      left(aim(finish, 0.05), 14);
      expect(finger().gapM).toBeGreaterThan(TOUCH.armM);
      left(aim(finish, -0.002), 12);
      check(finish);
    }
    trigger = 0;
    step(20);
    expect(!!w.hands.more.left.awaitingOpen).toBe(false);
    expect(presses.slice(before), log()).toEqual([]);
    expect([w.shop.card.view, w.shop.card.selected]).toEqual([view, selected]);
    expect([spent, w.shop.orders, w.shop.serve, w.shop.bought]).toEqual([[], [], null, []]);
    expect([w.shop.card.dollars, w.game.view!.seats.You.dollars]).toEqual([200, 200]);
  }
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const grip = graspPose("right", config, tablePort.shape(w, paper.id)!);
  go("right", above(grip), 32);
  go("right", grip, 20);
  hold = true;
  step(20);
  watching = true;
  go("right", readingPose("right", config, tablePort, w, head.p)!, 50);
  step(20);
  expect(presses).toEqual(["shop.card.pick"]);
  tap("shop.category:Fun and games");
  slide("shop.tile:darts", "shop.tile:ball");
  tap("shop.tile:ball");
  slide("shop.buy", "shop.back");
  tap("shop.back");
  tap("shop.tile:ball");
  slide("shop.back", "shop.buy");
  tap("shop.buy");
  until(() => w.shop.bought.length === 1);
  tap("shop.back");
  expect(w.shop.card.view).toBe("grid");
  expect(w.shop.bought[0].item).toBe("ball");
  expect(w.shop.card.dollars).toBe(190);
  left(rest("left"), 35);
  // Play on with the menu still in the other hand.
  const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && t.where === "table")
    .sort((a,b) => b.p[1] - a.p[1])[0];
  const shape = tablePort.shape(w, stack.id)!, at = graspPose("left", config, shape);
  left(above(at), 38);
  left(at, 16);
  step(6);
  ante = true;
  trigger = 1;
  step(24);
  expect(w.hands.left.holds, log()).toBe(stack.id);
  left(above(at), 16);
  const pay = carryPose("left", config, shape, [0, config.seat.tableHeightM + 0.045, 0.09]);
  left(above(pay), 40);
  left(pay, 14);
  expect(moves).toEqual([]);
  trigger = 0;
  ante = false;
  step(10);
  left(above(pay), 12);
  left(rest("left"), 32);
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  const deck = cardsOf(w.things);
  expect(dealt).toBe(1);
  expect([deck.length, new Set(deck.map(c => c.id)).size, new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size]).toEqual([52,52,52]);
  expect(handOf(w.things, "You")).toHaveLength(5);
  expect(moves).toEqual(["ante:10"]);
  expect(spent).toEqual([10]);
  expect(w.shop.bought).toHaveLength(1);
  expect(presses.filter(p => p === "shop.buy")).toHaveLength(1);
  expect([w.shop.card.dollars, w.game.view!.seats.You.dollars]).toEqual([180,180]);
  console.log("Dealt", deck.length, w.shop.card.dollars, log());
}, 60000);
