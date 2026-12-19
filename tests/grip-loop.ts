import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { HAND_SIDES, stillInputs, type HandSide, type Inputs } from "../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { gripFor, genericGripFor } from "../src/hands/grips";
import { add, sub, dist } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { handsTuning as T } from "../src/hands/tuning";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { emulatedController } from "../tools/emulator/controllers-map";
import { THINGS, isTablesOwn } from "../tools/lib/gate-hands";
import { leaningHead } from "./lean-input";
import { startNight } from "../src/capture/worldtake";
const c=config.hands.checks, hz=config.clock.tickHz, arm=SLEEVE.upperArmM+SLEEVE.forearmM;
export const kinds=[...new Set([...Object.values(THINGS).filter((k):k is string=>!!k&&k!=="fan"&&k!=="lamp_chain"),...config.shop.items.map(i=>BOUGHT[i.id].kind)])];
const mm=(x:number)=>Math.round(1e6*x)/1e3;
export function loop(kind:string,side:HandSide,item?:string){
 const seed=item?1987:11,b=handsBench({seed,real:!!item}),night=item?startNight({preset:"night.later",seed,byHands:true,autoplay:false}):null;
 const engine=night?.engine??b.engine,w=engine.world,sign=side==="left"?-1:1;
 const script=scriptedHands(config,b.table.port,createRandom(seed),[],{fingersOnly:true});
 const first=stillInputs(0,config),headAt=leaningHead();
 const xr=headsetSource((t,world)=>{
  const a=script.at(t,world);
  return {head:headAt(a),left:{...emulatedController(a.hands.left),joints:null},right:{...emulatedController(a.hands.right),joints:null}};
 },first);
 let input:Inputs=first;
 let tick=0;
 engine.setSource({name:"controllers",at:(t,world)=>{
   input=xr.at(t,world);
   if(item&&tick++===30)input.presses.push("shop.buy:"+item);
   return input;
 }});
 const served=()=>{
   const uid=w.shop.bought[0]?.uid;
   return uid?w.things.list.find(x=>x.data.bought===uid&&x.kind===kind):undefined;
 };
 if(item){
   while(w.tick<2400&&!served()?.asleep)engine.step(1);
   if(!served()?.asleep)throw Error(item+" delivery missing: "+JSON.stringify(w.shop.bought));
   engine.step(60);
 }
 const start=w.tick;
 const thing=item?served()!:b.table.put(w,kind,sign*.20,.30),id=thing.id,shape=b.table.port.shape(w,id)!;
 const core=Object.keys(THINGS).find(g=>THINGS[g]===kind);
 const aim:[number,number]=item?[thing.p[0],thing.p[2]]:[sign*.05,.20];
 script.add([
  {do:"take",hand:side,thing:id},{do:"look",hand:side},{do:"wait",seconds:1},
  {do:"put",hand:side,at:aim},{do:"rest",hand:side}
 ]);
 const errors:Record<string,number>={},bad=(key:string)=>errors[key]??=w.tick;
 if(!isTablesOwn(shape,KINDS[kind]))bad("size");
 const grip=new Set<string>();
 let deepest=-Infinity,thumb=0,full=0,head=Infinity,hands=Infinity,under=-Infinity,reach=0,held=0,grab=-1,release=-1,blend=0,lost=0,wrong=0,previous=false,settling=0;
 const changes:number[][]=[];
 while(w.tick<start+3000){
   if(script.idle()&&++settling>(item?180:30))break;
   engine.step(1);
   const h=w.hands[side],s=moreOf(w)[side],i=input.hands[side],space=clearances(w);
   for(const k of HAND_SIDES){
     if(!w.hands[k].tracked||xr.kinds()[k]!=="controller"){lost++;bad("untracked")}
     if(w.hands[k].holds!==null&&(k!==side||w.hands[k].holds!==id)){wrong++;bad("wrong")}
     reach=Math.max(reach,dist(w.hands[k].wrist.p,add(shoulderOf(k),sub(w.hands.head.p,first.head.p))));
   }
   if(reach>arm+.002)bad("arm");
   head=Math.min(head,space.head);hands=Math.min(hands,space.hands);under=Math.max(under,underFelt(w,b.table));
   if(head<=0||hands<=0)bad("clearance");
   if(under*1000>.001)bad("felt");
   const now=h.holds===id;
   if(previous!==now){
     const fist=(i.curl[2]+i.curl[3]+i.curl[4])/3;
     changes.push([w.tick,Number(now),i.pinch,fist]);
     if(now){if(grab>=0)bad("regrab");grab=w.tick}
     else {release=w.tick;if(i.pinch>T.releasePinch||fist>T.releaseFist)bad("involuntary")}
   }
   previous=now;
   if(!now)continue;
   held++;
   const sh=b.table.port.shape(w,id)!,g=gripFor(side,sh);
   const actual=g.core&&g.around&&!s.wrapped?genericGripFor(side,sh):g;
   grip.add(actual.core??actual.name);
   if(core&&actual.core!==core)bad("fallback");
   if(h.gripBlend<1)blend=w.tick-grab+1;
   if(blend>Math.round(c.blendInSeconds*hz))bad("blend");
   deepest=Math.max(deepest,skinDepth(w,side,b.table));
   if(deepest*1000>c.skinDeepMm)bad("skin");
   const d=thumbFromSeat(w,side,b.table);
   if(d!==null){full++;thumb=Math.max(thumb,d);if(thumb*1000>c.thumbSeatMm)bad("thumb")}
 }
 const end=item?w.things.list.find(t=>t.id===id)??thing:thing;
 const rest=Math.hypot(end.p[0]-aim[0],end.p[2]-aim[1]);
 if(script.skipped.length||!script.idle())bad("script");
 if(held<=30||!full||grip.size!==1)bad("hold");
 if(release<=grab||end.where!=="table"||end.heldBy!==null||!end.asleep||rest*1000>c.returnToleranceMm)bad("rest");
 return {kind,side,item,id,aim,where:end.where,start,grip:[...grip],ticks:w.tick-start,held,full,blend,grab,release,changes,lost,wrong,reach:mm(reach),deep:mm(deepest),thumb:mm(thumb),under:mm(under),head:mm(head),hands:mm(hands),rest:mm(rest),skipped:script.skipped.length,errors};
}
