import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { headsetSource } from "../../src/core/headset";
import { isVinceMiss } from "../../src/core/dart-miss";
import { emptyWorld, stillInputs, type World, type Vec3, type Pose, type HandSide } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { gestureFree } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { SEATS } from "../../src/scenes/table/layout";
import { stepBought } from "../../src/scenes/table/bought";
import { headsOf, letFly, makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { dartReach } from "../../src/shop/dartApproach";
import { shopSystem, vinceDartReserved } from "../../src/shop/system";
import { dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { readTheList } from "../../src/sound/testing/listread";

const clock=clockNumbers(), hz=clock.tickHz, k=hz/clock.puppetStepHz, cuffs="shoot his cuffs";
const print=(name:string,row:unknown)=>console.log("B16737",name,JSON.stringify(row));
const event="use.darts.hit.vince";
const summary=(w:World,id:string)=>{
  const t=w.tick-1, s=w.men.Vince, d=w.things.list.find(x=>x.id===id)!;
  const pose=linePoseAt(w,"Vince",w.tick,k), held=dartsHeldOf(w).find(x=>x.id===id);
  return {t,image:w.tick,action:s.action,start:s.actionSince,end:s.actionUntil,busy:s.busyUntil,
    R:s.handR && [...s.handR],free:gestureFree(s,w.tick),phase:dartReach(w.shop)?.phase,
    where:d.where,ask:!!w.shop.usedUp?.includes(id),held:!!held,throwTick:held?.throwTick,
    line:pose?.id,share:pose?.R.share,temper:w.shop.temper.Vince};
};

// Synthetic grip, inventory and action boundaries. Contact is NOT inserted:
// three free ticks from B16708 trail.json:632-648 with a fresh short release.
// Men are supplied, not stepped. A given cuff lasts 96 ticks and both ends
// are puppet boundaries. The first image after H shows action at T=H+1.
const A=120,E=A+96;
for(const [label,H,busy] of [
  ["start H-1",A+1,true],["start H",A,true],["start H+1",A-1,true],
  ["end H+1",E-1,true],["end H+21",E-21,true],["end H+24",E-24,true],
  ["end H+25",E-25,true],["free short lead",A-1,false],
] as const) it("synthetic "+label,()=>{
  const w=emptyWorld(config,16737), shop=shopSystem(), ctx={config,clock,random:createRandom(w.seed)};
  const grip=H-4,uid="bought.4",id=uid+".2";
  w.tick=grip;
  shop.init!(w,ctx);
  const buying=shop.engine().buying;
  buying.purchaseHistory.push({itemId:"darts", tick:12, priceDollars:20, uid});
  buying.looseItems.push({itemId:"darts",uid:id,spawnedAtTick:12,flags:{},inView:true,onTable:false,broken:false,confiscatedByVince:false});
  const d=makeThing(w.things,"dart",[-.6140327856147723,1.02985935,.20431655353468647],
    {id,owner:"You",where:"hand",data:{takenTick:grip,bought:uid}});
  d.heldBy="left";
  const hand=w.hands.left,more=w.hands.more.left;
  hand.tracked=true; hand.holds=id; more.grabbedAt=grip;
  const rows:ReturnType<typeof summary>[]=[],hits:number[]=[];
  let reserved=false;
  for(;w.tick<=H+38;){
    const t=w.tick,T=t+1,s=w.men.Vince;
    w.things.happened=[];
    if(t===grip+1){
      hand.holds=null; more.lastHeld=id; more.letGoAt=t;
      more.v=[-2.052846286335428,-.774486,-1.7121877997039783];
      d.heldBy=null; letFly(d,[...more.v]);
    } else if(t>grip+1){
      stepBought(w,t,clock);
      stepFreeThings(w.things,clock,t,headsOf(w.men));
    }
    const active=busy&&T>=A&&T<E;
    s.action=active?cuffs:"idle"; s.actionSince=active?A:T>=E?E:0; s.actionUntil=active?E:T+4;
    if(w.things.happened.some(e=>e.id===id&&e.what==="hit"&&e.on==="Vince")) hits.push(t);
    if(t===H) reserved=vinceDartReserved(w,T,hz);
    shop.step(w,stillInputs(t,config),t,ctx); w.tick++;
    rows.push(summary(w,id));
  }
  const held=rows.filter(r=>r.held),posed=held.filter(r=>r.line==="G3.05");
  const sounds=shop.engine().sounds.filter(s=>["darts.bounce","catch.palm","darts.board"].includes(s.id));
  const board=stuckDartsOf(w).filter(d=>d.id===id&&d.by==="Vince");
  const events=shop.dispatchedEvents().filter(e=>e.event===event).map(e=>({...e,miss:isVinceMiss(e)}));
  print(label,{H,hits,reserved,impact:rows[4],ack:rows[5],held:held.length,posed:posed.length,
    firstPose:posed[0],last:rows[28],sounds,board,events});
  expect(hits).toEqual([H]);
  expect(rows.some(r=>r.phase)).toBe(false);
  expect(rows.some(r=>r.action===cuffs&&r.line==="G3.05")).toBe(false);
  expect(rows.filter(r=>r.ask).map(r=>r.t)).toEqual(reserved?[]:[H]);
  expect(sounds.filter(s=>s.tick===H+1).map(s=>s.id)).toEqual([reserved?"darts.bounce":"catch.palm"]);
  expect(held.length).toBe(reserved?0:24);
  expect(board.length).toBe(reserved?0:1);
  // Diagnostic, not an assertion that the current boundary is desirable.
  if(label==="free short lead"||label==="end H+1") expect(posed.length).toBe(24);
  if(label==="start H-1"||label==="end H+25") expect(reserved).toBe(true);
});

// A separate night. Pick a fixed input seed using disconnected stream copies
// only, not a simulation or a replacement of a single engine draw. Consecutive
// cuff choices give one waiting player a bounded opportunity after delivery.
function choice(){
  for(let seed=16737;seed<18000;seed++){
    const r=createRandom(seed).stream("vince.business");
    if(Array.from({length:4},()=>{r.next();return r.next()<3/8;}).every(Boolean)) return seed;
  }
  throw Error("no input seed");
}

it("one real purchase and controller stroke late in natural cuffs",async()=>{
  console.log((await readTheList()).said);
  const seed=choice(),n=startNight({preset:"night.later",seed,mode:"live",autoplay:false,byHands:true});
  const e=n.engine,w=e.world,s=w.men.Vince,shop=n.set.shop,init=stillInputs(0,config);
  // Controller geometry from B15650/mixed.test.ts:49-62,174-186,220-255.
  // Only the buy press is scripted; there is no ball, injected hit, action,
  // timer, state write, table spy, shop substitution or next-business edit.
  const wrist:Record<HandSide,Pose>={left:restPose("left",config),right:restPose("right",config)};
  let lean:Vec3=[0,0,0],trigger=0;
  const hand=(side:HandSide)=>{
    const {p,q}=wrist[side];
    return {joints:null,grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},trigger:side==="left"?trigger:0,squeeze:0};
  };
  const xr=headsetSource(()=>({head:{...init.head,p:add(init.head.p,lean)},left:hand("left"),right:hand("right")}),init);
  n.setSource({name:xr.name,at(t,world){
    const input=xr.at(t,world);
    if(t===30) input.presses.push("shop.buy:darts");
    return input;
  }});
  const spends:unknown[]=[],actions:unknown[]=[];
  const step=(count=1)=>{
    for(let i=0;i<count;i++){
      e.step(1);
      for(const r of w.game.happenings) if(r.kind==="money_spent") spends.push({...r});
      if(s.actionSince===w.tick) actions.push([s.action,w.tick,s.actionUntil,s.nextBusinessAt]);
    }
  };
  function move(to:Pose,count:number,body=lean){
    const from=wrist.left,base=lean;
    for(let i=1;i<=count;i++){
      lean=lerp3(base,body,i/count);
      wrist.left={p:lerp3(from.p,to.p,i/count),q:qSlerp(from.q,to.q,i/count)};
      step();
    }
  }
  const darts=()=>w.things.list.filter(t=>t.kind==="dart"&&t.data.bought==="bought.1");
  while(w.tick<2200&&!(darts().length===3&&darts().every(t=>t.asleep))) step();
  print("served",{seed,tick:w.tick,spends,actions,order:w.shop.bought,darts:darts().map(t=>[t.id,t.where,t.p])});
  expect(darts()).toHaveLength(3);
  const d=darts().sort((a,b)=>a.p[0]-b.p[0])[0]!,id=d.id;
  const g=graspPose("left",config,tablePort.shape(w,id)!),shoulder=shoulderOf("left",config);
  const body=scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.49));
  move({...g,p:add(g.p,[0,.08,0])},48,body); move(g,12); step(5); trigger=1; step(22);
  move({...g,p:add(g.p,[0,.12,0])},15);
  const start:Pose={q:g.q,p:[-.08,1.03,.62]};
  move(start,36,[0,0,-.22]); step(6);
  print("grip",{id,holds:w.hands.left.holds,taken:d.data.takenTick,tick:w.tick,p:d.p});
  expect(w.hands.left.holds).toBe(id);
  while(w.tick<4100&&!(s.action===cuffs&&s.actionUntil-w.tick===28)) step();
  print("window",{tick:w.tick,actions,action:s.action,since:s.actionSince,until:s.actionUntil});
  expect(s.action).toBe(cuffs);
  expect(s.actionUntil-w.tick).toBe(28);
  const initial:Vec3=[...d.p],target:Vec3=[SEATS.Vince.at[0],initial[1],SEATS.Vince.at[1]];
  const delta=scale(add(scale(norm(sub(target,initial)),3.45),[0,.84,0]),1/hz);
  for(let i=1;i<=4;i++){
    expect(w.hands.left.holds).toBe(id);
    if(i===4) trigger=0;
    move({...start,p:add(start.p,scale(delta,i))},1);
  }
  const launch=w.tick-1;
  print("stroke",{initial,delta,launch,letGo:w.hands.more.left.letGoAt,id,last:w.hands.more.left.lastHeld,p:d.p,v:d.v,where:d.where});
  expect(d.where).toBe("air");
  const man=await joinHeld("Vince","rough",true) as unknown as BuiltVince;
  try{
    reachVince(man,config);
    const wristR=man.root.getObjectByName("hand_R")!,pad=man.root.getObjectByName("index_3_R")!;
    let prev:Vector3|undefined;
    const hits:number[]=[],lines:unknown[]=[],rows:ReturnType<typeof summary>[]=[];
    for(let i=0;i<90;i++){
      step();
      const row=summary(w,id),contacts=w.things.happened.filter(x=>x.id===id);
      rows.push(row);
      if(contacts.some(c=>c.on==="Vince"&&c.what==="hit")) hits.push(row.t);
      for(const l of w.talk.started) if(l.lineId==="G3.05") lines.push(l.startTick);
      const draw=man.drawAt(w,w.tick),now=wristR.getWorldPosition(new Vector3());
      const mm=prev?prev.distanceTo(now)*1000:null;
      prev=now;
      if(i<50||contacts.length) print("sample",{...row,contacts,p:d.p,heldRow:dartsHeldOf(w)[0],
        applied:draw.order.includes("line"),drawn:draw.drawn.name,wrist:now.toArray(),travelMm:mm,
        indexCentreMm:pad.getWorldPosition(new Vector3()).distanceTo(new Vector3(...d.p))*1000});
    }
    const sounds=shop.engine().sounds.filter(x=>["catch.palm","darts.board","darts.bounce"].includes(x.id));
    const events=shop.dispatchedEvents().filter(x=>x.event===event).map(x=>({...x,miss:isVinceMiss(x)}));
    const board=stuckDartsOf(w).filter(x=>x.id===id),held=rows.filter(r=>r.held);
    print("result",{seed,spends,launch,hits,asked:rows.filter(r=>r.ask),held:held.length,
      busyHeld:held.filter(r=>r.action===cuffs).length,posed:held.filter(r=>r.line==="G3.05").length,
      board,sounds,events,lines,heard:shop.heardByHands().filter(x=>x.by==="throw")});
    expect(spends.length).toBeGreaterThan(0);
    expect(hits).toHaveLength(1);
    expect(rows.find(r=>r.t===hits[0])?.action).toBe(cuffs);
    expect(rows.some(r=>r.action===cuffs&&r.line==="G3.05")).toBe(false);
    expect(events).toHaveLength(1);
    // Physical requirement: don't credit a catch during a committed cuff.
    expect(held.filter(r=>r.action===cuffs).map(r=>r.t)).toEqual([]);
  }finally{man.dispose();}
});
