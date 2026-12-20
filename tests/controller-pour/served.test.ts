// C2 with a full, newly served bottle and a stationary glass. The only inputs
// are the viewer and two controller frames, including the order and the ante.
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
import { deckCards, handOf } from "../../src/scenes/table/cards";
import { litresOf, mouthPointOf, POUR, rimOf, wetRadiusOf, wetSpotsOf } from "../../src/scenes/table/pour";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { console.log((await readTheList()).said); });

it("buys whiskey by touch, overfills the standing glass, then antes and receives five cards", () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const hands = { left: restPose("left", config), right: restPose("right", config) };
  let lean: Vec3 = [0, 0, 0];
  const pad = (s: HandSide) => ({ ...emulatedController({ wrist: hands[s], pinch: hands[s].pinch, curl: hands[s].curl }), joints: null });
  const source = headsetSource(() => ({
    head: { ...init.head, p: add(init.head.p, lean) }, left: pad("left"), right: pad("right"),
  }), init);
  night.setSource(source);
  const cash = () => w.game.view!.seats.You.dollars;
  const poker = () => {
    const { handNumber, stage, turn, potStacks, betStacks, seats } = w.game.view!;
    return JSON.stringify([w.game.stepNumber, w.game.pending, handNumber, stage, turn, potStacks, betStacks,
      Object.values(seats).map(s => s.dollars)]);
  };
  const deck = () => deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot, t.where, t.heldBy, t.p, t.q]);
  type Row = [string, number];
  const cues: Row[] = [], moves: Row[] = [], events: Row[] = [], plays: Row[] = [];
  const lines: [string, string, number | undefined, number][] = [];
  const charges: [string, number, number][] = [], sales: Row[] = [];
  const pushes: number[] = [], paid: number[] = [], dealt: number[] = [];
  let bottle: Thing, glass: Thing, before = "", deckBefore = "", firstFill = -1, firstWet = -1, start = 0;
  const gained = () => (Number(glass.data.fill) - start) * litresOf(glass.kind);
  const wet = () => Number(bottle.data.wetL ?? 0);
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      if (engine.lastInputs!.presses.length || w.hands.presses.length || w.hands.autoplay ||
          source.kinds().left !== "controller" || source.kinds().right !== "controller") throw Error("Unexpected input at " + tick);
      if (before) {
        if (poker() !== before || glass.heldBy || glass.where !== "table" || JSON.stringify(deck()) !== deckBefore)
          throw Error("Table changed at " + tick);
        if (gained() > 0 && firstFill < 0) firstFill = tick;
        if (wet() > 0 && firstWet < 0) firstWet = tick;
      }
      for (const h of w.things.happened) if (h.what === "activity" && h.cue?.startsWith("pour.")) {
        expect([h.id, h.on, w.hands.right.holds, bottle.heldBy, bottle.data.pourTo])
          .toEqual([bottle.id, "You", bottle.id, "right", glass.id]);
        if (h.cue === "pour.own") {
          expect(gained()).toBeGreaterThanOrEqual(POUR.saidAtL - 1e-12);
          expect(wet()).toBe(0);
        } else expect([glass.data.overAt, glass.data.fill, firstWet]).toEqual([tick, 1, tick]);
        cues.push([h.cue, tick]);
      }
      for (const m of w.hands.moves) {
        if (m.do === "thing" && m.name.startsWith("pour.")) moves.push([m.name, tick]);
        if (m.do === "push_stacks") pushes.push(tick);
      }
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "money_spent") charges.push([e.what, e.dollars, e.tick]);
        if (e.kind === "thing_done" && e.name.startsWith("buy.")) sales.push([e.name, e.tick]);
        if (e.kind === "thing_done" && e.name.startsWith("pour.")) {
          expect(e.happenedTick).toBe(tick);
          events.push([e.name, e.tick]);
        }
        if (e.kind === "ante_paid" && e.seat === "You") paid.push(e.tick);
        if (e.kind === "deal_done") dealt.push(e.tick);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("C2.")) {
        expect(l.notLoaded).not.toBe(true);
        expect(l.startTick).toBe(tick);
        lines.push([l.lineId, l.speaker, l.setOffTick, tick]);
      }
      for (const e of w.sound.events) if (e.tick === tick && e.action === "play" && !e.silent &&
        (e.id.startsWith("C2.") || e.id === "pour.glug" || e.id === "pour.overflow")) plays.push([e.id, tick]);
    }
  };
  const go = (s: HandSide, to: HandPose, n: number, body = lean) => {
    const from = hands[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      hands[s] = { ...to, p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step();
    }
  };
  const up = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
  const take = (s: HandSide, t: Thing, body: Vec3) => {
    const shape = tablePort.shape(w, t.id)!, p = graspPose(s, config, shape);
    const tall = t.kind === "whiskey_bottle";
    if (tall) go(s, up(hands[s], 0.35), 24, body);
    go(s, up(p, tall ? 0.36 : 0.16), 42, body);
    go(s, p, tall ? 34 : 18);
    step(6);
    hands[s] = { ...p, ...closedFor(gripFor(s, shape)) };
    step(28);
    expect(w.hands[s].holds, JSON.stringify([t.id, t.p, p.p, w.hands[s].wrist.p])).toBe(t.id);
    go(s, up(hands[s], 0.16), 18);
    return shape;
  };
  const put = (s: HandSide, p: HandPose) => {
    go(s, up(p, 0.15), 35);
    go(s, p, 18);
    step(15);
    hands[s] = { ...p, pinch: 0, curl: CURLS.open };
    step(10);
    expect(w.hands[s].holds).toBeNull();
    go(s, up(hands[s], s === "right" ? 0.36 : 0.15), 28);
    go(s, restPose(s, config), 30, [0, 0, 0]);
  };

  step(268);
  const initial = cash();
  go("right", hands.right, 30, [0, 0, -0.26]);
  for (const goal of ["open", "Buy it again", "whiskey_bottle", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const center = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf("right", { p: [0, 0, 0], q }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ ...hands.right, p: sub(add(center, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    go("right", at(0.055), Math.max(10, Math.ceil(dist(hands.right.p, at(0.055).p) / 0.02)));
    go("right", at(0.0002), 8);
    expect(fingerOnCard(w, "right", face, state).touching, goal).toBe(true);
    go("right", at(0.055), 8);
  }
  go("right", restPose("right", config), 42, [0, 0, 0]);
  for (let i = 0; i < 2400 && !w.shop.bought.length; i++) step();
  step(90);
  expect(w.shop.bought.map(b => b.item)).toEqual(["whiskey_bottle"]);
  const sale = w.shop.bought[0];
  bottle = w.things.list.find(t => t.data.bought === sale.uid && t.kind === sale.item)!;
  glass = w.things.list.find(t => t.id === "glass.You")!;
  const home: Vec3 = [...bottle.p], foot: Vec3 = [...glass.p];
  expect(bottle.where).toBe("table");
  expect(bottle.data.fill).toBe(1);
  expect(cash()).toBe(initial - 20);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  start = Number(glass.data.fill);
  expect(deck()).toHaveLength(52);
  deckBefore = JSON.stringify(deck());
  before = poker();
  const shape = take("right", bottle, [0.06, -0.02, -0.24]);
  step(10);
  const upright = hands.right, lip = sub(mouthPointOf(bottle), upright.p);
  const tilt = (amount: number) => {
    const delta = qAxis([0, 0, 1], amount * Math.PI * 0.56);
    const at = add(rimOf(glass), [0, 0.38 - amount * 0.26, 0]);
    return { ...upright, q: qMul(delta, upright.q), p: sub(at, rot(delta, lip)) };
  };
  go("right", tilt(0), 38, [0.16, -0.04, -0.19]);
  for (let i = 1; i <= 48; i++) go("right", tilt(i / 48), 1);
  step(180);
  for (let i = 47; i >= 0; i--) go("right", tilt(i / 48), 1);
  step(30);
  const lost = (1 - Number(bottle.data.fill)) * litresOf(bottle.kind);
  const spots: [number, number, number, string][] = [];
  wetSpotsOf(w.things, (x, _, z, litres, _tick, on, from) => {
    if (from === bottle) spots.push([x, z, litres, on]);
  });
  console.log("pour", JSON.stringify({ sale, home, firstFill, firstWet, lost, into: gained(), wet: wet(), spots }));
  expect(glass.p).toEqual(foot);
  expect(glass.data.fill).toBe(1);
  expect(bottle.heldBy).toBe("right");
  expect(lost).toBeCloseTo(gained() + wet(), 9);
  expect(spots).toHaveLength(1);
  expect(spots[0][0]).toBeCloseTo(foot[0], 5);
  expect(spots[0][1]).toBeCloseTo(foot[2], 5);
  expect(spots[0][2]).toBeCloseTo(wet(), 9);
  expect(spots[0][3]).toBe("felt");
  expect(wetRadiusOf(wet())).toBeGreaterThan(POUR.mouthM.glass);
  go("right", hands.right, 20, [0.06, -0.02, -0.24]);
  put("right", carryPose("right", config, shape, add(home, [0, 0.004, 0])));
  step(900);
  expect(bottle.heldBy).toBeNull();
  expect(bottle.where).toBe("table");
  expect([paid, pushes, dealt]).toEqual([[], [], []]);
  before = "";
  const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1])[0];
  const stake = take("left", stack, [0, 0, -0.21]);
  put("left", carryPose("left", config, stake, [0, config.seat.tableHeightM + 0.045, 0.09]));
  for (let i = 0; i < 1800 && (!dealt.length || handOf(w.things, "You").length < 5); i++) step();
  const cardsInHand = handOf(w.things, "You").map(t => t.id);
  console.log("after", JSON.stringify({ charges, sales, cues, moves, events, lines, plays, pushes, paid, dealt, cardsInHand, initial, cash: cash() }));
  expect(charges.map(([item, dollars]) => [item, dollars])).toEqual([["whiskey_bottle", 20]]);
  expect(charges[0][2]).toBeLessThan(sale.tick);
  expect(sales.map(([name]) => name)).toEqual(["buy.card", "buy.whiskey_bottle"]);
  expect(sales[0][1]).toBeLessThan(charges[0][2]);
  expect(sales[1][1]).toBe(sale.tick);
  expect(firstFill).toBeGreaterThan(sale.tick);
  expect(cues.map(([name]) => name)).toEqual(["pour.own", "pour.overfill"]);
  const own = cues[0][1];
  expect(own).toBeGreaterThan(firstFill);
  expect(cues[1][1]).toBe(firstWet);
  expect(firstWet).toBeGreaterThan(own);
  expect(moves).toEqual(cues);
  expect(events).toEqual(cues);
  expect(plays.filter(([id]) => id.startsWith("pour."))).toEqual([["pour.glug", own], ["pour.overflow", firstWet]]);
  expect(lines.map(l => l.slice(0, 3))).toEqual([
    ["C2.01", "Sal", own], ["C2.03", "Sal", firstWet], ["C2.04", "Vince", firstWet], ["C2.05", "Sal", firstWet],
  ]);
  expect(plays.filter(([id]) => id.startsWith("C2."))).toEqual(lines.map(([id, , , tick]) => [id, tick]));
  expect(paid).toHaveLength(1);
  expect(pushes).toEqual(paid);
  expect(cash()).toBe(initial - 20 - config.game.anteStacks * config.game.stackValue);
  expect(dealt).toHaveLength(1);
  expect(dealt[0]).toBeGreaterThan(paid[0]);
  expect(new Set(cardsInHand).size).toBe(5);
}, 90000);
