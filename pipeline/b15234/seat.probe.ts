// One seated left controller reach, single stroke, no regather. Synthetic gripSpace and viewer samples.
import assert from "node:assert/strict";
import { sessionInputs } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, intoRoom, outOfRoom, readHeadsetFrame, seatEyes, seatFromHead } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { add, dist, lerp3, qAxis, smooth, sub } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { lampPlaces } from "../../src/scenes/room/room";
import { readTheList } from "../../src/sound/testing/listread";

await readTheList();
const night=startNight({preset:"night.later",mode:"live",seed:2,byHands:true,autoplay:false});
const e=night.engine,w=e.world,eyes=seatEyes(config),sides=["left","right"] as const;
const floor:Pose={p:[.2,1.26,-.3],q:qAxis([0,1,0],.25)};
const seat=seatFromHead(floor,config),calibrated=intoRoom(seat,floor);
assert(dist(calibrated.p,eyes)<1e-9);
function xr(p:Vec3){
  const pose=intoRoom(seat,outOfRoom(seat,{p,q:[0,0,0,1]}));
  const [x,y,z]=pose.p,q=pose.q;
  return {transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}}};
}
const rest:Vec3=[-.25,1,.55],other:Vec3=[.25,1,.55],forward=add(eyes,[0,0,-.30]);
let eye=calibrated.p,left=rest,trigger=0;
function sample(){
  return readHeadsetFrame({
    getViewerPose:()=>xr(eye),
    getPose:key=>xr(sub(key==="left"?left:other,GRIP_TO_WRIST))
  },sides.map(handedness=>({handedness,gripSpace:handedness,
    gamepad:{buttons:[{value:handedness==="left"?trigger:0},{value:0}]}})),seat);
}
let frame=sample();
const live=headsetSource(()=>frame,stillInputs(0,config));
night.setSource(sessionInputs(live,()=>frame));
const arm=()=>({raw:0,world:0,drawn:0,heldRaw:0,heldWorld:0,heldDrawn:0});
const arms={left:arm(),right:arm()};
const grabs:number[]=[],releases:number[]=[],switches:number[]=[],clicks:number[]=[],swings:number[]=[];
let held=0,pull=0,lean=0,minHands=Infinity,minHead=Infinity,under=0,contact=-1,miss=0;
let prompt="",changed=0,violations=0;
const decision=()=>JSON.stringify([w.game.pending,w.game.stepNumber]);
function tick(){
  const t=w.tick,l=w.room.lamp,was=l.chainHeldBy,count=l.pulls;
  frame=sample();
  e.step(1);
  const raw=e.lastInputs!,lamp=w.room.lamp;
  if(raw.presses.length || w.hands.autoplay || (prompt && decision()!==prompt))changed++;
  const delta=sub(raw.head.p,eyes),gaps=clearances(w);
  lean=Math.max(lean,dist(raw.head.p,eyes));
  minHead=Math.min(minHead,gaps.head); minHands=Math.min(minHands,gaps.hands);
  under=Math.max(under,underFelt(w,{port:tablePort}));
  for(const side of sides){
    const h=w.hands[side],a=arms[side],input=raw.hands[side];
    if(live.kinds()[side]!=="controller"||!h.tracked||h.holds!==null||input.holds!==undefined)violations++;
    const shoulder=add(shoulderOf(side,config),delta);
    const r=dist(input.wrist.p,shoulder),b=dist(h.wrist.p,shoulder),d=dist(builtHandPose(w,side).wrist.p,shoulder);
    a.raw=Math.max(a.raw,r);a.world=Math.max(a.world,b);a.drawn=Math.max(a.drawn,d);
    if(lamp.chainHeldBy===side){
      if(side!=="left"||!w.hands.more[side].chain)violations++;
      a.heldRaw=Math.max(a.heldRaw,r);a.heldWorld=Math.max(a.heldWorld,b);a.heldDrawn=Math.max(a.heldDrawn,d);
      held++;pull=Math.max(pull,lamp.chainPull);
    }
  }
  if(!was&&lamp.chainHeldBy){
    grabs.push(t);
    contact=dist(raw.hands.left.wrist.p,lampPlaces(w.room).handle);
  }
  if(was&&!lamp.chainHeldBy)releases.push(t);
  if(lamp.pulls!==count)switches.push(t);
  if(!lamp.chainHeldBy&&raw.hands.left.pinch===1)miss++;
  for(const sound of w.sound.events)if(sound.tick===t&&sound.action==="play"){
    if(sound.id==="lamp.chain")clicks.push(t);
    if(sound.id==="lamp.swing")swings.push(t);
  }
}
while(w.tick<7200&&w.game.pending?.actor!=="You")tick();
assert.equal(w.game.pending?.what,"ante");
prompt=decision();
const start=w.tick,handle=lampPlaces(w.room).handle;
const by=add(handle,[-.02,-.03,.09]),bottom=add(by,[0,-.06,0]);
function go(n:number,head:Vec3,wrist:Vec3,button:number){
  const first=eye,from=left,old=trigger;
  for(let i=1;i<=n;i++){
    const u=smooth(i/n);
    eye=lerp3(first,head,u);left=lerp3(from,wrist,u);trigger=old+(button-old)*u;
    tick();
  }
}
go(60,forward,rest,0);
go(54,forward,by,0);
go(12,forward,by,1);
go(10,forward,by,1);
go(22,forward,bottom,1);
go(12,forward,bottom,1);
go(12,forward,bottom,0);
go(20,forward,bottom,0);
go(54,forward,rest,0);
go(60,eyes,rest,0);
go(30,eyes,rest,0);
const lamp=w.room.lamp,limit=SLEEVE.upperArmM+SLEEVE.forearmM;
console.log(JSON.stringify({start,end:w.tick,eyes,handle,by,arms,limit,lean,contact,held,pull,minHands,minHead,
  under,grabs,switches,clicks,swings,releases,changed,violations,miss,on:lamp.on,level:lamp.level,
  pulls:lamp.pulls,finalHolder:lamp.chainHeldBy,finalEye:w.hands.head.p,finalWrist:w.hands.left.wrist.p,
  finalPending:w.game.pending?.what,step:w.game.stepNumber}));
assert.equal(violations+changed+miss,0);
assert(Math.max(...Object.values(arms.left),...Object.values(arms.right))<=limit);
assert(Math.abs(lean-.3)<1e-8&&minHands>0&&minHead>0&&under<=1e-6);
assert(grabs.length===1&&releases.length===1&&switches.length===1&&clicks.length===1&&clicks[0]===switches[0]);
assert(grabs[0]!<switches[0]!&&switches[0]!<releases[0]!&&Math.abs(pull-.06)<1e-6);
assert(!lamp.on&&lamp.level===0&&lamp.pulls===1&&lamp.chainHeldBy===null);
assert(dist(w.hands.head.p,eyes)<1e-6&&dist(w.hands.left.wrist.p,rest)<1e-6);
