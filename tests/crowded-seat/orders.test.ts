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
import { SHOP_CAP, SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS, standingOrders } from "../../src/shop/cap";
import { getHouseCardLayout } from "../../src/shop/card";
import { tilePlatesFromWorld } from "../../src/shop/draw3d";
import { plateFromWorld, plateText } from "../../src/shop/plate";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { console.log((await readTheList()).said); });

const hz = config.clock.tickHz;
const raised = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
function seated() {
  const night = startNight({ preset: "night.later", mode: "live", seed: 2, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop.engine(), first = stillInputs(0, config);
  const hands = { left: restPose("left", config), right: restPose("right", config) };
  let lean: Vec3 = [0, 0, 0], pitch = -1;
  const controller = (s: HandSide) => ({ ...emulatedController({ wrist: hands[s], ...hands[s] }), joints: null });
  night.setSource(headsetSource(() => ({
    head: { p: add(first.head.p, lean), q: qAxis([1, 0, 0], pitch) },
    left: controller("left"), right: controller("right"),
  }), first));
  const paid: string[] = [], moves: string[] = [], pushes: number[] = [];
  const log: string[] = [];
  let last = "";
  const plate = (item: string) => plateText(plateFromWorld(w.shop, item));
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const standing = () => standingOrders(w.things.list, w.hands.head);
  const snapshot = () => ({ tick: w.tick, pending: w.game.pending, dollars: w.game.view?.seats.You.dollars,
    card: w.shop.card, paid, moves, pushes, standing: standing(), queue: shop.buying.queue, clearing: shop.takeOffLog, log });
  let protect: string | undefined;
  function step(n = 1) {
    for (let j = 0; j < n; j++) {
      engine.step(1);
      const q = shop.buying.queue[0];
      const current = [q?.orderId, q?.phase, q?.paid, w.shop.bought.length, w.shop.card.dollars,
        w.game.view?.seats.You.dollars, w.shop.takeOff?.thing, w.shop.gone?.join(), moves.length].join("/");
      if (current !== last) {
        log.push(w.tick + " " + current);
        last = current;
      }
      if (engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("non-controller action");
      if (protect && (w.hands.right.holds !== protect || w.shop.takeOff?.thing === protect)) throw Error("lost " + protect);
      for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(w.tick);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "money_spent") paid.push(e.what + ":" + e.dollars);
        if (e.kind === "ante_paid" && e.seat === "You") moves.push("ante:" + e.dollars);
        if (e.kind === "move" && e.seat === "You") moves.push(e.move + ":" + e.dollars);
        if (e.kind === "thing_done" && e.name === "buy.short") moves.push(e.name);
      }
    }
  }
  function until(label: string, done: () => boolean) {
    for (let i = 0; i < 6000 && !done(); i++) step();
    if (!done()) throw Error(label + " " + JSON.stringify(snapshot()));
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
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && t.where === "table")
      .sort((a, b) => b.p[1] - a.p[1])[0];
    const pay = carryPose("left", config, take("left", stack), [0, config.seat.tableHeightM + 0.045, 0.09]);
    go("left", raised(pay, 0.1), 40);
    go("left", pay, 14);
    const previous = pushes.length;
    step(Math.ceil(hz * config.game.commitSeconds) + 4);
    expect(w.hands.left.holds).toBe(stack.id);
    expect(pushes).toHaveLength(previous);
    hands.left = { ...pay, pinch: 0, curl: CURLS.open };
    step(10);
    go("left", raised(hands.left, 0.15), 12);
    go("left", restPose("left", config), 32);
    step(90);
  }
  function order(item: string) {
    if (w.shop.card.view === "detail" && w.shop.card.selected !== item) tap("back");
    if (w.shop.card.view !== "detail") tap(item);
    tap("buy");
  }
  function glance() {
    // Just clear the unheld order, rather than looking away all through collection.
    while (pitch < 0.9 && !standing().some(o => o.mayGo)) { pitch += 0.06; step(); }
    until("price requested", () => w.shop.spends.length > 0);
    while (pitch > -1) { pitch -= 0.09; step(); }
    expect(standing()).toHaveLength(2);
  }
  function keep(t: Thing) {
    take("right", t);
    protect = t.id;
    go("right", { ...hands.right, p: [0.39, 1, 0.6] }, 35);
  }
  until("ante", () => prompt("ante"));
  go("left", hands.left, 30, [0, 0, -0.26]);
  tap("open");
  tap("Fun and games");
  return { w, shop, prompt, step, until, paid, moves, pushes, order, wager, standing, plate, glance, keep, snapshot };
}

