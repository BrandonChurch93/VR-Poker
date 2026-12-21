// B15799 #2. All input poses, steps and controls from #1 preserved.
// Event clock: src/core/engine.ts:79–85 advances AFTER systems. Timestamp
// inputs, contacts, physics and sound on the tick passed to those systems.
// BJ. Controller frames only. Listen to the real queue, not decoded samples.
// sound/sounds.json:1676–78: board picked up AND laid down. Not UI close.
// Grip/reading precedent: tests/house-reconnect/controls.test.ts. Lowering:
// src/shop/cardhands.ts "put", without its supplied holds or any order.
import { beforeAll, it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, lerp3, qConj, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { graspPose, wristFor } from "../../src/hands/poses";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readingPose } from "../../src/shop/cardhands";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => console.log((await readTheList()).said));
for (const arm of ["loss", "throw", "gentle"] as const) it(arm, () => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world;
  const head: Pose = { p: [0, 1.2, 0.9], q: [0,0,0,1] };
  const rest: Pose = { p: [0.3,0.95,0.6], q: [0,0,0,1] };
  const left: Pose = { p: [-0.3,0.95,0.6], q: [0,0,0,1] };
  let right = rest, closed = false, missing = false;
  const pad = ({p,q}: Pose, squeeze: number) => ({
    grip: { p: sub(p,rot(q,GRIP_TO_WRIST)), q }, joints: null, trigger: 0, squeeze
  });
  n.setSource(headsetSource(() => ({ head, left: pad(left,0),
    right: missing ? noHeadsetHand() : pad(right,Number(closed)) }), stillInputs(0,config)));
  const card = w.things.list.find(t => t.kind === "house_card")!;
  const home = [...card.p] as Vec3;
  const touch: [number,string][] = [], impacts: unknown[] = [], trace: unknown[] = [];
  const faults = new Set<string>();
  let held = 0, opened = -1, freed = -1, landed = -1, settled = -1, airborne = 0;
  let samples: Vec3[] = [], recovery = false, launch: Vec3 | undefined, impactSpeed = 0;
  let atRest: Vec3 | undefined, previous = "", lastY = 0, lastSpeed = 0;
  let releaseY = 0, releaseSpeed = 0, releaseTracked = false;
  const check = (ok: boolean, why: string) => { if (!ok) faults.add(why); };
  function step(count = 1) {
    for (let i=0; i<count; i++) {
      const t = w.tick, prior = w.things.handWas.right;
      n.engine.step(1);
      check(w.tick===t+1, "clock discontinuity");
      const hand = w.hands.right;
      check(!w.hands.autoplay && !n.engine.lastInputs!.presses.length && !w.hands.presses?.length, "nonphysical input");
      check(w.things.list.includes(card), "card replaced");
      for (const p of n.set.shop.cardTouch().presses) {
        if (!p.startsWith("shop.hover:")) touch.push([t,p]);
        if (opened >= 0 && p !== "shop.card.put") faults.add("post-release tip/menu input: "+p);
      }
      for (const h of w.game.happenings) {
        if (h.kind === "money_spent" || h.kind === "move_refused" ||
          ((h.kind === "ante_paid" || h.kind === "move") && h.seat === "You") ||
          (h.kind === "thing_done" && h.name === "buy.short")) faults.add(h.kind);
      }
      check(!w.shop.bought.length && !w.shop.orders.length && !w.shop.serve && !w.shop.held.length, "order");
      if (card.heldBy === "right" && hand.holds === card.id) {
        held++;
        lastY = card.p[1] - home[1];
        lastSpeed = Math.hypot(...card.v);
      } else if (held && freed < 0) {
        freed = t; releaseY = lastY; releaseSpeed = lastSpeed; releaseTracked = hand.tracked;
        const more = w.hands.more.right;
        check(prior.byGrip===true && prior.holds===card.id && hand.holds===null, "not a grip release");
        check(more.lastHeld===card.id && more.letGoAt===t && !more.sentTo, "no matching release");
        recovery = !!more.recoveryStep;
        // Table index.ts:879–89,980 retains throwOf's four velocities.
        // Prior held card.v is not this signal. LetGo can cap actual flight.
        samples = (w.things.handWas.right.moved ?? []).map(v=>[v[0],v[1],v[2]] as Vec3);
        launch = [...card.v];
      }
      for (const h of w.things.happened) if (h.id === card.id && freed >= 0) {
        impacts.push([t,h.what,h.on,h.speed,h.at]);
        if (h.what === "landed" && h.on === "felt" && landed < 0) { landed = t; impactSpeed = h.speed; }
      }
      if (freed >= 0 && card.where === "air" && !card.data.path) airborne++;
      const down = card.where === "table" && !card.heldBy && card.asleep &&
        card.data.on === "felt" && !card.data.path && !card.data.letGo;
      if (freed >= 0 && down && settled < 0) { settled = t; atRest = [...card.p]; }
      if (settled >= 0) check(down && !w.shop.cardOpen && !hand.holds, "reopened or displaced");
      const state = [card.where,card.heldBy,card.asleep,!!card.data.path,!!card.data.letGo,hand.tracked,w.shop.cardOpen].join("/");
      if (state !== previous) { trace.push([t,state,[...card.p],[...card.v]]); previous = state; }
    }
  }
  function go(to: Pose, ticks: number) {
    const from = right;
    for (let i=1;i<=ticks;i++) {
      right = { p: lerp3(from.p,to.p,i/ticks), q: qSlerp(from.q,to.q,i/ticks) };
      step();
    }
  }
  for (let i=0; i<4000 && !(w.game.pending?.actor==="You" && w.game.pending.what==="ante"); i++) step();
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const shape = tablePort.shape(w,card.id)!;
  const grasp = graspPose("right",config,shape);
  const grip = gripFor("right",shape);
  const q = qMul(shape.q,qConj(grip.thingInHand.q));
  const place = (delta: Vec3): Pose => ({ p:wristFor(q,grip.thingInHand.p,add(home,delta)),q });
  go({p:add(grasp.p,[0,0.13,0]),q:grasp.q},32);
  go(grasp,20); closed = true; step(20);
  go(readingPose("right",config,tablePort,w,head.p)!,50); step(20);
  check(card.heldBy==="right" && w.hands.right.holds===card.id && w.shop.cardOpen, "no reading grip");
  go(place(arm==="throw" ? [0,0.19,0.10] : [0,0.03,0]),65);
  step(18);
  if (arm==="throw") go(place([0,0.19,0]),5);
  check(card.heldBy==="right" && w.hands.right.holds===card.id && w.shop.cardOpen, "premature release");
  opened = w.tick;
  if (arm==="loss") missing = true;
  else closed = false;
  step(20);
  if (arm!=="loss") go(rest,48);
  else step(48);
  step(240);
  const rows = w.sound.events.filter(e => e.action==="play" &&
    (e.id.startsWith("menu.") || e.source===card.id || e.source==="thing:"+card.id));
  const nearby = w.sound.events.filter(e => e.action==="play" && e.kind==="sound" &&
    e.tick>=opened && e.at && Math.hypot(...sub(e.at,card.p)) < 0.01);
  const avg = samples.reduce<Vec3>((a,v)=>add(a,[v[0]/4,v[1]/4,v[2]/4]), [0,0,0]);
  console.log(JSON.stringify({ arm,home,held,opened,freed,releaseY,releaseSpeed,releaseTracked,
    samples,avg,recovery,launch,impactSpeed,
    airborne,landed,settled,atRest,end:w.tick-1,touch,impacts,rows,nearby,trace,faults:[...faults] }));
  expect([...faults]).toEqual([]);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  expect([w.shop.card.dollars,w.game.view!.seats.You.dollars]).toEqual([200,200]);
  expect(touch.map(x=>x[1])).toEqual(["shop.card.pick","shop.card.put"]);
  expect(touch[1][0]).toBe(freed);
  expect(held).toBeGreaterThan(100);
  expect(freed).toBeGreaterThanOrEqual(opened);
  expect(releaseTracked).toBe(arm!=="loss");
  expect(settled).toBeGreaterThanOrEqual(freed);
  expect(w.tick-1-settled).toBeGreaterThanOrEqual(60);
  expect(freed).toBe(opened);
  expect(recovery).toBe(arm==="loss");
  expect(samples.length).toBe(arm==="loss" ? 0 : 4);
  expect(impacts.length).toBe(1);
  expect(landed).toBeGreaterThan(freed);
  expect(settled).toBeGreaterThan(landed);
  expect(airborne).toBeGreaterThan(0);
  if (arm==="throw") {
    expect(avg[2]).toBeLessThan(-0.8);
    expect(impactSpeed).toBeGreaterThan(1.5);
  } else {
    expect(releaseY).toBeCloseTo(0.0370789,5);
    expect(Math.hypot(...avg)).toBeLessThan(0.01);
    expect(impactSpeed).toBeGreaterThan(0.5);
    expect(impactSpeed).toBeLessThan(1);
  }
  if (arm==="throw") {
    expect(releaseY).toBeGreaterThan(0.1);
    expect(airborne).toBeGreaterThan(0);
  }
  if (arm==="gentle") {
    expect(releaseY).toBeGreaterThan(0.01);
    expect(releaseY).toBeLessThan(0.06);
    expect(airborne).toBeGreaterThan(0);
    expect(landed).toBeGreaterThan(freed);
    expect(settled).toBeGreaterThanOrEqual(landed);
    expect(Math.hypot(...sub(atRest!,home))).toBeLessThan(0.005);
  }
  expect(rows[0]).toMatchObject({id:"menu.pick",tick:touch[0][0],source:"house_card"});
  const wanted = arm==="gentle" ? [settled] : [];
  expect.soft(rows.slice(1).map(e=>[e.id,e.tick])).toEqual(wanted.map(t=>["menu.pick",t]));
  expect.soft(nearby.map(e=>[e.id,e.tick])).toEqual(wanted.map(t=>["menu.pick",t]));
  if (arm==="gentle") expect(rows[1]?.at).toEqual(atRest);
});
