// B16268: same fingertip order path as B16265. Observe, then reach with controllers only.
import assert from "node:assert/strict";
import { it, expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { restPose } from "../../src/hands/poses";
import { HAND, pinchPointLocal, palmPointLocal, qFacing } from "../../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";

import { cardsOf } from "../../src/scenes/table/cards";

import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";

import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";

import { readTheList } from "../../src/sound/testing/listread";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { REACH, BOUND } from "../../src/hands/reach";
import { handsTuning as T } from "../../src/hands/tuning";
import { norm, len, scale, cross, dot } from "../../src/hands/math";
import { serveWayOf } from "../../src/scenes/table/bought";
import { peanutBowlAt, peanutsLeft } from "../../src/scenes/table/peanut";

const items = ["lighter","whiskey_bottle","glass","beer","dice","peanuts","ball"];
const dollars = [10,20,10,10,10,10,10];
it("1060: trace two paid floor deliveries and physically close and lift during the same ante",async()=>{
  console.log((await readTheList()).said);

  const n = startNight({ preset:"night.later", seed:1060, mode:"live", byHands:true, autoplay:false });
  const w = n.engine.world, shop = n.set.shop, first = stillInputs(0, config);
  const motion = scriptedHands(config, tablePort, n.engine.ctx.random, [], {fingersOnly:true});
  const men = ["Sal","Vince","Donnie"] as const, seats = [...men,"You"] as const;

  const view = () => w.game.view!;

  const log = (what:string, row:unknown) => console.log(what, w.tick, JSON.stringify(row));
  const wrist:Record<HandSide,Pose> = {left:restPose("left",config),right:restPose("right",config)};
  const sides:HandSide[]=["left","right"], ids=["bought.2","bought.6"];
  let lean:Vec3=[0,0,0], gaze:Pose["q"]|undefined, locked=-1;
  const closed={left:0,right:0};
  const controller = (side:HandSide) => {
    const {p,q} = wrist[side];
    return {grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},trigger:closed[side],squeeze:closed[side]};
  };
  n.setSource(controllerHands((tick,world) => {
    const a = motion.at(tick,world);
    return {
      head:{p:add(first.head.p,lean),q:gaze??a.head.q},
      left:controller("left"),right:controller("right")
    };
  },first));
  const game:GameEvent[]=[], contacts:string[]=[], faults=new Set<string>();
  const ledger = () => ({hand:view().handNumber,step:w.game.stepNumber,stage:view().stage,
    pending:w.game.pending?.what, pot:view().potDollars, cash:seats.map(s=>view().seats[s].dollars),
    buys:w.shop.bought.length, queue:shop.engine().buying.queue.length, card:w.shop.card.dollars});
  function pieces(){
    for(const s of seats) expect(worthOf(moneyOf(w.things,s)),s).toBe(view().seats[s].stacks);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  }
  const get=(id:string)=>w.things.list.find(t=>t.id===id)!;
  const states=new Map<string,string>(), windows=new Map<string,number>();
  const rests=new Map<string,Vec3>(), drift:Record<string,number>={};
  const limit=REACH.stretchM+REACH.leanMostM;
  function geometry(id:string){
    const t=get(id), s=tablePort.shape(w,id)!;
    return sides.map(side=>{
      const shoulder=shoulderOf(side), center=dist(shoulder,t.p);
      const local=id===ids[0]?palmPointLocal(side):pinchPointLocal(side);
      const radius=Math.max(s.radius,s.halfHeight);
      return {side,shoulder,center,local,offset:len(local),radius,
        bestPossibleMargin:limit+len(local)+radius+T.grabReachM-center,
        bonesMargin:SLEEVE.upperArmM+SLEEVE.forearmM+REACH.leanMostM+len(local)+radius+T.grabReachM-center};
    });
  }
  function observe(){
    if(w.tick<1300)return;
    const all=tablePort.all(w);
    for(const id of ids){
      const t=get(id); if(!t)continue;
      const shape=tablePort.shape(w,id), eligible=all.some(s=>s.id===id);
      const state=JSON.stringify([t.where,!!t.data.path,t.asleep,t.heldBy,!!shape,eligible]);
      if(state!==states.get(id)){
        log("transition",{id,kind:t.kind,where:t.where,p:t.p,q:t.q,path:!!t.data.path,
          by:serveWayOf(w.things.list,t),sal:w.men.Sal.action,heldBy:t.heldBy,asleep:t.asleep,
          visibleToPort:!!shape,eligible,geometry:shape&&geometry(id),
          nuts:id===ids[1]?peanutsLeft(t):null,nutAtCenter:id===ids[1]?peanutBowlAt(w.things,t.p)?.id??null:null});
        states.set(id,state);
      }
      if(eligible && !windows.has(id))windows.set(id,w.tick);
      if(!eligible && windows.has(id) && w.tick<=5064)faults.add("lost eligibility "+id);
      if(t.where==="floor" && !t.data.path && t.asleep && !rests.has(id))rests.set(id,[...t.p]);
      if(rests.has(id) && w.tick<=5064)drift[id]=Math.max(drift[id]??0,dist(t.p,rests.get(id)!));
    }
  }
  function step(count=1){
    for(let i=0;i<count;i++){
      const t=w.tick;
      n.engine.step(1);
      observe();
      if(locked>=0 && (w.game.stepNumber!==locked || w.game.pending?.actor!=="You" ||
        w.game.pending.what!=="ante"))throw Error("ante displaced "+w.tick);
      const raw=n.engine.lastInputs!;
      assert(!w.hands.autoplay && !raw.presses.length && !w.hands.presses.length);
      for(const h of [raw.hands.left,raw.hands.right]) assert(h.holds==null && h.sentTo==null);
      for(const p of shop.cardTouch().presses) if(!p.startsWith("shop.hover:")){
        contacts.push(p);log("contact",{t,p});
      }
      for(const e of w.game.happenings){
        game.push(e);
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
        if(["money_spent","roll_broken","ante_paid","move","deal_done","showdown_started","pot_ended","pot_pushed","hand_ended","thing_done"].includes(e.kind))log("game",e);
        if(e.kind==="hand_ended")pieces();
      }
      const deck=cardsOf(w.things);
      if(deck.length!==52 || new Set(deck.map(c=>c.id)).size!==52 ||
         new Set(deck.map(c=>c.data.rank+":"+c.data.suit)).size!==52) faults.add("deck identity");
      if(view() && seats.reduce((sum,s)=>sum+view().seats[s].dollars,view().potDollars)!==
        800-game.reduce((sum,e)=>e.kind==="money_spent"?sum+e.dollars:sum,0))faults.add("ledger at "+t);

    }
  }
  function until(fn:()=>boolean,limit=3600){
    const end=w.tick+limit;
    while(!fn() && w.tick<end && !w.game.over)step();
    assert(fn(),String(fn));
  }
  function move(side:HandSide,to:Pose,ticks:number,body=lean){
    const from=wrist[side], start=lean;
    for(let i=1;i<=ticks;i++){
      lean=lerp3(start,body,i/ticks);
      wrist[side]={p:lerp3(from.p,to.p,i/ticks),q:qSlerp(from.q,to.q,i/ticks)};
      step();
    }
  }
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
    locked=w.game.stepNumber;
    log("locked",{ledger:ledger(),pending:w.game.pending});
    move("right",wrist.right,30,[0,0,-.26]);
    // Physical menu approach from print-rotation/controllers, before any wager.
    for(const key of ["open",...items.slice(0,6).flatMap(id=>[id,"buy","back"]),"Fun and games","ball","buy","back"]){
      const face=cardPoseOfWorld(w)!,state=cardStateOfWorld(w);
      const uv=key==="open"?[.5,.5,.5,.5]:getHouseCardLayout(state).regions.find(r=>r.id===key||r.kind===key)!.uv;
      const point=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
      const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
      const tip=indexTipOf("right",{q,p:[0,0,0]},0,[.3,.25,.3,.3,.3]);
      const at=(y:number)=>({p:sub(add(point,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q});
      move("right",at(.055),Math.max(10,Math.ceil(dist(wrist.right.p,at(.055).p)/.02)));
      move("right",at(.0002),8);
      assert(fingerOnCard(w,"right",face,state).touching,key);
      move("right",at(.055),8);
    }
    move("right",restPose("right",config),40,[0,0,0]);

    const intended=["shop.card.pick",...items.flatMap(id=>[
      ...(id==="ball"?["shop.category:Fun and games"]:[]),"shop.tile:"+id,"shop.buy","shop.back"])];
    until(()=>!shop.engine().buying.queue.length,5000);
    step(60);
    log("baseline",{ledger:ledger(),pending:w.game.pending,windows:[...windows],rests:[...rests],drift,
      REACH,BOUND,seat:config.seat,arm:SLEEVE.upperArmM+SLEEVE.forearmM,grab:T.grabReachM,
      things:w.things.list.filter(t=>t.data.bought).map(t=>[t.id,t.kind,t.where,t.p])});
    expect(contacts).toEqual(intended);
    expect(w.tick).toBe(5064);
    expect(game.filter(e=>e.kind==="money_spent").map(e=>[e.what,e.dollars])).toEqual(items.map((id,i)=>[id,dollars[i]]));
    pieces();
    const results:boolean[]=[];
    for(const id of ids){
      const t=get(id), side:HandSide=t.p[0]<0?"left":"right", sign=side==="left"?-1:1;
      const other=side==="left"?"right":"left", S=shoulderOf(side), origin:Vec3=[...t.p];
      const bottle=id===ids[0], point=bottle?palmPointLocal(side):pinchPointLocal(side);
      // Approach the bottle high on its outside wall. For the small bowl point
      // the thumb/index line down toward the near rim, within a bounded reach.
      const direction=norm(sub(origin,S));
      let q=qFacing(bottle?[0,0,-1]:[0,-1,0],[-sign,0,0]);
      if(!bottle){
        const local=norm(rot(q,point));
        q=qMul(qAxis(cross(local,direction),Math.acos(Math.min(1,dot(local,direction)))),q);
      }
      const target=bottle?sub(add(origin,[sign*.064,.092,0]),rot(q,point)):
        add(S,scale(direction,limit-.015));
      const body=scale(norm(sub(target,S)),Math.min(REACH.leanMostM-.001,dist(target,S)-.49));
      const at={p:target,q}, above={p:add(target,[0,.21,0]),q};
      const peak={lean:0,arm:0,solidArm:0,grip:0};
      const sample=()=>{
        for(const hand of sides){
          const base=add(shoulderOf(hand),lean);
          peak.lean=Math.max(peak.lean,len(lean));
          peak.arm=Math.max(peak.arm,dist(base,n.engine.lastInputs!.hands[hand].wrist.p));
          peak.solidArm=Math.max(peak.solidArm,dist(base,w.hands[hand].wrist.p));
          peak.grip=Math.max(peak.grip,dist(base,controller(hand).grip.p));
        }
      };
      function reach(to:Pose,bodyTo:Vec3,count:number,look:Pose["q"]){
        const a=wrist[side], b=wrist[other], start=lean, head=w.hands.head.q;
        const idle:Vec3=add(shoulderOf(other),[-sign*.105,-.24,-.08]);
        for(let i=1;i<=count;i++){
          const u=i/count;
          lean=lerp3(start,bodyTo,u);
          gaze=qSlerp(head,look,u);
          wrist[other]={p:lerp3(b.p,add(idle,bodyTo),u),q:b.q};
          wrist[side]={p:lerp3(a.p,to.p,u),q:qSlerp(a.q,to.q,u)};
          step(); sample();
        }
      }
      const zero:Vec3=[0,0,0], park={p:add(S,[sign*.105,-.24,-.08]),q};
      const look=qFacing(norm(sub(origin,add(first.head.p,body))),[0,0,1]);
      const snap=(label:string)=>{
        const solid=w.hands[side], p=add(solid.wrist.p,rot(solid.wrist.q,point));
        log(label,{id,side,controller:controller(side),head:w.hands.head,lean,shoulder:add(S,lean),wrist:wrist[side],
          clay:solid.wrist,point:p,gap:dist(t.p,p),thing:t.p,where:t.where,held:t.heldBy,holds:solid.holds,
          grip:solid.grip,nuts:bottle?null:peanutsLeft(t),peak});
      };
      reach(park,zero,60,first.head.q);
      reach(above,body,85,look);
      reach(at,body,40,look);
      step(15); sample(); snap("before close");
      closed[side]=1; step(); sample(); snap("close edge");
      for(let i=0;i<34;i++){step(); sample();}
      snap("closed");
      reach(above,body,50,look);
      step(20); sample(); snap("lift");
      results.push(w.hands[side].holds===id && t.heldBy===side && t.p[1]>origin[1]+.1);
      // Set down before returning. No world edits or fallback close.
      reach(at,body,50,look); step(15);
      closed[side]=0; step(25); snap("released");
      reach(above,body,45,look);
      reach(park,zero,85,first.head.q);
      log("limits",{id,peak});
      if(peak.lean>REACH.leanMostM+1e-6 || peak.arm>REACH.stretchM+1e-6 || peak.grip>.600001)faults.add("input bounds "+id);
    }
    log("outcome",{results,faults:[...faults],ledger:ledger(),pending:w.game.pending});
    expect([...faults]).toEqual([]);
    expect(results).toEqual([true,true]);
},170_000);
