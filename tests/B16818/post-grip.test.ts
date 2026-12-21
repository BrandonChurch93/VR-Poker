// Through the next ante, headless live engine. No prescribed holds, hand events,
// object poses, deck or money. Timings are observations, never assertions.
import assert from "node:assert/strict";
import { it } from "vitest";
import { performance } from "node:perf_hooks";
import { mkdirSync, writeFileSync } from "node:fs";
import { clockNumbers, config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { World, System, Vec3 } from "../../src/core/world";
import { TAKE_SLICES } from "../../src/capture/worldtake";
import { gamePresets } from "../../src/capture/presets";
import { tablePort } from "../../src/hands/table-port";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { add, sub, scale, norm, dist, lerp3, qAxis, qMul, qConj, rot, cross, dot, len } from "../../src/hands/math";
import { KINDS, hasKind, yawOf } from "../../src/scenes/table/kinds";
import { TABLE, insideReach } from "../../src/scenes/table/layout";
import { grabNear } from "../../src/scenes/table/queries";
import { ballBackOf, feltThingsOf } from "../../src/shop/ballback";
import { vinceGivingHand, vinceKeptOf, type VinceBack } from "../../src/shop/vincekeeps";
import { nozzleOf } from "../../src/shop/stream";

const kinds={kindOf:(k:string)=>KINDS[k],yawOf,inReach:(x:number,z:number)=>insideReach([x,z])};
const log=(o:object)=>console.log("GRIP "+JSON.stringify(o));
const finite=(v:Vec3)=>v.every(Number.isFinite);
const back=(w:World)=>(w.shop as {back?:VinceBack[]}).back;
const counts=(w:World)=>{
  const rows=w.things.list;
  const busy=rows.filter(t=>t.heldBy!==null || t.data.path ||
    t.where!=="away" && (!t.asleep || !["table","floor"].includes(t.where) || !hasKind(t.kind) || !finite(t.p)));
  return {n:rows.length,active:busy.length,first:busy.slice(0,3).map(t=>[t.id,t.where,!!t.data.path,t.asleep]),
    paths:rows.filter(t=>t.data.path).length,gather:rows.filter(t=>t.kind==="card" && t.data.path).length,
    man:rows.filter(t=>t.where==="man").length,holds:[w.hands.left.holds,w.hands.right.holds]};
};
const poses=(w:World)=>({R:w.men.Vince.handR,L:w.men.Vince.handL,
  heads:(["Vince","Sal","Donnie"] as const).map(m=>w.men[m].headDrawn?.p)});

// Feedback on the actual nozzle, not the wrist's forward direction.
function point(w:Readonly<World>,p:Vec3,target:"Sal"|"Vince") {
  const {wrist}=w.hands.left;
  const held=w.hands.more.left.thing;
  const head=w.men[target].headDrawn?.p;
  if(!held || !head)return wrist.q;
  const nozzle=nozzleOf({kind:"hairspray",...held})!;
  const inv=qConj(wrist.q), offset=rot(inv,sub(nozzle.from,wrist.p)),axis=rot(inv,nozzle.along);
  let q=wrist.q;
  for(let n=0;n<10;n++){
    const a=rot(q,axis),b=norm(sub(head,add(p,rot(q,offset)))),turn=cross(a,b);
    if(len(turn)<1e-6)break;
    q=qMul(qAxis(norm(turn),Math.atan2(len(turn),dot(a,b))),q);
  }
  return q;
}

it("after a bottle-diverted roll, use real fingers to recover the same can and resume poker",()=>{
  const seed=877;
  const set=makeSystems({playerByHands:true});
  const keys=pokerKeys();
  let id="",taken=-1,end=-1,shopAt=0,shopMs=0,lastShop=0;
  let plan:ReturnType<typeof ballBackOf>|undefined;
  const costs:number[]=[];
  const before:System={name:"observe.before",slot:"shop",init(){},step(w,_a,t){
    if(w.game.happenings.some(e=>e.kind==="hand_ended")){
      end=t;
      const hand=vinceGivingHand(w),can=w.things.list.find(b=>b.id===id);
      const obstacles=feltThingsOf(w,id,TABLE.feltY,TABLE.feltRadius,kinds);
      const whiskey=w.things.list.find(b=>b.kind==="whiskey_bottle")!;
      const without=obstacles.filter(o=>!(o.x===whiskey.p[0] && o.z===whiskey.p[2] && o.r===.046));
      log({whiskey:whiskey.id,p:whiskey.p,q:whiskey.q,where:whiskey.where,asleep:whiskey.asleep,
        omitted:obstacles.length-without.length,referenceWithoutBottle:hand && ballBackOf("Vince",hand,TABLE.feltY,TABLE.feltRadius,without,kinds.inReach),
        guides:w.things.list.filter(o=>o.kind==="house_card"||o.kind==="ranking_card").map(o=>[o.id,o.p])});
      const at=performance.now();
      if(hand)plan=ballBackOf("Vince",hand,TABLE.feltY,TABLE.feltRadius,obstacles,kinds.inReach);
      const referenceMs=performance.now()-at;
      log({end,phase:"beforeShop",hand,plan,referenceMs,obstacles:obstacles.length,...counts(w),...poses(w),
        can:can && {id:can.id,kind:can.kind,where:can.where,q:can.q,owner:can.owner,tip:can.data.tip},
        shop:{kept:vinceKeptOf(w).map(r=>[r.id,r.away]),bought:w.shop.bought,serve:w.shop.serve,
          ball:w.shop.ballHeld?.length??0,dart:w.shop.dartHeld?.length??0,back:back(w)?.length??0,jolt:w.shop.jolt?.length??0}});
    }
    shopAt=performance.now();
  }};
  const after:System={name:"observe.after",slot:"shop",init(){},step(w,_a,t){
    lastShop=performance.now()-shopAt;
    if(t===end)shopMs=lastShop;
    if(w.shop.taken?.includes(id)){taken=t; log({taken,id,held:w.hands.left.holds});}
  }};
  const systems=set.systems.flatMap(s=>s===set.shop?[before,s,after]:[s]);
  assert(systems.includes(before));
  const memory=gamePresets["night.later"].memory!;
  const e=createEngine({systems,mode:"live",seed,preset:"night.later",
    before:w=>{w.talk.memory={...memory,heard:[...memory.heard]}}});
  const w=e.world;
  log({seed,initial:counts(w),standIns:set.standIns});
  const fingers=()=>scriptedHands(config,tablePort,e.ctx.random,[],{fingersOnly:true});
  let src=fingers(),origin=0,aim=-1,to:Vec3=[0,0,0],playing=false;
  let target:"Sal"|"Vince"="Vince";
  const inputKeys:string[]=[];
  e.setSource({name:"scripted",at(t,w){
    const a=src.at(t-origin,w);
    a.tick=t;
    if(t===43)a.presses.push("shop.buy:hairspray");
    const left=a.hands.left;
    assert(left.holds===undefined && a.hands.right.holds===undefined);
    if(aim>=0){
      const k=t-aim, u=Math.max(0,Math.min(1,(k+1)/45,(175-k)/45));
      const p=lerp3(left.wrist.p,to,u);
      left.wrist={p,q:u>.5?point(w,p,target):left.wrist.q};
      left.pinch=k>=69 && k<81?1:0;
      left.joints=jointsOf("left",left.wrist,left.pinch,left.curl);
    }
    const pending=w.game.pending;
    if(playing && pending?.actor==="You" && t%30===0){
      const turn=w.game.view!.toCallStacks>0?"a":"b";
      const key=pending.what==="ante"?"a":pending.what==="draw"?"d":pending.what==="show"?"s":turn;
      const press=keys.press(w,key);
      if(press){a.presses.push(press);inputKeys.push(t+":"+key);}
    }
    return a;
  }});
  const bottle=w.things.list.find(b=>b.kind==="whiskey_bottle")!;
  const past:{tick:number;parts:string[];sounds:number}[]=[];
  let started=false,released=false,wasHeld=false,pushed=-1;
  // Eight ticks of pre-roll keep the seven previous wrists used by the game's draw.
  const snap=(label:string)=>{
    assert.equal(past.length,9);
    const take={format:"vr-poker-world-take",version:1,preset:w.preset,seed,mode:"capture",
      startTick:past[0].tick,ticks:8,clock:clockNumbers(config),autoplay:w.hands.autoplay,cards:null,line:null,
      captions:w.ui.captionsOn,script:[],standIns:set.standIns,disturbances:[],
      slices:Object.fromEntries(TAKE_SLICES.map((key,i)=>[key,past.map((r,t)=>[t,JSON.parse(r.parts[i])])])),
      sound:w.sound.events,soundCount:past.map((r,t)=>[t,r.sounds])};
    if(process.env.B16818_SAVE==="1"){
      mkdirSync("out/B16818",{recursive:true});
      writeFileSync("out/B16818/"+label+".json",JSON.stringify(take),{flag:"wx"});
    }
    log({label,input:w.tick-1,worldTick:w.tick,eye:w.hands.head,captions:w.ui.captionsOn});
  };
  let resuming=false;
  const step=()=>{
    const t=w.tick,start=performance.now();
    e.step();
    const ms=performance.now()-start;
    for(const h of w.game.happenings)if(h.kind==="pot_ended")log({t,endedBy:h.endedBy,winners:h.winners});
    if(started && !resuming){
      past.push({tick:w.tick,parts:TAKE_SLICES.map(s=>JSON.stringify(w[s])),sounds:w.sound.events.length});
      if(past.length>9)past.shift();
      const held=w.hands.right.holds===bottle.id;
      if(held!==wasHeld){
        released=wasHeld;wasHeld=held;
        log({t,held,where:bottle.where,p:bottle.p,v:bottle.v,skipped:src.skipped});

      }
      if(t===pushed+75 && pushed>=0)log({t,bottle:bottle.p,where:bottle.where,held,asleep:bottle.asleep});
    }
    if(end<0){costs.push(lastShop);if(costs.length>120)costs.shift();}
    if(t===end || t===end+1 && end>=0)log({t,ms,shopMs:lastShop,...counts(w),...poses(w)});
  };
  const find=()=>w.things.list.find(t=>t.id===id);
  while(w.tick<3200){
    step();
    id=w.shop.bought.find(o=>o.item==="hairspray")?.uid??"";
    if(id && find()?.asleep && find()?.where==="table" && !find()?.data.path)break;
  }
  const can=find();
  log({served:w.tick-1,id,p:can?.p,where:can?.where,orders:w.shop.orders,pending:w.game.pending});
  assert(can && can.asleep && can.where==="table");
  for(let i=0;i<90;i++)step();
  src.add([{do:"take",thing:id,hand:"left"}]);
  for(let i=0;i<160;i++)step();
  log({at:w.tick-1,grip:w.hands.left.holds,skipped:src.skipped});
  assert.equal(w.hands.left.holds,id);
  for(let n=1;n<=4 && taken<0;n++){
    const head=w.men.Vince.headDrawn!.p;
    to=add(head,scale(norm(sub(w.hands.head.p,head)),.4));
    aim=w.tick;
    for(let i=0;i<360 && taken<0;i++)step();
    const sprays=set.shop.dispatchedEvents().filter(x=>x.event.startsWith("use.hairspray")).map(x=>x.event);
    log({aim,n,sprays,held:w.hands.left.holds});
    aim=-1;
  }
  assert(taken>=0);
  src=fingers();origin=w.tick;
  for(let i=0;i<90;i++)step();
  assert.equal(can.where,"away");
  playing=true;
  for(let i=0;i<16000 && end<0 && !w.game.over;i++){
    step();
    for(const h of w.game.happenings){
      if(h.kind==="pot_ended"){
        started=true;
        log({startTake:w.tick,bottle:bottle.id,p:bottle.p});
        src.add([{do:"take",thing:bottle.id,hand:"right"}]);
      }
      if(h.kind==="pot_pushed"){
        pushed=w.tick-1;
        log({pushed,held:w.hands.right.holds,p:bottle.p,skipped:src.skipped});
        src.add([{do:"put",hand:"right",at:[-.16,.01]}]);
      }
    }
  }
  playing=false;
  const row=back(w)?.find(r=>r.id===id);
  costs.sort((a,b)=>a-b);
  log({end,inputKeys:inputKeys.slice(0,15),pending:w.game.pending,row,shopMs,priorShopMedianMs:costs[60],
    priorShopP95Ms:costs[114],same:JSON.stringify(row?.v)===JSON.stringify(plan?.v)});
  assert(end>=0 && row && plan);

  assert.deepEqual(row.p,plan.p);
  if(plan.how==="roll")assert.deepEqual(row.v,plan.v);
  let last=row.p,maxStep=0,peakPaths=0;
  const startHead=w.men.Vince.headDrawn!.p;
  let drift=0;
  for(let i=1;i<=300;i++){
    step();

    assert.equal(find(),can);
    assert(finite(can.p)&&finite(can.v)&&can.q.every(Number.isFinite));
    maxStep=Math.max(maxStep,dist(last,can.p));last=[...can.p];
    drift=Math.max(drift,dist(w.men.Vince.headDrawn!.p,startHead));
    peakPaths=Math.max(peakPaths,counts(w).gather);
    const ev=w.things.happened.filter(h=>h.id===id||h.on===id);
    if(i===1 || i%30===0 || ev.length || can.asleep)
      log({t:w.tick-1,p:can.p,q:can.q,v:can.v,where:can.where,asleep:can.asleep,ev});
    if(can.asleep)break;
  }

  const rest=w.tick-1;
  const ready=can.asleep && can.where==="table" && insideReach([can.p[0],can.p[2]]) && grabNear(w.things,can.p)===id;
  const miss=plan.end?Math.hypot(plan.end[0]-can.p[0],plan.end[1]-can.p[2]):null;
  log({rest,id,p:can.p,on:can.data.on,ready,drift,peakPaths,maxStep,miss,orders:w.shop.bought.length});
  assert(can.asleep && w.shop.bought.length===1);
  // Unlike an endpoint classification, neither the polygon nor grabNear gates the attempt.
  assert.equal(plan.how,"roll");
  assert(plan.end && released);
  log({phase:"attempt",inside:insideReach([can.p[0],can.p[2]]),near:grabNear(w.things,can.p)});
  assert.equal(can.data.on,"felt");
  const restP:Vec3=[...can.p],bottleP:Vec3=[...bottle.p];
  const identity=()=>{
    assert.equal(find(),can);
    assert.equal(w.things.list.filter(b=>b.id===id).length,1);
    assert.equal(w.shop.bought.length,1);
    assert.equal(w.shop.bought[0].uid,id);
    assert(finite(can.p) && finite(can.v) && can.q.every(Number.isFinite));
  };
  const evidence=()=>({tick:w.tick-1,id,where:can.where,owner:can.owner,heldBy:can.heldBy,
    hand:w.hands.left.holds,blend:w.hands.left.gripBlend,wrist:w.hands.left.wrist.p,
    p:can.p,rise:can.p[1]-restP[1],bottleShift:dist(bottle.p,bottleP),skipped:src.skipped});
  const sprayRows=()=>w.sound.events.filter(o=>o.tick>rest && o.id.startsWith("spray.") && o.action==="play")
    .map(({tick,id,source})=>({tick,id,source}));
  const hitRows=()=>set.shop.dispatchedEvents().filter(o=>o.dispatchedTick>rest && o.event.startsWith("use.hairspray"))
    .map(({event,dispatchedTick})=>({event,dispatchedTick}));
  src.add([{do:"take",thing:id,hand:"left"}]);
  let grip=-1,full=-1,rise=0;
  for(let i=0;i<200;i++){
    step();identity();
    if(w.hands.left.holds===id){
      if(grip<0){grip=w.tick-1;log({phase:"touch",...evidence()});}
      if(full<0 && w.hands.left.gripBlend===1){
        full=w.tick-1;
        log({phase:"grip",...evidence()});
        snap("grip");
      }
      rise=Math.max(rise,can.p[1]-restP[1]);
    }
    if(i%30===29 || w.hands.left.holds!==null && w.hands.left.holds!==id)
      log({phase:"reach",...evidence()});
    if(i>15 && src.idle() && (full>=0 || grip<0))break;
  }
  log({phase:"afterTake",grip,full,peakRise:rise,...evidence(),sprays:sprayRows()});
  assert(grip>rest && full>=grip && w.hands.left.holds===id && can.heldBy==="left");
  // Same feedback as the initial use, with a fresh trigger. Aim from the player's
  // side of the table rather than extending the wrist to the dealer's seat.
  target="Sal";
  const sal=w.men.Sal.headDrawn!.p;
  to=add(sal,scale(norm(sub(w.hands.head.p,sal)),.9));
  aim=w.tick;
  for(let i=0;i<180;i++){
    step();identity();
    if(w.hands.left.holds===id)rise=Math.max(rise,can.p[1]-restP[1]);
    if(i===41 || i===69 || i===74 || i===95)log({phase:"aim",i,...evidence(),sounds:sprayRows(),hits:hitRows()});
    if(i===41)snap("lift");
    if(i===74)snap("spray");
  }
  aim=-1;
  log({phase:"used",peakRise:rise,...evidence(),sounds:sprayRows(),hits:hitRows()});
  assert(rise>.08);
  assert(sprayRows().some(o=>o.tick>=full && o.source==="thing:"+id && (o.id==="spray.burst" || o.id==="spray.stream")));
  resuming=true;
  playing=true;
  const keysBefore=inputKeys.length;
  let ante=-1;
  for(let i=0;i<2500 && ante<0 && !w.game.over;i++){
    step();identity();
    for(const h of w.game.happenings){
      if(h.kind==="ante_paid" || h.kind==="ante_called" || h.kind==="hand_started")
        log({phase:"nextHand",tick:w.tick-1,event:h});
      if(h.kind==="ante_paid" && h.seat==="You")ante=w.tick-1;
    }
  }
  log({phase:"continued",ante,keys:inputKeys.slice(keysBefore),orders:w.shop.bought,over:w.game.over,...evidence()});
  assert(ante>full && inputKeys.slice(keysBefore).some(k=>k.endsWith(":a")));
},150000);
