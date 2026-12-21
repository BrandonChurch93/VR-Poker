// One paid flare each. Controller-only purchase and reach; shortcuts only for poker.
import { beforeAll, expect, it } from "vitest";
import { Quaternion,Vector3,type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource,seatFromHead,intoRoom,outOfRoom } from "../../src/core/headset";
import { stillInputs,type Pose,type Vec3,type HandSide } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { cardOf } from "../../src/game/cards";
import { add,sub,dist,rot,scale,norm,lerp3,qAxis,qMul,qConj,qSlerp } from "../../src/hands/math";
import { restPose } from "../../src/hands/poses";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { shoulderOf,SLEEVE } from "../../src/hands/sleeve";
import { HAND,qFacing } from "../../src/hands/skeleton";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardPoseOfWorld,cardStateOfWorld,cardPointOfUv,indexTipOf,fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { HEAD_MARGIN_M,FAST_HAND_MPS } from "../../src/shop/hears";
import { serveWayOf,type ServeWay } from "../../src/scenes/table/bought";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf,potOf,worthOf } from "../../src/scenes/table/money";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import steps from "../../src/scenes/sal/built/headsteps.json";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async()=>{await readTheList();});
const hz=config.clock.tickHz;
const choices:Record<string,string>={ante:"a",turn:"ab",draw:"d",show:"s"};
const seats=["You","Sal","Vince","Donnie"] as const;
const faces=Array.from({length:52},(_,i)=>cardOf(i));
const v=(a:number[])=>new Vector3().fromArray(a);
const orient=(o:Object3D)=>o.getWorldQuaternion(new Quaternion()).normalize();
const point=(o:Object3D)=>o.getWorldPosition(new Vector3());
const floor:Pose={p:[.07,1.27,.06],q:[0,0,0,1]},seat=seatFromHead(floor,config);
const stretch:Vec3=[.071,.026,-.443], zero:Vec3=[0,0,0];
const origin=add(shoulderOf("left"),stretch);
const ready:Pose={p:add(origin,[.03,.077,-.17]),q:qFacing([.15,.48,-.86],[.96,-.25,0])};
type Target={tick:number;p:Vec3;gap:number};

