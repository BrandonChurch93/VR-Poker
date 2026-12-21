// No named holds, game actions, presses, supplied contacts or world writes.
// The script is a pose planner; only controller samples and a head enter play.
import assert from "node:assert/strict";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, len, lerp3, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { serveWayOf } from "../../src/scenes/table/bought";
import { getHouseCardLayout } from "../../src/shop/card";
import { readingPose, tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

import { pinchPointLocal } from "../../src/hands/skeleton";
import { toRoom } from "../../src/hands/math";
import { handsTuning } from "../../src/hands/tuning";
import { DICE } from "../../src/scenes/table/dice";

// Use the held-card controller planner from B15306, not its camera scenario.
it("one close across the dice receipt lifts and rolls the complete pair", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, rest = stillInputs(0, config);
  const plan = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let wrists: Record<HandSide, Pose> | undefined;
  let squeeze = 0, lean: Vec3 = [0, 0, 0], reach = 0, travel = 0;
  const xr = headsetSource((tick, world) => {
    const a = plan.at(tick, world);
    const hands = a.hands;
    if (wrists) {
      hands.left.wrist = wrists.left;
      hands.right.wrist = wrists.right;
    }
    // Translate the seated shoulders with the head, never extend an arm.
    const pull = (s: HandSide, limit: number, offset: Vec3): Vec3 => {
      const d = sub(hands[s].wrist.p, add(shoulderOf(s), offset));
      return len(d) > limit ? scale(d, 1 - limit / len(d)) : [0, 0, 0];
    };
    const farther = (a: Vec3, b: Vec3) => len(a) > len(b) ? a : b;
    const cap = (v: Vec3) => len(v) > .35 ? scale(v, .35 / len(v)) : v;
    lean = lerp3(lean, cap(farther(pull("left", .50, [0,0,0]), pull("right", .50, [0,0,0]))), .12);
    for (let j = 0; j < 3; ++j) lean = cap(add(lean, farther(pull("left", .54, lean), pull("right", .54, lean))));
    travel = Math.max(travel, len(lean));
    for (const s of ["left", "right"] as const)
      reach = Math.max(reach, dist(hands[s].wrist.p, add(shoulderOf(s), lean)));
    const left = emulatedController(hands.left), right = emulatedController(hands.right);
    if (wrists) {
      left.trigger = 1;
      right.squeeze = squeeze;
      right.trigger = 0;
    }
    return { head: { p: add(rest.head.p, lean), q: a.head.q }, left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, rest);
  n.setSource(xr);
  const debits: number[] = [];
  const pair = () => w.things.list.filter(t => t.kind === "die" && t.data.item === "dice");
  const game = n.set.game.night()!.game;
  const hits: string[] = [], rests: string[] = [], rolls: number[] = [];
  let first = -1, booked = -1, early = 0, closes = 0, closed = false, launches = 0;
  let locked = "";
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const state = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view?.stage,
    w.game.view?.seats.You.cards, w.game.view?.potStacks]);
  const report = () => JSON.stringify({ tick: w.tick, reach, travel, debits, first, booked, early, closes,
    pending: w.game.pending, card: w.shop.card, left: w.hands.left.holds, right: w.hands.right.holds,
    pair: pair().map(t => [t.id,t.where,t.heldBy,t.data.with,t.data.path,t.data.throwTick,t.data.restTick]) });
  const step = (count = 1) => {
    for (let i = 0; i < count; ++i) {
      e.step(1);
      assert(xr.kinds().left === "controller" && xr.kinds().right === "controller");
      assert(!e.lastInputs!.presses.length && e.lastInputs!.hands.right.holds === undefined && e.lastInputs!.hands.left.holds === undefined);
      const seen = n.set.shop.cardTouch();
      for (const press of seen.presses) if (!press.startsWith("shop.hover:")) {
        const finger = seen.fingers.find(f => f.touching && f.hit.press === press);
        console.log("CONTACT", w.tick, press, seen.pose?.how, finger?.side, finger?.gapM);
        if (press !== "shop.card.pick") assert(finger?.side === "right" && seen.pose?.heldBy === "left");
      }
      for (const h of w.game.happenings) if (h.kind === "money_spent") debits.push(h.dollars);
      if (!locked) continue;
      assert(locked === state() && w.hands.left.holds === "house_card" && w.shop.cardOpen, report());
      assert.equal(game.totalStacks(), game.expectedTotalStacks());
      const dice = pair();
      if (dice.length !== 2) continue;
      if (squeeze && !closed) closes++;
      closed = !!squeeze;
      if (booked < 0 && w.shop.bought.some(b => b.uid === dice[0].data.bought)) booked = w.tick;
      if (dice.some(t => t.heldBy !== null)) {
        if (first < 0) first = w.tick;
        if (booked < 0) early++;
      }
      for (const h of w.things.happened) if (dice.some(t => t.id === h.id)) {
        if (h.what === "hit") hits.push([w.tick, h.id, h.on].join(":"));
        if (h.what === "activity" && h.cue === "die.rest") rests.push(h.id);
      }
      for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === "dice.roll") rolls.push(w.tick);
      launches += dice.filter(t => t.data.throwTick === w.tick - 1).length;
    }
  };
  const wait = (ok: () => boolean) => {
    for (let i = 0; i < 6000 && !ok(); ++i) step();
    assert(ok(), report());
  };
  const play = (...steps: ScriptStep[]) => {
    plan.add(steps); step(); wait(() => plan.idle()); assert.deepEqual(plan.skipped, []);
  };
  wait(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => prompt("turn"));
  const before = state(), cash = w.game.view!.seats.You.stacks * config.game.stackValue;
  play({ do: "take", hand: "left", thing: "house_card" }, { do: "wait", seconds: .4 });
  assert(w.hands.left.holds === "house_card" && w.shop.cardOpen && state() === before, report());
  locked = before;
  wrists = { left: e.lastInputs!.hands.left.wrist, right: e.lastInputs!.hands.right.wrist };
  const move = (side: HandSide, to: Pose, steps: number) => {
    const from = wrists![side];
    for (let i = 1; i <= steps; ++i) {
      wrists![side] = { p: lerp3(from.p, to.p, i / steps), q: qSlerp(from.q, to.q, i / steps) };
      step();
    }
  };
  move("left", readingPose("left", config, tablePort, w, rest.head.p)!, 36);
  step(15);
  for (const target of ["dice", "buy"]) {
    const face = cardPoseOfWorld(w)!;
    assert.equal(face.heldBy, "left");
    const region = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.id === target || r.kind === target);
    assert(region, target + " " + report());
    const [a,b,c,d] = region.uv;
    const point = cardPointOfUv(face, (a+c)/2, (b+d)/2), normal = rot(face.q, [0,1,0]);
    const { q } = tapPose("right", point, normal, 0);
    const tip = indexTipOf("right", { p: [0,0,0], q }, 0, [.3,.25,.3,.3,.3]);
    const tap = (gap: number) => ({ p: sub(add(point, scale(normal, gap)), tip), q });
    move("right", tap(.065), 28);
    move("right", tap(HAND.tipRadius + .0002), 9);
    step(5);
    move("right", tap(.065), 12);
    if (target === "buy") {
      // C1's straight reach crossed BUY a second time. During the same
      // wait, lift off along the face normal and clear its right edge.
      const clear = tap(.125);
      move("right", clear, 10);
      move("right", { p:add(clear.p,[.28,0,0]), q }, 28);
    }
  }
  wait(() => pair().length === 2);
  const dice = pair(), ways = dice.map(t => serveWayOf(w.things.list, t)!);
  const B = ways[0].restTick, uid = ways[0].uid;
  assert(ways.every(g => g.uid === uid && !g.byFloor && g.restTick === B), report());
  // Aim just beyond the leading die along the line of the pair, so the
  // nearest die does not switch as the last millimetres of travel finish.
  const axis = sub(ways[0].rest, ways[1].rest), slide = sub(ways[0].rest, ways[0].down);
  const i = axis[0]*slide[0] + axis[2]*slide[2] >= 0 ? 0 : 1;
  const g = graspPose("right", config, { ...tablePort.shape(w, dice[i].id)!, p: ways[i].rest, q: ways[i].q });
  const target = add(add(ways[i].rest, scale(axis, i ? -.2 : .2)), [0,.018,0]);
  const at = { q:g.q, p:sub(target, rot(g.q, pinchPointLocal("right"))) };
  move("right", { ...at, p:add(at.p,[0,.11,0]) }, 34);
  move("right", at, 18);
  wait(() => w.tick >= B - 4);
  assert.equal(w.tick,B-4);
  assert(dice.every(t => t.data.path && t.heldBy === null) && w.shop.serve?.uid === uid, report());
  squeeze = 1;
  step(4);
  const p = toRoom(w.hands.right.wrist, pinchPointLocal("right"));
  const distances = dice.map(t => dist(t.p,p)), gap = dist(dice[0].p, dice[1].p);
  console.log("RECEIPT", { B, uid, gap, distances, close:w.hands.more.right.closedAt }, report());
  assert.equal(booked,B);
  assert.equal(w.shop.bought[0].tick,B);
  assert.equal(w.hands.more.right.closedAt,B-4);
  assert.equal(first,-1);
  assert.equal(early,0);
  assert(dice.every(t => t.data.path && t.where === "air" && t.data.bought === uid && t.data.pair === uid));
  assert(gap < DICE.pairNearM && distances.every(d => d < handsTuning.grabReachM), report());
  step();
  console.log("CATCH",report());
  assert.equal(first,B+1);
  assert.equal(w.hands.more.right.grabbedAt,B);
  const lead = dice.find(t => t.id === w.hands.right.holds)!, mate = dice.find(t => t !== lead)!;
  assert(lead && lead.heldBy === "right" && !lead.data.path);
  const caught = [mate.heldBy, mate.data.with, mate.where];
  step(22);
  assert.equal(w.hands.right.gripBlend,1);
  move("right",{ ...at,p:add(at.p,[0,.115,0]) },17);
  const lifted = [mate.heldBy, mate.data.with, mate.where];
  const back = { ...at,p:add(at.p,[.015,.115,.085]) };
  move("right", back, 15);
  step(5);
  move("right",{ ...back,p:add(back.p,[0,0,-.064]) },6);
  const release = w.tick;
  squeeze = 0;
  step();
  const stamp = dice.map(t => t.data.throwTick);
  assert(dice.every(t => t.heldBy === null && !t.data.with) && w.hands.right.holds === null);
  step(360);
  const end = w.game.view!.seats.You.stacks * config.game.stackValue;
  console.log("ROLL", JSON.stringify({ caught, lifted, release, stamp, launches, hits, rests, rolls,
    cash, end, total: game.totalStacks(), expected: game.expectedTotalStacks() }), report());
  expect(debits).toEqual([10]);
  expect(end).toBe(cash-10);
  expect(w.shop.bought.map(b => b.uid)).toEqual([uid]);
  expect(closes).toBe(1);
  expect(reach).toBeLessThanOrEqual(.56);
  expect(travel).toBeLessThanOrEqual(.350001);
  expect.soft(caught).toEqual(["right",lead.id,"hand"]);
  expect.soft(lifted).toEqual(["right",lead.id,"hand"]);
  expect.soft(stamp).toEqual([release,release]);
  expect.soft(launches).toBe(2);
  expect.soft(rests.sort()).toEqual(dice.map(t => t.id).sort());
  expect.soft(rolls).toHaveLength(1);
  expect(dice.every(t => t.asleep && Number(t.data.face)>=1 && Number(t.data.face)<=6)).toBe(true);
});
