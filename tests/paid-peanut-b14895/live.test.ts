// Kit 13 §§5–6, addendum 001 §4 C6. No assigned holds, velocities, hits,
// orders, shop actions or temper. The only inputs are head, wrists and fingers.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, ThingHappening, Vec3 } from "../../src/core/world";
import { add, dist, lerp3, scale, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { peanutsLeft } from "../../src/scenes/table/peanut";
import { gripPointOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function trial(mode: "single" | "overlap" | "miss") {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const planner = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let wrist: Pose | undefined, closed = false;
  n.setSource({ name: planner.name, at(t, world) {
    const input = planner.at(t, world);
    if (input.presses.length || input.hands.right.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("not fingers alone");
    if (wrist) {
      const h = input.hands.right;
      h.wrist = wrist;
      h.pinch = closed ? 1 : 0;
      h.curl = closed ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
      h.joints = jointsOf("right", wrist, h.pinch, h.curl);
    }
    return input;
  } });
  const sale: unknown[] = [], shifts: unknown[] = [], flight: unknown[] = [], game: unknown[] = [];
  const rows: (ThingHappening & { tick: number })[] = [], replies: unknown[] = [], lines: unknown[] = [];
  const acts = new Set<string>();
  const byId = (id: string) => w.things.list.find(t => t.id === id)!;
  const held = () => w.hands.right.holds, more = () => w.hands.more.right;
  let id = "", last: string | null = null, launch = -1, hit = -1, returned = -1, nearest = Infinity;
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      engine.step(1);
      if (!w.hands.right.tracked || w.hands.autoplay) throw Error("lost player input");
      if (held() !== last) {
        last = held();
        shifts.push([tick, last, more().lastHeld, more().letGoAt, more().grabbedAt]);
      }
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") sale.push([e.what, e.dollars, e.to]);
        if (e.kind === "thing_done" && e.name === "hands.peanut.donnie") game.push([e.tick, e.happenedTick]);
      }
      if (launch < 0) continue;
      const nut = byId(id);
      if (hit < 0 && tick - launch < 50) flight.push([tick, ...nut.p, ...nut.v]);
      for (const row of w.things.happened) if (row.id === id) {
        rows.push({ ...row, tick });
        if (row.what === "hit" && row.on === "Donnie" && hit < 0) hit = tick;
      }
      for (const r of w.shop.peanutReplies ?? []) replies.push({ ...r });
      for (const a of w.things.peanutActs ?? []) if (a.man === "Donnie") {
        acts.add(a.id + ":" + a.since);
        if (a.released && returned < 0) returned = tick;
      }
      if (returned >= 0 && nut.where === "air") nearest = Math.min(nearest, dist(nut.p, w.hands.head.p));
      for (const l of w.talk.started) if (l.momentId === "C6.m04") lines.push([l.lineId, l.setOffTick]);
    }
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  for (let i = 0; i < 2000 && w.game.pending?.what !== "ante"; i++) step();
  planner.add([tap("open"), tap({ category: "Buy it again" }), tap({ item: "peanuts" }), tap("buy"), tap("back")]);
  for (let i = 0; i < 4000 && (!planner.idle() || !w.shop.bought.length || !byId(w.shop.bought[0].uid)?.asleep); i++) step();
  expect(planner.skipped).toEqual([]);
  expect(sale).toEqual([["peanuts", 10, "house"]]);
  expect(w.shop.bought).toMatchObject([{ item: "peanuts", uid: "bought.1" }]);
  const bowl = byId(w.shop.bought[0].uid);
  expect(bowl).toMatchObject({ kind: "peanut_bowl", where: "table", data: { bought: bowl.id } });
  const full = config.shop.peanutsPerBowl;
  expect(peanutsLeft(bowl)).toBe(full);
  wrist = structuredClone(w.hands.right.wrist);
  const move = (to: Vec3, count: number) => {
    const { p, q } = wrist!;
    for (let i = 1; i <= count; i++) {
      wrist = { p: lerp3(p, to, i / count), q };
      step();
    }
  };
  const pick = add(sub(wrist.p, gripPointOf(wrist)), add(bowl.p, [0,.02,0]));
  move(add(pick, [0,.15,0]), 40);
  move(pick, 15);
  closed = true;
  step(22);
  console.log("purchase", JSON.stringify({ mode, sale, bowl: [bowl.id, bowl.p, peanutsLeft(bowl)], shifts,
    grip: gripPointOf(w.hands.right.wrist), nuts: w.things.list.filter(t => t.kind === "peanut").map(t => [t.id,t.p,t.data]) }));
  expect(peanutsLeft(bowl)).toBe(full - 1);
  id = held()!;
  const nut = byId(id);
  expect(nut).toMatchObject({ kind: "peanut", heldBy: "right", owner: "You", data: { from: bowl.id } });
  const made = nut.data.madeAt;
  expect(made).toBeLessThanOrEqual(more().grabbedAt);
  move(add(pick, [0,.16,0]), 15);
  // Four ticks of continuous wrist movement; the hand opens on the last.
  const end: Vec3 = [.08, 1.13, .46], duration = .54;
  const aim: Vec3 = mode === "miss" ? [.06, .85, .18] : w.men.Donnie.headDrawn!.p;
  const velocity = add(scale(sub(aim, end), 1 / duration), [0, 9.81 * duration / 2, 0]);
  const delta = scale(velocity, 1 / config.clock.tickHz);
  const start = add(wrist.p, sub(sub(end, scale(delta, 3)), nut.p));
  move(start, 32);
  step(8);
  expect(held()).toBe(id);
  expect(w.shop.temper.Donnie).toBe(0);
  move(add(start, scale(delta, 3)), 3);
  launch = w.tick;
  closed = false;
  move(add(start, scale(delta, 4)), 1);
  expect([held(), more().lastHeld, more().letGoAt, nut.where]).toEqual([null, id, launch, "air"]);
  move(pick, 13);
  closed = mode !== "single";
  step(6);
  const second = held();
  move(add(pick, [0,.045,0]), 3);
  step(4);
  const drop = w.tick, stillFlying = nut.where === "air";
  closed = false;
  step();
  const latest = [more().lastHeld, more().letGoAt];
  move(add(pick, [0,.16,0]), 18);
  step(450);
  const heard = n.set.shop.heardByHands().filter(e => e.by === "throw");
  const events = n.set.shop.dispatchedEvents().filter(e => e.event.startsWith("hands.peanut."));
  const sounds = w.sound.events.filter(s => s.tick >= launch && s.id.startsWith("peanut.") && s.action === "play");
  console.log("flight", JSON.stringify({ mode, id, made, shifts, launch, aim, drop, second, stillFlying, latest, hit, rows,
    replies, acts: [...acts], returned, nearest, heard, events, game, lines, sounds: sounds.map(s => [s.tick,s.id,s.at]),
    temper: w.shop.temper.Donnie, flight }));
  expect(peanutsLeft(bowl)).toBe(full - (mode === "single" ? 1 : 2));
  if (mode !== "single") {
    expect(second).not.toBe(id);
    expect(byId(second!)).toMatchObject({ kind: "peanut", data: { from: bowl.id } });
    expect(latest).toEqual([second, drop]);
    expect(stillFlying).toBe(true);
  }
  if (mode === "miss") {
    expect(hit).toBe(-1);
    expect([heard, events, replies, game, lines, [...acts]]).toEqual([[], [], [], [], [], []]);
    expect(w.shop.temper.Donnie).toBe(0);
    return flight;
  }
  expect(hit).toBeGreaterThan(drop);
  expect(heard).toEqual([{ tick: hit, by: "throw", what: "throw_peanut.Donnie" }]);
  expect(events).toMatchObject([{ event: "hands.peanut.donnie", raisedTick: hit }]);
  expect(game).toEqual([[hit + 1, hit]]);
  expect(w.shop.temper.Donnie).toBe(1);
  expect(replies).toEqual([{ man: "Donnie", thing: id, tick: hit }]);
  expect(acts).toEqual(new Set([id + ":" + (hit + 2)]));
  expect(returned).toBeGreaterThan(hit);
  expect(nearest).toBeGreaterThan(.3);
  const landing = rows.find(r => r.tick > returned && r.what === "landed" && r.on === "felt")!;
  expect(landing).toBeDefined();
  expect(sounds.filter(s => s.tick >= returned && s.id === "peanut.land").map(s => [s.tick, s.at]))
    .toEqual([[landing.tick, landing.at]]);
  expect(lines.some(l => Array.isArray(l) && l[1] === hit)).toBe(true);
  return flight;
}

it("same paid nut, same real hit and same C6 return despite the second release", () => {
  const baseline = trial("single");
  expect(trial("overlap")).toEqual(baseline);
}, 120_000);

it("dropping another paid nut cannot manufacture a hit", () => { trial("miss"); }, 120_000);
