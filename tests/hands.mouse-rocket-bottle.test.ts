// B13995. No fixture writes. B13992: the horizontal stick's tail missed
// the neck by 140 mm on the first lowering, even at full wheel lift.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { HAND_SIDES, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { add, dist, len, qAngle, qNorm, rot, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isOpen, mouthPointOf } from "../src/scenes/table/pour";
import { rocketBottle } from "../src/scenes/table/rocket-bottle";
import { SIM } from "../src/scenes/table/things";
import { getHouseCardLayout } from "../src/shop/card";
import { priceInStacks } from "../src/shop/catalog";
import { pointOfThing } from "../src/shop/things";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const Y = config.seat.tableHeightM, hz = config.clock.tickHz;
const played = (side: HandSide) => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false, mode: "live" });
  const { engine } = night, w = engine.world, view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from) });
  const paid: number[] = [];
  let turn = -1, observe = () => {}, input = 0;
  const raw: Record<HandSide, Vec3> = { left: [0, 0, 0], right: [0, 0, 0] };
  night.setSource({ name: mouse.name, at(tick, world) {
    const a = mouse.at(tick, world);
    if (a.presses.length) throw Error("not a mouse-only turn");
    for (const k of HAND_SIDES) raw[k] = a.hands[k].wrist.p;
    input++;
    return a;
  } });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      engine.step(1);
      if (turn >= 0 && (w.game.stepNumber !== turn || w.game.pending?.actor !== "You")) throw Error("changed poker turn");
      for (const e of w.game.happenings) if (e.kind === "money_spent" && e.to === "house") paid.push(e.stacks);
      observe();
    }
  };
  const get = (kind: string) => w.things.list.find(t => t.kind === kind && t.where !== "away")!;
  const send = (e: MouseEvent) => mouse.push(w.tick, e);
  const key = (what: MouseDo, down: boolean) => send({ type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
  const tap = (what: MouseDo) => { key(what, true); step(2); key(what, false); step(10); };
  const button = (down: boolean, wait = 2) => { send({ type: down ? "down" : "up" }); step(wait); };
  let x = 0, y = -0.2;
  const move = (a: number, b: number, n: number) => {
    expect(Math.max(Math.abs(a), Math.abs(b)), "in the picture").toBeLessThanOrEqual(1);
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + (a - x0) * i / n; y = y0 + (b - y0) * i / n;
      send({ type: "move", x, y }); step();
    }
  };
  const point = (p: Vec3, n = 24, wait = 10) => {
    const [a, b] = mouse.screenOf(p)!;
    move(a, b, n); step(wait);
  };
  const look = (x0: number, y0: number, x1: number, y1: number) => {
    move(x0, y0, 20); step(5); button(true); move(x1, y1, 40); step(5); button(false, 20);
  };
  const take = (t: Thing, lean = true) => {
    point(t.p);
    if (lean) { key("lean", true); step(60); point(t.p, 18); }
    button(true);
    for (let i = 0; i < 175 && w.hands[mouse.active()].holds !== t.id; i++) step();
    if (lean) key("lean", false);
    step(95);
    expect(w.hands[mouse.active()].holds, "pickup " + t.id).toBe(t.id);
  };
  const buy = () => {
    const card = get("house_card"), home: Vec3 = [...card.p];
    point(home); button(true, 102); tap("turn"); step(60); tap("switch"); button(false, 42);
    for (const name of ["Bad ideas", "bottle_rocket", "buy"]) {
      const state = cardStateOfWorld(w);
      const [u, v, a, b] = getHouseCardLayout(state).regions.find(r => (r.id ?? r.kind) === name)!.uv;
      point(cardPointOfUv(cardPoseOfWorld(w)!, (u + a) / 2, (v + b) / 2));
      button(true); button(false, 92);
    }
    tap("switch"); button(true); tap("turn"); tap("turn"); tap("turn"); point(home); button(false, 122);
    for (let i = 0; i < 3000 && !get("bottle_rocket")?.asleep; i++) step();
    expect(paid).toEqual([priceInStacks("bottle_rocket")]);
    expect(get("bottle_rocket")).toMatchObject({ where: "table", asleep: true, data: { on: "felt" } });
  };
  while (w.tick < 7200 && w.game.pending?.actor !== "You") step();
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  turn = w.game.stepNumber;
  const beer = side === "left", over: Vec3 = beer ? [-0.15, Y, 0.38] : [0.121, Y, 0.37];
  if (beer) {
    buy();
    const crate = get("beer_case"), p = crate.p, d = Math.hypot(p[0], seat[2] - p[2]);
    const top: Vec3 = [p[0] - p[0] / d * 0.07, p[1] + tablePort.shape(w, crate.id)!.halfHeight, p[2] + (seat[2] - p[2]) / d * 0.07];
    tap("switch"); look(0.275, 0.95, -0.475, 0.45);
    point(top); key("lean", true); step(60); point(top, 10, 5); button(true);
    for (let i = 0; i < 240 && !get("beer_bottle")?.heldBy; i++) step();
    key("lean", false); step(60); point(over, 60, 70); button(false, 120);
    const b = get("beer_bottle");
    expect(b.data.sealed).toBe(true);
    look(-0.1, 0.95, -0.1, 0.45);
    take(get("bottle_opener")); point(b.p, 60, 190);
    expect(isOpen(b)).toBe(true);
    point([-0.22, Y, 0.25], 60, 70); button(false, 130);
  } else look(-0.1, 0.95, -0.1, 0.45);
  const bottle = get(beer ? "beer_bottle" : "whiskey_bottle");
  expect(bottle.data.fill).toBeGreaterThan(0);
  take(bottle, !beer); point(over, 60, 70);
  key("tip", true); step(beer ? 560 : 440); key("tip", false); step(135);
  point(over, 32, 80); button(false, 255);
  expect(bottle).toMatchObject({ asleep: true, where: "table", data: { on: "felt", fill: 0 } });
  expect(bottle.data.neck ?? 0).toBe(0);
  expect(isOpen(bottle)).toBe(true);
  if (!beer) buy();
  const r = get("bottle_rocket"), lip = mouthPointOf(bottle);
  if (beer) look(-0.475, 0.45, 0.275, 0.95);
  console.log("served", side, r.id, r.p, bottle.id, lip, mouse.screenOf(r.p));
  take(r);
  expect(r.heldBy).toBe(side);
  expect(tablePort.rocketMouth!(w, r.id, bottle.id)).toEqual(lip);
  if (beer) expect(tablePort.rocketMouth!(w, r.id, get("whiskey_bottle").id)).toBeNull();
  const table = handsBench({ real: true, seed: 1987 }).table;
  const above = () => rot(r.q, [1, 0, 0])[1], tail = () => pointOfThing(r, [-1, 0, 0]);
  const gap = (p: Vec3) => Math.hypot(p[0] - lip[0], p[2] - lip[2]);
  const read = { reach: 0, raw: 0, speed: 0, spin: 0, thumb: 0, skin: 0, under: -1, space: 1, held: 0, opens: 0, at: -1, release: Infinity };
  const prev = w.hands[side].wrist;
  let open = false, turning = false, inNeck = false, lateral = 0;
  let prevQ = [...prev.q] as typeof prev.q, prevP: Vec3 = [...prev.p];
  observe = () => {
    const space = clearances(w), hand = w.hands[side], m = w.hands.more[side];
    read.space = Math.min(read.space, space.head, space.hands);
    read.under = Math.max(read.under, underFelt(w, table));
    for (const k of HAND_SIDES) {
      const S = add(shoulderOf(k), sub(w.hands.head.p, seat));
      read.reach = Math.max(read.reach, dist(w.hands[k].wrist.p, S));
      read.raw = Math.max(read.raw, dist(raw[k], S));
    }
    read.speed = Math.max(read.speed, dist(hand.wrist.p, prevP) * hz);
    if (turning && hand.holds) read.spin = Math.max(read.spin, qAngle(qNorm(hand.wrist.q), qNorm(prevQ)) * hz);
    prevQ = [...hand.wrist.q]; prevP = [...hand.wrist.p];
    if (hand.holds === r.id) {
      if (inNeck && tail()[1] <= lip[1]) lateral = Math.max(lateral, gap(tail()), gap(r.p));
      read.held++;
      read.skin = Math.max(read.skin, skinDepth(w, side, table));
      read.thumb = Math.max(read.thumb, thumbFromSeat(w, side, table) ?? Infinity);
      if (r.data.rocketBottle || !hand.tracked || m.recovering || m.recoveryStep) throw Error("premature seat or recovery");
    } else if (read.at < 0) {
      if (!open || m.sentTo || m.lastHeld !== r.id || m.letGoAt !== w.tick - 1) throw Error("not an ordinary release");
      read.at = w.tick - 1; read.opens++;
      read.release = len(m.v) + 0.14 * len(m.w);
      expect(r.data.rocketBottle).toBe(bottle.id);
      expect(rocketBottle(w.things, r)).toBeNull();
    }
  };
  const report = (label: string) => console.log(label, side, w.tick, r.p, above(), tail(), gap(tail()), { ...read });
  const wheel = (notches: number) => {
    if (!beer) { send({ type: "wheel", dy: -notches * mouseKeys.numbers.wheelUnitsPerNotch }); step(12); }
    else for (let i = 0; i < Math.abs(notches); i++) tap(notches > 0 ? "lift" : "lower");
  };
  wheel(9); step(45);
  if (beer) {
    const full = get("whiskey_bottle");
    point(full.p, 40, 100);
    expect(full.data.fill).toBeGreaterThan(0);
    expect(Math.abs(above())).toBeLessThan(0.001);
    expect(r.heldBy).toBe(side);
  }
  turning = true;
  point(beer ? lip : bottle.p, 54, 155); report("above");
  expect(above()).toBeGreaterThan(0.9999);
  expect(tail()[1]).toBeGreaterThan(lip[1] + 0.01);
  expect(gap(tail())).toBeLessThan(0.001);
  inNeck = true;
  wheel(-1); step(55); report("insert");
  expect(tail()[1]).toBeLessThan(lip[1] - 0.01);
  expect(gap(tail())).toBeLessThan(0.001);
  expect(r.heldBy).toBe(side);
  if (!beer) {
    send({ type: "cancel" }); step(32); button(false, 24);
    expect(r.heldBy).toBe(side);
    expect(r.data.rocketBottle).toBeUndefined();
    button(true); point([0.32, Y, 0.43], 50, 115); report("withdraw");
    expect(Math.abs(above())).toBeLessThan(0.001);
    expect(gap(r.p)).toBeGreaterThan(0.08);
    expect(r.heldBy).toBe(side);
    wheel(1); point(lip, 54, 155); wheel(-2); step(50);
  }
  report("open here");
  expect(above()).toBeGreaterThan(0.9999);
  expect(gap(r.p)).toBeLessThan(0.001);
  expect(gap(tail())).toBeLessThan(0.001);
  expect(tail()[1]).toBeLessThan(lip[1]);
  open = true; button(false, 120); report("settled");
  expect(read.opens).toBe(1);
  expect(lateral).toBeLessThan(0.001);
  expect(read.release).toBeLessThan(SIM.tipSpeed);
  expect(w.hands[side].holds).toBeNull();
  expect(rocketBottle(w.things, r)).toBe(bottle);
  expect(dist(r.p, lip) * 1000).toBeLessThan(config.hands.checks.returnToleranceMm);
  expect(read.reach).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
  expect(read.raw).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
  expect(read.speed).toBeLessThanOrEqual(2.2);
  expect(read.spin).toBeLessThan(5);
  expect(read.space).toBeGreaterThan(0);
  expect(read.under * 1000).toBeLessThanOrEqual(0.001);
  expect(read.skin * 1000).toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
  expect(read.thumb * 1000).toBeLessThanOrEqual(config.hands.checks.thumbSeatMm);
  expect(night.set.shop.dispatchedEvents().map(e => e.event)).toEqual(["buy.card", "buy.bottle_rocket"]);
  expect(input).toBe(w.tick);
};

it("whiskey: right wheel, blur keeps the grip, withdraw and lower again", () => played("right"));
it("beer: left hand, opener, then Up and Down over the empty neck", () => played("left"));
