// Kit 13 §6. An open grip before Vince's answer cancels that take even if
// the same hand is holding the same vessel again when he finally responds.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Pose } from "../../src/core/world";
import { add, cross, qConj, lerp3, norm, qAxis, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose, wristFor } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// B14881 player setup; keep its away wrist as the negative. For true
// delivery, aim the vessel centre and rim as in B14894's tracked pair.
const trials = ["away", "continuous", "release", "retake", "stock"] as const;

it.each(trials)("actual paid stream vs away: %s", grip => {
  const item = "glass";
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let pose: Pose | undefined, side: HandSide = "right", closed = true;
  n.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("expected only fingers and wrists");
    if (pose) {
      const h = input.hands[side];
      h.wrist = pose;
      h.pinch = 0;
      h.curl = closed ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
      h.joints = jointsOf(side, pose, h.pinch, h.curl);
    }
    return input;
  } });
  let id = "", hit = -1, release = -1, retake = -1, dodge = -1;
  const receipt: unknown[] = [];
  const flow: number[] = [], spills: number[] = [];
  let answer: object | undefined;
  const taken: [number, string][] = [], paid: string[] = [];
  const byId = (uid: string) => w.things.list.find(t => t.id === uid)!;
  const drinks = () => n.set.shop.dispatchedEvents().filter(e => e.event === "hands.drink.vince");
  const report = () => JSON.stringify({ item, grip, id, paid, tick: w.tick, hit, release, retake, dodge, taken,
    receipt, spills, flow, answer, holds: w.hands[side].holds, where: byId(id)?.where, temper: w.shop.temper.Vince, pending: w.game.pending });
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    for (const e of w.game.happenings) if (e.kind === "money_spent") paid.push(e.what);
    if (!id) return;
    for (const uid of w.shop.taken ?? []) taken.push([tick, uid]);
    if (dodge < 0 && w.shop.vinceDodging) dodge = tick;
    const vessel = byId(id);
    if (vessel.data.deliveryTick === tick)
      receipt.push([tick, vessel.data.deliveryMan, vessel.data.deliveryL, vessel.data.wetOn, vessel.data.fill]);
    if (vessel.data.pourTick === tick) flow.push(tick);
    if (w.things.happened.some(r => r.what === "spill" && r.id === id)) spills.push(tick);
    if (!answer && (taken.length || dodge >= 0))
      answer = { tick, holds: w.hands[side].holds, heldBy: vessel.heldBy, where: vessel.where,
        fill: vessel.data.fill, running: vessel.data.pourTick === tick };
    if (hit < 0 && w.shop.temper.Vince === 3) {
      hit = tick;
      if (grip !== "away") {
        expect(vessel.data, report()).toMatchObject({ deliveryTick: tick, deliveryMan: "Vince", pourTick: tick });
        expect(vessel.data.deliveryL).toBeGreaterThan(0);
      }
      expect(w.hands[side].holds).toBe(id);
      expect(w.shop.marks?.Vince?.wetUntil).toBe(tick + 480);
    }
    if (hit < 0 || taken.length) return;
    if (release < 0 && w.hands[side].holds === null && byId(id).heldBy === null) release = tick;
    if (release >= 0 && retake < 0 && w.hands[side].holds === id && byId(id).heldBy === side) retake = tick;
  };
  const wait = (done: () => boolean, limit = 6000) => {
    for (let i = 0; i < limit && !done(); i++) step();
    expect(done(), report()).toBe(true);
  };
  const act = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle());
    expect(hands.skipped, report()).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  act(tap("open"), tap({ category: "Buy it again" }), tap({ item }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  const uid = w.shop.bought[0].uid;
  expect(paid).toEqual([item]);
  expect(byId(uid).data.bought).toBe(uid);
  expect(byId("glass.You").data.bought).toBeFalsy();
  act(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => w.game.pending?.what === "turn" && w.game.pending.actor === "You" && byId(uid).asleep);
  const turn = JSON.stringify([w.game.pending, w.game.stepNumber, w.game.view!.potDollars]);

  // Physical fist as in deferred-grip; no shop, use, or contact presses.
  const head = w.men.Vince.headDrawn!, home = w.hands.right.wrist;
  const cheek = add(head.p, rot(head.q, [0, -.04, head.halfM[2] + .02]));
  for (let i = 1; i <= 18; i++) {
    pose = { p: lerp3(home.p, cheek, Math.min(i, 8, 18 - i) / 8), q: home.q };
    step();
  }
  pose = undefined;
  expect(w.shop.temper.Vince, report()).toBe(2);
  id = grip === "stock" ? "glass.You" : uid;
  side = "left";
  const down = graspPose(side, config, tablePort.shape(w, id)!);
  act({ do: "take", hand: side, thing: id }, { do: "wait", seconds: .3 });
  expect(w.hands[side].holds, report()).toBe(id);
  const start = w.hands[side].wrist;
  const move = (a: Pose, b: Pose, ticks: number) => {
    for (let i = 1; i <= ticks; i++) {
      pose = { p: lerp3(a.p, b.p, i / ticks), q: qSlerp(a.q, b.q, i / ticks) };
      step();
    }
  };
  const mid = w.men.Vince.headDrawn!.p;
  let over = { p: add(mid, scale(norm(sub(w.hands.head.p, mid)), .25)), q: start.q };
  let tip = { p: over.p, q: qMul(start.q, qAxis(rot(start.q, [0, 0, -1]), 2 * Math.PI / 3)) };
  if (grip !== "away") {
    const outward = norm([w.hands.head.p[0] - mid[0], 0, w.hands.head.p[2] - mid[2]]);
    const center = add(add(mid, scale(outward, .25)), [0, .09, 0]);
    const offset = rot(qConj(start.q), sub(byId(id).p, start.p));
    const q = qMul(qAxis(cross([0,1,0], scale(outward,-1)), 2 * Math.PI / 3), start.q);
    over = { p: wristFor(start.q, offset, center), q: start.q };
    tip = { p: wristFor(q, offset, center), q };
  }
  move(start, over, 40);
  move(over, over, 60);
  move(over, tip, 12);
  move(tip, over, 12);
  if (grip === "away") {
    for (let k = 0; k < 240; k++) step();
    console.log(report());
    expect(spills.length).toBeGreaterThan(0);
    expect(receipt.length).toBeGreaterThan(0);
    for (const r of receipt) expect(r).toMatchObject({ 1: "", 2: 0 });
    expect(hit, report()).toBe(-1);
    expect(drinks()).toEqual([]);
    expect(taken).toEqual([]);
    expect(w.shop.temper.Vince).toBe(2);
    return;
  }
  expect(hit, report()).toBeGreaterThanOrEqual(0);
  move(over, down, 40);
  move(down, down, 8);
  if (grip === "release" || grip === "retake") {
    closed = false;
    wait(() => release >= 0, 20);
    move(down, down, 5);
    expect(w.hands[side].holds).toBeNull();
    if (grip === "retake") {
      const pick = graspPose(side, config, tablePort.shape(w, id)!);
      move(down, pick, 8);
      closed = true;
      wait(() => retake >= 0, 30);
    }
  }
  wait(() => dodge >= 0 || taken.length > 0, 2000);
  for (let k = 0; k < 600; k++) step();
  console.log(report());
  expect(JSON.stringify([w.game.pending, w.game.stepNumber, w.game.view!.potDollars])).toBe(turn);
  expect(drinks().map(e => e.raisedTick)).toEqual([hit]);
  expect(flow.some(t => t >= hit && t < (taken[0]?.[0] ?? dodge))).toBe(true);
  expect(w.sound.events.filter(e => e.id === "liquid.poured").map(e => [e.tick, e.source])).toEqual([[hit, "Vince"]]);
  if (item === "glass") expect(byId(grip === "stock" ? uid : "glass.You").where).toBe("table");
  const answers = n.set.shop.dispatchedEvents().filter(e => e.event === "temper.vince.3").map(e => e.answerTo?.tick);
  if (grip === "continuous") {
    expect(release).toBe(-1);
    expect(taken, report()).toEqual([[expect.any(Number), uid]]);
    expect(dodge).toBe(-1);
    expect(w.shop.kept).toMatchObject([{ id: uid, away: true }]);
    expect(byId(uid).where).toBe("away");
    expect(answers).toEqual([hit]);
  } else {
    if (grip === "stock") expect(release).toBe(-1);
    else {
      expect(release).toBeGreaterThan(hit);
      expect(release).toBeLessThan(dodge);
    }
    if (grip === "retake") {
      expect(retake).toBeGreaterThan(release);
      expect(retake).toBeLessThan(dodge);
    } else expect(retake).toBe(-1);
    expect(dodge).toBeGreaterThan(hit);
    expect(w.hands[side].holds).toBe(grip === "release" ? null : id);
    expect(taken).toEqual([]);
    expect(w.shop.kept ?? []).toEqual([]);
    expect(answers).toEqual([]);
  }
}, 120_000);
