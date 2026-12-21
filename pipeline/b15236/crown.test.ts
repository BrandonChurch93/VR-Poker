// One seated controller landing in Sal's physical deal. No named action or scene write.
import { beforeAll, afterAll, it, expect } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatFromHead, intoRoom, outOfRoom, headsetSource } from "../../src/core/headset";
import { stillInputs, type Vec3, type Pose, type HandSide } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { add, sub, dist, norm, rot, qConj, scale, lerp3 } from "../../src/hands/math";
import { restPose } from "../../src/hands/poses";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { gestureFree, gestureAt } from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { CROWN_OVER_EYES_M, HEAD_MARGIN_M, FAST_HAND_MPS } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

let rig: SeatedMen;
beforeAll(async()=>{await readTheList(); rig=await seatThree("rough",false);});
afterAll(()=>rig?.leave());
const hz=config.clock.tickHz, k=hz/config.clock.puppetStepHz;
const seats=["You","Sal","Vince","Donnie"] as const;
const deck=Array.from({length:52},(_,i)=>cardOf(i));
const choices:Record<string,string>={ante:"a",turn:"ab",draw:"d",show:"s"};
const sides=["left","right"] as const, shoulder=shoulderOf("left");
const extension=48, hold=12, cue="hands.hair.vince";
const eye:Pose={p:[.1,1.26,-.2],q:[0,0,0,1]}, seat=seatFromHead(eye,config);
const zero:Vec3=[0,0,0];

