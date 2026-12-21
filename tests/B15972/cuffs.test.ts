// One natural Vince business, one paid pack, one throw. Controller tap and
// pickup conventions from B15638. No named shop press or assigned contact.
import { expect, it } from "vitest";
import { seatMen } from "../men.reach.helpers";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { HAND } from "../../src/hands/skeleton";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { vinceDartReserved } from "../../src/shop/system";
import { gestureFree } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { SEATS } from "../../src/scenes/table/layout";
import { cardsOf, cardIdOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

const hz = config.clock.tickHz, stride = hz / config.clock.puppetStepHz;
const hold = Math.max(1, Math.round(CATCH.holdSeconds * hz));
const cuff = "shoot his cuffs";
const report = (tag: string, data: unknown) => console.log("B15972", tag, JSON.stringify(data));

it("a single dart bounces when Vince is already adjusting his cuffs through the entire return", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try { play(); } finally { seated.leave(); }
}, 100_000);

function play() {
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop, v = w.men.Vince;
  const init = stillInputs(0, config), keys = pokerKeys(), events: GameEvent[] = [];
  const wrist: Record<HandSide,Pose> = { left: restPose("left", config), right: restPose("right", config) };
  let lean: Vec3 = [0,0,0], trigger = 0, advance = false, asked = -1;
  const hand = (s: HandSide) => {
    const { p,q } = wrist[s];
    return { joints: null, grip: { p: sub(p,rot(q,GRIP_TO_WRIST)), q }, squeeze: 0, trigger: s === "left" ? trigger : 0 };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p,lean) }, left: hand("left"), right: hand("right") }), init);
  const choices: Record<string,string> = { ante:"a", turn:"ab", draw:"d", show:"s" };
  night.setSource({ name: xr.name, at(t,world) {
    const input = xr.at(t,world);
    const { pending,stepNumber,view } = world.game;
    if (advance && pending?.actor === "You" && asked !== stepNumber && (view?.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world,k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  }});

  let id = "", launch = -1, hit = -1, since = -1, until = -1, change = -1;
  const lines: number[] = [], askedFor: number[] = [], held: number[] = [], poses: number[] = [];
  const boards = new Set<string>(), misses: unknown[] = [], contact: unknown[] = [];
  const freeSteps: number[] = [], actions: [number,string,number,number][] = [];
  const boundaries: { impact:number; catchAt:number; release:number; reserved:boolean }[] = [];
  const step = (count = 1) => {
    for (let i=0; i<count; i++) {
      const t = w.tick, before = w.shop.temper?.Vince;
      if (since >= 0 && t <= until + stride) {
        // Passive question only: would a hit NOW have a scheduled reservation?
        // No dummy dart, inventory, clock, gesture or action is written.
        boundaries.push({impact:t, catchAt:t+1, release:t+1+hold, reserved:vinceDartReserved(w,t+1,hz)});
      }
      engine.step(1);
      events.push(...w.game.happenings);
      if (since < 0) continue;
      for (const l of w.talk.started) if (l.lineId === "G3.05") lines.push(t);
      if (t <= until+hold+stride*2) {
        if (t % stride === 0 && gestureFree(v,t)) freeSteps.push(t);
        actions.push([t,v.action,v.actionSince,v.actionUntil]);
      }
      if (launch < 0 || t < launch) continue;
      const row = w.things.happened.find(r => r.id === id && (r.what === "hit" || r.what === "landed"));
      if (row && hit < 0) {
        hit = t;
        contact.push({t,row,action:v.action,since:v.actionSince,until:v.actionUntil,tempo:before});
      }
      if (hit >= 0 && t === hit+1) change = w.shop.temper.Vince - before;
      if (w.shop.usedUp?.includes(id)) askedFor.push(t);
      if (dartsHeldOf(w).some(d => d.id === id)) held.push(t);
      for (const b of stuckDartsOf(w)) if (b.by === "Vince" || b.id === id) boards.add(b.id);
      if (w.shop.vinceDartBounces?.length) misses.push(...w.shop.vinceDartBounces);
      if (t % stride === 0 && linePoseAt(w,"Vince",t,stride)?.id === "G3.05") poses.push(t);
    }
  };
  const wait = (label: string, done: () => boolean) => {
    for (let i=0; i<15000 && !done() && !w.game.over; i++) step();
    if (!done()) throw Error(label+" "+JSON.stringify([w.tick,w.game.pending,v.action,w.hands.left.holds]));
  };
  const move = (side: HandSide, to: Pose, frames: number, body = lean) => {
    const from = wrist[side], start = lean;
    for (let i=1; i<=frames; i++) {
      lean = lerp3(start,body,i/frames);
      wrist[side] = {p:lerp3(from.p,to.p,i/frames),q:qSlerp(from.q,to.q,i/frames)};
      step();
    }
  };
  const prompt = (what:string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  wait("ante", () => prompt("ante"));
  const opening = w.game.view!;
  move("right",wrist.right,30,[0,0,-.26]);
  for (const goal of ["open","Fun and games","darts","buy","back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [.5,.5,.5,.5] : getHouseCardLayout(state).regions.find(r=>r.id===goal || r.kind===goal)!.uv;
    const point = cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
    const q = qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
    const tip = indexTipOf("right",{q,p:[0,0,0]},0,[.3,.25,.3,.3,.3]);
    const at = (y:number) => ({ p:sub(add(point,rot(face.q,[0,HAND.tipRadius+y,0])),tip), q });
    move("right",at(.055),Math.max(10,Math.ceil(dist(wrist.right.p,at(.055).p)/.02)));
    move("right",at(.0002),8);
    expect(fingerOnCard(w,"right",face,state).touching).toBe(true);
    move("right",at(.055),8);
  }
  const pack = () => w.things.list.filter(t => t.kind === "dart" && t.data.bought === "bought.1");
  wait("served", () => pack().length === 3 && pack().every(t => t.asleep && t.owner === "You"));
  report("purchase",{tick:w.tick,orders:w.shop.bought,spends:events.filter(e=>e.kind==="money_spent")});
  expect(w.shop.bought).toMatchObject([{item:"darts",uid:"bought.1"}]);
  move("right",restPose("right",config),40);
  const shoulder = shoulderOf("left",config);
  const target = pack().sort((a,b)=>a.p[0]-b.p[0])[0];
  const g = graspPose("left",config,tablePort.shape(w,target.id)!);
  move("left",{...g,p:add(g.p,[0,.08,0])},48,scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.49)));
  move("left",g,12); step(5); trigger=1; step(22);
  id = w.hands.left.holds!;
  const dart = pack().find(t=>t.id===id)!;
  expect(dart).toBeDefined();
  move("left",{...g,p:add(g.p,[0,.12,0])},15);
  // Hold ready on the left side, a short wrist throw from the nearest seat.
  const ready: Pose = {p:[-.30,1.04,.47],q:g.q};
  move("left",ready,45,[-.10,0,-.30]);
  advance=true;
  wait("first turn",()=>prompt("turn"));
  advance=false;
  const pending = w.game.stepNumber;
  report("ready",{tick:w.tick,id,p:dart.p,action:v.action});
  // Observe the first new cuff business from its beginning; never pick a
  // duration, random draw, repeat or clock tick to make the throw succeed.
  const start = w.tick;
  wait("natural cuffs",()=>v.action===cuff && v.actionSince>=start);
  since=v.actionSince; until=v.actionUntil;
  const initial: Vec3 = [...dart.p], seat=SEATS.Vince.at;
  const delta = scale(add(scale(norm(sub([seat[0],initial[1],seat[1]],initial)),3.45),[0,.84,0]),1/hz);
  report("business",{tick:w.tick,since,until,id,initial,delta,lean,hold,stride});
  expect(dist([0,0,0],delta)).toBeLessThan(.08);
  for (let j=1;j<=4;j++) {
    expect(w.hands.left).toMatchObject({holds:id,tracked:true,gripBlend:1});
    const p = add(ready.p,scale(delta,j));
    expect(dist(p,add(shoulder,lean))).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
    if (j===4) { trigger=0; launch=w.tick; }
    move("left",{p,q:ready.q},1);
  }
  report("release",{launch,id,p:dart.p,v:dart.v,where:dart.where});
  expect(w.hands.more.left).toMatchObject({lastHeld:id,letGoAt:launch});
  expect(dart.where).toBe("air");
  step(90);
  const cues = () => shop.engine().sounds.filter(e=>["catch.palm","darts.bounce","darts.board"].includes(e.id));
  const dispatch = shop.dispatchedEvents().filter(e=>e.event.startsWith("use.darts."));
  const rows = boundaries.map(b=>({...b,freeDuringHold:freeSteps.filter(t=>t>=b.catchAt && t<b.release)}));
  report("passive",{actions,rows});
  report("impact",{id,contact,askedFor,held,misses,poses,boards:[...boards],change,lines,dispatch,cues:cues(),where:dart.where});
  expect(contact).toMatchObject([{row:{what:"hit",id,on:"Vince"},action:cuff,since,until}]);
  expect(hit).toBeGreaterThan(launch);
  expect(since).toBeLessThan(launch);
  expect(until).toBeGreaterThan(hit+1+hold);
  expect(w.game.stepNumber).toBe(pending);
  expect(prompt("turn")).toBe(true);
  expect.soft(rows.some(b=>b.release===until && b.freeDuringHold.length===0)).toBe(true);
  expect.soft(rows.some(b=>b.release===until+1 && b.freeDuringHold.includes(until))).toBe(true);
  expect.soft(rows.filter(b=>b.impact>since).map(b=>b.reserved)).toEqual(
    rows.filter(b=>b.impact>since).map(b=>b.freeDuringHold.length===0));
  expect.soft(actions.filter(([t])=>t>=hit && t<=hit+1+hold).every(([,a,s])=>a===cuff && s===since)).toBe(true);
  expect.soft(misses).toEqual([{id,hit}]);
  expect.soft(change).toBe(1);
  expect.soft(dispatch).toMatchObject([{event:"use.darts.hit.vince",man:"Vince",raisedTick:hit+1,dispatchedTick:hit+1,givenTick:hit+2}]);
  expect.soft(cues()).toMatchObject([{id:"darts.bounce",source:"Vince",tick:hit+1}]);
  expect.soft([askedFor,held,poses,[...boards]]).toEqual([[],[],[],[]]);
  expect.soft(dart.where).not.toBe("away");
  move("left",restPose("left",config),36,[0,0,0]);
  advance=true;
  wait("next settled five",()=>w.game.view?.handNumber===2 && prompt("turn") &&
    cardsOf(w.things).filter(c=>c.owner==="You" && c.asleep && c.data.spot==="row" && !c.data.path).length===5);
  const pot = events.find(e=>e.kind==="pot_ended")!, end=events.find(e=>e.kind==="hand_ended")!;
  const spent = events.filter(e=>e.kind==="money_spent");
  report("settled",{tick:w.tick,pot,end,spent,lines,boards:[...boards],held,poses,askedFor,cues:cues()});
  expect([lines,askedFor,held,poses,[...boards]]).toEqual([[],[],[],[],[]]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.some(e=>e.kind==="move_refused")).toBe(false);
  expect(spent).toMatchObject([{what:"darts",to:"house",dollars:20}]);
  expect(pot.endedBy).toBe("showdown");
  expect(events.find(e=>e.kind==="pot_pushed")!.to).toEqual(pot.winners);
  expect(end.tick).toBeGreaterThan(hit);
  expect(events.filter(e=>e.kind==="deal_done")).toHaveLength(2);
  const cards = cardsOf(w.things);
  expect(cards).toHaveLength(52);
  expect(new Set(cards.map(c=>c.id)).size).toBe(52);
  for (const s of ["You","Sal","Vince","Donnie"] as const) {
    const first=opening.seats[s], current=w.game.view!.seats[s];
    expect(end.dollarsAfter[s]).toBe(first.dollars-(s==="You"?20:0)+
      (first.putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);
    expect(worthOf(moneyOf(w.things,s))).toBe(current.stacks);
    expect(cards.filter(c=>c.owner===s).map(c=>c.id).sort()).toEqual(current.cards.map(cardIdOf).sort());
  }
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
}
