// Mixed headset sources, not device measurements. Only poses, controller
// buttons, missing samples and the production session boundary enter the game.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetHand, headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type Pose, type Quat, type Vec3 } from "../src/core/world";
import { add, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toLocal, toRoom } from "../src/hands/math";
import { graspPose, watchPose } from "../src/hands/poses";
import { HAND, handPoints, jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { touchedSpot, watchSpots } from "../src/hands/watch";
import { watchButton } from "../src/hands/watch-seat";
import { lampPlaces } from "../src/scenes/room/room";
import { getHouseCardLayout } from "../src/shop/card";
import { readingPose, tapPose } from "../src/shop/cardhands";
import { TOUCH, cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

beforeAll(async () => { await readTheList(); });

type Device = "controller" | "tracked";
// On a session break the new device is already present. sessionInputs
// observes its frame but gives the world one tick with neither wrist.
const returns = [
  ["controller", "tracked", "gap"], ["tracked", "controller", "gap"],
  ["controller", "tracked", "session"], ["tracked", "controller", "session"],
  ["controller", "controller", "control"], ["tracked", "tracked", "control"],
] as const;
const pose = (p: Vec3): Pose => ({ p, q: [0, 0, 0, 1] });
const controller = ({ p, q }: Pose, trigger = 0, squeeze = 0) => ({
  grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger, squeeze, joints: null,
});
const rightHand = (kind: Device, wrist: Pose, pinch: number) => kind === "controller"
  ? controller(wrist, pinch)
  : { ...noHeadsetHand(), joints: jointsOf("right", wrist, pinch, [0, 0, 0, 0, 0]) };

function rig(first: Device, preset: "night.first" | "night.later", seed: number) {
  const n = startNight({ preset, seed, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, rest = stillInputs(0, config);
  const r = {
    head: rest.head, left: rest.hands.left.wrist, right: rest.hands.right.wrist,
    kind: first, missing: false, pinch: 0, squeeze: 0,
    check: () => {},
  };
  const sample = (): HeadsetFrame => ({
    head: r.head, left: controller(r.left, 0, r.squeeze),
    right: r.missing ? noHeadsetHand() : rightHand(r.kind, r.right, r.pinch),
  });
  let f = sample();
  const xr = headsetSource(() => f, rest);
  const live = sessionInputs({
    get name() { return xr.name; },
    at: xr.at,
    observe: (t, world) => { xr.at(t, world); },
  }, () => f);
  n.setSource(live);
  function step(count = 1) {
    for (let i = 0; i < count; i++) {
      f = sample();
      e.step(1);
      const input = e.lastInputs!;
      assert(!input.presses.length && !w.hands.autoplay);
      assert.equal(xr.kinds().right, r.missing ? "lost" : r.kind);
      if (input.hands.right.tracked)
        assert.equal(input.hands.right.joints?.length ?? 0, r.kind === "tracked" ? 175 : 0);
      r.check();
    }
  }
  function go(side: "left" | "right", to: Pose, ticks: number) {
    const from = r[side];
    for (let i = 1; i <= ticks; i++) {
      r[side] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  }
  // The same fingertip target needs a different wrist for each device.
  function tip(q: Quat) {
    const origin: Pose = { p: [0, 0, 0], q };
    const h = headsetHand("right", rightHand(r.kind, origin, r.pinch), rest.hands.right);
    return handPoints("right", origin, h.pinch, h.curl).tips[1];
  }
  function waitTurn() {
    for (let i = 0; i < 7200 && w.game.pending?.actor !== "You"; i++) step();
    assert.equal(w.game.pending?.actor, "You");
  }
  function guardTurn() {
    const snapshot = () => {
      const v = w.game.view!;
      return JSON.stringify([w.game.pending, v.handNumber, v.potDollars, v.totalDollars,
        w.things.list.filter(t => t.kind === "card").map(t => [t.id, t.data.index, t.data.seat])]);
    };
    const saved = snapshot();
    return () => assert.equal(snapshot(), saved, "poker turn, money or deck changed at " + w.tick);
  }
  return { n, e, w, r, step, go, tip, waitTurn, guardTurn, live };
}

// One missing hand: the left keeps the card as in hands.controller-price-loss.
// Whole session: keep the print live on the felt, not in a disappearing hand.
const buyRoutes = [...returns, ["controller", "controller", "felt"], ["tracked", "tracked", "felt"]] as const;
it.each(buyRoutes)("Buy: %s to %s, %s", (from, to, route) => {
  const { n, e, live, w, r, go, step, tip, waitTurn, guardTurn } = rig(from, "night.later", 1987);
  const felt = route === "session" || route === "felt";
  r.head = pose([0, 1.2, felt ? 0.68 : 0.9]);
  r.left = pose([-0.3, 0.95, 0.6]);
  r.right = pose([0.3, 0.95, 0.6]);
  waitTurn();
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
  const card = w.things.list.find(t => t.kind === "house_card")!;
  if (!felt) {
    const g = graspPose("left", config, tablePort.shape(w, card.id)!);
    go("left", { p: add(g.p, [0, 0.1, 0]), q: g.q }, 30);
    go("left", g, 20);
    r.squeeze = 1;
    step(20);
  }
  const check = guardTurn(), cash = w.game.view!.seats.You.dollars;
  const presses: string[] = [], spent: number[] = [];
  let recoveryHits = 0, settledHits = 0, absent = 0;
  const finger = () => n.set.shop.cardTouch().fingers.find(f => f.side === "right")!;
  r.check = () => {
    check();
    assert.equal(w.hands.left.holds, felt ? null : card.id);
    if (!w.hands.right.tracked) absent++;
    const f = finger();
    if (w.hands.right.tracked && f?.touching && f.hit.press === "shop.buy") {
      if (w.hands.more.right.recoveryStep) recoveryHits++;
      else settledHits++;
    }
    for (const p of n.set.shop.cardTouch().presses) if (!p.startsWith("shop.hover:")) presses.push(p);
    for (const x of w.game.happenings) if (x.kind === "money_spent") spent.push(x.dollars);
  };
  if (!felt) {
    go("left", readingPose("left", config, tablePort, w, r.head.p)!, 50);
    step(20);
  }
  function target(key: string) {
    const [a, b, x, y] = key === "shop.card.pick" ? [0.4, 0.4, 0.6, 0.6]
      : getHouseCardLayout(cardStateOfWorld(w), config).regions.find(v => v.press === key)!.uv;
    const cp = cardPoseOfWorld(w)!, pt = cardPointOfUv(cp, (a + x) / 2, (b + y) / 2), normal = rot(cp.q, [0, 1, 0]);
    return (gap: number) => {
      const aim = tapPose("right", pt, normal, gap).q;
      // On the flat card, roll the controller to put its index pad below
      // the middle finger. Otherwise the latter hits the felt first.
      const q = key === "shop.card.pick" && r.kind === "controller"
        ? qMul(aim, qAxis([0, 0, 1], 1.2)) : aim;
      return { p: sub(add(pt, scale(normal, HAND.tipRadius + gap)), tip(q)), q };
    };
  }
  function tap(at: ReturnType<typeof target>) {
    go("right", at(-0.002), 9);
    step(6);
    go("right", at(0.06), 15);
  }
  const keys = ["shop.category:Bad ideas", "shop.tile:flare"];
  if (felt) keys.unshift("shop.card.pick");
  for (const key of keys) {
    const at = target(key);
    go("right", at(0.05), 27);
    tap(at);
    assert.equal(presses.at(-1), key, JSON.stringify({ key, presses, finger: finger() }));
  }
  const buy = target("shop.buy");
  go("right", buy(0.05), 27);
  assert.equal(cardPoseOfWorld(w)!.how, felt ? "open on the felt" : "held");
  assert(finger().gapM > TOUCH.armM);
  if (from !== to) {
    if (route === "session") live.endSession(e.lastInputs);
    else {
      r.missing = true;
      step(12);
      assert(!w.hands.right.tracked && w.hands.left.tracked);
      r.missing = false;
    }
    r.kind = to;
    r.right = buy(-0.002);
    if (route === "session") {
      step();
      assert(!w.hands.left.tracked && !w.hands.right.tracked);
    }
    step(90);
    console.log("Buy arrival", from, to, route, { absent, recoveryHits, settledHits, presses, spent, gap: finger().gapM });
    assert.equal(absent, route === "session" ? 1 : 12);
    assert(recoveryHits > 0 && settledHits > 0 && finger().touching);
    assert(!w.hands.more.right.recoveryStep);
    assert.deepEqual([w.shop.orders, w.shop.serve, w.shop.bought], [[], null, []]);
    go("right", buy(0.06), 15);
    assert(finger().gapM > TOUCH.armM);
  }
  assert.deepEqual(presses, keys);
  assert.deepEqual(spent, []);
  assert.equal(w.game.view!.seats.You.dollars, cash);
  tap(buy);
  for (let i = 0; i < SERVED_BY_TICKS && !w.shop.bought.length; i++) step();
  assert.deepEqual(presses, [...keys, "shop.buy"]);
  assert.deepEqual(spent, [20]);
  assert.equal(w.game.view!.seats.You.dollars, cash - 20);
  assert.deepEqual(w.shop.bought.map(b => b.item), ["flare"]);
  console.log("Buy deliberate", from, to, route, { presses, spent, cash, after: w.game.view!.seats.You.dollars, turn: w.game.pending });
}, 30_000);

it.each(returns)("Leave: %s to %s, %s", (from, to, route) => {
  const { w, r, e, live, step, go, tip, waitTurn, guardTurn } = rig(from, "night.later", 1987);
  waitTurn();
  const check = guardTurn(), cash = w.game.view!.seats.You.dollars;
  const presses: string[] = [], moves: string[] = [];
  let arriving = false, recovering = 0, latched = 0, onLabel = 0, fired = -1;
  r.check = () => {
    for (const p of w.hands.presses) {
      presses.push(p);
      if (p === "watch.leave") fired = w.tick - 1;
    }
    for (const m of w.hands.moves) if (m.do !== "thing") moves.push(m.do);
    if (fired < 0) {
      check();
      assert.equal(w.game.view!.seats.You.dollars, cash);
    }
    if (!arriving) return;
    const { right, left, more } = w.hands;
    assert(right.tracked && left.tracked && more.watch.up);
    const at = handPoints("right", right.wrist, right.pinch, right.curl).tips[1];
    if (touchedSpot(config, toLocal(left.wrist, at), w.ui.helpOpen, left.wrist) === "leave") {
      onLabel++;
      if (more.right.recoveryStep) recovering++;
      assert(more.watch.waitForClear);
    }
    if (more.right.awaitingOpen) latched++;
    assert.equal(more.watch.touching, null);
  };
  // Same dial and label approach angles as hands.watch-arrival.
  function aim(key: "watch" | "leave", height: number) {
    const l = w.hands.left.wrist, dial = key === "watch", rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45) * rad),
      qAxis([1, 0, 0], (dial ? 40 : 55) * rad)), qAxis([0, 0, 1], (dial ? -120 : -30) * rad));
    const at = toRoom(l, add(watchSpots(config, l)[key].at, scale(dial ? watchButton(l, config).out : [0, 1, 0], height)));
    return { p: sub(at, tip(q)), q };
  }
  go("left", watchPose(config, r.head.p), 36);
  step();
  go("right", aim("watch", 0.080), 18);
  go("right", aim("watch", 0.018), 4);
  assert(w.ui.helpOpen);
  go("right", aim("watch", 0.080), 4);
  step(126);
  go("right", aim("leave", 0.068), 26);
  if (route !== "control") {
    r.pinch = route === "session" ? 0.75 : 0;
    go("right", aim("leave", 0.068), 12);
    assert(!w.hands.more.watch.waitForClear && !w.hands.more.watch.touching);
    if (route === "gap") {
      r.missing = true;
      step(16);
      assert(!w.hands.right.tracked && w.hands.left.tracked);
      r.missing = false;
    } else live.endSession(e.lastInputs);
    r.kind = to;
    r.right = aim("leave", 0.018);
    if (route === "session") {
      step();
      assert(!w.hands.left.tracked && !w.hands.right.tracked);
    }
    arriving = true;
    step(90);
    arriving = false;
    console.log("Leave arrival", from, to, route, { recovering, latched, onLabel, presses, moves, cash });
    assert(onLabel > 60 && recovering > 0);
    assert.equal(latched, route === "session" ? 90 : 0);
    go("right", aim("leave", 0.068), 16);
    r.pinch = 0;
    go("right", aim("leave", 0.068), 16);
    assert(!w.hands.more.watch.waitForClear);
  }
  assert.deepEqual(presses, ["watch.help"]);
  assert.deepEqual(moves, []);
  go("right", aim("leave", 0.018), 16);
  assert.equal(w.hands.more.watch.touching, "leave");
  const since = w.hands.more.watch.touchingSince;
  step(80);
  assert.equal(fired - since, config.clock.tickHz);
  assert.deepEqual(presses, ["watch.help", "watch.leave"]);
  assert.deepEqual(moves, ["leave"]);
  console.log("Leave deliberate", from, to, route, { presses, moves, since, fired });
}, 30_000);

it.each(returns)("Lamp: %s to %s, %s", (from, to, route) => {
  const { w, e, r, live, step, go, waitTurn, guardTurn } = rig(from, "night.later", 2);
  const h = lampPlaces(w.room).handle;
  r.head = pose(add(h, [0, -0.25, 0.45]));
  r.left = pose(add(h, [-0.25, -0.30, 0.30]));
  const rest = pose(add(h, [0.25, -0.30, 0.30]));
  r.right = rest;
  waitTurn();
  const check = guardTurn(), cash = w.game.view!.seats.You.dollars;
  const lamp = w.room.lamp, clicks: number[] = [], swings: number[] = [];
  let interrupted = false, absent = 0, recovering = 0, latched = 0;
  r.check = () => {
    check();
    assert.equal(w.game.view!.seats.You.dollars, cash);
    assert(!w.hands.moves.some(m => m.do !== "thing"));
    assert(!w.hands.presses.length);
    for (const s of w.sound.events) if (s.tick === w.tick - 1 && s.action === "play") {
      if (s.id === "lamp.chain") clicks.push(s.tick);
      if (s.id === "lamp.swing") swings.push(s.tick);
    }
    if (!interrupted) return;
    const m = w.hands.more.right;
    assert(!m.chain && lamp.chainHeldBy === null && lamp.chainPull === 0 && lamp.chainArmed);
    assert(lamp.on && lamp.pulls === 0 && !clicks.length && !swings.length);
    if (!w.hands.right.tracked) absent++;
    else {
      assert(e.lastInputs!.hands.right.pinch > 0.9);
      if (m.recoveryStep) recovering++;
      if (m.awaitingOpen) latched++;
    }
  };
  function grasp() {
    const by = add(lampPlaces(w.room).handle, [0.02, -0.03, 0.09]);
    go("right", pose(by), 40);
    r.pinch = 1;
    step(12);
    assert(w.hands.more.right.chain && lamp.chainHeldBy === "right");
    return pose(add(by, [0, -0.06, 0]));
  }
  if (route !== "control") {
    const down = grasp();
    interrupted = true;
    if (route === "gap") {
      r.missing = true;
      step(20);
      r.missing = false;
    } else live.endSession(e.lastInputs);
    // A closed wrist returns AT the handle. Even a full downward stroke
    // while it is still awaiting open must not count as a new pull.
    r.kind = to;
    if (route === "session") step();
    step(35);
    go("right", down, 20);
    console.log("Lamp arrival", from, to, route, { absent, recovering, latched, pulls: lamp.pulls, clicks, swings });
    assert.equal(absent, route === "session" ? 1 : 20);
    assert(recovering > 0 && latched === 55);
    interrupted = false;
    r.pinch = 0;
    step(30);
    go("right", rest, 40);
    assert(!w.hands.more.right.awaitingOpen);
  }
  const bottom = grasp();
  const start = w.tick;
  go("right", bottom, 20);
  step(10);
  assert(lamp.chainPull > 0.055 && !lamp.on);
  const open = w.tick;
  r.pinch = 0;
  step(30);
  assert.equal(lamp.pulls, 1);
  assert.equal(lamp.chainHeldBy, null);
  assert.equal(lamp.changedAt, start + 13);
  assert.deepEqual(clicks, [lamp.changedAt]);
  assert.deepEqual(swings, [open]);
  console.log("Lamp deliberate", from, to, route, { start, clicks, swings, cash, turn: w.game.pending });
}, 30_000);