async function run(aim?:Target){
  const sal=await joinFromDisk("rough",{stepped:false});seatSal(sal,config);
  const n=startNight({preset:"night.later",seed:1060,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world, init=stillInputs(0,config), keys=pokerKeys();
  const wrist:Record<HandSide,Pose>={left:restPose("left",config),right:restPose("right",config)};
  let lean=zero, deal=false, asked=-1,end=-1,next=-1;
  const read=(side:HandSide)=>{
    const {p,q}=wrist[side], grip=intoRoom(seat,outOfRoom(seat,{p:sub(p,rot(q,GRIP_TO_WRIST)),q}));
    return {grip,joints:null,trigger:0,squeeze:0};
  };
  const xr=headsetSource(()=>({head:intoRoom(seat,{p:add(floor.p,lean),q:floor.q}),left:read("left"),right:read("right")}),init);
  const presses:unknown[]=[],events:GameEvent[]=[],faults:string[]=[],book:unknown[]=[],history:unknown[]=[];
  n.setSource({name:"controllers",at(tick,world){
    const input=xr.at(tick,world), {pending,view,stepNumber}=world.game;
    if(deal && pending?.actor==="You" && asked!==stepNumber && (view?.handNumber===1||pending.what==="ante")){
      const key=[...(choices[pending.what]??"")].map(c=>keys.press(world,c)).find(Boolean);
      if(key){asked=stepNumber;input.presses.push(key);presses.push([tick,key]);}
    }
    return input;
  }});
  const pose=()=>{
    const s=w.men.Sal,h=s.headDrawn!,{face,cigar,now}=sal.drawAt(w,w.tick);
    sal.root.updateMatrixWorld(true);
    const bone=(name:string)=>sal.root.getObjectByName(name)!;
    return {t:w.tick,action:s.action,since:s.actionSince,until:s.actionUntil,clip:now.name,look:s.lookAt,
      eyes:JSON.stringify(face.eyes),blink:[face.shapes.eyeBlinkLeft,face.shapes.eyeBlinkRight],
      head:v(steps.middleOwn).applyMatrix4(sal.body.head.matrixWorld),q:orient(sal.body.head),
      sum:v(h.p),turn:new Quaternion().fromArray(h.q).normalize(),mouth:v(h.mouth!),tip:h.cigar&&v(h.cigar.p),
      atMouth:h.cigar?.atMouth,cigar,L:point(bone("hand_L")),R:point(bone("hand_R")),
      holds:JSON.stringify([sal.body.holds.L.matrixWorld.elements,sal.body.holds.R.matrixWorld.elements]),
      prop:JSON.stringify(w.things.list.filter(t=>t.data.bought==="bought.1").map(t=>[t.id,t.p,t.q,t.heldBy,t.where])),
      cash:JSON.stringify(w.things.list.filter(t=>["stack","roll","bill","card"].includes(t.kind)).map(t=>[t.id,t.p,t.q,t.heldBy,t.owner])),
      startled:s.startledAt,temper:s.temper};
  };
  const frames=new Map<number,ReturnType<typeof pose>>();
  const blocks:unknown[]=[],lines:unknown[]=[],actions:unknown[]=[],paid:unknown[]=[];
  let last=-1,phase="",way:ServeWay|undefined,checkpoint=-1;
  let target:Target={tick:-1,p:zero,gap:Infinity},maxLean=0,arm=0,drawn=0,headSpeed=0,speed=0,old=zero;
  let landing:Record<string,unknown>|undefined,nearest=Infinity,takeGap=Infinity;
  const balance=()=>{
    const view=w.game.view!;
    if(worthOf(potOf(w.things))!==view.potStacks || seats.some(p=>worthOf(moneyOf(w.things,p))!==view.seats[p].stacks)) faults.push("cash "+w.tick);
    book.push([w.tick,view.potStacks,seats.map(p=>[p,view.seats[p].dollars,view.seats[p].stacks])]);
  };
  const step=()=>{
    const t=w.tick,s=w.men.Sal, action=s.action, since=s.actionSince,phaseNow=w.shop.serve?.phase;
    const h=s.headDrawn!, a=wrist.left.p;
    const sampling=action==="serve" && !!phaseNow;
    const y=sampling?rot(qConj(h.q),sub(a,h.p))[1]:null;
    if(action==="take the money")takeGap=Math.min(takeGap,dist(h.p,origin));
    if(sampling){
      const item=w.things.list.find(x=>x.data.bought==="bought.1");
      if(item && !way) way=serveWayOf(w.things.list,item)??undefined;
      const d=dist(h.p,origin);
      nearest=Math.min(nearest,d);
      if(way && t>=way.fromTick+12 && t<=way.downTick-3 && d<target.gap){
        target={tick:t,p:[...h.p],gap:d};
      }
    }
    n.engine.step(1);
    const view=w.game.view;
    const cards=cardsOf(w.things);
    if(cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
      const i=Number(c.data.index), f=faces[i];
      return !f || c.id!=="card."+i || c.data.rank!==f.rank || c.data.suit!==f.suit;
    })) throw Error("deck "+t);
    for(const e of w.game.happenings){
      events.push(e);
      if(e.kind==="move_refused")faults.push("refused "+t);
      if(e.kind==="money_spent")paid.push(e);
      if(e.kind==="hand_ended"){end=t;balance();if(seats.some(p=>view!.seats[p].dollars!==e.dollarsAfter[p]))faults.push("award");}
    }
    if(end>=0 && view?.handNumber===2 && w.game.pending?.actor==="You" && w.game.pending.what==="turn" &&
      cards.filter(c=>c.owner==="You" && c.asleep && c.data.spot==="row" && !c.data.path).length===5){next=t;balance();}
    const after=w.men.Sal;
    if(after.actionSince!==last){last=after.actionSince;actions.push([last,after.action,after.actionUntil,...after.args]);}
    const label=w.shop.serve?.phase??"-";
    if(phase!==label){history.push([w.tick,label,after.action]);phase=label;}
    for(const l of w.talk.started)if(l.speaker==="Sal")lines.push([l.lineId,l.setOffTick,l.startTick]);
    const by=sub(w.hands.head.p,init.head.p);
    maxLean=Math.max(maxLean,dist(by,zero));headSpeed=Math.max(headSpeed,hz*dist(old,by));old=by;
    for(const side of ["left","right"] as const){
      const o=add(shoulderOf(side),by),real=w.hands.more[side].real.p;
      arm=Math.max(arm,dist(o,real));drawn=Math.max(drawn,dist(o,w.hands[side].wrist.p));
      if(!w.hands[side].tracked || !w.hands.more.bodyWithHead || w.hands[side].holds ||
          dist(real,wrist[side].p)>1e-6) faults.push("tracking "+t);
    }
    const more=w.hands.more.left,b=more.blockedBy;
    if(b)blocks.push([t,b.man,b.part,b.hand,b.speed,y]);
    if(n.set.shop.heardByHands().some(e=>e.by==="touch" && e.tick===t)){
      landing={t,action,since,phaseNow,y,real:[...more.real.p],shown:[...w.hands.left.wrist.p],speed:Math.hypot(...more.v),b,held:w.hands.left.holds};
    }
    if((sampling || phaseNow || w.shop.serve) && !deal)frames.set(w.tick,pose());
    if(checkpoint<0 && w.shop.bought.some(r=>r.uid==="bought.1"))checkpoint=w.tick;
  };
  const wait=(done:()=>boolean)=>{while(!done() && w.tick<11500 && !w.game.over)step();};
  const move=(l:Pose,r:Pose,body:Vec3,count:number)=>{
    const x=wrist.left,z=wrist.right,base=lean;
    for(let i=1;i<=count;i++){
      const poseAt=(from:Pose,to:Pose)=>({p:lerp3(from.p,to.p,i/count),q:qSlerp(from.q,to.q,i/count)});
      const before=wrist.left.p;
      lean=lerp3(base,body,i/count);wrist.left=poseAt(x,l);wrist.right=poseAt(z,r);
      speed=Math.max(speed,hz*dist(before,wrist.left.p));step();
    }
  };
  wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
  const right=(p:Pose,count:number)=>move(wrist.left,p,lean,count);
  move(wrist.left,wrist.right,[0,0,-.26],30);
  for(const goal of ["open","Bad ideas","flare","buy","back"]){
    const face=cardPoseOfWorld(w)!,state=cardStateOfWorld(w);
    const uv=goal==="open"?[.5,.5,.5,.5]:getHouseCardLayout(state).regions.find(r=>r.id===goal || r.kind===goal)!.uv;
    const center=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
    const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
    const tip=indexTipOf("right",{p:zero,q},0,[.3,.25,.3,.3,.3]);
    const at=(y:number)=>({p:sub(add(center,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q});
    right(at(.055),Math.max(10,Math.ceil(dist(wrist.right.p,at(.055).p)/.02)));
    right(at(.0002),8);
    if(!fingerOnCard(w,"right",face,state).touching) faults.push("card "+goal);
    right(at(.055),8);
  }
  const idle:Pose={...restPose("right",config),p:[.31,.97,.44]};
  move(ready,idle,stretch,52);
  if(aim && aim.tick>0){
    wait(()=>w.tick>=aim.tick-8);
    const to=add(origin,scale(norm(sub(aim.p,origin)),.555));
    move({p:to,q:ready.q},idle,stretch,8);
    move(ready,idle,stretch,15);
  }
  wait(()=>checkpoint>0 && w.tick>checkpoint+32 && w.men.Sal.action!=="serve");
  const served=w.things.list.filter(t=>t.data.bought==="bought.1").map(t=>[t.id,t.kind,t.owner,t.where,t.p.slice()]);
  move(restPose("left",config),restPose("right",config),zero,54);
  deal=true;
  wait(()=>next>=0);
  const sent=n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.")||e.event==="buy.flare");
  const heard=n.set.shop.heardByHands().filter(e=>e.by==="touch");
  const sounds=n.set.shop.engine().sounds.filter(e=>e.id.startsWith("hit.")).map(e=>[e.id,e.source]);
  const outcome=events.filter(e=>["pot_pushed","pot_ended","hand_ended","move_refused"].includes(e.kind));
  const result={active:!!aim,target,nearest,takeGap,history,way,checkpoint,served,paid,actions,blocks,heard,landing,sent,lines,sounds,
    presses,book,outcome,end,next,maxLean,headSpeed,speed,arm,drawn,faults,samples:frames.size};
  console.log("SERVE",JSON.stringify(result));sal.dispose();
  return {...result,frames};
}
let control:Awaited<ReturnType<typeof run>>;
it("paid sliding serve with the open hand kept short",async()=>{
  control=await run();
  expect(control.heard).toEqual([]);
  expect(control.target.tick).toBeGreaterThan(0);
},60000);
it("extends only the open left hand during the same carry",async()=>{
  if(!control?.way || control.target.tick<0)throw Error("no measured active serve");
  const h=await run(control.target), tick=h.heard[0]?.tick??control.target.tick;
  const deltas=Array.from(h.frames.values()).filter(r=>r.t>=tick-4 && r.t<=tick+24).map(r=>{
    const b=control.frames.get(r.t)!;
    return {t:r.t,action:r.action,clip:r.clip,since:r.since,until:r.until,
      sameAction:b.action===r.action && b.since===r.since && b.until===r.until && r.clip===b.clip,
      L:r.L.distanceTo(b.L),R:r.R.distanceTo(b.R),head:r.head.distanceTo(b.head),angle:r.q.angleTo(b.q),
      sum:r.sum.distanceTo(b.sum),turn:r.turn.angleTo(b.turn),mouth:r.mouth.distanceTo(b.mouth),
      cigar:r.cigar,teeth:r.atMouth,tip:b.tip&&r.tip?.distanceTo(b.tip),holds:r.holds===b.holds,
      look:r.look,eyes:r.eyes===b.eyes,blink:r.blink,shortBlink:b.blink,temper:r.temper,startled:r.startled,
      prop:r.prop===b.prop,cash:r.cash===b.cash};
  });
  console.log("POSE",JSON.stringify(deltas));
  for(const r of [h,control]){
    expect.soft(r.faults).toEqual([]);
    expect.soft(r.maxLean).toBeLessThanOrEqual(.45);
    expect.soft(Math.max(r.arm,r.drawn)).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
    expect.soft(r.paid).toMatchObject([{what:"flare",dollars:20,to:"house"}]);
    expect.soft(r.served).toHaveLength(1);
    expect.soft(r.sent.filter(e=>e.event==="buy.flare")).toHaveLength(1);
    expect.soft(r.next).toBeGreaterThan(r.end);
    expect.soft(r.book).toHaveLength(2);
    expect.soft(r.outcome.map(e=>e.kind)).toEqual(["pot_ended","pot_pushed","hand_ended"]);
  }
  for(const k of ["paid","served","checkpoint","history","presses","outcome","book","next"] as const)expect.soft(h[k],k).toEqual(control[k]);
  expect.soft(h.heard).toMatchObject([{by:"touch",what:"slap.Sal"}]);
  expect.soft(h.sent.filter(e=>e.event.startsWith("hands."))).toMatchObject([{event:"hands.slap.sal",raisedTick:tick}]);
  expect.soft(h.landing).toMatchObject({action:"serve",phaseNow:"sliding",held:null});
  expect.soft(tick).toBeLessThan(h.way!.downTick);
  expect.soft(Number(h.landing?.speed)).toBeGreaterThanOrEqual(FAST_HAND_MPS);
  expect.soft(h.blocks.some(b=>Array.isArray(b)&&b[1]==="Sal"&&b[2]==="face"&&b[3]==="open")).toBe(true);
  const early=deltas.filter(r=>r.t>tick && r.t<=tick+12);
  expect.soft(early).toHaveLength(12);
  expect.soft(early.every(r=>r.sameAction && r.holds && r.prop && r.cash && r.teeth && r.cigar==="head" && r.L<1e-5 && r.R<1e-5)).toBe(true);
  expect.soft(early.some(r=>r.angle>.01 && r.turn>.01),"immediate head flinch absent").toBe(true);
},60000);
