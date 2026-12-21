// B15650. Mechanical mixed carry test. Two purchases; controller and
// accounting helpers adapted from B15638, no forced flight or contact.
import { BALL_CATCH, heldBallsOf, type BallBack } from "../../src/shop/ballback";
import { expect, it, vi } from "vitest";
import * as table from "../../src/scenes/table/bought";
import { seatMen } from "../men.reach.helpers";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { gestureFree } from "../../src/scenes/men/gesture";
import { SEATS } from "../../src/scenes/table/layout";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const ballHold = Math.round(BALL_CATCH.holdSeconds * config.clock.tickHz);
const event = "use.darts.hit.vince", man = "Vince";
const hz = config.clock.tickHz;
const hold = Math.max(1, Math.round(CATCH.holdSeconds * hz));
const stride = hz / config.clock.puppetStepHz;

it("Vince cannot catch a paid dart with R while rolling back a ball; R is available again after release", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try { trial(); } finally { vi.restoreAllMocks(); seated.leave(); }
}, 65_000);

function trial() {
  const price = SHOP_ITEMS.filter(i => i.id==="darts" || i.id==="ball").reduce((n,i)=>n+i.price,0);
  expect(price).toBe(30);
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

  const shop=night.set.shop, keys=pokerKeys(), events: GameEvent[]=[];
  let asked=-1, advancing=false;
  night.setSource({name:xr.name,at(tick,world){
    const input=xr.at(tick,world);
    const {pending,stepNumber,view}=world.game;
    if(advancing && pending?.actor==="You" && asked!==stepNumber && (view?.handNumber===1||pending.what==="ante")){
      const key=[...(choices[pending.what]??"")].map(k=>keys.press(world,k)).find(Boolean);
      if(key){input.presses.push(key);asked=stepNumber;}
    }
    return input;
  }});

  const money = () => [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
  const balance = () => {
    expect([...seats.map(s => worthOf(moneyOf(w.things,s))), worthOf(potOf(w.things))]).toEqual(money());
  };
  const vince = w.men.Vince, seat = SEATS.Vince;
  const phases: [number,string][] = [];
  const flights: {id:string; side:HandSide; launch:number; hit:number; target:string; first:string;
    asks:number[]; held:number[]; board:number; away:number; firstFree:boolean; poses:number[]}[] = [];
  const sample: unknown[] = [];
  const returns: { tick:number; id:string; how?:string; where:string }[] = [];
  let activeR = false, ballAtRest = false, returnedAt = -1;
  const trace = (label:string, data:unknown) => console.log("B15650",label,JSON.stringify(data));
  // Table sets AIR in stepBought, before stepFreeThings can touch the felt.
  // Keep the exact +1 AIR deadline there, then independently read the
  // completed tick and require a real post-step AIR observation as well.
  const realBought = table.stepBought;
  let postAt = -1, postAir = -1;
  const backState = () => {
    const t = w.things.list.find(t=>t.id==="bought.2")!;
    return { id:t.id, order:t.data.bought, owner:t.owner, heldBy:t.heldBy,
      where:t.where, p:[...t.p], v:[...t.v], asleep:t.asleep,
      playerGrip:[w.hands.left.holds,w.hands.right.holds].includes(t.id) };
  };
  vi.spyOn(table,"stepBought").mockImplementation((world,tick,clock)=>{
    const back = (world.shop as {back?:BallBack[]}).back?.find(b=>b.id==="bought.2");
    const was = back ? backState() : null;
    realBought(world,tick,clock);
    if (!back) return;
    const now = backState();
    trace("beforePhysics",{tick,back,was,now});
    expect.soft(was?.where).toBe("away");
    expect.soft(now).toMatchObject({id:back.id,order:back.id,owner:"You",heldBy:null,
      playerGrip:false,asleep:false,where:"air",p:back.p,v:back.v});
    if (now.where==="air") returnedAt=tick;
  });
  let peakStep = 0, peakHead = 0, extent = 0, overlap = 0;
  const step = (n:number) => {
    for (let i=0;i<n;i++) {
      const tick = w.tick, stage = w.game.view?.stage;
      const preFree = gestureFree(vince,tick);
      const preBall = heldBallsOf(w).find(h=>h.man===man);
      const preSide = preBall?.carry?.side;
      const preHeld = dartsHeldOf(w).filter(h => h.man===man).map(h=>h.id);
      engine.step(1);
      for (const e of w.game.happenings) events.push(e);
      if (stage && phases.at(-1)?.[1]!==stage) phases.push([tick,stage]);
      if (!flights.length || tick-flights.at(-1)!.launch>75) continue;
      const held = dartsHeldOf(w).filter(h=>h.man===man);
      const ball = heldBallsOf(w).find(h=>h.man===man);
      if (held.length && ball && ball.backTick===undefined && ball.carry?.side==="handR") overlap++;
      for (const back of (w.shop as {back?:BallBack[]}).back??[]) {
        if (back.id===flights[0].id) returns.push({ tick, id:back.id, how:ball?.back?.how,
          where:w.things.list.find(t=>t.id===back.id)!.where });
      }
      if (returns.length && tick===returns[0].tick+1) {
        const now = backState();
        postAt=tick;
        trace("afterPhysics",{tick,now,ball});
        expect.soft(ball).toBeUndefined();
        expect.soft(now).toMatchObject({id:flights[0].id,order:flights[0].id,owner:"You",heldBy:null,
          playerGrip:false,asleep:false});
        expect.soft(now.where).not.toBe("away");
        expect.soft(Math.hypot(...now.v)).toBeGreaterThan(0);
      }
      if (returns.length && postAir<0 && !ball && backState().where==="air") {
        postAir=tick;
        trace("postAir",{tick,now:backState()});
      }
      const board = stuckDartsOf(w).filter(d=>d.by===man);
      const pose = tick%stride===0 ? linePoseAt(w,man,tick,stride) : null;
      const contact = w.things.happened.filter(h=>flights.some(f=>f.id===h.id) &&
        (h.what==="hit" || h.what==="landed"));
      for (const f of flights) {
        const t = w.things.list.find(t=>t.id===f.id)!;
        const row = contact.find(h=>h.id===f.id);
        if (row && f.hit<0) {
          f.hit=tick; f.target=String(row.on); f.first=row.what; f.firstFree=preFree;
          if (f===flights[0]) ballAtRest = preFree && vince.action==="idle";
          if (f===flights[1]) activeR = preBall?.id===flights[0].id && preSide==="handR" &&
            !!preBall.carry && preBall.carry.from<=tick && tick<preBall.carry.to && preBall.backTick===undefined;
          trace("first",{tick,stage,preFree,preHeld,preSide,ball,row,action:vince.action,where:t.where,
            L:vince.handL,R:vince.handR,pose});
        }
        if (w.shop.usedUp?.includes(f.id)) f.asks.push(tick);
        if (ball?.id===f.id && ball.backTick===undefined) {
          f.held.push(tick);
          if (pose?.id==="G3.10" && pose.R.share>0 && ball.carry?.side==="handR") f.poses.push(tick);
        }
        if (held.some(h=>h.id===f.id)) {
          f.held.push(tick);
          if (pose?.id==="G3.05" && pose.R.share>0) f.poses.push(tick);
        }
        if (f.away<0 && t.where==="away") f.away=tick;
        if (f.board<0 && board.some(b=>b.id===f.id)) f.board=tick;
      }
      if (tick%stride===0 || contact.length || ball?.back) sample.push({
        ball:ball && [ball.id,ball.since,ball.carry?.side,ball.backTick],
        tick,stage,preFree,preHeld,action:vince.action,asked:w.shop.usedUp??[],held:held.map(h=>[h.id,h.since,h.throwTick]),
        board:board.map(b=>[b.id,b.fromTick,b.tick]),pose:pose?.id,target:pose?.R,hand:vince.handR ? [...vince.handR] : null,
        objects:flights.map(f=>{const t=w.things.list.find(t=>t.id===f.id)!;return [f.id,t.where,[...t.p]];}),
      });
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      const old = wrist[s].p, prev = lean;
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      if (n===1) {
        peakStep=Math.max(peakStep,dist(old,wrist[s].p));
        peakHead=Math.max(peakHead,dist(prev,lean));
        extent=Math.max(extent,dist(add(lean,shoulderOf(s,config)),wrist[s].p));
      }
      step(1);
    }
  };

  const wait=(done:()=>boolean)=>{
    for(let i=0;i<15000&&!done()&&!w.game.over;i++)step(1);
    expect(done(),JSON.stringify([w.tick,w.game.pending,phases])).toBe(true);
  };
  wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
  const opening=w.game.view!;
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
  for (const goal of ["open", "Fun and games", "darts", "buy", "back"]) tap(goal);
  const darts = () => w.things.list.filter(t => t.kind === "dart" && t.data.bought === "bought.1");
  for (let i = 0; i < 2400 && !(darts().length === 3 && darts().every(t => t.asleep)); i++) step(1);
  trace("served",{tick:w.tick,darts:darts().map(t=>[t.id,t.p]),paid:events.filter(e=>e.kind==="money_spent")});
  expect(darts().map(t => [t.asleep,t.owner])).toEqual(Array(3).fill([true,"You"]));
  for (const goal of ["ball","buy","back"]) tap(goal);
  move("right",restPose("right",config),40);
  const balls = () => w.things.list.filter(t=>t.kind==="ball" && t.data.bought==="bought.2");
  wait(()=>balls().length===1 && balls()[0].asleep);
  trace("pack",{orders:w.shop.bought,things:[...darts(),...balls()].map(t=>[t.id,t.p,t.where])});
  expect(w.shop.bought.map(b=>[b.item,b.uid])).toEqual([["darts","bought.1"],["ball","bought.2"]]);
  const seen = new Set<string>();
  const pick = (s:HandSide, ball=false) => {
    const shoulder = shoulderOf(s,config);
    const order = (ball ? balls() : darts()).filter(t=>!seen.has(t.id)).sort((a,b)=>a.p[0]-b.p[0]);
    const chosen = s==="left" ? order[0]! : order.at(-1)!;
    const g = graspPose(s,config,tablePort.shape(w,chosen.id)!);
    const body = scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.49));
    move(s,{...g,p:add(g.p,[0,.08,0])},48,body);
    move(s,g,12); step(5);
    (ball ? squeeze : trigger)[s]=1; step(22);
    const id=w.hands[s].holds;
    trace("grip",{s,tick:w.tick,id,chosen:chosen.id,g,body,blend:w.hands[s].gripBlend});
    expect(order.some(t=>t.id===id)).toBe(true);
    seen.add(id!);
    move(s,{...g,p:add(g.p,[0,.12,0])},15);
    const start:Pose={q:g.q,p:s==="left"?[-.08,1.03,.62]:[.19,1.06,.62]};
    move(s,start,36,[0,0,-.22]); step(6);
    expect(w.hands[s]).toMatchObject({holds:id,tracked:true,gripBlend:1});
    return {s,id:id!,start,ball};
  };
  const fire = ({s,id,start,ball}:ReturnType<typeof pick>) => {
    const t=(ball ? balls() : darts()).find(d=>d.id===id)!;
    const initial:Vec3=[...t.p], aim:Vec3=[seat.at[0],initial[1],seat.at[1]];
    const delta=scale(add(scale(norm(sub(aim,initial)),3.45),[0,.84,0]),1/hz);
    const launch=w.tick+3;
    for (let i=1;i<=4;i++) {
      expect(w.hands[s]).toMatchObject({holds:id,tracked:true,gripBlend:1});
      if (i===4) {
        flights.push({id,side:s,launch,hit:-1,target:"",first:"",asks:[],held:[],away:-1,board:-1,firstFree:false,poses:[]});
        (ball ? squeeze : trigger)[s]=0;
      }
      move(s,{...start,p:add(start.p,scale(delta,i))},1);
    }
    trace("release",{s,id,launch,initial,aim,delta,where:t.where,p:t.p,v:t.v,peakStep,peakHead,extent});
    expect.soft(w.hands.more[s]).toMatchObject({lastHeld:id,letGoAt:launch});
    expect.soft(t.where).toBe("air");
  };
  const report = (name:string) => {
    trace(name,{tick:w.tick,flights,ballAtRest,activeR,overlap,returns,returnedAt,phases,
      heard:shop.heardByHands().filter(e=>e.by==="throw"),
      dispatch:shop.dispatchedEvents().filter(e=>e.event.startsWith("use.darts.") || e.event.startsWith("use.ball.")),
      sounds:shop.engine().sounds.filter(e=>["catch.palm","darts.bounce","darts.board"].includes(e.id)),
      board:stuckDartsOf(w),state:darts().map(t=>[t.id,t.where,t.heldBy])});
    trace("samples",sample.splice(0));
  };
  const free = () => gestureFree(vince,w.tick) && vince.action==="idle" && !dartsHeldOf(w).length && !heldBallsOf(w).length && !vince.catchMotion;
  const a=pick("left",true), b=pick("right");
  advancing=true;
  wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn");
  advancing=false;
  wait(free);
  trace("pre",{tick:w.tick,action:vince.action,pending:w.game.pending,free:free(),left:w.hands.left.holds,right:w.hands.right.holds});
  fire(a);
  step(10); // fixed 14 tick spacing; the second flight should land during the roll wind-up
  fire(b);
  step(80);
  report("pair");
  move("right",restPose("right",config),32);
  move("left",restPose("left",config),32);
  const c=pick("left");
  wait(free);
  fire(c);
  step(80);
  report("third");
  const credited = stuckDartsOf(w).filter(b=>b.by===man).map(b=>b.id);
  move("left",restPose("left",config),32);
  advancing=true;
  wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
    cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
  trace("settled",{tick:w.tick,money:money(),phases,events:events.filter(e=>["move_refused","hand_ended","pot_ended","money_spent"].includes(e.kind))});
  expect.soft(events.some(e=>e.kind==="move_refused")).toBe(false);
  expect.soft(seen.size).toBe(3);
  expect.soft(peakStep).toBeLessThanOrEqual(.08);
  expect.soft(peakHead).toBe(0);
  expect.soft(extent).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
  for (const f of flights) {
    expect.soft(f).toMatchObject({target:man,first:"hit"});
    expect.soft(f.hit).toBeGreaterThan(f.launch);
  }
  const [one,two,three] = flights;
  expect.soft(two.hit-one.hit).toBeGreaterThan(0);
  expect.soft(two.hit-one.hit).toBeLessThan(ballHold);
  expect.soft(ballAtRest).toBe(true);
  expect.soft(activeR).toBe(true);
  expect.soft(one.id).toBe("bought.2");
  expect.soft(one.asks).toEqual([one.hit]);
  expect.soft(one.held).toEqual(Array.from({length:ballHold},(_,i)=>one.hit+1+i));
  expect.soft(one.away).toBe(one.hit+1);
  expect.soft(one.poses.length).toBeGreaterThan(0);
  expect.soft(returns).toEqual([{tick:one.hit+1+ballHold,id:one.id,how:"roll",where:"away"}]);
  expect.soft(returnedAt).toBe(one.hit+2+ballHold);
  expect.soft(postAt).toBe(returnedAt);
  expect.soft(postAir).toBeGreaterThanOrEqual(returnedAt);
  expect.soft(postAir).toBeLessThan(three.launch);
  expect.soft(three.launch).toBeGreaterThan(returnedAt);
  expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.ball.catch.vince")).toHaveLength(1);
  expect.soft(one.held).toContain(two.hit);
  expect.soft(three.hit).toBeGreaterThan(two.hit+hold);
  const sounds=shop.engine().sounds;
  expect.soft(sounds.filter(s=>s.source===man && s.id==="catch.palm").map(s=>s.tick)).toEqual([one.hit+1,three.hit+1]);
  expect.soft(credited).toEqual([three.id]);
  expect.soft(sounds.filter(s=>s.id==="darts.board").map(s=>s.source)).toEqual(["thing:"+three.id]);
  expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.darts.bull")).toEqual([]);
  for (const f of [three]) {
    expect.soft(f.firstFree).toBe(true);
    expect.soft(f.asks).toEqual([f.hit]);
    expect.soft(f.held).toEqual(Array.from({length:hold},(_,i)=>f.hit+1+i));
    expect.soft(f.board).toBe(f.hit+1+hold);
    expect.soft(f.poses.length).toBeGreaterThan(0);
    expect.soft(sounds.some(s=>s.source===man && s.id==="catch.palm" && s.tick===f.hit+1)).toBe(true);
  }
  expect.soft(overlap).toBe(0);
  expect.soft(two).toMatchObject({asks:[],held:[],board:-1,away:-1});
  expect.soft(sounds.filter(s=>s.source===man && s.tick===two.hit+1 && ["catch.palm","darts.bounce"].includes(s.id)).map(s=>s.id)).toEqual(["darts.bounce"]);
  expect.soft(shop.heardByHands().filter(e=>e.by==="throw").map(e=>e.tick)).toEqual(flights.map(f=>f.hit));
  expect.soft(shop.dispatchedEvents().some(e=>e.event===event)).toBe(true);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: "darts", to: "house", dollars: 20 }, { what: "ball", to: "house", dollars: 10 }]);
  const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
  expect(pot.endedBy).toBe("showdown");
  expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
  expect(end.tick).toBeGreaterThan(three.hit);
  expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
  const cards = cardsOf(w.things);
  expect(cards).toHaveLength(52);
  expect(new Set(cards.map(c => c.id)).size).toBe(52);
  for (const s of seats) {
    const start = opening.seats[s];
    expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
      (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
    expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
  }
  balance();
}
