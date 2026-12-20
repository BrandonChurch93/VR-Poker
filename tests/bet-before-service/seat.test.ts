// Only the controller poses and grip values change. No gameplay presses or injected moves.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { tablePort } from "../../src/hands/table-port";
import { SHOP_CAP, SHOP_FULL_PLATE_SECONDS, standingOrders } from "../../src/shop/cap";
import { getHouseCardLayout } from "../../src/shop/card";
import { tilePlatesFromWorld } from "../../src/shop/draw3d";
import { plateFromWorld, plateText } from "../../src/shop/plate";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { MOMENT } from "../../src/talk/data";

beforeAll(async () => { console.log((await readTheList()).said); });

const hz = config.clock.tickHz;
const raised = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
it("keeps a covered order until an actual opening wager leaves it short, then answers once after Sal's lesson", () => {
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop.engine(), first = stillInputs(0, config);
  const hands = { left: restPose("left", config), right: restPose("right", config) };
  let lean: Vec3 = [0, 0, 0];
  const controller = (s: HandSide) => ({ ...emulatedController({ wrist: hands[s], ...hands[s] }), joints: null });
  night.setSource(headsetSource(() => ({
    head: { p: add(first.head.p, lean), q: qAxis([1, 0, 0], -1) },
    left: controller("left"), right: controller("right"),
  }), first));
  const paid: string[] = [], moves: string[] = [], pushes: number[] = [];
  const log: unknown[] = [], shortRead: number[] = [];
  const lesson = () => w.talk.speaking.find(l => l.momentId === "E2.m02" && l.endTick > w.tick && l.cutTick === null);
  const dollars = () => w.game.view?.seats.You.dollars;
  const plate = () => plateText(plateFromWorld(w.shop, "darts"));
  let last = "", bet = -1, committedUnder = "", paidAfterAnte = false;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const standing = () => standingOrders(w.things.list, w.hands.head);
  const snap = () => ({ t: w.tick, seat: dollars(), available: w.shop.card.dollars, player: w.game.pending,
    queue: shop.buying.queue, standing: standing(), held: w.hands.left.holds, short: shop.shortOrders, moves, log, shortRead, pushes, paid });
  function step(n = 1) {
    for (let j = 0; j < n; j++) {
      engine.step(1);
      const q = shop.buying.queue[0];
      const state = [q?.orderId, q?.phase, q?.betLeftShort, dollars(), w.shop.card.dollars, plate(), w.game.pending?.what, w.game.pending?.actor].join("/");
      if (state !== last) { log.push([w.tick, state]); last = state; }
      if (moves.length && (w.shop.spends.length || w.shop.held.length || w.shop.serve || w.shop.gone?.length || w.shop.takeOff))
        throw Error("unexpected activity after ante " + JSON.stringify(snap()));
      for (const l of w.talk.started) if (moves.length) log.push([l.lineId, l.startTick, l.endTick]);
      if (engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("non-controller action");
      for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(w.tick);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "money_spent") paid.push(e.what + ":" + e.dollars);
        if (e.kind === "ante_paid" && e.seat === "You") moves.push("ante:" + e.dollars);
        if (e.kind === "move" && e.seat === "You") {
          moves.push(e.move + ":" + e.dollars);
          bet = w.tick;
          committedUnder = lesson()?.lineId ?? "";
          log.push([bet, e.move, e.dollars, committedUnder, q?.phase, q?.betLeftShort]);
        }
        if (e.kind === "money_spent" && moves.length) paidAfterAnte = true;
        if (e.kind === "thing_done" && e.name === "buy.short") {
          shortRead.push(w.tick);
          moves.push(e.name);
        }
      }
    }
  }
  function until(label: string, done: () => boolean) {
    for (let i = 0; i < 8000 && !done(); i++) step();
    if (!done()) throw Error(label + " " + JSON.stringify(snap()));
  }
  function go(s: HandSide, to: HandPose, n: number, body = lean) {
    const from = hands[s], start = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(start, body, i / n);
      hands[s] = { ...to, p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step();
    }
  }
  function tap(goal: string) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const center = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], -0.63), qAxis([1, 0, 0], -0.7));
    const tip = indexTipOf("left", { p: [0, 0, 0], q }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(center, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q, pinch: 0, curl: CURLS.open });
    go("left", at(0.055), Math.max(10, Math.ceil(dist(hands.left.p, at(0.055).p) / 0.02)));
    go("left", at(0.0002), 8);
    expect(fingerOnCard(w, "left", face, state).touching, goal).toBe(true);
    go("left", at(0.055), 8);
  }
  function take(side: HandSide, t: Thing) {
    const shape = tablePort.shape(w, t.id)!, p = graspPose(side, config, shape);
    go(side, raised(p, 0.14), 38);
    go(side, p, 16);
    step(6);
    hands[side] = { ...p, ...closedFor(gripFor(side, shape)) };
    step(24);
    expect(w.hands[side].holds, JSON.stringify({ wanted: t.id, p: t.p, actual: w.hands[side].holds })).toBe(t.id);
    go(side, raised(hands[side], 0.14), 16);
    return shape;
  }
  function wager() {
    const previous = pushes.length;
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && t.where === "table")
      .sort((a, b) => b.p[1] - a.p[1])[0];
    const pay = carryPose("left", config, take("left", stack), [0, config.seat.tableHeightM + 0.045, 0.09]);
    go("left", raised(pay, 0.1), 40);
    go("left", pay, 14);
    expect(w.hands.left.holds).toBe(stack.id);
    expect(stack.heldBy).toBe("left");
    expect(stack.owner).toBe("You");
    expect(pushes).toHaveLength(previous);
    log.push([w.tick, "release", stack.id, stack.owner, [...stack.p]]);
    hands.left = { ...pay, pinch: 0, curl: CURLS.open };
    step(10);
    go("left", raised(hands.left, 0.15), 12);
    go("left", restPose("left", config), 32);
    expect(pushes).toHaveLength(previous);
    until("commit", () => pushes.length > previous);
  }
  function order(item: string) {
    if (w.shop.card.view === "detail" && w.shop.card.selected !== item) tap("back");
    if (w.shop.card.view !== "detail") tap(item);
    tap("buy");
  }
  until("ante", () => prompt("ante"));
  go("left", hands.left, 30, [0, 0, -0.26]);
  tap("open");
  tap("Fun and games");
  // Eight objects for $170. A served set of darts contributes three.
  const items = ["camera", "camera", "boombox", "ball", "ball", "darts"];
  for (const [i, item] of items.entries()) {
    order(item);
    until(item + " handoff", () => w.shop.bought.length === i + 1);
  }
  step(80);
  const before = w.things.list.filter(t => t.data.bought && t.where !== "away").map(t => t.id);
  expect(before).toHaveLength(SHOP_CAP.things);
  expect(dollars()).toBe(30);
  wager();
  expect(moves).toEqual(["ante:10"]);
  until("first betting round", () => w.game.pending?.what === "turn");
  expect(dollars()).toBe(20);
  expect(w.shop.card.dollars).toBe(20);
  order("darts");
  until("waiting", () => shop.buying.queue[0]?.phase === "waiting");
  const wanted = shop.buying.queue[0];
  expect(wanted).toMatchObject({ itemId: "darts", paid: false, paidDollars: 20 });
  expect(w.shop.orders.map(o => o.uid)).toEqual([wanted.uid]);
  expect(dollars()).toBe(20);
  expect(w.shop.card.dollars).toBe(0);
  expect(plate()).toBe("ORDERED");
  until("first bet lesson", () => prompt("turn") && Boolean(lesson()));
  const speech = lesson()!;
  expect(MOMENT.get(speech.momentId!)?.level).toBe(1);
  expect(w.game.view!.toCallStacks).toBe(0);
  expect(shop.shortOrders).toEqual([]);
  wager();
  expect(moves).toEqual(["ante:10", "bet:10"]);
  expect(committedUnder).toBe("E2.02");
  expect(bet).toBeLessThan(speech.endTick);
  expect(dollars()).toBe(10);
  expect(w.shop.card.dollars).toBe(0);
  expect(shop.shortOrders).toEqual([]);
  expect(shop.buying.queue[0]).toBe(wanted);
  expect(wanted.betLeftShort).toBe(true);
  expect(plate()).toBe("ORDERED");
  until("short", () => plate() === "NO MONEY");
  const dropped = w.tick;
  expect(dropped).toBeGreaterThanOrEqual(speech.endTick);
  expect(shop.shortOrders).toEqual([{ orderId: wanted.orderId, uid: wanted.uid, itemId: "darts", tick: dropped }]);
  expect(tilePlatesFromWorld(w.shop, config.shop.items)?.darts?.word).toBe("NO MONEY");
  expect(w.shop.card.dollars).toBe(10);
  expect(shop.buying.queue).toEqual([]);
  expect(w.shop.orders).toEqual([]);
  expect(shortRead).toEqual([]);
  step(hz * SHOP_FULL_PLATE_SECONDS - 1);
  expect(plate()).toBe("NO MONEY");
  step();
  expect(plate()).toBe("BUY");
  until("draw", () => prompt("draw"));
  console.log("Draw", JSON.stringify(snap()));
  expect(moves).toEqual(["ante:10", "bet:10", "buy.short"]);
  expect(shortRead).toEqual([dropped + 1]);
  expect([dollars(), w.shop.card.dollars]).toEqual([10, 10]);
  expect(pushes).toHaveLength(2);
  expect(shop.raisedEvents.filter(e => e.event === "buy.short")).toHaveLength(1);
  expect(shop.fullOrders).toEqual([]);
  expect(shop.takeOffLog).toEqual([]);
  expect(shop.givenBack).toEqual([]);
  expect(paidAfterAnte).toBe(false);
  expect(paid).toEqual(["camera:40", "camera:40", "boombox:50", "ball:10", "ball:10", "darts:20"]);
  expect(w.shop.bought.map(o => o.item)).toEqual(items);
  expect(w.things.list.filter(t => t.data.bought && t.where !== "away").map(t => t.id)).toEqual(before);
  expect(w.things.list.some(t => t.data.bought === wanted.uid)).toBe(false);
}, 120000);