function run(plan?:Vec3) {
  const n=startNight({preset:"night.later",seed:1060,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world, keys=pokerKeys(), init=stillInputs(0,config);
  const hands={left:restPose("left",config),right:restPose("right",config)};
  let lean=zero, asked=-1, deal=-1, until=-1, end=-1, next=-1;
  const read=(side:HandSide)=>{
    const {p,q}=hands[side];
    const grip=intoRoom(seat,outOfRoom(seat,{p:sub(p,rot(q,GRIP_TO_WRIST)),q}));
    return {grip,joints:null,squeeze:0,trigger:0};
  };
  const xr=headsetSource(()=>({head:intoRoom(seat,{...eye,p:add(eye.p,lean)}),left:read("left"),right:read("right")}),init);
  const events:GameEvent[]=[], presses:unknown[]=[], lines:number[]=[], faults:string[]=[];
  n.setSource({name:"controllers",at(tick,world){
    const input=xr.at(tick,world), {pending,stepNumber,view}=world.game;
    if(pending?.actor==="You" && asked!==stepNumber && (view?.handNumber===1 || pending.what==="ante")){
      const key=[...(choices[pending.what]??"")].map(c=>keys.press(world,c)).find(Boolean);
      if(key){input.presses.push(key);asked=stepNumber;presses.push([tick,key]);}
    }
    return input;
  }});
  const spans:{from:number;to:number;state:string}[]=[], path:unknown[]=[], sweep:Vec3[]=[];
  const starts=new Set<number>();
  let target=zero, maxLean=0, arm=0, drawn=0, speed=0, peakHead=0, maxError=0;
  let prior=hands.left.p, prev=zero, start=-1, back=-1, due=-1, ledger=0, firstFree=-1;
  let landing:undefined|{tick:number;up:number;radius:number;dealer:string;stage:unknown;real:Vec3};
  const balance=()=>{
    const v=w.game.view!;
    if(worthOf(potOf(w.things))!==v.potStacks ||
      seats.some(s=>worthOf(moneyOf(w.things,s))!==v.seats[s].stacks)) faults.push("cash "+w.tick);
    ++ledger;
  };
  while(w.tick<12000 && next<0 && !w.game.over){
    const t=w.tick, dealer=w.men.Sal.action, stage=w.game.view?.stage;
    if(deal<0 && dealer==="deal"){deal=t;until=w.men.Sal.actionUntil;}
    const a=t-deal, head=w.men.Vince.headDrawn;
    if(deal>=0 && a===extension && head){
      // Nearest upper hair on the visible side, using the rest control's head, not a teleported hand.
      const local=rot(qConj(head.q),sub(shoulder,head.p)), r=head.halfM;
      const y=CROWN_OVER_EYES_M+.039, margin=HEAD_MARGIN_M-.014;
      const f=Math.sqrt(1-(y/(r[1]+margin))**2)/Math.hypot(local[0]/(r[0]+margin),local[2]/(r[2]+margin));
      target=add(head.p,rot(head.q,[f*local[0],y,f*local[2]]));
    }
    if(plan && deal>=0 && a<=2*extension+hold){
      const u=Math.min(1,a/extension,(2*extension+hold-a)/extension);
      const aim=add(shoulder,scale(norm(sub(plan,shoulder)),Math.min(1.007,dist(plan,shoulder))));
      lean=scale(norm(sub(aim,shoulder)),u*Math.min(.449,Math.max(0,dist(aim,shoulder)-.54)));
      hands.left.p=lerp3(restPose("left",config).p,aim,u);
      hands.right.p=add(restPose("right",config).p,scale(lean,.65));
      speed=Math.max(speed,dist(prior,hands.left.p)*hz);prior=hands.left.p;
      peakHead=Math.max(peakHead,dist(prev,lean)*hz);prev=lean;
    }
    const local=head && rot(qConj(head.q),sub(hands.left.p,head.p));
    const radius=local && head ? Math.hypot(...local.map((x,i)=>x/(head.halfM[i]+HEAD_MARGIN_M))):Infinity;
    n.engine.step(1);
    const v=w.game.view, s=w.men.Vince, g=s.gesture;
    const cards=cardsOf(w.things);
    if(cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
      const i=Number(c.data.index), face=deck[i];
      return !face || c.id!=="card."+i || c.data.rank!==face.rank || c.data.suit!==face.suit;
    })) throw Error("deck "+t);
    for(const e of w.game.happenings){
      events.push(e);
      if(e.kind==="hand_ended"){end=t;balance();if(seats.some(p=>e.dollarsAfter[p]!==v!.seats[p].dollars)) faults.push("payout");}
      if(e.kind==="move_refused") faults.push("refused "+t);
    }
    if(end>=0 && v?.handNumber===2 && w.game.pending?.actor==="You" && w.game.pending.what==="turn"){next=t;balance();}
    for(const l of w.talk.started) if(l.lineId==="H1.14") lines.push(l.startTick);
    if(deal<0) continue;
    if(a<=2*extension+hold){
      const by=sub(w.hands.head.p,init.head.p);
      maxLean=Math.max(maxLean,dist(by,zero));
      for(const side of sides){
        const origin=add(shoulderOf(side),by), real=w.hands.more[side].real.p;
        arm=Math.max(arm,dist(origin,real));drawn=Math.max(drawn,dist(origin,w.hands[side].wrist.p));
        if(!w.hands[side].tracked || !w.hands.more.bodyWithHead || w.hands[side].holds ||
          dist(real,hands[side].p)>1e-6) faults.push("tracking "+side+" "+t);
      }
      if(a%8===0 || radius<=1) path.push([t,radius,local?.[1],w.hands.more.left.blockedBy?.part]);
      if(n.set.shop.heardByHands().some(e=>e.tick===t && e.by==="touch"))
        landing={tick:t,up:local![1],radius,dealer,stage,real:[...w.hands.more.left.real.p]};
    }
    if(w.tick%k!==0) continue;
    const free=gestureFree(s,w.tick), deadline=knownNextTick(w,"Vince",s,w.tick,hz,false,true);
    if(g?.event===cue && g.since!=null){starts.add(g.since);if(start<0){start=g.since;due=deadline;}}
    if(landing && firstFree<0 && free) firstFree=w.tick;
    if(a<740){
      const state=[s.action,s.cards,free,w.game.pending?.what,g?.id,g?.cue,g?.since,g?.until,
        deadline===w.tick?"now":deadline].join("/");
      if(spans.at(-1)?.state===state) spans.at(-1)!.to=w.tick;
      else spans.push({from:w.tick,to:w.tick,state});
    }
    if(start<0 || back>=0) continue;
    const active=gestureAt(s,w.tick,k), pose=linePoseAt(w,"Vince",w.tick,k);
    const m=rig.men.Vince, d=m.drawAt(w,w.tick) as {order:string[]};
    if(!active){back=w.tick;if(pose?.id==="H1.14")faults.push("late pose");continue;}
    if(!free || s.carried.length || s.catchMotion || s.handback || s.counter || pose?.L) faults.push("occupied "+w.tick);
    if(active.share && (s.lookAt!=="cards" || pose?.id!=="H1.14" || !d.order.includes("line"))) faults.push("layer "+w.tick);
    if(active.share===1 && pose){
      const tip=m.root.getObjectByName("index_3_R")!.getWorldPosition(new Vector3());
      maxError=Math.max(maxError,tip.distanceTo(new Vector3(...pose.R.at)));
      const h=s.headDrawn!;
      sweep.push(rot(qConj(h.q),sub(tip.toArray() as Vec3,h.p)));
    }
  }
  const heard=n.set.shop.heardByHands().filter(e=>e.by==="touch");
  const sent=n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands."));
  const sounds=n.set.shop.engine().sounds.filter(e=>e.id==="hair.ruffle").map(e=>[e.id,e.source]);
  const outcome=events.filter(e=>["pot_pushed","pot_ended","hand_ended","move_refused"].includes(e.kind));
  const receipt={hit:!!plan,deal,until,target,required:dist(target,shoulder),maxLean,arm,drawn,speed,peakHead,
    path,landing,heard,sent,sounds,lines,spans,firstFree,starts:[...starts],start,due,back,sweep,maxError,
    end,next,ledger,presses,outcome,faults};
  console.log("CROWN",JSON.stringify(receipt));
  return {...receipt,events};
}
let rest:ReturnType<typeof run>;
it("rest control through next turn",()=>{rest=run();expect(rest.heard).toEqual([]);});
it("seated left controller on Vince's hair while Sal deals",()=>{
  const h=run(rest.target);
  for(const r of [rest,h]){
    expect.soft(r.faults).toEqual([]);
    expect.soft(r.ledger).toBe(2);
    expect.soft(r.next).toBeGreaterThan(r.end);
    expect.soft(r.outcome.map(e=>e.kind).sort()).toEqual(["hand_ended","pot_ended","pot_pushed"]);
    expect.soft(Math.max(r.arm,r.drawn)).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
    expect.soft(r.maxLean).toBeLessThanOrEqual(.45);
  }
  expect.soft(h.speed).toBeLessThan(FAST_HAND_MPS);
  expect.soft(h.presses).toEqual(rest.presses);
  expect.soft(h.outcome).toEqual(rest.outcome);
  expect.soft(h.next).toEqual(rest.next);
  expect.soft(h.landing?.dealer).toBe("deal");
  expect.soft(h.landing?.up??0).toBeGreaterThanOrEqual(CROWN_OVER_EYES_M);
  expect.soft(h.landing?.radius??Infinity).toBeLessThanOrEqual(1);
  expect.soft(h.heard).toHaveLength(1);
  expect.soft(h.sent).toMatchObject([{event:cue,raisedTick:h.landing?.tick}]);
  expect.soft(h.sounds).toHaveLength(1);
  expect.soft(h.starts).toHaveLength(1);
  expect.soft(h.sweep.length).toBeGreaterThan(1);
  expect.soft((h.sweep[0]?.[2]??0)-(h.sweep.at(-1)?.[2]??0)).toBeGreaterThanOrEqual(.14);
  expect.soft(h.sweep.every(p=>p[1]>=.13)).toBe(true);
  expect.soft(h.maxError).toBeLessThan(.001);
  expect.soft(h.back).toBeGreaterThan(h.start);
  expect.soft(h.back).toBeLessThanOrEqual(h.due);
});
