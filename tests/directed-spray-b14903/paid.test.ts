// B14903. One semantic purchase. All takes, movements and pinches below are
// scripted controller inputs through startNight, not use presses or state edits.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Quat, Vec3 } from "../../src/core/world";
import { add, dist, dot, lerp3, qSlerp, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { nozzleOf, streamRead } from "../../src/shop/stream";
import { workingEnd } from "../../src/shop/things";
import { flameAtOf, usePieces } from "../../src/shop/uses";
import { aimedTurn } from "../shop.spray-aim";

function paidNight() {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const e = n.engine, w = e.world;
  const hands = scriptedHands(config, tablePort, e.ctx.random, []);
  const controls = { flick: false, press: false };
  let lead = false, l: Vec3 | undefined, r: Vec3 | undefined, turn: Quat | undefined;
  n.setSource({ name: "scripted", at(t, world) {
    const input = hands.at(t, world);
    if (t === 30) input.presses.push("shop.buy:hairspray");
    if (lead) {
      input.hands.left.pinch = +controls.flick;
      input.hands.right.pinch = +controls.press;
      if (l) input.hands.left.wrist.p = [...l];
      if (r) input.hands.right.wrist.p = [...r];
      if (turn) input.hands.right.wrist.q = [...turn];
    }
    return input;
  } });
  const debits: [string, number][] = [];
  const events = () => n.set.shop.dispatchedEvents().filter(a => a.event.startsWith("use.hairspray.")).map(a => a.event);
  const sounds = () => w.sound.events.filter(a => a.id === "fire.ball" && a.action === "play");
  const served = () => w.things.list.find(t => t.kind === "hairspray" && t.asleep && t.data.bought === t.id);
  let id = "";
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      e.step(1);
      for (const h of w.game.happenings) if (h.kind === "money_spent") debits.push([h.what, h.dollars]);
      if (lead && (w.hands.left.holds !== "lighter" || w.hands.right.holds !== id)) throw Error("lost grip " + w.tick);
    }
  };
  for (let i = 0; i < 2400 && !served(); i++) step(1);
  if (!served()) throw Error("not served");
  id = served()!.id;
  step(120);
  for (const [hand, thing] of [["left", "lighter"], ["right", id]] as const) {
    hands.add([{ do: "take", hand, thing }]);
    step(150);
    expect(w.hands[hand].holds).toBe(thing);
  }
  lead = true;
  step(16);
  const startR = [...w.hands.right.wrist.p] as Vec3, startL = [...w.hands.left.wrist.p] as Vec3;
  const targetR: Vec3 = [.09, config.seat.tableHeightM + .22, .56];
  const targetL: Vec3 = [-.23, config.seat.tableHeightM + .23, .59];
  const initial = [...w.hands.right.wrist.q] as Quat;
  const aim = aimedTurn(w, "right", targetR, "Sal")!;
  for (let i = 1; i <= 75; i++) {
    l = lerp3(startL, targetL, i / 75);
    r = lerp3(startR, targetR, i / 75);
    turn = qSlerp(initial, aim, i / 75);
    step(1);
  }
  step(15);
  const light = () => {
    controls.flick = true; step(8); controls.flick = false; step(30);
    expect(flameAtOf(w)).not.toBeNull();
  };
  const can = () => w.things.list.find(a => a.id === id)!;
  const nozzle = () => nozzleOf(can())!;
  const wick = () => workingEnd(w.things.list.find(a => a.id === "lighter")!)!.at;
  const held = (side: "left" | "right") => w.hands.more[side].thing!.p;
  const gap = () => dist(held("left"), held("right"));
  const move = (left: Vec3, right: Vec3, frames: number) => {
    const a = l!, b = r!;
    for (let i = 1; i <= frames; i++) {
      l = lerp3(a, left, i / frames); r = lerp3(b, right, i / frames); step(1);
    }
  };
  const translate = (delta: Vec3, frames: number) => move(add(l!, delta), add(r!, delta), frames);
  const behind = () => move(add(l!, sub(add(held("right"), [-.065, 0, .094]), held("left"))), r!, 55);
  const front = (side = 0, depth = .071, frames = 60) => {
    const no = nozzle();
    const target = add(add(no.from, scale(no.along, depth)), [side, -.012, 0]);
    move(add(l!, sub(target, wick())), r!, frames);
  };
  const measure = () => {
    const no = nozzle(), delta = sub(wick(), no.from);
    const along = dot(delta, no.along), miss = dist(wick(), add(no.from, scale(no.along, along)));
    return { tick: w.tick, gap: gap(), along, miss, toSal: dist(wick(), w.men.Sal.headDrawn!.p) };
  };
  return { w, controls, step, light, gap, nozzle, can, front, behind, translate, events, sounds, debits, measure };
}

const wet = "use.hairspray.spray.sal", ball = "use.hairspray.fire";
const cost = [["hairspray", 20]];

