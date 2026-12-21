// kit/13 §6: no cut, one temper step, pulls back OR pushes away.
// One stock cutter. No shop purchases, use presses, appointments or state edits.
import { beforeAll, afterAll, expect, it } from "vitest";
import { Vector3 } from "three";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { cardOf } from "../../src/game/cards";
import { startNight } from "../../src/capture/worldtake";
import { add, dist, scale, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { HAND } from "../../src/scenes/table/queries";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { CUTTER_REACH_M } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

let seated: SeatedMen;
beforeAll(async () => { await readTheList(); seated = await seatThree("rough", false); });
afterAll(() => seated?.leave());
const men = ["Sal", "Vince", "Donnie"] as const;
const ids = { Sal: "hands.cutter.sal", Vince: "away.vince", Donnie: "away.donnie" };
const phases = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"] as const;
const seats = ["You", ...men] as const;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const hz = config.clock.tickHz, k = hz / config.clock.puppetStepHz;

for (const phase of phases) for (const man of men) it("safe cutter " + phase + " " + man, () => {
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  const side = man === "Vince" ? "left" : "right";
  const cue = "hands.cutter." + man.toLowerCase();
  const uid = "cigar_cutter", tool = w.things.list.find(t => t.id === uid)!;
  let asked = -1, play = false, guide = false, approach = false, lower = false, retreat = false;
  let wrist: Pose | undefined, checks = 0, contact = -1, near = 0, cuts = 0, held = 0;
  let temper = 0, after = 0, stage: string | undefined, closed = -1;
  let data: unknown, squeeze: unknown, nearest = Infinity;
  let maxSpeed = 0, since = -1, share = 0, motion = 0;
  const presses: {tick:number; value:string}[] = [];
  const draws: {tick:number; name?:string; action:string; share:number; pos:number[]}[] = [];
  let first: Vector3 | undefined;
  n.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error("unexpected press");
    if (guide) {
      const h = input.hands[side];
      const hand = world.men[man].handR!;
      const hold = world.hands.more[side].thing!.p;
      const home: Vec3 = [side === "left" ? -.25 : .25, 1.2, .45];
      // Stay clear of the rising shuffle hand until the deck goes down.
      const shuffle = phase === "deal" && man === "Sal" && world.men.Sal.action === "shuffle";
      const target = retreat || !approach ? home : add(hand, [0, lower ? .046 : shuffle ? .245 : .123, .014]);
      const delta = sub(target, hold);
      const limit = lower && !retreat ? .087 : .027;
      const next = add(wrist!.p, scale(delta, Math.min(1, limit / Math.max(.001, dist(delta, [0,0,0])))));
      maxSpeed = Math.max(maxSpeed, dist(wrist!.p, next)*hz);
      h.wrist = wrist = { p: next, q: wrist!.q };
      const pinch = contact >= 0 && tick === contact + 1;
      h.pinch = pinch ? 1 : 0;
      h.curl = [.65, pinch ? .9 : .08, .9, .9, .9];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber } = world.game;
    if (play && pending?.actor === "You" && asked !== stepNumber) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    for (const value of input.presses) presses.push({ tick, value });
    return input;
  } });
  const step = () => {
    const tick = w.tick, before = w.game.view?.stage;
    engine.step(1);
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || cards.some(c => {
      const j = Number(c.data.index), face = deck[j];
      return !face || c.id !== "card." + j || face.rank !== c.data.rank || face.suit !== c.data.suit;
    })) throw Error("bad deck " + tick);
    checks++;
    events.push(...w.game.happenings);
    for (const a of w.things.happened) if (a.what === "activity" && a.cue === "cigar.cut") cuts++;
    if (w.shop.cigar?.cut || w.sound.events.some(e => e.id === "cigar.cut")) cuts++;
    if (!guide) return;
    const s = w.men[man], g = s.gesture, h = w.hands[side];
    if (h.holds !== uid || !h.tracked || h.gripBlend !== 1 || tool.heldBy !== side ||
        tool.where !== "hand" || tool.data.bought) throw Error("lost stock cutter " + tick);
    held++;
    const hand = s.handR!, distance = dist(tool.p, hand);
    if (distance > CUTTER_REACH_M && distance < .15 && contact < 0) near++;
    if (contact < 0) {
      const receipt = shop.heardByHands().find(e => e.by === "touch" && e.what === "cigar_cutter." + man);
      if (receipt) {
        stage = before;
        contact = receipt.tick;
        after = w.shop.temper[man];
        data = { tick, action: s.action, until: s.actionUntil, held: h.holds, tool: [...tool.p], hand: [...hand],
          distance, left: dist(tool.p, s.handL!), nearestBefore: nearest };
      }
      nearest = Math.min(nearest, distance);
    } else if (tick === contact+1) {
      closed = tick;
      squeeze = { tick, distance, cut: !!w.shop.cigar?.cut, held: h.holds, pinch: 1 };
    }
    if (contact < 0 || w.tick % k !== 0) return;
    const pose = linePoseAt(w, man, w.tick, k);
    const amount = pose?.id === ids[man] ? pose.R.share : 0;
    const answer = s.args.includes(cue);
    if (!answer && !amount && !(g?.event === cue && g.since != null && !g.done)) return;
    const model = seated.men[man], now = model.drawAt(w, w.tick).now;
    const point = man === "Sal" ? model.root.getObjectByName("head")! : seated.bones[man].R;
    const pos = point.getWorldPosition(new Vector3());
    if (since < 0) since = g?.event === cue ? g.since ?? w.tick : s.actionSince;
    first ??= pos;
    share = Math.max(share, amount);
    motion = Math.max(motion, pos.distanceTo(first));
    draws.push({ tick: w.tick, name: now?.name, action: s.action, share: amount, pos: pos.toArray() });
  };
  const wait = (until: () => boolean) => {
    for (let i = 0; i < 12000 && !until() && !w.game.over; i++) step();
    expect(until(), "stalled " + w.tick).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!;
  hands.add([{ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 }]);
  wait(() => hands.idle());
  expect(hands.skipped).toEqual([]);
  expect(w.hands[side].holds).toBe(uid);
  guide = true;
  wrist = w.hands[side].wrist;
  for (let i = 0; i < 48; i++) step();
  play = phase !== "ante";
  if (phase === "deal") wait(() => w.game.pending?.what === "deal");
  else wait(() => w.game.view?.stage === phase);
  // The chain comes up during the opening of the draw, and two of the
  // early pot reaches missed the hand. Wait at home while poker continues.
  if (phase === "draw" && man === "Donnie") for (let i = 0; i < 64; i++) step();
  if (phase === "pot" && man !== "Donnie") for (let i = 0; i < 160; i++) step();
  temper = w.shop.temper[man];
  approach = true;
  for (let i = 0; i < 68 && contact < 0; i++) step();
  if (phase === "deal") wait(() => w.game.view?.stage === "deal" || contact >= 0);
  const lowered = w.tick;
  lower = true;
  for (let i = 0; i < 18 && closed < 0; i++) step();
  retreat = true; play = true;
  wait(() => w.game.happenings.some(e => e.kind === "hand_ended"));
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("hands.cutter."));
  const heard = shop.heardByHands().filter(h => h.what.startsWith("cigar_cutter."));
  const told = events.filter(e => e.kind === "thing_done" && e.name.startsWith("hands.cutter."));
  const end = events.find(e => e.kind === "hand_ended")!, pot = events.find(e => e.kind === "pot_ended")!;
  const push = events.find(e => e.kind === "pot_pushed")!;
  const paid = events.filter(e => e.kind === "money_spent");
  const ledger = seats.every(s => end.dollarsAfter[s] === opening.seats[s].dollars +
    (opening.seats[s].putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
  const view = w.game.view!;
  const money = worthOf(potOf(w.things)) === view.potStacks && seats.every(s => worthOf(moneyOf(w.things, s)) === view.seats[s].stacks);
  const back = draws.some(d => d.action === "lean back" || d.name?.startsWith("sal.answer.hands.cutter."));
  console.log("B15099", JSON.stringify({ man, phase, stage, side, uid, near, held, lowered, contact, maxSpeed,
    data, squeeze, cuts, heard, sent, told, temper, after, since, back, share, motion, samples: draws.length,
    draws: [draws[0], draws[Math.floor(draws.length/2)], draws.at(-1)], paid, presses, checks, ledger, money,
    pot: pot.potDollars, winners: pot.winners, push: push.tick, end: end.tick }));
  expect(phase).toBe(stage);
  expect(contact).toBeGreaterThanOrEqual(lowered);
  expect(near).toBeGreaterThan(0);
  expect(maxSpeed).toBeLessThan(HAND.jumpSpeed);
  expect(nearest).toBeLessThanOrEqual(CUTTER_REACH_M);
  expect(closed).toBe(contact+1);
  expect(cuts).toBe(0);
  expect(heard).toMatchObject([{ tick: contact, by: "touch", what: "cigar_cutter." + man }]);
  expect(sent).toMatchObject([{ man, event: cue, dispatchedTick: contact, givenTick: contact+1, moment: null }]);
  expect(told).toMatchObject([{ man, name: cue, happenedTick: contact, tick: contact + 1 }]);
  expect(after - temper).toBe(1);
  expect(paid).toEqual([]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(shop.refusedPresses()).toEqual([]);
  expect([ledger, money, end.tick > contact, push.to]).toEqual([true,true,true,pot.winners]);
  expect(since).toBeGreaterThanOrEqual(contact);
  expect(motion).toBeGreaterThan(.005);
  expect(back || share > .5).toBe(true);
}, 90000);
