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

it("a waiting squeeze on Sal's slide cannot own the order before delivery while reading the card", async () => {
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
  const camera = () => w.things.list.find(t => t.kind === "camera" && t.data.bought === t.id);
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const state = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view?.stage,
    w.game.view?.seats.You.cards, w.game.view?.potStacks]);
  let locked = "", held = -1, delivered = -1, firstGrip = -1, closes = 0;
  const report = () => JSON.stringify({ tick: w.tick, pending: w.game.pending, reach, travel, debits, held,
    delivered, firstGrip, closes, left: w.hands.left.holds, right: w.hands.right.holds, card: w.shop.card,
    camera: camera()?.p, stage: w.game.view?.stage });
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
      const t = camera();
      if (!t) continue;
      if (delivered < 0 && w.shop.bought.some(b => b.uid === t.id)) delivered = w.tick;
      if (squeeze && (delivered < 0 || w.tick <= delivered + 2))
        console.log("EDGE", w.tick - 1, w.tick, t.where, t.heldBy, t.data.path, w.hands.more.right.grabbedAt, delivered);
      if (w.hands.right.holds === t.id) {
        assert(t.heldBy === "right" && t.where === "hand" && !t.data.path);
        if (held < 0) {
          held = w.tick;
          firstGrip = w.hands.more.right.grabbedAt;
        }
        if (w.hands.right.gripBlend === 1) closes++;
      }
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
  for (const target of ["Fun and games", "camera", "buy"]) {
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
  }
  wait(() => !!camera());
  const t = camera()!, way = serveWayOf(w.things.list, t)!;
  assert(way && !way.byFloor, report());
  const g = graspPose("right", config, { ...tablePort.shape(w, t.id)!, p: way.rest, q: way.q });
  move("right", { ...g, p: add(g.p, [0, .12, 0]) }, 34);
  move("right", g, 18);
  wait(() => w.tick >= way.restTick - 7);
  assert(t.data.path && !t.heldBy && delivered < 0 && w.shop.serve?.uid === t.id, report());
  const close = w.tick;
  squeeze = 1;
  step(36);
  console.log("SLIDE", { close, restTick: way.restTick, booked: w.shop.bought[0]?.tick }, report());
  expect(debits).toEqual([40]);
  expect(w.game.view!.seats.You.stacks * config.game.stackValue).toBe(cash - 40);
  expect(w.shop.bought.map(b => b.uid)).toEqual([t.id]);
  expect(reach).toBeLessThanOrEqual(.56);
  expect(travel).toBeLessThanOrEqual(.350001);
  expect(closes).toBeGreaterThan(0);
  expect(delivered).toBe(way.restTick);
  expect.soft(held, "no ownership before the bought row").toBeGreaterThanOrEqual(delivered);
  expect.soft(firstGrip, "controller grip has the order receipt required for a paid throw").toBeGreaterThanOrEqual(w.shop.bought[0].tick);
  move("right", { ...g, p: add(g.p, [0,.10,0]) }, 15);
  expect(t.heldBy).toBe("right");
  squeeze = 0;
  step(1);
  expect([t.heldBy, w.hands.right.holds, w.hands.left.holds]).toEqual([null, null, "house_card"]);
  expect(w.things.list.filter(r => r.id === t.id)).toHaveLength(1);
});
