// Independent post-change control: paid open beer, right hand, no tilt or activation.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import type { FiveFingers, Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { gripFor, depthInHeld } from "../../src/hands/grips";
import { add, dist, lerp3, qSlerp, rot, smooth, sub } from "../../src/hands/math";
import { carryPose, CURLS, type HandPose } from "../../src/hands/poses";
import { bodied } from "../../src/hands/reach";
import { jointsOf } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { leaningHead } from "../lean-input";

it("buy by the card, lift the served beer upright, return it to the same spot and withdraw",async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",mode:"live",seed:2590,byHands:true,autoplay:false});
  const {engine}=n,w=engine.world;
  const hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  let pose:HandPose|undefined,inspect=false;
  const follow=leaningHead();
  n.setSource({name:"scripted",at(t,w){
    const input=hands.at(t,w);
    if(input.presses.length||input.hands.left.holds!==undefined||input.hands.right.holds!==undefined)
      throw Error("unexpected command");
    if(!inspect)return input;
    if(pose){
      const {p,q,pinch,curl}=pose, wrist={p,q};
      input.hands.right={tracked:true,wrist,pinch,curl,joints:jointsOf("right",wrist,pinch,curl)};
    }
    input.head=follow(input);
    input.hands.right=bodied(input.hands.right);
    input.hands.left=bodied(input.hands.left);
    return input;
  }});
  function until(done:()=>boolean){
    for(let i=0;i<4800&&!done();i++)engine.step(1);
    expect(done()).toBe(true);
  }
  until(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
  const before=w.game.stepNumber;
  const tap=(target:Extract<ScriptStep,{do:"tap_card"}>["target"]):ScriptStep=>({do:"tap_card",hand:"right",target});
  hands.add([tap("open"),tap({category:"Buy it again"}),tap({item:"beer"}),tap("buy"),tap("back")]);
  until(()=>hands.idle()&&w.shop.bought.length===1);
  const uid=w.shop.bought[0]!.uid;
  const paid=()=>w.things.list.find(t=>t.id===uid)!;
  until(()=>paid()?.asleep&&paid().where==="table");
  expect(paid()).toMatchObject({kind:"beer_bottle",data:{bought:uid,fill:1}});
  const home:Vec3=[...paid().p], shape=tablePort.shape(w,uid)!;
  const eyes=seatEyes(config), shoulder=shoulderOf("right",config);
  inspect=true;
  let grab=-1,release=-1,full=0,held=0,reach=0,err=0,up=1,lift=0,under=0,clear=Infinity,deep=0,rest=0;
  const step=()=>{
    engine.step(1);
    const t=paid(),h=w.hands.right,m=moreOf(w).right,raw=engine.lastInputs!;
    const space=clearances(w);
    clear=Math.min(clear,space.head,space.hands);
    reach=Math.max(reach,dist(raw.hands.right.wrist.p,add(shoulder,sub(raw.head.p,eyes))));
    under=Math.max(under,underFelt(w,{port:tablePort}));
    if(h.holds!==null){
      if(h.holds!==uid||t.heldBy!=="right"||!m.thingInHand||!m.wrapped||release>=0)
        throw Error(JSON.stringify({tick:w.tick,holds:h.holds,uid,release,wrapped:m.wrapped}));
      if(grab<0)grab=w.tick;
      held++;
      if(h.gripBlend===1)full++;
      err=Math.max(err,dist(add(h.wrist.p,rot(h.wrist.q,m.thingInHand.p)),t.p));
      deep=Math.max(deep,depthInHeld("right",h.curl,m.thingInHand,shape,true,m.around));
      lift=Math.max(lift,t.p[1]-home[1]);
    }else if(grab>=0&&release<0)release=w.tick;
    if(release>=0&&t.asleep)rest=Math.max(rest,dist(home,t.p));
    up=Math.min(up,rot(t.q,[0,1,0])[1]);
  };
  hands.add([{do:"take",hand:"right",thing:uid},{do:"wait",seconds:.25}]);
  for(let i=0;i<360&&!hands.idle();i++)step();
  expect(w.hands.right.holds).toBe(uid);
  expect(gripFor("right",shape).core).toBe("beer bottle");
  const at=engine.lastInputs!.hands.right;
  pose={...at.wrist,curl:at.curl,pinch:at.pinch};
  const move=(to:HandPose,count:number)=>{
    const from=pose!;
    for(let i=1;i<=count;i++){
      const u=smooth(i/count);
      pose={p:lerp3(from.p,to.p,u),q:qSlerp(from.q,to.q,u),pinch:0,
        curl:from.curl.map((v,j)=>v+(to.curl[j]!-v)*u) as FiveFingers};
      step();
    }
  };
  const down=carryPose("right",config,shape,add(home,[0,.001,0]));
  move({...down,p:add(down.p,[0,.16,0])},24);
  move(down,34);move(down,14);
  const loose={...down,curl:CURLS.open};
  move(loose,10);
  const lifted={...loose,p:add(down.p,[0,.23,0])};
  move(lifted,26);
  const away={...lifted,p:add(lifted.p,[0,0,.2])};
  move(away,24);move(away,96);
  const t=paid(),end=dist(home,t.p);
  console.log("RELEASE",JSON.stringify({uid,home,grab,release,full,held,reach,err,up,lift,under,clear,deep,rest,
    end,where:t.where,asleep:t.asleep,fill:t.data.fill,owner:t.heldBy,final:t.p,tick:w.tick}));
  const checks=config.hands.checks;
  expect(hands.skipped).toEqual([]);
  expect(grab).toBeGreaterThan(0);expect(release).toBeGreaterThan(grab);
  expect(held-full).toBeLessThanOrEqual(Math.round(checks.blendInSeconds*config.clock.tickHz));
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
  expect(Math.max(err,under)).toBeLessThanOrEqual(1e-6);
  expect(clear).toBeGreaterThan(0);
  expect(deep*1000).toBeLessThanOrEqual(checks.skinDeepMm);
  expect(lift).toBeGreaterThan(.1);
  expect(up).toBeGreaterThan(.99);
  expect(t).toMatchObject({heldBy:null,where:"table",asleep:true,data:{bought:uid,fill:1}});
  expect(w.shop.bought.length).toBe(1);
  expect(w.game.stepNumber).toBe(before);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  expect(Math.max(rest,end)*1000).toBeLessThanOrEqual(checks.returnToleranceMm);
},60_000);
