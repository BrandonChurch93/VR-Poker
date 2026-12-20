// B14942: controller adapter, card stroke, ante and fist adapted from B14920
// cf1a84ace. No delivery, hold, order or collision is supplied by the test.
import { pokerKeys } from "../../src/hands/shortcuts";
import type { BallBack } from "../../src/shop/ballback";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, cross, dist, len, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, wristFor, type HandPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import { mouthPointOf } from "../../src/scenes/table/pour";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

it("Vince takes only the pouring second beer, then gives it back at hand end", () => {
  const night = startNight({ preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const hands = { left: restPose("left",config), right: restPose("right",config) };
  const pad = (s: HandSide) => ({ ...emulatedController({ wrist:hands[s], pinch:hands[s].pinch, curl:hands[s].curl }), joints:null });
  let lean: Vec3 = [0,0,0];
  const src = headsetSource(() => ({
    head:{ ...init.head, p:add(init.head.p,lean) }, left:pad("left"), right:pad("right"),
  }), init);

  const keyboard = pokerKeys(), played: unknown[]=[];
  let play=false, last=-1;
  night.setSource({ name:src.name, at(t,world) {
    const input=src.at(t,world), p=world.game.pending;
    if(play && p?.actor==="You" && last!==world.game.stepNumber) {
      const key=p.what==="ante"?"a":p.what==="turn"?"b":p.what==="draw"?"d":p.what==="show"?"s":null;
      const press=key && keyboard.press(world,key);
      if(press) {
        input.presses.push(press);
        last=world.game.stepNumber;
        played.push([t,last,key]);
      }
    }
    return input;
  }});
  const cash = () => w.game.view!.seats.You.dollars;
  const poker = () => JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.potDollars,cash()]);
  const events = (name:string) => night.set.shop.dispatchedEvents().filter(e => e.event === name);
  const limits = { arm:0, lean:0, speed:0 };
  const past = { left:hands.left.p, right:hands.right.p };

  const spare="bought.1", source="bought.2";
  const find=(uid:string)=>w.things.list.find(t=>t.id===uid);
  const uidState=(id:string)=>{
    const t=find(id);
    return t && [id,t.where,t.heldBy,t.data.fill,t.data.neck,t.p];
  };
  const holds=()=>[w.hands.left.holds,w.hands.right.holds];
  const pair=()=>[uidState(source),uidState(spare)];
  const paid:unknown[]=[], antes:unknown[]=[], changes:unknown[]=[], flow:unknown[]=[], contacts:number[]=[];
  const taken:[number,string][]=[], back:[number,string][]=[], spareFlow:number[]=[];
  const ledger=()=>{
    const v=w.game.view!;
    return [v.handNumber,w.game.stepNumber,v.stage,v.potDollars,...(["You","Sal","Vince","Donnie"] as const).map(s=>v.seats[s].dollars)];
  };
  let turn="", paidTotal=0, armed=false, grip=-1, spareGrip=-1, nextAnte=-1, lastState="", dodge=-1;
  const shots=()=>events("hands.drink.vince").map(e=>e.raisedTick);
  const answers=()=>events("temper.vince.3").map(e=>e.answerTo?.tick);
  const report=()=>JSON.stringify({tick:w.tick,turn,limits,paid,antes,played,changes,flow,contacts,spareFlow,
    grip,spareGrip,dodge,taken,back,shots:shots(),answers:answers(),pair:pair(),kept:w.shop.kept,holds:holds(),
    wallet:ledger(),now:poker(),temper:w.shop.temper.Vince});
  const step = (count=1) => {
    for (let i=0;i<count;i++) {
      const tick = w.tick;
      engine.step(1);
      const input = engine.lastInputs!;
      if ((!play && input.presses.length) || w.hands.autoplay) throw Error("non-controller command");
      limits.lean = Math.max(limits.lean,len(lean));
      for (const s of ["left","right"] as const) {
        const h = input.hands[s];
        if (!h.tracked || h.joints || h.holds !== undefined) throw Error("not controller-only");
        limits.arm = Math.max(limits.arm,dist(h.wrist.p,add(shoulderOf(s,config),lean)));
        limits.speed = Math.max(limits.speed,dist(h.wrist.p,past[s])*config.clock.tickHz);
        past[s] = [...h.wrist.p];
      }

      for(const e of w.game.happenings) {
        if(e.kind==="money_spent") {paid.push(e);paidTotal+=e.dollars;}
        if(e.kind==="ante_paid" && e.seat==="You") {antes.push(e); if(play) nextAnte=tick;}
        if(e.kind==="keys_offered") throw Error("unexpected keys");
      }
      if(w.game.view) {
        const v=w.game.view, total=config.game.startMoney+3*config.game.menStartMoney;
        const sum=ledger().slice(3).reduce<number>((a,n)=>a+Number(n),0);
        if(sum+paidTotal!==total || v.totalDollars!==total) throw Error("ledger "+report());
      }
      if(turn && !play && turn!==poker()) throw Error("unexpected betting action");
      const a=find(source), b=find(spare);
      for(const id of w.shop.taken??[]) taken.push([tick,id]);
      for(const row of (w.shop as {back?:BallBack[]}).back??[]) back.push([tick,row.id]);
      if(w.shop.vinceDodging && dodge<0) dodge=tick;
      if(b?.data.pourTick===tick) spareFlow.push(tick);
      if(a && a.data.pourTick===tick) {
        const d=a.data;
        flow.push([tick,d.deliveryMan,d.deliveryL,d.wetOn,d.fill,mouthPointOf(a),rot(a.q,[0,1,0]),holds()]);
        if(d.deliveryMan==="Vince") {
          if(!armed || d.deliveryTick!==tick || !(Number(d.deliveryL)>0) || !Number.isFinite(d.deliveryL))
            throw Error("bad delivery");
          contacts.push(tick);
        }
      }
      const state=JSON.stringify([holds(),a?.where,b?.where,w.shop.temper.Vince,w.shop.kept?.map(k=>[k.id,k.away]),w.game.stepNumber]);
      if(state!==lastState) {lastState=state;changes.push([tick,JSON.parse(state),structuredClone(pair()),w.game.view?ledger():null]);}
      if(armed) {
        if(!a || !b || [source,spare].some(id=>w.things.list.filter(o=>o.id===id).length!==1))
          throw Error("lost/duplicated UID");
        if(b.heldBy!=="right" || w.hands.right.holds!==spare || w.hands.more.right.grabbedAt!==spareGrip || b.data.fill!==1)
          throw Error("spare changed");
        if(!taken.length && (a.heldBy!=="left" || w.hands.left.holds!==source || w.hands.more.left.grabbedAt!==grip))
          throw Error("left grip interrupted");
      }
    }
  };
  const body = (s:HandSide,p:Vec3) => {
    const d=sub(p,shoulderOf(s,config));
    return scale(norm(d),Math.max(0,len(d)-.555));
  };
  let follow=false;
  const go = (s:HandSide,to:HandPose,n:number,b=body(s,to.p)) => {
    const start=hands[s], base=lean;
    n=Math.max(n,Math.ceil(dist(start.p,to.p)/.0365));
    for(let i=1;i<=n;i++) {
      lean=lerp3(base,b,i/n);
      hands[s]={ ...to,p:lerp3(start.p,to.p,i/n),q:qSlerp(start.q,to.q,i/n) };
      if(follow && s==="left") hands.right={...hands.right,p:add([.26,1.05,.60],scale(lean,.75))};
      step();
    }
  };
  const left = (p:HandPose,n:number,b?:Vec3) => go("left",p,n,b);
  const up = (h:HandPose,y:number) => ({ ...h,p:add(h.p,[0,y,0]) });

  const take=(s:HandSide,t:Thing)=>{
    const shape=tablePort.shape(w,t.id)!,down=graspPose(s,config,shape);
    // Clear the neck before travelling horizontally (controller-pour/served).
    const tall=t.kind==="beer_bottle";
    if(tall) go(s,up(hands[s],.25),24);
    go(s,up(down,tall?.33:.16),42);go(s,down,tall?34:18);step(6);
    if(tall) console.log("GRASP",JSON.stringify([w.tick,t.id,t.p,down.p,w.hands[s].wrist.p,limits]));
    hands[s]={...down,...closedFor(gripFor(s,shape))};
    step(28);
    expect(w.hands[s].holds).toBe(t.id);
    go(s,up(hands[s],.16),18);
    return {shape,down};
  };
  const wait=(check:()=>boolean,cap=4000)=>{
    for(let i=0;i<cap && !check();i++) step();
    expect(check()).toBe(true);
  };
  const betting=()=>w.game.pending?.what==="turn" && w.game.pending.actor==="You";
  try {
    step(268);
    const initial=cash();
    for(const goal of ["open","Buy it again","beer","buy","back","beer","buy","back"]) {
      const face=cardPoseOfWorld(w)!, state=cardStateOfWorld(w);
      const uv=goal==="open" ? [.5,.5,.5,.5] : getHouseCardLayout(state).regions.find(r=>r.id===goal||r.kind===goal)!.uv;
      const center=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
      const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
      const tip=indexTipOf("right",{p:[0,0,0],q},0,[.3,.25,.3,.3,.3]);
      const at=(y:number)=>({ ...hands.right,p:sub(add(center,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q });
      go("right",at(.055),Math.max(10,Math.ceil(dist(hands.right.p,at(.055).p)/.02)),[0,0,-.26]);
      go("right",at(.0002),8,[0,0,-.26]);
      expect(fingerOnCard(w,"right",face,state).touching,goal).toBe(true);
      go("right",at(.055),8,[0,0,-.26]);
      if(goal==="back") {
        const n=paid.length;
        wait(()=>w.shop.bought.length===n && !w.shop.serve && !w.shop.held.length);
      }
    }
    go("right",up(restPose("right",config),.16),42);
    step(90);
    expect(w.shop.bought.map(b=>[b.uid,b.item])).toEqual([[spare,"beer"],[source,"beer"]]);
    expect(paid).toMatchObject([1,2].map(()=>({what:"beer",dollars:10,to:"house"})));
    expect(cash()).toBe(initial-20);
    const first=find(spare)!,second=find(source)!;
    for(const t of [first,second]) expect(t).toMatchObject({kind:"beer_bottle",where:"table",data:{bought:t.id,fill:1}});
    console.log("SERVE",JSON.stringify({pair:pair(),paid,limits,initial,wallet:ledger()}));
    const stack=w.things.list.filter(t=>t.kind==="stack" && t.owner==="You" && t.data.spot==="pile").sort((a,b)=>b.p[1]-a.p[1])[0];
    const stake=take("left",stack);
    const put=carryPose("left",config,stake.shape,[0,config.seat.tableHeightM+.045,.09]);
    left(up(put,.15),35);
    left(put,18);
    step(15);
    hands.left={ ...put,pinch:0,curl:CURLS.open };
    step(10);
    left(up(hands.left,.15),28);
    left(restPose("left",config),30);

    wait(()=>betting()&&first.asleep&&second.asleep);
    expect(cash()).toBe(initial-30);
    turn=poker();
    // Reach with the near arm. Lean before, not during, the short fast stroke.
    const mid=w.men.Vince.headDrawn!.p;
    const out=norm(sub(shoulderOf("left",config),mid));
    const fist={ ...hands.left,curl:CURLS.fist,p:add(mid,scale(out,.16)) };
    const ready={ ...fist,p:add(fist.p,scale(out,.32)) };
    const base=body("left",fist.p);
    left(ready,45,base);
    left(fist,9,base);
    left(ready,12,base);
    expect(w.shop.temper.Vince).toBe(2);
    expect(events("hands.fist.vince")).toHaveLength(1);

    left(up(restPose("left",config),.18),32);
    take("right",first);
    spareGrip=w.hands.more.right.grabbedAt;
    go("right",{...hands.right,p:[.26,1.05,.60]},35,[0,0,0]);
    follow=true;
    const {down}=take("left",second);
    grip=w.hands.more.left.grabbedAt;
    expect(holds()).toEqual([source,spare]);
    armed=true;
    const start=hands.left, head=w.men.Vince.headDrawn!.p;
    const outward=norm([-.2-head[0],0,init.head.p[2]-head[2]]);
    const center=add(add(head,scale(outward,.285)),[0,.075,0]);
    const offset=rot(qConj(start.q),sub(second.p,start.p));
    const axis=cross([0,1,0],scale(outward,-1));
    const tilt=(i:number)=>{
      const q=qMul(qAxis(axis,i*Math.PI/24),start.q);
      return { ...start,q,p:wristFor(q,offset,center) };
    };
    left(tilt(0),55);
    step(15);
    expect(flow).toEqual([]);
    for(let i=1;i<=16;i++) left(tilt(i),1);
    for(let i=15;i>=0;i--) left(tilt(i),1);

    left({...start,p:add(down.p,[0,.17,0])},45);
    step(480);
    expect(contacts.length).toBeGreaterThan(0);
    const hit=contacts[0];
    expect(shots()).toEqual([hit]);
    expect(answers()).toEqual([hit]);
    expect(taken).toEqual([[expect.any(Number),source]]);
    expect(taken[0][0]).toBeGreaterThan(hit);
    expect(w.shop.kept).toMatchObject([{id:source,away:true}]);
    expect(second.where).toBe("away");
    expect(dodge).toBe(-1);
    expect(holds()).toEqual([null,spare]);
    expect(w.sound.events.filter(e=>e.id==="liquid.poured").map(e=>[e.tick,e.source])).toEqual([[hit,"Vince"]]);
    left(up(restPose("left",config),.14),40);
    play=true;
    wait(()=>nextAnte>=0 && betting(),12000);
    expect(antes).toMatchObject([{hand:1,dollars:10},{hand:2,dollars:10}]);
    expect(back).toEqual([[expect.any(Number),source]]);
    expect(back[0][0]).toBeGreaterThan(taken[0][0]);
    expect(w.shop.kept??[]).toEqual([]);
    expect(find(source)).toBe(second);
    expect(find(spare)).toBe(first);
    expect(second.where).not.toBe("away");
    expect(holds()).toEqual([null,spare]);
    expect(spareFlow).toEqual([]);
    expect(paidTotal).toBe(20);
    expect(taken).toHaveLength(1);
    expect(shots()).toEqual([hit]);
    expect(answers()).toEqual([hit]);
    expect(src.kinds()).toEqual({left:"controller",right:"controller"});
    expect(limits.arm).toBeLessThanOrEqual(.56);
    expect(limits.speed).toBeLessThanOrEqual(2.2);
    expect(limits.lean).toBeLessThanOrEqual(.45);
  } finally {console.log("PAIR",report());}
},120000);