it("B14897 rear crossing then front distant Sal: one wet, one empty ball, no soot or fine", () => {
  const a = paidNight();
  a.light();
  a.controls.press = true; a.step(25); a.behind(); a.step(65);
  const rear = a.measure();
  expect(rear.gap).toBeLessThan(FLAME_REACH_M);
  expect(rear.along).toBeLessThan(0);
  expect(a.sounds()).toHaveLength(0);
  expect(a.events()).toEqual([wet]);
  a.controls.press = false; a.step(25);
  a.front(); a.step(18);
  const front = a.measure();
  expect(front.gap).toBeLessThan(FLAME_REACH_M);
  expect(front.along).toBeGreaterThan(0);
  expect(streamRead(a.w, a.can()).filter(r => r.inside).map(r => r.man)).toEqual(["Sal"]);
  a.controls.press = true; a.step(65); a.controls.press = false; a.step(16);
  console.log({ rear, front, events: a.events(), debits: a.debits, temper: a.w.shop.temper.Sal });
  expect(a.events()).toEqual([wet, ball]);
  expect(a.sounds()).toHaveLength(1);
  expect(a.w.shop.temper.Sal).toBe(1);
  expect(a.w.shop.marks.Sal.sootUntil).toBeNull();
  expect(a.debits).toEqual(cost);
});

it("cold, outside guard, then offset inside guard; a real flowing crossing converts once", () => {
  const a = paidNight();
  a.front(); a.step(18);
  expect(a.gap()).toBeLessThan(FLAME_REACH_M);
  expect(flameAtOf(a.w)).toBeNull();
  a.controls.press = true; a.step(24); a.controls.press = false; a.step(16);
  expect(a.sounds()).toHaveLength(0);
  a.light();
  a.front(0, .135); a.step(16);
  const outer = a.measure();
  expect(outer.gap).toBeGreaterThan(FLAME_REACH_M);
  a.controls.press = true; a.step(25);
  expect(a.sounds()).toHaveLength(0);
  a.front(-.065, .045); a.step(16);
  const offset = a.measure();
  expect(offset.gap).toBeLessThan(FLAME_REACH_M);
  expect(offset.along).toBeGreaterThan(0);
  expect(offset.miss).toBeGreaterThan(.04);
  expect(a.sounds()).toHaveLength(0);
  a.front(); a.step(20); a.behind(); a.front(); a.step(55);
  console.log({ outer, offset, events: a.events(), debits: a.debits });
  expect(a.events()).toEqual([wet, wet, ball]);
  expect(a.sounds()).toHaveLength(1);
  const tick = a.sounds()[0]!.tick;
  expect(a.w.sound.events.filter(s => s.tick === tick && s.id === "spray.stream" && s.action === "stop")).toHaveLength(1);
  expect(a.w.shop.marks.Sal.sootUntil).toBeNull();
  expect(a.debits).toEqual(cost);
});

it("a close drawn hit names only Sal, moves temper once and cannot follow either wrist", () => {
  const a = paidNight();
  a.light(); a.front(); a.step(18);
  const no = a.nozzle();
  a.translate(sub(sub(a.w.men.Sal.headDrawn!.p, no.from), scale(no.along, .525)), 100);
  a.step(12);
  const near = a.measure();
  const tick = a.w.tick;
  const head = a.w.men.Sal.headDrawn!;
  const pieces = (t: number) => {
    const core: Vec3[] = [];
    usePieces(a.w, t, (name, x, y, z) => {
      if (name === "shop.hairspray.fire.core") core.push([x, y, z]);
    });
    return core;
  };
  a.controls.press = true; a.step(1);
  const before = pieces(tick + 20);
  let clearance = Infinity;
  for (let frame = 0; frame < 42; frame++) {
    usePieces(a.w, tick + frame, (name, x, y, z, width, alpha) => {
      if (alpha > .002 && (name.endsWith("fire.core") || name.includes("fire.lobe.")))
        clearance = Math.min(clearance, dist(head.p, [x, y, z]) - Math.min(...head.halfM) - width / 2);
    });
  }
  a.translate([.14, 0, .12], 19);
  const after = pieces(tick + 20);
  a.step(79);
  console.log({ near, clearance, before, after, events: a.events(), debits: a.debits, temper: a.w.shop.temper.Sal });
  expect(before).toHaveLength(1);
  expect(after).toEqual(before);
  expect(clearance).toBeLessThan(0);
  expect(a.events()).toEqual([ball, ball + ".sal"]);
  expect(a.sounds()).toHaveLength(1);
  expect(a.w.shop.marks.Sal.sootUntil).toBeGreaterThan(tick);
  expect(a.w.shop.marks.Vince.sootUntil).toBeNull();
  expect(a.w.shop.marks.Donnie.sootUntil).toBeNull();
  expect(a.w.shop.temper.Sal).toBe(1);
  expect(a.debits).toEqual(cost);
});
