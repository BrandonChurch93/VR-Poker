// §6, addendum 001 §5 rules 7–8. An old response belongs to the hold
// that caused it. Compare the same paid tank and turn, with no second use.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Pose, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, lerp3, qSlerp, rot } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { KEPT } from "../../src/shop/kept";
import { readTheList } from "../../src/sound/testing/listread";
import { aimedTurn } from "../shop.spray-aim";

beforeAll(async () => { await readTheList(); });

it.each(["continuous", "release", "retake"])("Vince's deferred answer: %s", mode => {
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let side: HandSide = "right", pose: Pose | undefined, squeeze = true, trigger = false, fist = false;
  n.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("expected fingers only");
    if (pose) {
      const h = input.hands[side];
      h.wrist = pose;
      h.pinch = trigger ? 1 : 0;
      h.curl = squeeze ? [1, fist || trigger ? 1 : .08, 1, 1, 1] : [0, 0, 0, 0, 0];
      h.joints = jointsOf(side, pose, h.pinch, h.curl);
    }
    return input;
  } });
  const state = () => {
    const v = w.game.view!;
    return JSON.stringify([w.game.stepNumber, w.game.pending, v.handNumber, v.stage, v.turn, v.toCallStacks,
      v.potDollars, potOf(w.things).map(t => t.id).sort(),
      Object.values(v.seats).map(s => [s.name, s.dollars, s.cards, worthOf(moneyOf(w.things, s.name))]),
      w.things.list.filter(t => t.kind === "card").map(t => [t.id, t.owner, t.data.rank, t.data.suit, t.data.slot])]);
  };
  const events: GameEvent[] = [], taken: [number, string][] = [], h2: number[] = [];
  const replies = () => shop.dispatchedEvents().filter(e => e.event === "temper.vince.3");
  const blast = "use.extinguisher.blast.vince";
  const hits = () => shop.dispatchedEvents().filter(e => e.event === blast);
  let guard = "", uid = "", released = -1, retaken = -1, away = -1, dodge = -1;
  let speaking = -1, lastWord = -1;
  const info = () => JSON.stringify({ mode, uid, tick: w.tick, held: w.hands[side].holds, released, retaken,
    speaking, lastWord, taken, away, dodge, h2, hits: hits().map(h => h.raisedTick), replies: replies().map(e => [e.raisedTick, e.answerTo]),
    seen: shop.heardByHands().map(e => e.what), pending: w.game.pending });
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    events.push(...w.game.happenings);
    if (!guard) return;
    if (state() !== guard) throw Error("poker changed " + info());
    for (const id of w.shop.taken ?? []) taken.push([tick, id]);
    if (w.shop.vinceDodging && dodge < 0) dodge = tick;
    for (const l of w.talk.started) if (l.momentId === "H2.m04") h2.push(tick);
    const own = w.talk.speaking.find(l => l.momentId === "G4.m15" && l.speaker === "Vince");
    if (own) {
      if (own.setOffTick !== hits()[0]?.raisedTick) throw Error("wrong incident " + info());
      if (speaking < 0) speaking = tick;
      lastWord = tick;
    }
    const tank = w.things.list.find(t => t.id === uid)!;
    if (tank.where === "away" && away < 0) away = tick;
    if (!hits().length || taken.length) return;
    if (released < 0 && w.hands[side].holds === null && tank.heldBy === null) released = tick;
    if (released >= 0 && retaken < 0 && tank.heldBy === side && w.hands[side].holds === uid) retaken = tick;
  };
  const wait = (done: () => boolean, limit = 6000) => {
    for (let i = 0; i < limit && !done(); i++) step();
    expect(done(), info()).toBe(true);
  };
  const act = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  act(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  uid = w.shop.bought[0].uid;
  const tank = w.things.list.find(t => t.id === uid)!;
  expect(tank).toMatchObject({ kind: "extinguisher", data: { bought: uid } });
  act(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
    potOf(w.things).every(t => t.asleep) && tank.asleep);
  expect(w.game.view!.stage).toBe("before_draw");
  guard = state();

  // A fast fist counts two steps. Save Vince's first frost line for
  // step three, so there really is an answer waiting when the grip opens.
  const head = w.men.Vince.headDrawn!, home = w.hands.right.wrist;
  const cheek = add(head.p, rot(head.q, [0, -.04, head.halfM[2] + .02]));
  fist = true;
  for (let i = 1; i <= 18; i++) {
    pose = { p: lerp3(home.p, cheek, Math.min(i, 8, 18 - i) / 8), q: home.q };
    step();
  }
  fist = false;
  pose = undefined;
  expect(w.shop.temper.Vince, info()).toBe(2);
  expect(shop.heardByHands().filter(e => e.what === "fist.Vince")).toHaveLength(1);
  side = tank.p[0] < 0 ? "left" : "right";
  const down = graspPose(side, config, tablePort.shape(w, uid)!);
  act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .3 }, { do: "squeeze", hand: side });
  expect(w.hands[side].holds, info()).toBe(uid);
  const start = w.hands[side].wrist;
  const raised: Vec3 = [side === "left" ? -.12 : .16, 1.2, .57];
  for (let i = 1; i <= 40; i++) {
    pose = { p: lerp3(start.p, raised, i / 40), q: qSlerp(start.q, aimedTurn(w, side, raised, "Vince")!, i / 40) };
    step();
  }
  trigger = true;
  wait(() => hits().length > 0, 30);
  trigger = false;
  expect(w.shop.temper.Vince).toBe(3);
  expect(tank.heldBy).toBe(side);
  // Lower it upright to the same spot it came from before opening the
  // fingers. This is a fresh pickup, not a catch of a falling tank.
  const high = pose!;
  for (let i = 1; i <= 40; i++) {
    pose = { p: lerp3(high.p, down.p, i / 40), q: qSlerp(high.q, down.q, i / 40) };
    step();
  }
  wait(() => speaking >= 0, 2000);
  expect(taken).toEqual([]);
  if (mode !== "continuous") {
    squeeze = false;
    wait(() => released >= 0, 20);
    for (let i = 0; i < 4; i++) step();
    expect(w.hands[side].holds).toBeNull();
    expect(tank.heldBy).toBeNull();
    if (mode === "retake") {
      const pick = graspPose(side, config, tablePort.shape(w, uid)!);
      console.log("pickup", JSON.stringify({ where: tank.where, at: tank.p, down: down.p, pick: pick.p, wrist: w.hands[side].wrist.p }));
      for (let i = 1; i <= 8; i++) {
        pose = { p: lerp3(down.p, pick.p, i / 8), q: qSlerp(down.q, pick.q, i / 8) };
        step();
      }
      squeeze = true;
      wait(() => retaken >= 0, 30);
    }
  }
  wait(() => dodge >= 0 || taken.length > 0, 2000);
  // Allow a physical catch and any H2 answer, without assuming a line duration.
  for (let i = 0; i < 600; i++) step();
  console.log("deferred", info());
  expect(w.things.list.filter(t => t.data.bought === uid)).toEqual([tank]);
  expect(events.filter(e => e.kind === "money_spent")).toEqual([expect.objectContaining({ what: "extinguisher", dollars: 40 })]);
  expect(hits()).toHaveLength(1);
  expect(shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what))
    .toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.release"]);
  if (mode === "continuous") {
    expect(released).toBe(-1);
    expect(taken).toEqual([[expect.any(Number), uid]]);
    const when = taken[0][0];
    expect(when).toBeGreaterThan(lastWord);
    expect(away).toBe(when + 1);
    expect(w.shop.kept).toMatchObject([{ id: uid, since: when, away: true }]);
    expect(replies().map(e => [e.raisedTick, e.answerTo])).toEqual([[when + KEPT.catchTicks, { event: blast, tick: hits()[0].raisedTick }]]);
    expect(h2).toHaveLength(1);
    expect(dodge).toBe(-1);
  } else {
    expect(released).toBeGreaterThanOrEqual(speaking);
    expect(released).toBeLessThan(lastWord);
    if (mode === "retake") {
      expect(retaken).toBeGreaterThan(released);
      expect(retaken).toBeLessThan(lastWord);
    } else expect(retaken).toBe(-1);
    expect(taken, info()).toEqual([]);
    expect(away).toBe(-1);
    expect(dodge).toBeGreaterThan(lastWord);
    expect(replies()).toEqual([]);
    expect(h2).toEqual([]);
    expect(w.hands[side].holds).toBe(mode === "retake" ? uid : null);
  }
});