it("a paid third set of darts waits at the ante without taking a held dart or a wager", () => {
  const n = seated(), { w, shop } = n;
  for (let i = 1; i <= 2; i++) {
    n.order("darts");
    n.until("darts " + i, () => w.shop.bought.length === i && w.things.list.filter(t => t.data.bought && t.asleep).length === i * 3);
  }
  const darts = w.things.list.filter(t => t.data.bought && t.kind === "dart");
  expect(darts).toHaveLength(6);
  n.keep(darts[0]);
  n.order("darts");
  n.until("room", () => shop.buying.queue[0]?.phase === "waiting");
  expect(n.standing().every(o => !o.mayGo)).toBe(true);
  expect(darts.length + 3).toBeGreaterThan(SHOP_CAP.things);
  n.glance();
  n.until("paid wait", () => shop.buying.queue[0]?.phase === "waiting" && shop.buying.queue[0].paid);
  console.log("Paid wait", w.tick, w.shop.held, w.shop.card.dollars);
  expect(w.shop.held).toEqual([{ uid: "bought.3", item: "darts", stacks: 2 }]);
  expect(w.shop.card.dollars).toBe(140);
  expect(n.paid).toEqual(["darts:20", "darts:20", "darts:20"]);
  expect(n.plate("darts")).toBe("ORDERED");
  expect(n.prompt("ante")).toBe(true);
  expect(n.pushes).toEqual([]);
  n.wager();
  n.until("turn", () => n.prompt("turn"));
  console.log("Turn", w.tick, n.moves, n.pushes, w.shop.card.dollars, shop.takeOffLog);
  n.wager();
  n.order("ball");
  n.until("delivery", () => w.shop.bought.length === 4);
  console.log("Delivery", JSON.stringify(n.snapshot()));
  expect(n.paid).toEqual(["darts:20", "darts:20", "darts:20", "ball:10"]);
  expect(n.moves).toEqual(["ante:10", "bet:10"]);
  expect(n.pushes).toHaveLength(2);
  expect(shop.givenBack).toEqual([]);
}, 60000);

it("a fourth visible floor deck expires unpaid; the full plate clears and a cheaper order can be served", () => {
  const n = seated(), { w, shop } = n;
  for (let i = 1; i <= SHOP_CAP.floorOrders; i++) {
    n.order("boombox");
    n.until("boombox " + i, () => w.shop.bought.length === i && n.standing().filter(o => o.byFloor).length === i);
  }
  n.order("boombox");
  n.until("room", () => shop.buying.queue[0]?.phase === "waiting");
  expect(w.shop.card.dollars).toBe(0);
  expect(w.game.view!.seats.You.dollars).toBe(50);
  const old = shop.buying.queue[0];
  n.until("expiry", () => n.plate("boombox") === "TABLE'S FULL");
  expect(w.tick - old.orderedAtTick).toBeGreaterThanOrEqual(SHOP_WAIT_LIMIT_SECONDS * hz);
  expect(shop.fullOrders.map(o => o.orderId)).toEqual([old.orderId]);
  expect(tilePlatesFromWorld(w.shop, config.shop.items)?.boombox?.word).toBe("TABLE'S FULL");
  console.log("Floor full", old.orderedAtTick, w.tick, w.shop.card.dollars);
  expect(n.paid).toEqual(["boombox:50", "boombox:50", "boombox:50"]);
  expect(w.shop.card.dollars).toBe(50);
  n.step(hz * SHOP_FULL_PLATE_SECONDS - 1);
  expect(n.plate("boombox")).toBe("TABLE'S FULL");
  n.step();
  expect(n.plate("boombox")).toBe("BUY");
  n.order("ball");
  n.until("ball", () => w.shop.bought.length === 4);
  console.log("Ball", JSON.stringify(n.snapshot()));
  expect(n.paid.at(-1)).toBe("ball:10");
  expect(n.moves).toEqual([]);
  n.order("boombox");
  n.step(60);
  expect(n.moves).toEqual(["buy.short"]);
  expect(w.shop.card.dollars).toBe(40);
  expect(shop.buying.queue).toEqual([]);
  expect(n.pushes).toEqual([]);
}, 60000);
