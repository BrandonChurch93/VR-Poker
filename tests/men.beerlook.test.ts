import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { noTurn, stillInputs, type HandSide, type SpokenLine, type System, type Vec3 } from "../src/core/world";
import { pinchPointLocal } from "../src/hands/skeleton";
import { reactionLook } from "../src/scenes/men/lineacts";
import { BEER, HAND, beersLeft, capPointOf, hold, kindOf, makeThing } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

it("Vince watches the actual struggle, follows a lifted bottle, leaves off on a break and answers only once", async () => {
  await readTheList();
  const systems = makeSystems({ playerByHands: true }).systems;
  let x = -0.25, shut = false, id = "";
  const grip = (p: Vec3) => ({
    p: p.map((v, i) => v - HAND.gripOffset[i]) as Vec3, q: noTurn(),
  });
  // Supply only wrist poses. The real table owns capTicks and the event,
  // and the game and the talk decide if and when to play the line.
  const hands: System = { name: "test.holdBeer", slot: "hands", init() {}, step(w) {
    if (!id) return;
    const b = w.things.list.find(t => t.id === id)!;
    const { right, left } = w.hands;
    right.wrist = grip([x, 1.02, 0.64]);
    right.holds = id;
    right.pinch = 1;
    const p = capPointOf(b);
    left.wrist = grip(shut ? p : [p[0] - 0.29, p[1], p[2]]);
    left.holds = null;
    left.pinch = shut ? 1 : 0;
  } };
  const e = createEngine({ mode: "capture", seed: 1987, systems: [...systems, hands],
    before(w) { w.talk.memory.nightsPlayed = 1; },
    source: { name: "scripted", at: t => stillInputs(t, config) } });
  e.step(600);
  const w = e.world, v = w.men.Vince;
  const b = makeThing(w.things, "beer_bottle", [x, 1.02, 0.64], { owner: "You", data: { sealed: true, fill: 1 } });
  id = b.id;
  hold(w.things, id, "right", grip(b.p));
  e.step(12);
  expect(v.lookAt).not.toBe("beer-cap");
  shut = true;
  e.step(36);
  expect(v.lookAt).toBe("beer-cap");
  const at = [...v.lookPoint];
  x += 0.14;
  e.step(30);
  expect(v.lookAt).toBe("beer-cap");
  expect(v.lookPoint[0] - at[0]).toBeGreaterThan(0.10);
  expect(reactionLook(w, "Donnie", w.tick)).toBeNull();
  shut = false;
  e.step(16);
  expect(v.lookAt).not.toBe("beer-cap");
  expect(b.data.capTicks).toBeUndefined();
  shut = true;
  const begin = w.tick, goal = Math.round(BEER.struggleSeconds * config.clock.tickHz);
  const events: number[] = [], said: number[] = [];
  let watches = 0, after = 0;
  for (let i = 0; i < goal + 960; i++) {
    e.step(1);
    if (v.lookAt === "beer-cap") {
      if (i < goal) watches++;
      else if (i > goal + 8) after++;
    }
    if (w.things.happened.some(h => h.cue === "beer.struggle")) events.push(w.tick);
    if (w.talk.started.some(l => l.lineId === "C4.04")) said.push(w.tick);
  }
  console.log("MEASURED cap", { begin, goal, watches, after, events, said });
  expect(events).toEqual([begin + goal]);
  expect(watches).toBeGreaterThan(goal / 2);
  expect(after).toBe(0);
  expect(said).toHaveLength(1);
  expect(said[0]).toBeGreaterThanOrEqual(events[0]);
}, 60_000);

