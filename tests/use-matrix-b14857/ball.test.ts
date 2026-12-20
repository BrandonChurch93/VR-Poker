// B14863. Two paid balls through the physical controller and card path from darts.test.ts.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { FLIGHT_SECONDS } from "../../src/shop/hears";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (overlap: boolean) => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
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
  const receipts: unknown[] = [], changes: unknown[] = [], paid: unknown[] = [], game: unknown[] = [];
  const air: number[] = [], path: unknown[] = [], lines: unknown[] = [];
  const balls = () => w.things.list.filter(t=>t.kind==="ball" && typeof t.data.bought==="string");
  let last: string | null = null, peakStep = 0, extent = 0, peakHead = 0, tracking = true, measure = false;
  const hz = config.clock.tickHz, shoulder = shoulderOf("left", config);
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      if (engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("Non-controller input at " + tick);
      for (const h of w.things.happened) if (h.id.startsWith("bought.") && h.speed > 0) contacts.push({ ...h, tick });
      for (const s of w.shop.spends) receipts.push([s.what, s.stacks, s.to]);
      for (const e of w.game.happenings) {
        if (e.kind==="money_spent") paid.push([tick,e.what,e.stacks,e.to]);
        if (e.kind==="thing_done") game.push([tick,e.name,e.happenedTick]);
      }
      if (measure) {
        const both = balls();
        if (both.length===2 && both.every(t=>t.where==="air" && t.heldBy===null && !t.asleep)) air.push(tick);
        if (path.length<45) path.push([tick,w.hands.left.holds,w.hands.left.gripBlend,w.hands.more.left.lastHeld,
          ...both.map(t=>[t.id,t.where,[...t.p],[...t.v]])]);
        for (const l of w.talk.started) lines.push([l.speaker,l.lineId,l.setOffTick,l.startTick]);
      }
      const h = w.hands.left;
      if (last !== h.holds) { last = h.holds; changes.push([tick, last]); }
      if (measure) {
        tracking &&= h.tracked && !w.hands.more.left.recovering;
        extent = Math.max(extent,dist(add(shoulder, lean),wrist.left.p));
      }
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      const old = wrist.left.p, prev = lean;
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      if (measure) {
        peakStep = Math.max(peakStep,dist(old,wrist.left.p));
        peakHead = Math.max(peakHead,dist(prev,lean));
      }
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  const tap = (goal:string) => {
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

  for (const goal of ["open","Fun and games","ball","buy"]) tap(goal);
  for (let i=0; i<3000 && !balls()[0]?.asleep; i++) step(1);
  expect(balls()).toHaveLength(1);
  expect(balls()[0]!.asleep).toBe(true);
  if (w.shop.card.view!=="detail") tap("ball");
  tap("buy"); tap("back");
  move("right",restPose("right",config),40);
  for (let i=0; i<3200 && !(balls().length===2 && balls().every(t=>t.asleep)); i++) step(1);
  console.log("B14863-stock",JSON.stringify({overlap,receipts,paid,orders:w.shop.bought,balls:balls().map(t=>[t.id,t.data.bought,t.p,t.where,t.asleep])}));
  expect(receipts).toEqual([["ball",1,"house"],["ball",1,"house"]]);
  expect(paid).toHaveLength(2);
  expect(w.shop.bought.map(b=>b.item)).toEqual(["ball","ball"]);
  expect(balls().map(t=>t.data.bought).sort()).toEqual(["bought.1","bought.2"]);
  expect(balls().every(t=>t.asleep && t.where==="table")).toBe(true);
  const pose = (id:string) => graspPose("left",config,tablePort.shape(w,id)!);
  const leanTo = (p:Vec3) => scale(norm(sub(p,shoulder)),Math.max(0,dist(p,shoulder)-.49));
  // Leave the nearer of the served pair for the short return. Both trials move identically.
  const order = balls().sort((a,b)=>dist(pose(b.id).p,shoulder)-dist(pose(a.id).p,shoulder));
  const g = pose(order[0]!.id);
  move("left",{ ...g,p:add(g.p,[0,.10,0]) },48,leanTo(g.p));
  move("left",g,12); step(5);
  squeeze.left=1; step(22);
  const a = balls().find(t=>t.id===w.hands.left.holds);
  expect(a,JSON.stringify({changes,g})).toBeDefined();
  expect(w.hands.left.gripBlend).toBe(1);
  const id=a!.id, b=balls().find(t=>t.id!==id)!;
  move("left",{...g,p:add(g.p,[0,.14,0])},15);
  // Translate the held ball by moving only its wrist. Do not specify the release velocity or target to the game.
  const end:Vec3=[0,1.185,.425], stroke:Vec3=[0,.185,-.19];
  const start:Pose={q:g.q,p:add(wrist.left.p,sub(sub(end,stroke),a!.p))};
  const spare=pose(b.id), back=leanTo(spare.p);
  move("left",start,40,[0,-.04,-.24]); step(6);
  expect(w.hands.left.holds).toBe(id);
  const before=w.shop.temper.Sal;
  measure=true;
  move("left",{...start,p:add(start.p,stroke)},4);
  const launch=w.tick;
  squeeze.left=0; step(1);
  const from=[...a!.p], v=[...a!.v], release=[w.hands.more.left.lastHeld,w.hands.more.left.letGoAt];
  move("left",spare,11,back); step(1);
  if (overlap) squeeze.left=1;
  step(4);
  move("left",{...spare,p:add(spare.p,[0,.070,0])},3);
  const other=w.hands.left.holds, blend=w.hands.left.gripBlend, next=w.tick;
  const firstInAir=a!.where==="air" && a!.heldBy===null;
  squeeze.left=0; step(1);
  const latest=[w.hands.more.left.lastHeld,w.hands.more.left.letGoAt];
  step(100);
  const hits=contacts.filter(h=>h.tick>=launch && h.what==="hit" && ["Sal","Donnie","Vince"].includes(h.on));
  const hit=hits.find(h=>h.id===id && h.on==="Sal");
  const heard=night.set.shop.heardByHands().filter(e=>e.tick>=launch && e.by==="throw");
  const events=night.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("use.ball.") && e.raisedTick>=launch);
  const sound=w.sound.events.filter(e=>e.tick>=launch && (e.id.startsWith("ball.") || e.id==="hit.body" || e.id==="catch.palm")).map(e=>[e.tick,e.id,e.source]);
  const after=w.shop.temper.Sal;
  const flight={id,launch,from,v,hit};
  const proof={overlap,receipts,paid,changes,flight,release,other,spareId:b.id,blend,next,firstInAir,latest,
    air,tracking,extent,peakStep,peakHead,contacts:contacts.filter(h=>h.tick>=launch).slice(0,15),
    heard,events,game,lines,sound,before,after};
  console.log("B14863",JSON.stringify(proof));
  console.log("B14863-path",JSON.stringify({overlap,path}));
  return {...proof,hits};
};
it("the first paid ball keeps its Sal hit when the same controller releases another paid ball in flight",()=>{
  const single=play(false), double=play(true);
  for (const r of [single,double]) {
    const f=r.flight;
    expect(r.release).toEqual([f.id,f.launch]);
    expect(r.tracking).toBe(true);
    expect(r.extent).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
    expect(r.peakStep).toBeLessThan(.08);
    expect(f.hit).toBeDefined();
    expect(f.hit!.tick).toBeGreaterThan(r.next);
    expect(f.hit!.tick-f.launch).toBeLessThanOrEqual(FLIGHT_SECONDS*config.clock.tickHz);
    expect(r.hits.some(h=>h.id===r.spareId)).toBe(false);
  }
  expect(single.latest).toEqual(single.release);
  expect(single.air).toEqual([]);
  expect(double.flight).toEqual(single.flight);
  expect(double.other).toBe(double.spareId);
  expect(double.blend).toBe(1);
  expect(double.firstInAir).toBe(true);
  expect(double.latest).toEqual([double.spareId,double.next]);
  expect(double.air.some(t=>t>=double.next && t<double.flight.hit!.tick)).toBe(true);
  expect(single.heard).toEqual([{tick:single.flight.hit!.tick,by:"throw",what:"ball.throw_at_man"}]);
  expect(single.events).toHaveLength(1);
  expect(single.events[0]!.event).toMatch(/^use\.ball\.(head|hit)\.sal$/);
  expect(single.events[0]!.givenTick).not.toBeNull();
  const sounds=(r:typeof single)=>r.sound.filter(s=>s[2]==="Sal");
  const games=(r:typeof single)=>r.game.filter(a=>Array.isArray(a) && a[1]===single.events[0]!.event);
  expect(sounds(single)).toHaveLength(1);
  expect(games(single)).toHaveLength(1);
  expect(single.after).toBe(single.before+1);
  expect.soft(double.heard).toEqual(single.heard);
  expect.soft(double.events).toEqual(single.events);
  expect.soft(games(double)).toEqual(games(single));
  expect.soft(sounds(double)).toEqual(sounds(single));
  expect.soft(double.after).toBe(double.before+1);
},90000);
