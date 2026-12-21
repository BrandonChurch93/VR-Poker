// B15107. Adapt the stock held-late-impact controller taps and grips, not
// its extra obstruction. No order/use commands or scripted physical state.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf, headLean, shoulderFor } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { rocketPoseAt, shopRocketOf } from "../../src/shop/rocket";


import { pokerKeys } from "../../src/hands/shortcuts";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { FLAME_REACH_M } from "../../src/shop/hears";

beforeAll(async()=>{await readTheList()});
const seats=["You","Sal","Vince","Donnie"] as const;
const deck=Array.from({length:52},(_,i)=>cardOf(i));
const choices:Record<string,string>={ante:"a",turn:"ab",draw:"d",show:"s"};
const span=3*config.clock.tickHz;

for(const phase of ["ante","deal","before_draw","draw","after_draw","showdown","pot"] as const)
it("paid rocket "+phase,()=>{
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

  const shop=night.set.shop, keys=pokerKeys(),events:GameEvent[]=[],shortcuts:[number,string][]=[];
  let play=false,asked=-1;
  night.setSource({name:xr.name,at(tick,world){
    const input=xr.at(tick,world);
    const {pending,stepNumber,view}=world.game;
    if(play&&pending?.actor==="You"&&stepNumber!==asked&&(view?.handNumber===1||pending.what==="ante")){
      const k=[...(choices[pending.what]??"")].map(c=>keys.press(world,c)).find(Boolean);
      if(k){asked=stepNumber;input.presses.push(k);shortcuts.push([tick,k]);}
    }
    return input;
  }});
  const lines:{tick:number;id:string;cause?:number;stage?:string}[]=[];
  const stages:[number,string][]=[],interactions:unknown[]=[],flight:unknown[]=[];
  const arm=(s:HandSide)=>{
    const h=w.hands[s],p=h.wrist.p,base=shoulderOf(s,config),lean=headLean(w,config)??[0,0,0];
    const shoulder=shoulderFor(s,{...h.wrist,lean,withHead:w.hands.more.bodyWithHead},config);
    return {p,base,lean,shoulder,fixed:dist(p,base),body:dist(p,add(base,lean)),drawn:dist(p,shoulder),
      tracked:h.tracked,held:h.holds,blend:h.gripBlend};
  };
  const frame=()=>{
    const left=arm("left"),right=arm("right");
    return {tick:w.tick,left,right,gap:dist(left.p,right.p)};
  };
  let min:ReturnType<typeof frame>|undefined,pairMin:ReturnType<typeof frame>|undefined;
  const max={left:[0,0,0],right:[0,0,0]};
  let checked=0,flying=0,prior="",dual=0,rest=0;
  const openings:{tick:number;view:NonNullable<typeof w.game.view>}[]=[];
  const step=(n=1)=>{
    for(let i=0;i<n;i++){
      const tick=w.tick,stage=w.game.view?.stage??"none";
      if(stage==="ante"&&!openings.length)openings.push({tick,view:structuredClone(w.game.view!)});
      if(prior!==stage)stages.push([tick,stage]);
      prior=stage;
      engine.step(1);
      events.push(...w.game.happenings);
      for(const l of w.talk.started)if(l.lineId.startsWith("G4."))
        lines.push({id:l.lineId,tick,cause:l.setOffTick,stage});
      const cards=cardsOf(w.things);
      if(cards.length!==52||new Set(cards.map(c=>c.id)).size!==52||cards.some(c=>{
        const j=Number(c.data.index),face=deck[j];
        return !face||c.id!=="card."+j||c.data.rank!==face.rank||c.data.suit!==face.suit;
      }))throw Error("deck "+tick);
      checked++;
      const f=frame();
      if(!min||f.gap<min.gap)min=f;
      if(f.left.held&&f.right.held){
        dual++;
        if(!pairMin||f.gap<pairMin.gap)pairMin=f;
      }
      for(const s of ["left","right"] as const){
        const a=f[s];
        [a.fixed,a.body,a.drawn].forEach((d,j)=>max[s][j]=Math.max(max[s][j],d));
      }
      if(w.shop.jolt?.length||w.shop.heldImpact?.pending.length||w.things.mountedReturns?.length||
        w.things.mountedReadTick===tick-1) interactions.push({tick,jolt:w.shop.jolt,
        pending:w.shop.heldImpact?.pending,returns:w.things.mountedReturns,read:w.things.mountedReadTick});
      const r=shopRocketOf(w);
      if(r){
        const a=rocketPoseAt(r,w.tick);
        if(a.phase==="flight")flying++;
        if(a.phase==="ended")rest++;
        if([1,24,107,179,180].includes(w.tick-r.since))flight.push({world:w.tick,...a});
        if(!a.p.every(Number.isFinite)||w.hands.left.holds===r.thing||w.hands.right.holds===r.thing)
          throw Error("flight "+tick);
      }
    }
  };
  const wait=(ok:()=>boolean)=>{
    for(let i=0;!ok()&&i<11000&&!w.game.over;i++)step();
    expect(ok(),JSON.stringify({tick:w.tick,stages})).toBe(true);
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
  for (const goal of ["open", "Bad ideas", "bottle_rocket", "buy", "back"]) {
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
  const delivery = () => w.things.list.find(t => t.kind === "bottle_rocket" && t.id.startsWith("bought"));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) step();
  expect(w.shop.bought.map(b => b.item)).toEqual(["bottle_rocket"]);
  expect(delivery()?.asleep).toBe(true);


  const opening=openings[0].view,served=w.tick;
  const lighter = w.things.list.find(t => t.kind === "lighter")!, rocket = delivery()!;
  const grab = (s: HandSide, t: Thing) => {
    const g = graspPose(s, config, tablePort.shape(w, t.id)!), shoulder = shoulderOf(s, config);
    const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
    move(s, { ...g, p: add(g.p, [0, 0.14, 0]) }, 55, body);
    move(s, g, 15);
    step(5);
    squeeze[s] = 1;
    step(22);
    expect(w.hands[s].holds).toBe(t.id);
  };
  const put = (s: HandSide, t: Thing, p: Vec3, n: number) =>
    move(s, { ...wrist[s], p: add(wrist[s].p, sub(p, t.p)) }, n);


  const start:Vec3=[-.246,1.11,.45];
  grab("right", lighter);
  move("right", { ...wrist.right, p: [0.30, 1.19, 0.58] }, 35, [0, 0, -0.21]);
  grab("left", rocket);
  move("left", { ...wrist.left, p: [-0.18, 1.14, 0.47] }, 41, [0, 0, -0.24]);
  step(6);
  put("left", rocket, start, 32);
  step(6);
  put("left", rocket, start, 8);
  step(6);
  put("right", lighter, add(start, [0.115, 0.035, 0]), 36);
  step(7);
  expect(xr.kinds()).toEqual({ left: "controller", right: "controller" });
  expect([rocket.heldBy, lighter.heldBy]).toEqual(["left", "right"]);
  expect(shopRocketOf(w)).toBeNull();

  const ready=w.tick;
  play=true;
  // First pre-flick trace: deal_started input 1552, actual deal stage 1553.
  // Flick takes one tick to make a held flame. Do not predict the stage for
  // scoring: record it immediately before work and verify the event tick.
  if(phase==="deal") wait(()=>w.tick===1552);
  else wait(()=>w.game.view?.stage===phase);
  const flick={tick:w.tick,stage:w.game.view?.stage};
  expect(w.shop.lighterLit).toBe(false);
  trigger.right=1;
  step();
  const launch={...frame(),stage:w.game.view?.stage,lit:w.shop.lighterLit,
    rocket:rocket.p.slice(),lighter:lighter.p.slice(),gapM:dist(rocket.p,lighter.p)};
  expect(launch.left).toMatchObject({held:rocket.id,tracked:true,blend:1});
  expect(launch.right).toMatchObject({held:lighter.id,tracked:true,blend:1});
  expect(launch.gapM).toBeLessThanOrEqual(FLAME_REACH_M);
  expect(launch.lit).toBe(true);
  expect(shopRocketOf(w)).toBeNull();
  step();
  const r=shopRocketOf(w);
  expect(r,JSON.stringify(launch)).not.toBeNull();
  const T=launch.tick;
  expect(r).toMatchObject({thing:rocket.id,since:T,until:T+span});
  expect(r!.mounted).toBeUndefined();
  expect([w.hands.left.holds,rocket.where,rocket.heldBy??null]).toEqual([null,"away",null]);
  trigger.right=0;squeeze.left=0;
  move("left",restPose("left",config),40);
  // The hand opens over the player's side of the felt, away from the row.
  move("right",{...wrist.right,p:[.34,1.09,.38]},38,[0,0,-.18]);
  squeeze.right=0;step(15);
  move("right",restPose("right",config),45,[0,0,0]);
  expect(w.shop.lighterLit).toBe(false);
  wait(()=>events.some(e=>e.kind==="hand_ended"));
  const end=events.find(e=>e.kind==="hand_ended")!,pot=events.find(e=>e.kind==="pot_ended")!;
  const push=events.find(e=>e.kind==="pot_pushed")!,paid=events.filter(e=>e.kind==="money_spent");
  const ledger=seats.every(s=>end.dollarsAfter[s]===opening.seats[s].dollars-(s==="You"?30:0)+
    (opening.seats[s].putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);
  const money=()=>worthOf(potOf(w.things))===w.game.view!.potStacks&&
    seats.every(s=>worthOf(moneyOf(w.things,s))===w.game.view!.seats[s].stacks);
  const paidOut=money();
  wait(()=>w.game.view?.handNumber===2&&w.game.pending?.what==="deal");
  const beforeDeal={tick:w.tick,returns:w.things.mountedReturns??[],pending:w.shop.heldImpact?.pending??[],
    rocket:rocket.where,free:[w.hands.left.holds,w.hands.right.holds],lit:w.shop.lighterLit};
  wait(()=>w.game.view?.handNumber===2&&w.game.view.stage==="before_draw"&&
    w.game.pending?.actor==="You"&&w.game.pending.what==="turn"&&cardsOf(w.things)
    .filter(c=>c.owner==="You"&&c.asleep&&c.data.spot==="row"&&!c.data.path).length===5);
  const redeal=seats.map(s=>({s,real:cardsOf(w.things).filter(c=>c.owner===s).map(c=>c.id).sort(),
    expected:w.game.view!.seats[s].cards.map(cardIdOf).sort()}));
  const heard=shop.heardByHands().filter(e=>/^(lighter|bottle_rocket)\./.test(e.what));
  const sent=shop.dispatchedEvents().filter(e=>e.event.startsWith("use.bottle_rocket."));
  const told=events.filter(e=>e.kind==="thing_done").filter(e=>e.name.startsWith("use.bottle_rocket."));
  const sounds=w.sound.events.filter(e=>e.id.startsWith("rocket.")).map(({id,tick,action})=>({id,tick,action}));
  const deals=events.filter(e=>e.kind==="deal_started"||e.kind==="deal_done").map(e=>[e.kind,e.tick]);
  const nextMoney=money();
  const openingBalances=seats.map(s=>[s,opening.seats[s].dollars,opening.seats[s].putInThisHandStacks]);
  console.log("B15107",JSON.stringify({phase,openingTick:openings[0].tick,openingBalances,served,ready,paid,flick,launch,r,heard,sent,told,sounds,flight,
    flying,rest,lines,stages,max,min,pairMin,dual,interactions,checked,shortcuts,pot,pushed:push.tick,end:end.tick,
    dollars:end.dollarsAfter,paidOut,ledger,beforeDeal,deals,redeal,nextMoney,next:w.tick}));
  expect(launch.stage).toBe(phase);
  expect(openings[0].tick).toBeLessThan(paid[0].tick);
  expect(paid).toMatchObject([{what:"bottle_rocket",dollars:30,to:"house"}]);
  expect(heard.filter(e=>e.what==="bottle_rocket.launch")).toMatchObject([{tick:T,by:"work"}]);
  expect(sent.map(e=>[e.event,e.dispatchedTick,e.givenTick])).toEqual([
    ["use.bottle_rocket.launch",T,T+1],["use.bottle_rocket.spent",T+span,T+span+1]]);
  expect(told.map(e=>[e.name,e.happenedTick,e.tick])).toEqual(sent.map(e=>[e.event,e.dispatchedTick,e.givenTick]));
  expect(sounds.filter(e=>e.action==="play").map(e=>e.id).sort()).toEqual(["rocket.launch","rocket.skitter"]);
  expect(flying).toBe(span-1);
  expect(rest).toBeGreaterThan(0);
  expect(interactions).toEqual([]);
  expect(beforeDeal).toMatchObject({returns:[],pending:[],rocket:"away",free:[null,null],lit:false});
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e=>e.kind==="move_refused")).toEqual([]);
  if(phase==="pot")expect(T).toBeGreaterThanOrEqual(pot.tick);
  expect(T).toBeLessThan(push.tick);
  expect(push.to).toEqual(pot.winners);
  expect([ledger,paidOut,nextMoney,end.tick>push.tick]).toEqual([true,true,true,true]);
  for(const row of redeal){expect(row.real).toHaveLength(5);expect(row.real).toEqual(row.expected);}
},70000);