it("C4.04: take one beer from the case by pinch, break contact, then try the cap for four continuous seconds", async () => {
  await readTheList();
  const hz = config.clock.tickHz;
  const wrist: Record<HandSide, Vec3> = { left: [-0.30, 1.12, 0.76], right: [0.30, 1.12, 0.76] };
  const pinch = { left: 0, right: 0 };
  // No injected object, hold, contact, activity, game press or line. Only the
  // returning player's tracked inputs go into the same systems as the page.
  const e = createEngine({
    mode: "capture", seed: 1987, systems: makeSystems({ playerByHands: true }).systems,
    before(w) { w.talk.memory.nightsPlayed = 1; },
    source: { name: "scripted", at(tick) {
      const input = stillInputs(tick, config);
      for (const side of ["left", "right"] as const) {
        input.hands[side] = {
          tracked: true, wrist: { p: [...wrist[side]], q: noTurn() },
          pinch: pinch[side], curl: [0, 0, 0, 0, 0], joints: null,
        };
      }
      return input;
    } },
  });
  const w = e.world;
  const physical: { at: number; id: string }[] = [], heard: number[] = [], said: SpokenLine[] = [];
  const speaking: number[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const at = w.tick;
      e.step(1);
      for (const h of w.things.happened) {
        if (h.cue === "beer.struggle") physical.push({ at, id: h.id });
        expect(h.cue).not.toBe("beer.pop");
      }
      for (const h of w.game.happenings) {
        if (h.kind === "thing_done" && h.name === "beer.struggle") heard.push(h.happenedTick ?? h.tick);
      }
      for (const line of w.talk.started) if (line.lineId === "C4.04") said.push({ ...line });
      for (const line of w.talk.speaking) if (line.lineId === "C4.04") speaking.push(at);
    }
  };
  const reach = (side: HandSide, point: Vec3) => {
    const off = pinchPointLocal(side);
    const from = wrist[side];
    const delta = point.map((v, i) => v - off[i] - from[i]);
    const ticks = Math.max(1, Math.ceil(Math.hypot(...delta) * hz / 1.2));
    for (let i = 1; i <= ticks; i++) {
      wrist[side] = from.map((v, axis) => v + delta[axis] * i / ticks) as Vec3;
      step(1);
    }
    step(10);
  };
  step(10 * hz);
  const crate = w.things.list.find(t => t.kind === "beer_case")!;
  const top: Vec3 = [crate.p[0], crate.p[1] + (kindOf("beer_case").size[1] + BEER.overM) / 2, crate.p[2]];
  const before = beersLeft(w.things);
  reach("left", [top[0], top[1] + 0.2, top[2]]);
  reach("left", top);
  pinch.left = 1;
  step(6);
  const beer = w.things.list.find(t => t.id === w.hands.left.holds)!;
  expect(beer).toMatchObject({ kind: "beer_bottle", heldBy: "left", data: { sealed: true, from: crate.id } });
  expect(beersLeft(w.things)).toBe(before - 1);
  reach("left", [top[0], top[1] + 0.25, top[2]]);
  reach("left", [-0.10, 1.04, 0.57]);
  reach("right", capPointOf(beer));
  pinch.right = 1;
  step(2 * hz);
  expect(beer.data.capTicks).toBe(2 * hz);
  pinch.right = 0;
  step(12);
  expect(beer.data.capTicks).toBeUndefined();
  pinch.right = 1;
  const start = w.tick;
  step(4 * hz - 1);
  expect(physical).toEqual([]);
  expect(heard).toEqual([]);
  expect(said).toEqual([]);
  step(1);
  const due = start + 4 * hz - 1;
  expect(physical).toEqual([{ at: due, id: beer.id }]);
  step(8 * hz);
  expect(physical).toHaveLength(1);
  expect(heard).toEqual([due]);
  expect(said).toMatchObject([{ speaker: "Vince", momentId: "C4.m02", what: "line", setOffTick: due }]);
  expect(said[0].startTick).toBeGreaterThanOrEqual(due);
  expect(said[0].endTick).toBeLessThan(w.tick);
  const { startTick, endTick } = said[0];
  expect(speaking).toEqual(Array.from({ length: endTick - startTick }, (_, i) => startTick + i));
  expect(beer).toMatchObject({ heldBy: "left", data: { sealed: true, fill: 1 } });
  expect(w.hands.right.holds).toBeNull();
  console.log("MEASURED tracked case to C4.04", { start, physical, heard, said });
}, 60_000);
