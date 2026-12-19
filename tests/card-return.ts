// B12367: first free return of table.b11972-layback, with both emulated controllers.
// Compare every tick with a matching input hash. No forced holds, named destinations or table calls.
import { createHash } from "node:crypto";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, HAND_SIDES, type HandSide, type Vec3 } from "../src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { handsBench } from "../src/hands/bench";
import { gripFor } from "../src/hands/grips";
import { add, dist, lerp3, qConj, qMul, sub, toLocal, tidy, scale, smooth } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { shownCurls } from "../src/hands/skeleton";
import { shoulderOf } from "../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, ROWS, rowCardPose } from "../src/scenes/table";
import { handOf } from "../src/scenes/table/cards";
import { emulatedController } from "../tools/emulator/controllers-map";
import { fanContact } from "../tools/lib/grip-routes";
import {leaningHead} from "./lean-input";
import {moreOf} from "../src/hands/system";
import {SLEEVE} from "../src/hands/sleeve";
export function cardReturn(side:HandSide, clearPath=false){
 const inputHash=createHash("sha256");
 let lift=0,rise=0,firstHeld=0,firstFullTicks=0,firstOverlap=0;
 const headAt=leaningHead();
 let flick=-1,throws=0,landed=-1,peak=0;
 const close:unknown[]=[];
 let lean=0;
 const fan=side==="left"?"right":"left",n=startNight({preset:"night.later",seed:1987,byHands:true,autoplay:false});
 const w=n.engine.world,script=scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
 const first=stillInputs(0,config),table=handsBench({seed:w.seed,real:true}).table;
 let open=false,offset:Vec3=[0,0,0],phase="ante",wanted="";
 const xr=headsetSource((t,world)=>{
   const a=script.at(t,world),left=emulatedController(a.hands.left),right=emulatedController(a.hands.right);
   const ctl=side==="left"?left:right;
   // A second fixture, not a replacement for the original trajectory. Approach above
   // the fan thumb; ease back out along the same course after taking the middle card.
   if(clearPath && phase==="pull" && side==="right"){
     const u=Math.max(0,Math.min(1,(t-2086)/15,(2148-t)/15));
     offset=scale([-.010,.022,-.004],smooth(u));
   }
   if(flick>=0){
     const i=flick++;
     offset=[0,.115*Math.max(0,Math.min(1,i/22,(78-i)/22)),-.15*Math.max(0,Math.min(1,(i-44)/8,(78-i)/24))];
   }
   ctl.grip.p=add(ctl.grip.p,offset);
   a.hands[side].wrist.p=add(a.hands[side].wrist.p,offset);
   if(open)ctl.trigger=ctl.squeeze=0;
   const sample={head:headAt(a),left:{...left,joints:null},right:{...right,joints:null}};
   inputHash.update(JSON.stringify(sample));
   return sample;
 },first);
 n.setSource(xr);
 const mine=()=>handOf(w.things,"You").sort((a,b)=>Number(a.data.slot)-Number(b.data.slot));
 const errors:Record<string,number>={},bad=(s:string)=>errors[s]??=w.tick;
 const c=config.hands.checks,transitions:unknown[]=[];
 let deepest=-Infinity,thumb=0,fanDeep=-Infinity,fanThumb=0,head=Infinity,hands=Infinity,under=-Infinity,reach=0,lost=0,wrong=0,held=0,full=0,joined=-1,fanTicks=0,prev="",reachAt="",firstHold=-1,firstFull=-1,release=-1;
 const step=()=>{
   const was=w.hands[side].wrist.p;
   n.engine.step(1);
   if(phase!=="ante")peak=Math.max(peak,dist(was,w.hands[side].wrist.p)*config.clock.tickHz);
   const holds=HAND_SIDES.map(h=>w.hands[h].holds);
   lean=Math.max(lean,dist(first.head.p,w.hands.head.p));
   if(String(holds)!==prev){transitions.push([w.tick,phase,...holds]);prev=String(holds)}
   for(const s of HAND_SIDES){
    if(!w.hands[s].tracked||xr.kinds()[s]!=="controller"){lost++;bad("lost")}
    const r=dist(w.hands[s].wrist.p,add(shoulderOf(s),sub(w.hands.head.p,first.head.p)));
    if(r>reach){reach=r;reachAt=phase+":"+s+":"+w.tick}
   }
   if(w.game.happenings.some(x=>x.kind==="move_refused"||x.kind==="cards_swapped"&&x.seat==="You"))bad("game");
   if(phase==="ante")return;
   const space=clearances(w),single=w.hands[side],f=w.hands[fan];
   head=Math.min(head,space.head);hands=Math.min(hands,space.hands);under=Math.max(under,underFelt(w,table));
   if(head<=0)bad("head");
   if(space.hands<=0&&!firstOverlap)firstOverlap=w.tick;
   if(under*1000>.001)bad("felt");
   if(f.holds&&f.holds!==FAN_ID||single.holds&&single.holds!==wanted){wrong++;bad("wrong")}
   if(f.holds===FAN_ID){
     const cards=mine().filter(x=>x.heldBy===fan);
     if(cards.length<4||cards.length>5)bad("count");
     const k=fanContact(fan,shownCurls(f.pinch,f.curl),cards.map(x=>({p:toLocal(f.wrist,x.p),q:qMul(qConj(f.wrist.q),x.q)})));
     fanTicks++;
     fanDeep=Math.max(fanDeep,k.deepest);
     if(f.gripBlend===1)fanThumb=Math.max(fanThumb,k.thumb,thumbFromSeat(w,fan,table)??Infinity);
     if(fanDeep*1000>c.skinDeepMm)bad("fanSkin");
     if(fanThumb*1000>c.thumbSeatMm)bad("fanThumb");
   }else if(fanTicks&&phase!=="put")bad("fanDrop");
   const extra=Math.max(0,tidy(single.wrist.p[1]-moreOf(w)[side].real.p[1]));
   if(single.holds===wanted){
     rise=Math.max(rise,tidy(extra-lift));
     if(rise>.004)bad("rise");
     if(open)bad("release");
     if(!held)firstHold=w.tick;
     held++;
     if(gripFor(side,tablePort.shape(w,wanted)!).core!=="single card")bad("grip");
     deepest=Math.max(deepest,skinDepth(w,side,table));
     const d=thumbFromSeat(w,side,table);
     if(phase==="retake"&&held<=11){
       const m=moreOf(w)[side];
       close.push([w.tick,single.gripBlend,single.curl[0],gripFor(side,tablePort.shape(w,wanted)!).curl[0],single.wrist.p[1]-m.real.p[1],d,skinDepth(w,side,table)]);
     }
     if(d!==null){if(!full)firstFull=w.tick;full++;thumb=Math.max(thumb,d)}
     else if(full||single.gripBlend===1)bad("unseated");
     if(deepest*1000>c.skinDeepMm)bad("skin");
     if(thumb*1000>c.thumbSeatMm)bad("thumb");
   }else if(held&&release<0){release=w.tick;if(!open&&flick<0)bad("early")}
   lift=extra;
   if(open&&held&&joined<0&&mine().every(t=>t.heldBy===fan&&t.data.spot==="fan"))joined=w.tick;
 };
 const wait=(ok:()=>boolean)=>{for(let j=0;j<3200&&!ok();j++)step();if(!ok())throw Error(phase+" timeout "+w.tick+" "+JSON.stringify(transitions))};
 const play=(...s:ScriptStep[])=>{script.add(s);step();wait(()=>script.idle())};
 const prompt=(what:string)=>w.game.pending?.actor==="You"&&w.game.pending.what===what;
 wait(()=>prompt("ante"));
 play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
 wait(()=>prompt("turn"));
 phase="fan";play({do:"take",hand:fan,thing:FAN_ID},{do:"look",hand:fan});
 play({do:"knock",hand:side},{do:"rest",hand:side});wait(()=>prompt("draw"));
 const ids=mine().map(t=>t.id),cash=w.game.view!.seats.You.dollars,pot=w.game.view!.potDollars;
 const slot=2;
 wanted=ids[slot]; phase="pull";play({do:"pull",hand:side,card:slot});
 {
   phase="toss";flick=0;
   script.add([{do:"toss",hand:side,toward:[.18,.02]},{do:"rest",hand:side}]);
   wait(()=>!!w.things.cardThrows?.some(x=>x.id===wanted));throws++;
   wait(()=>mine()[slot].data.spot==="row"&&!!mine()[slot].data.path);
   wait(()=>mine()[slot].asleep&&!mine()[slot].data.path&&script.idle());landed=w.tick;
   flick=-1;phase="retake";
   if(firstHold!==2124||release!==2222||landed!==2260||!full||firstFull-firstHold>Math.round(c.blendInSeconds*config.clock.tickHz))bad("flight");
   firstHeld=held;firstFullTicks=full;
   release=-1;held=0;full=0;
   play({do:"take",hand:side,thing:wanted});
 }
 // Open alongside the neighbor, inside the existing join radius, not at its center.
 const beside:Vec3=side==="left"?[-.010,.016,0]:[.016,.006,-.024];
 const target=add(sub(mine()[slot-1].p,mine()[slot].p),clearPath?beside:[0,0,0]);
 phase="lay";for(let j=1;j<=30;j++){offset=lerp3([0,0,0],target,j/30);step()}
 for(let j=0;j<12;j++)step();
 open=true;step();for(let j=0;j<30;j++){offset=lerp3(target,[0,0,0],(j+1)/30);step()}
 if(joined!==2372||release!==joined||!prompt("draw"))bad("join");
 play({do:"drop",hand:side},{do:"rest",hand:side});
 phase="put";play({do:"put",hand:fan,at:[...ROWS.You.at]},{do:"rest",hand:fan});
 for(let j=0;j<60;j++)step();
 const rest=Math.max(...mine().map((t,i)=>dist(t.p,rowCardPose("You",i,false).p)));
 if(mine().length!==5||mine().some((t,i)=>t.id!==ids[i]||!t.asleep||t.heldBy||t.data.spot!=="row"))bad("identity");
 if(rest*1000>c.returnToleranceMm)bad("rest");
 if(!prompt("draw")||cash!==w.game.view!.seats.You.dollars||pot!==w.game.view!.potDollars)bad("changed");
 if(!held||!full||firstFull-firstHold>Math.round(c.blendInSeconds*config.clock.tickHz)||script.skipped.length)bad("script");
 if(firstHold!==2297||firstFull!==2303||held!==75||full!==69||reach>SLEEVE.upperArmM+SLEEVE.forearmM)bad("retake");
 // The adjacent hand is a separate clearance gate, not the thumb-seat result.
 const clearance={firstOverlap,hands,pass:hands>0};
 return {side,input:inputHash.digest("hex"),throws,landed,peak,ids,ticks:w.tick,transitions,firstHeld,firstFullTicks,firstHold,firstFull,release,joined,held,full,fanTicks,lost,wrong,reach,reachAt,lean,rise,deepest,thumb,fanDeep,fanThumb,under,head,clearance,rest,errors,close};
}
