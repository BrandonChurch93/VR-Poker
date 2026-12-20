// Readout only. No assertions on behavior, no test runner and no game state writes.
import { startNight } from "../../../src/capture/worldtake";
import { config } from "../../../src/core/config";
import type { Vec3, Quat } from "../../../src/core/world";
import { add, dist, sub, scale, lerp3, qSlerp } from "../../../src/hands/math";
import { scriptedHands } from "../../../src/hands/sources/scripted";
import { tablePort } from "../../../src/hands/table-port";
import { aimedTurn } from "../../../tests/shop.spray-aim";
import { nozzleOf, streamRead } from "../../../src/shop/stream";
import { usePieces, flameAtOf } from "../../../src/shop/uses";
import { workingEnd } from "../../../src/shop/things";

const n = startNight({preset:"night.later",seed:1987}), e=n.engine, w=e.world;
const hands=scriptedHands(config,tablePort,e.ctx.random,[]);
const log=(obj:unknown)=>console.log(JSON.stringify(obj));
const dot=(a:Vec3,b:Vec3)=>a.reduce((s,v,i)=>s+v*b[i],0);
let order=false, lead=false, light=false, press=false, l:Vec3|undefined, r:Vec3|undefined, turn:Quat|undefined;
n.setSource({name:"scripted",at(t,world){
  const input=hands.at(t,world);
  if(order){input.presses.push("shop.buy:hairspray");order=false;}
  if(lead){
    input.hands.left.pinch=+light; input.hands.right.pinch=+press;
    if(l)input.hands.left.wrist.p=[...l];
    if(r)input.hands.right.wrist.p=[...r];
    if(turn)input.hands.right.wrist.q=[...turn];
  }
  return input;
}});
let label="setup",canId="",first=false;
const pose=(side:"left"|"right")=>w.hands.more[side].thing!;
const spray=()=>({kind:"hairspray",p:pose("right").p,q:pose("right").q});
const step=(count:number)=>{
  for(let i=0;i<count;i++){
    const t=w.tick;
    e.step(1);
    for(const h of w.game.happenings)if(h.kind==="money_spent"||h.kind==="thing_done")log({game:t,h});
    if(!lead)continue;
    if(w.hands.left.holds!=="lighter"||w.hands.right.holds!==canId)throw Error("grip loss "+t);
    if(label==="setup")continue;
    const head=w.men.Sal.headDrawn!, no=nozzleOf(spray())!, wick=flameAtOf(w);
    const can=w.things.list.find(a=>a.id===canId)!;
    const rendered=workingEnd(can)!;
    const gap=dist(pose("left").p,pose("right").p);
    const particles:unknown[]=[];
    let margin=Infinity, solids=Infinity, maxFlame=-Infinity;
    const shown=usePieces(w,w.tick,(name,x,y,z,size,alpha)=>{
      if(alpha<=.002||!(size>0))return;
      const at:Vec3=[x,y,z],radius=size*Math.SQRT1_2;
      if(name.startsWith("shop.lighter.flame."))maxFlame=Math.max(maxFlame,dot(sub(at,no.from),no.along)+radius);
      if(!name.startsWith("shop.hairspray.fire.")||name.endsWith("smoke"))return;
      const clearance=dist(at,head.p)-Math.max(...head.halfM)-radius;
      margin=Math.min(margin,clearance);
      if(!name.endsWith("glow"))solids=Math.min(solids,clearance);
      particles.push([name.split("fire.")[1],x,y,z,size,alpha]);
    });
    const axial=wick?dot(sub(wick,no.from),no.along):null;
    const lateral=wick&&axial!==null?dist(add(no.from,scale(no.along,axial)),wick):null;
    const fire=n.set.shop.heardByHands().some(a=>a.tick===t&&a.what==="hairspray.spray_through_flame");
    if(fire||particles.length||!first||press&&t%5===0){
      log({label,t,world:w.tick,press,fire,gap,wick,axial,lateral,maxFlame,no,rendered,
        held:[pose("left").p,pose("right").p],wrist:[w.hands.left.wrist.p,w.hands.right.wrist.p],
        grips:[w.hands.left,w.hands.right].map(h=>[h.holds,h.tracked,h.gripBlend]),
        sal:{p:head.p,half:head.halfM,q:head.q},read:streamRead(w,spray()),marks:w.shop.marks.Sal,
        flame:shown.flame,fireAlpha:shown.fire,margin,solids,particles});
      first=true;
    }
  }
};
step(30); order=true;
const served=()=>w.things.list.find(t=>t.kind==="hairspray"&&t.asleep&&t.data.bought===t.id);
for(let i=0;i<2400&&!served();i++)step(1);
if(!served())throw Error("not served");
canId=served()!.id;step(120);
for(const [hand,thing] of [["left","lighter"],["right",canId]] as const){
  hands.add([{do:"take",hand,thing}]);step(150);log({grip:w.tick,hand,thing,actual:w.hands[hand].holds});
}
lead=true;step(16);
const startR=w.hands.right.wrist.p.slice() as Vec3,startL=w.hands.left.wrist.p.slice() as Vec3;
const targetR:Vec3=[.09,config.seat.tableHeightM+.22,.56];
const targetL:Vec3=[-.23,config.seat.tableHeightM+.23,.59];
const initial=w.hands.right.wrist.q.slice() as Quat;
const aim=aimedTurn(w,"right",targetR,"Sal")!;
for(let i=1;i<=75;i++){
  l=lerp3(startL,targetL,i/75); r=lerp3(startR,targetR,i/75);
  turn=qSlerp(initial,aim,i/75);step(1);
}
step(15);light=true;step(8);light=false;step(30);
if(!flameAtOf(w))throw Error("no flame");
const approach=(goal:Vec3,frames:number)=>{
  const start=[...l!] as Vec3;
  for(let i=1;i<=frames;i++){l=lerp3(start,goal,i/frames);step(1);}
};
label="behind";
// Move the lighter across the 15 cm boundary from the rear while the can flows.
const back=add(l!,sub(add(pose("right").p,[-.065,0,.094]),pose("left").p));
press=true;step(25);approach(back,55);step(65);press=false;step(25);
label="front";first=false;
// A fresh squeeze with the nozzle axis aimed through the visible lighter flame.
const nozzle=nozzleOf(spray())!;
const goal=add(l!,sub(add(add(nozzle.from,scale(nozzle.along,.071)),[0,-.012,0]),flameAtOf(w)!));
approach(goal,60);step(18);press=true;step(65);press=false;step(16);
log({end:w.tick,actions:n.set.shop.heardByHands().filter(a=>/hairspray|lighter/.test(a.what)),
  events:n.set.shop.dispatchedEvents().filter(a=>a.event.includes("hairspray")).map(a=>[a.raisedTick,a.event])});
