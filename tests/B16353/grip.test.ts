// Only physical inputs: no world writes, injected order, hold, or shop action.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, dot, lerp3, norm, qAxis, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { HAND } from "../../src/hands/skeleton";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";
import { measure } from "./measure";

function seat(){
  const n=startNight({preset:"night.first",seed:37,mode:"live",byHands:true,autoplay:false});
  const e=n.engine,w=e.world;
  const tool=()=>w.things.list.find(t=>t.kind==="clippers" && t.id.startsWith("bought."));
  const bank=()=>w.game.view!.seats.You.dollars;
  const taps:string[]=[];
  const step=(count=1)=>{
    for(let i=0;i<count;i++) {
      e.step(1);
      if(w.hands.autoplay || e.lastInputs!.presses.length) throw Error("not physical");
      for(const p of n.set.shop.cardTouch().presses) if(!p.startsWith("shop.hover")) taps.push(p);
    }
  };
  const wait=(done:()=>boolean,limit=7200)=>{
    while(!done() && limit-->0) step();
    if(!done()) throw Error(JSON.stringify({tick:w.tick,taps,pending:w.game.pending,at:tool()?.p,where:tool()?.where}));
  };
  const ready=()=>{
    wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
    step(120); expect(bank()).toBe(200);
  };
  const paid=()=>{
    wait(()=>!!tool()?.asleep && tool()?.where==="table",3000);
    const t=tool()!;
    console.log("delivered",JSON.stringify({tick:w.tick,taps,bank:bank(),id:t.id,p:t.p,q:t.q}));
    expect(n.set.shop.engine().buying.purchaseHistory.map(r=>[r.uid,r.itemId,r.priceDollars])).toEqual([[t.id,"clippers",30]]);
    expect(bank()).toBe(170);
    expect(taps.filter(x=>x==="shop.buy")).toHaveLength(1);
    return t.id;
  };
  const finish=()=>{
    expect(bank()).toBe(170);
    expect(n.set.shop.dispatchedEvents().filter(r=>r.event.startsWith("use.clippers."))).toEqual([]);
    expect(w.sound.events.filter(r=>["clip.cut","clip.on"].includes(r.id))).toEqual([]);
  };
  return {n,w,tool,step,wait,ready,paid,finish};
}

for(const side of ["left","right"] as const) it(side+" controller, first night: face out, turn over, drop, take again",async()=>{
  const {n,w,tool,step,wait,ready,paid,finish}=seat();
  const init=stillInputs(0,config), shoulder=shoulderOf(side,config);
  const wrist:Record<HandSide,Pose>={left:restPose("left",config),right:restPose("right",config)};
  let lean:Vec3=[0,0,0], squeeze=0;
  const hand=(s:HandSide)=>{
    const {p,q}=wrist[s];
    return {joints:null,grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},squeeze:s===side?squeeze:0,trigger:0};
  };
  n.setSource(headsetSource(()=>({head:{...init.head,p:add(init.head.p,lean)},left:hand("left"),right:hand("right")}),init));
  const move=(to:Pose,ticks:number,body=lean)=>{
    const from=wrist[side], base=lean;
    for(let i=1;i<=ticks;i++){
      lean=lerp3(base,body,i/ticks);
      wrist[side]={p:lerp3(from.p,to.p,i/ticks),q:qSlerp(from.q,to.q,i/ticks)};
      step();
    }
  };
  ready();
  move(wrist[side],30,[0,0,-.26]);
  // Same hand buys and later grips the delivery. No second order.
  for(const goal of ["open","Bad ideas","clippers","buy","back"]){
    const face=cardPoseOfWorld(w)!;
    const uv=goal==="open"?[.5,.5,.5,.5]:getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.id===goal||r.kind===goal)!.uv;
    const point=cardPointOfUv(face,(uv[0]!+uv[2]!)/2,(uv[1]!+uv[3]!)/2);
    const q=qMul(qAxis([0,0,1],side==="left"?-.63:.63),qAxis([1,0,0],-.70));
    const tip=indexTipOf(side,{q,p:[0,0,0]},0,[.3,.25,.3,.3,.3]);
    const at=(d:number)=>({p:sub(add(point,rot(face.q,[0,HAND.tipRadius+d,0])),tip),q});
    move(at(.055),Math.max(10,Math.ceil(dist(wrist[side].p,at(.055).p)/.02)));
    move(at(.0002),8); move(at(.055),8);
  }
  move(restPose(side,config),42,[0,0,0]);
  const id=paid();
  const lift:Pose={p:add(shoulder,[0,0,-.33]),q:[0,0,0,1]};
  for(const pass of [1,2]){
    const g=graspPose(side,config,tablePort.shape(w,id)!);
    const body=scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.48));
    expect(Math.hypot(...body)).toBeLessThanOrEqual(.35);
    const above={p:add(g.p,[0,.14,0]),q:g.q};
    move(above,52,body); move(g,18); step(5); squeeze=1; step(32);
    expect(w.hands[side].holds).toBe(id);
    await measure(w,side,"on felt "+pass);
    move(above,20); move(lift,64,[0,0,0]); step(16);
    const normal=await measure(w,side,"lift "+pass);
    if(pass===2) break;
    move({...lift,q:qAxis([0,1,0],Math.PI)},85); step(16);
    const back=await measure(w,side,"reversed");
    expect(dot(normal,back)).toBeLessThan(-.95);
    move(lift,85); move(above,65,body); move({p:add(g.p,[0,.035,0]),q:g.q},22);
    step(12); squeeze=0; step(8); move(above,20);
    wait(()=>tool()?.where==="table" && !!tool()?.asleep && !w.hands[side].holds,480);
    console.log("dropped",JSON.stringify({side,tick:w.tick,id:tool()!.id,p:tool()!.p,q:tool()!.q}));
    expect(tool()!.id).toBe(id);
  }
  finish();
},120000);

it("desktop, first night: buy with the pointer and sit back with the paid tool",async()=>{
  const {n,w,tool,step,ready,paid,finish}=seat(), room=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9),ahead:sub(room.aim,room.from)});
  n.setSource(mouse);
  const aim=(p:Vec3,ticks:number)=>{
    const xy=mouse.screenOf(p)!;
    mouse.push(w.tick,{type:"move",x:xy[0],y:xy[1]}); step(ticks);
  };
  ready();
  const tab="shop.category:Bad ideas";
  for(const press of [tab,tab,"shop.tile:clippers","shop.buy"]){
    const [x,y,u,v]=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press)!.uv;
    aim(cardPointOfUv(cardPoseOfWorld(w)!,(x+u)/2,(y+v)/2),40);
    mouse.push(w.tick,{type:"down"}); step(8); mouse.push(w.tick,{type:"up"}); step(120);
  }
  const id=paid(); step(120);
  aim(tool()!.p,32); mouse.push(w.tick,{type:"key",code:"KeyE",down:true}); step(65); aim(tool()!.p,26);
  mouse.push(w.tick,{type:"down"}); step(110);
  mouse.push(w.tick,{type:"key",code:"KeyE",down:false}); step(95);
  expect(w.hands.right.holds).toBe(id);
  await measure(w,"right","desktop");
  finish();
},120000);
