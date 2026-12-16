// The player's right hand closes on the actual chain, pulls it, leaves and
// comes back open. Neither a poker move nor a row of speech is injected.
import { Vector3, type Object3D } from "three";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs, type Vec3, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { sub } from "../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { coverOf, gestureAt, stepGesture } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { lampPlaces } from "../src/scenes/room/room";
import { seatSal } from "../src/scenes/sal/built/man";
import { boneNumbers, joinFromDisk } from "../src/scenes/sal/built/testing";
import { cardsAt, fanUpOf, handOf, salLaysCardsDown } from "../src/scenes/table/cards";
import { LINE } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const point = (o: Object3D) => o.getWorldPosition(new Vector3());
const backAt = 1500;
const id = "E5.04";

function lampNight(pull: boolean, preset: "night.later" | "hand.before-draw" = "night.later") {
  const n = startNight({ preset, seed: 1987, byHands: true, autoplay: false });
  const base = n.engine.world.tick;
  const [x, y, z] = lampPlaces(n.engine.world.room).handle;
  const rest: Vec3 = [x + 0.25, y - 0.3, z + 0.3];
  const grip: Vec3 = [x + 0.02, y - 0.03, z + 0.09];
  const low: Vec3 = [grip[0], grip[1] - 0.06, grip[2]];
  const move = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i]! - v) * t) as Vec3;
  n.setSource(controllerHands(at => {
    const t = at - base;
    let p = rest;
    if (pull && t < 142) {
      if (t < 40) p = move(rest, grip, (t + 1) / 40);
      else if (t < 52) p = grip;
      else if (t < 72) p = move(grip, low, (t - 51) / 20);
      else if (t < 112) p = low;
      else p = move(low, rest, (t - 111) / 30);
    }
    const j = t - backAt;
    if (j >= 0 && j < 100) p = move(rest, grip, Math.min(1, (j + 1) / 40, (99 - j) / 40));
    return {
      head: { p: [x, y - 0.25, z + 0.45], q: [0, 0, 0, 1] },
      left: { grip: { p: sub([x - 0.25, rest[1], rest[2]], GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 },
      right: { grip: { p: sub(p, GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: Number(pull && t >= 40 && t < 82), squeeze: 0 },
    };
  }, stillInputs(0, config)));
  return n.engine;
}

const money = (w: World) => ({
  table: [...seats.map(seat => worthOf(moneyOf(w.things, seat))), worthOf(potOf(w.things))],
  game: [...seats.map(seat => w.game.view!.seats[seat].stacks), w.game.view!.potStacks],
  pot: potOf(w.things).map(t => [t.id, t.owner, t.heldBy, ...t.p, ...t.q]),
});

test("reaching an unpulled chain alone earns neither the warning nor the cover", () => {
  const e = lampNight(false), w = e.world;
  const heard: string[] = [];
  for (let t = 0; t < backAt + 260; ++t) {
    e.step(1);
    for (const row of w.game.happenings as GameEvent[]) if (row.kind === "thing_done") heard.push(row.name);
    expect(w.talk.started.some(l => l.lineId === id)).toBe(false);
    expect(w.men.Sal.gesture?.id).not.toBe(id);
  }
  expect(heard).toEqual(["lamp.reach"]);
  expect(w.room.lamp.pulls).toBe(0);
}, 60_000);

test.each([
  ["rough", "night.later"], ["film", "night.later"],
  ["rough", "hand.before-draw"], ["film", "hand.before-draw"],
] as const)("%s %s: both arms guard the live pot for the warning, then withdraw without a transfer", async (tier, preset) => {
  const actor = await joinFromDisk(tier);
  seatSal(actor, config);
  try {
    const e = lampNight(true, preset), w = e.world;
    const returnAt = w.tick + backAt;
    const dealt = preset === "hand.before-draw";
    const hand = () => handOf(w.things, "Sal").map(c => [c.id, c.owner, c.data.slot, c.data.index]);
    let cards: ReturnType<typeof hand> | undefined;
    let laid = 0, returning = 0, lowering = 0, leftStarts = -1;
    const hands = (["R", "L"] as const).map(side => ({
      wrist: actor.bones.find(b => b.name === "hand_" + side)!,
      fingertip: actor.bones.find(b => b.name === "index_3_" + side)!,
      side,
    }));
    const heard: [string, number][] = [], spoken: [string, number][] = [];
    let then: Vector3[] | undefined, before: ReturnType<typeof money> | undefined;
    let first = -1, contact = 0, worst = 0, miss = 0, worstAt = -1;
    let seek: { frame: World; bones: number[] } | undefined;
    const steps = new Set<number>();
    for (let t = 0; t < backAt + 230; ++t) {
      e.step(1);
      for (const row of w.game.happenings as GameEvent[]) if (row.kind === "thing_done") heard.push([row.name, w.tick]);
      for (const l of w.talk.started) if (l.lineId === id) spoken.push([l.speaker, w.tick]);
      if (w.tick < returnAt) continue;
      const now = money(w);
      before ??= now;
      expect(now.game).toEqual(now.table);
      expect(now).toEqual(before);
      if (dealt) {
        const fan = cardsAt(w.things, "fan", "Sal"), row = cardsAt(w.things, "row", "Sal");
        if (!cards) {
          expect(fan).toHaveLength(5);
          expect(fan.every(c => fanUpOf(c) === 1)).toBe(true);
          cards = hand();
        }
        expect(hand()).toEqual(cards);
        expect(w.men.Sal.cards).toBe("held");
        expect(fan.length + row.length).toBe(5);
        if (row.length) {
          expect(row).toHaveLength(5);
          expect(row.every(c => !c.data.faceUp && c.heldBy == null)).toBe(true);
          if (row.every(c => fanUpOf(c) === 0)) ++laid;
          else ++lowering;
        } else if (laid && fan.some(c => fanUpOf(c) < 1)) ++returning;
      }
      if (first >= 0 && w.tick > first + 31 * k) continue;
      const order = actor.drawAt(w, w.tick).order;
      const wrists = hands.map(h => point(h.wrist));
      if (then) for (const [i, wr] of wrists.entries()) {
        const gap = wr.distanceTo(then[i]!);
        if (gap > worst) { worst = gap; worstAt = w.tick; }
      }
      then = wrists;
      const g = gestureAt(w.men.Sal, w.tick, k);
      const pose = linePoseAt(w, "Sal", w.tick, k);
      if (g?.id !== id) {
        expect(pose?.id).not.toBe(id);
        continue;
      }
      if (first < 0) first = w.tick;
      steps.add(g.step);
      if (g.share === 0) continue;
      expect(order).toContain("line");
      expect(pose?.id).toBe(id);
      if (dealt && pose?.L) {
        if (leftStarts === -1) leftStarts = g.step;
        const row = cardsAt(w.things, "row", "Sal");
        expect(row).toHaveLength(5);
        expect(row.every(c => fanUpOf(c) === 0)).toBe(true);
      }
      if (!dealt || g.share === 1) expect(pose?.L).toBeDefined();
      if (g.share < 1) continue;
      ++contact;
      const top = Math.max(...potOf(w.things).map(t => t.p[1] + halfOf(t)));
      for (const h of hands) {
        const tip = point(h.fingertip);
        const aim = pose![h.side]!.at;
        miss = Math.max(miss, tip.distanceTo(new Vector3(...aim)));
        expect(Math.hypot(tip.x, tip.z)).toBeLessThan(LINE.potDiscRadius);
        expect(tip.x * (h.side === "R" ? -1 : 1)).toBeGreaterThan(0.025);
        expect(tip.y - top).toBeGreaterThan(0.025);
        expect(tip.y - top).toBeLessThan(0.14);
      }
      seek ??= { frame: JSON.parse(JSON.stringify(w)) as World, bones: boneNumbers(actor) };
    }
    console.log("MEASURED", tier, preset, { heard, spoken, first, steps: steps.size, contact, laid, lowering, returning, leftStarts,
      worstMm: worst * 1000, worstAt, missMm: miss * 1000, stacks: before?.game });
    expect(heard.map(([name]) => name)).toEqual(["lamp.reach", "lamp.out", "lamp.reach"]);
    expect(spoken).toEqual([["Sal", heard[2]![1]]]);
    expect(w.room.lamp.pulls).toBe(1);
    expect(w.room.lamp.chainHeldBy).toBeNull();
    expect(w.room.lamp.on).toBe(false);
    expect(before!.pot.length).toBeGreaterThan(0);
    expect(first - spoken[0]![1]).toBeGreaterThanOrEqual(0);
    expect(first - spoken[0]![1]).toBeLessThanOrEqual(k);
    expect([...steps]).toEqual(Array.from({ length: 30 }, (_, i) => i));
    expect(contact).toBeGreaterThanOrEqual(4 * k);
    expect(miss).toBeLessThan(0.012);
    expect(worst).toBeLessThanOrEqual(0.06);
    expect(w.men.Sal.gesture?.id).not.toBe(id);
    if (dealt) {
      expect(lowering).toBeGreaterThan(0);
      expect(laid).toBeGreaterThanOrEqual(contact);
      expect(leftStarts).toBeGreaterThan(0);
      expect(returning).toBeGreaterThan(0);
      const restored = cardsAt(w.things, "fan", "Sal");
      expect(restored).toHaveLength(5);
      expect(restored.every(c => fanUpOf(c) === 1)).toBe(true);
      expect(hand()).toEqual(cards);
    }
    actor.drawAt(seek!.frame, seek!.frame.tick);
    expect(boneNumbers(actor)).toEqual(seek!.bones);
  } finally { actor.dispose(); }
}, 90_000);

test("neither a moving pot, a busy hand nor a carried glass is taken for this warning", () => {
  const e = lampNight(true), w = e.world;
  e.step(backAt + 68);
  const s = w.men.Sal;
  expect(gestureAt(s, w.tick, k)?.id).toBe(id);
  const pot = potOf(w.things);
  expect(pot.length).toBeGreaterThan(1);
  const top = coverOf(w.things)!.top;
  const high = pot[0]!;
  high.p[1] += 0.05;
  expect(coverOf(w.things)!.top).toBeCloseTo(top + 0.05, 6);
  high.heldBy = "left";
  expect(coverOf(w.things)!.top).toBeCloseTo(top, 6);
  high.heldBy = null;
  high.v[2] = 0.4;
  expect(coverOf(w.things)!.top).toBeCloseTo(top, 6);
  for (const t of pot) t.data.path = true;
  expect(linePoseAt(w, "Sal", w.tick, k)).toBeNull();
  for (const t of pot) delete t.data.path;
  for (const action of ["serve", "sip", "deal", "ante", "call", "push the pot"]) {
    s.action = action;
    expect(linePoseAt(w, "Sal", w.tick, k)).toBeNull();
  }
  s.action = "idle";
  s.carried = [{ hand: "L", what: "glass", from: [0.1, 0.9, 0] }];
  expect(linePoseAt(w, "Sal", w.tick, k)).toBeNull();
  stepGesture(w, "Sal", w.tick, k);
  expect(s.gesture?.done).toBe(true);
  expect(salLaysCardsDown(s, w.tick)).toBe(false);
}, 60_000);
