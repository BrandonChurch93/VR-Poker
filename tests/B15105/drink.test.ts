import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (intervene: boolean) => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource(xr);

  const contacts: (ThingHappening & { tick: number })[] = [];
  const debits: number[] = [];
  let arm = 0, maxLean = 0;
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "money_spent") debits.push(e.dollars);
      for (const h of w.things.happened) if (h.id.startsWith("bought.")) contacts.push({ ...h, tick });
      arm = Math.max(arm, dist(wrist.right.p, add(shoulderOf(side, config), lean)));
      maxLean = Math.max(maxLean, Math.hypot(...lean));
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Buy it again", "glass", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
    move(side, at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching).toBe(true);
    move(side, at(0.055), 8);
  }
  const delivery = () => w.things.list.find(t => t.kind === "glass" && t.id.startsWith("bought."));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) step(1);
  expect(w.shop.bought.map(b => b.item)).toEqual(["glass"]);
  const glass = delivery()!;
  expect(glass).toMatchObject({ asleep: true, where: "table", data: { bought: w.shop.bought[0].uid, fill: .5 } });
  const pose = (id:string) => graspPose(side, config, tablePort.shape(w, id)!);
  const g = pose(glass.id);
  console.log("delivery", w.tick, glass.p, g.p, arm);
  move(side, { ...g, p: add(g.p, [0, .12, 0]) }, 40);
  move(side, g, 14);
  step(6);
  squeeze.right = 1; step(26);
  console.log("pickup", w.tick, w.hands.right.holds, glass.p, glass.data.fill, arm);
  expect(w.hands.right.holds).toBe(glass.id);
  move(side, { ...g, p: add(g.p, [0,.18,0]) }, 16);
  const start:Pose = { ...g, p:[.14, .99,.61] };
  move(side,start,30); step(6);
  const before = w.shop.temper.Sal;
  const turn = () => [w.game.stepNumber, w.game.pending?.what, w.game.pending?.actor, w.game.view?.seats.You.stacks];
  const pending = turn();
  const startP = [...glass.p];
  const flight = .62;
  // Four equal moving samples followed by the stationary open sample:
  // glass travel is the full stroke, launch velocity is 3/4 of its speed.
  const stroke = scale(sub([0, .94 + 4.905 * flight * flight, -.61], glass.p), 1/(1+11.25*flight));
  move(side, { ...start, p: add(start.p,stroke) },4);
  const launch = w.tick;
  squeeze.right = 0; step(1);
  console.log("launch", JSON.stringify({launch,startP,stroke,p:glass.p,v:glass.v,where:glass.where,fill:glass.data.fill,arm}));
  expect(w.hands.more.right).toMatchObject({lastHeld:glass.id, letGoAt:launch});
  expect(glass.where).toBe("air");
  const second = pose("glass.You");
  move(side, { ...second,p:add(second.p,[0,.08,0]) }, 13);
  move(side, second, 5); step(2);
  if (intervene) squeeze.right = 1;
  step(6);
  const grip2 = w.hands.right.holds;
  const secondAt = w.tick;
  squeeze.right = 0; step(1);
  const lastHeld = w.hands.more.right.lastHeld;
  step(32);
  const marks = w.shop.marks.Sal.wetUntil;
  const sounds = w.sound.events.filter(s => s.id === "liquid.thrown" && s.action === "play").map(s=>s.tick);
  const hit = contacts.find(h=>h.what==="hit" && h.on==="Sal" && h.tick>=launch);
  const spill = contacts.filter(h=>h.what==="spill" && h.on==="Sal" && h.tick>=launch);
  const after = w.shop.temper.Sal;
  const events = night.set.shop.dispatchedEvents().map(e => e.event);
  console.log("account", JSON.stringify({debits, pending, now:turn(), events}));
  expect(debits).toEqual([10]);
  expect(turn()).toEqual(pending);
  expect(events.filter(e=>e.startsWith("hands.drink.") || e.startsWith("hands.throw."))).toEqual(["hands.drink.sal"]);
  console.log("impact",JSON.stringify({intervene, launch, secondAt, grip2,lastHeld, arm,maxLean, before,after,marks,sounds,contacts:contacts.filter(h=>h.tick>=launch).slice(0,6)}));
  expect(arm).toBeLessThanOrEqual(.56);
  expect(maxLean).toBeLessThanOrEqual(.35);
  expect(grip2).toBe(intervene ? "glass.You":null);
  expect(lastHeld).toBe(intervene ? "glass.You":glass.id);
  expect(hit?.tick).toBeGreaterThan(secondAt);
  expect(spill).toHaveLength(1);
  expect(spill[0].tick).toBe(hit!.tick);
  expect(glass.data.fill).toBe(0);
  expect(after).toBe(before+1);
  expect(marks).toBe(hit!.tick + config.shop.dryOffSeconds*config.clock.tickHz);
  expect(sounds).toEqual([hit!.tick]);
  return hit;
};

it("a second release cannot erase an airborne paid drink",()=>{
  const control=play(false);
  expect(play(true)).toEqual(control);
});
