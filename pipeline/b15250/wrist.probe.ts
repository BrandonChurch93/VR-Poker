// Renderer-free: load the shipped geometry via the production loader's injection point.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { sessionInputs } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand, seatEyes, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3, type Stage, type FrameInfo } from "../../src/core/world";
import { builtHandPose, loadBuiltHands } from "../../src/hands/built";
import { HAND_PART } from "../../src/hands/clay-pose";
import { glassArms } from "../../src/hands/glass-arms";
import { add, dist, lerp3, qSlerp, rot, sub, toLocal, toRoom } from "../../src/hands/math";
import { BODY, BOUND, REACH } from "../../src/hands/reach";
import { jointsOf } from "../../src/hands/skeleton";
import { armAimDrawn, headLean, shoulderOf, SLEEVE, type ArmPose } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { touchedSpot, watchSpots } from "../../src/hands/watch";
import { WATCH_SEAT, watchSeat } from "../../src/hands/watch-seat";
import { readTheList } from "../../src/sound/testing/listread";
import { buildWords } from "../../src/ui/words3d";

await readTheList();
const night = startNight({ preset:"night.later", mode:"live", seed:2, byHands:true, autoplay:false });
const e = night.engine, w = e.world, eyes = seatEyes(config);
const sides = ["left","right"] as const;
const pose = (p:Vec3):Pose => ({p,q:[0,0,0,1]});
const vec = (v:T.Vector3):Vec3 => [v.x,v.y,v.z];
const mm = (n:number) => Math.round(n*1e6)/1000;
const point = (m:T.SkinnedMesh,i:number) => vec(m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld));
const parts = ["forearm","elbow","upper-arm"] as const;
function rig(root:T.Object3D) {
  root.updateMatrixWorld(true);
  const bones=parts.map(name=>{
    const b=root.getObjectByName(name) as T.Bone;
    assert(b.isBone);
    const inverse=b.quaternion.clone().invert(), at=b.position.clone();
    return ():Pose=>({p:vec(b.position.clone().sub(at)),q:b.quaternion.clone().multiply(inverse).toArray() as Pose["q"]});
  });
  const vertices:{m:T.SkinnedMesh;i:number;rest:Vec3;strap:boolean}[]=[];
  root.traverse(o=>{
    const m=o as T.SkinnedMesh;
    if(!m.isSkinnedMesh) return;
    const a=m.geometry.attributes, index=a.skinIndex!, weight=a.skinWeight!;
    const fore=m.skeleton.bones.findIndex(b=>b.name==="forearm");
    if(fore<0)return;
    m.skeleton.update();
    for(let i=0;i<index.count;i++){
      if(index.getX(i)!==fore || weight.getX(i)<.999999) continue;
      const strap=a._part ? Math.round(a._part.getX(i))===HAND_PART.strap : /strap/i.test(m.name+" "+m.geometry.name);
      const z=a.position!.getZ(i);
      if(strap || (z>.08 && z<.20)) vertices.push({m,i,rest:point(m,i),strap});
    }
  });
  return {root,bones,vertices};
}
async function tierSetup(tier:"rough"|"film"){
  const stage:Stage={root:new T.Group(),scene:new T.Scene(),camera:new T.PerspectiveCamera(),tier,standIn(){throw Error("stand-in");}};
  const hands=await loadBuiltHands(stage, async url=>{
    const buf=await readFile("public/"+url.slice(url.indexOf("models/")));
    return new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength) as ArrayBuffer,"");
  });
  assert(hands);
  const rigs=sides.map(side=>rig(stage.root.getObjectByName("hands.built."+side)!));
  console.log(tier,"forearm/strap vertices",rigs.map(r=>[r.vertices.length,r.vertices.filter(v=>v.strap).length]));
  const words=buildWords(stage,e.ctx);
  return {stage,hands,rigs,words};
}
const globals=globalThis as Record<string,unknown>;
globals.self=globalThis;
globals.createImageBitmap=async()=>({width:1,height:1,close(){}});
globals.window=globalThis;
const tiers=[await tierSetup("rough"),await tierSetup("film")];
delete globals.window;
const mouse=mouseHands(config,tablePort);
let frame:HeadsetFrame|null=null;
const headset=headsetSource(()=>frame,stillInputs(0,config));
const live=sessionInputs({get name(){return frame?headset.name:mouse.name;},
  at:(t,world)=>frame?headset.at(t,world):mouse.at(t,world)},()=>frame);
night.setSource(live);
let bad=0;
const reports:unknown[]=[];
function sample(label:string){
  const before=night.wristsBefore(), lean=headLean(w);
  const frozen=JSON.stringify([w.hands,e.lastInputs,w.game.pending,w.game.stepNumber]);
  const row:Record<string,unknown>={label,tick:w.tick,lean:lean?.map(mm),body:!!w.hands.more.bodyWithHead,
    global:BODY.withHead,kind:headset.kinds(),watchUp:w.ui.watchUp,history:before.length};
  for(const {hands,stage,rigs,words} of tiers){
    const info:FrameInfo={tick:w.tick,shutter:0,next:null,frame:-1,seed:w.seed,tier:stage.tier,
      diagnostic:"none",captions:false,wristsBefore:before};
    hands.draw(w,info);
    words.draw(w,info);
    stage.root.updateMatrixWorld(true);
    for(const [j,side] of sides.entries()){
      const g=rigs[j]!, wrist=builtHandPose(w,side).wrist;
      const mark=(p:Pose):ArmPose=>lean?{...p,lean,withHead:true}:p;
      const prior=before.map(pair=>mark(pair[side]));
      const goal=armAimDrawn(side,mark(wrist),prior);
      const dropped=armAimDrawn(side,lean?{...wrist,lean}:wrist,prior);
      const actual=g.bones.map(b=>b());
      const armAt=(bone:Pose,p:Vec3)=>toRoom(wrist,toRoom(bone,p));
      const elbow:Vec3=[0,0,SLEEVE.forearmM], end:Vec3=[0,0,SLEEVE.endM];
      const error=(aim:typeof goal)=>[aim.forearm,aim.elbow,aim.upper].map((b,i)=>{
        const z=i===0?elbow:i===1?[.035,0,SLEEVE.forearmM] as Vec3:end;
        return mm(dist(armAt(actual[i]!,z),armAt(b,z)));
      });
      const worldWrist=vec(g.root.getWorldPosition(new T.Vector3()));
      const guard=glassArms(w,side==="left"?"right":"left",true);
      const outside=(p:Vec3)=>guard.reduce((d,b)=>Math.min(d,dist(p,b.p)-b.radius),Infinity);
      let skin=0,strap=0,now=-Infinity,want=-Infinity;
      for(const {m,i,rest,strap:isStrap} of g.vertices){
        const p=point(m,i),target=armAt(goal.forearm,rest);
        skin=Math.max(skin,dist(p,armAt(actual[0]!,rest)));
        if(isStrap) strap=Math.max(strap,dist(p,target));
        else {now=Math.max(now,outside(p));want=Math.max(want,outside(target));}
      }
      const shoulder=add(shoulderOf(side),lean??[0,0,0]);
      const result:Record<string,unknown>={reach:mm(dist(shoulder,wrist.p)),wrist:mm(dist(worldWrist,wrist.p)),
        intended:error(goal),dropped:error(dropped),skin:mm(skin),guard:[mm(now),mm(want)]};
      if(side==="left"){
        const current=w.hands.left.wrist, intended=mark(wrist),seat=watchSeat(current),target=watchSeat(intended);
        const strapNow=armAt(actual[0]!,WATCH_SEAT.atM);
        const button=(p:Pose)=>toRoom(p,watchSpots(config,p).watch.at);
        const top:Vec3=[0,WATCH_SEAT.topAboveSeatMm/1000,0];
        const topNow=armAt(actual[0]!,add(WATCH_SEAT.atM,top));
        let ui=Infinity;
        if(stage.tier==="film")ui=dist(vec(stage.root.getObjectByName("ui.watch")!.getWorldPosition(new T.Vector3())),seat.p);
        else {
          const mesh=stage.root.getObjectByName("ui.words.rough.lit") as T.Mesh;
          const a=mesh.geometry.getAttribute("position"),ix=mesh.geometry.index!;
          for(let k=0;k<mesh.geometry.drawRange.count;k++)
            ui=Math.min(ui,dist(vec(new T.Vector3().fromBufferAttribute(a,ix.getX(k)).applyMatrix4(mesh.matrixWorld)),seat.p));
        }
        result.watch=[mm(ui),mm(dist(strapNow,seat.p)),mm(dist(seat.p,target.p)),mm(strap)];
        result.button=[mm(dist(topNow,button(current))),mm(dist(button(current),button(intended))),
          touchedSpot(config,toLocal(current,button(intended)),false,current)];
      }
      row[stage.tier+"."+side]=result;
      if(error(goal).some(x=>x>.1)||dist(worldWrist,wrist.p)>.0001)bad++;
    }
  }
  reports.push(row);
  console.log(JSON.stringify(row));
  assert.equal(JSON.stringify([w.hands,e.lastInputs,w.game.pending,w.game.stepNumber]),frozen);
}
assert(!REACH.on&&!BOUND.on);
e.step(45); sample("mouse.seat");
mouse.push(w.tick,{type:"key",code:"KeyE",down:true});
e.step(60);sample("mouse.E");
mouse.push(w.tick,{type:"key",code:"KeyE",down:false});
e.step(80);
for(const mode of ["controller","tracked"] as const){
  const hand=(side:HandSide,at:Pose)=>mode==="controller"
    ?{grip:{p:sub(at.p,rot(at.q,GRIP_TO_WRIST)),q:at.q},trigger:0,squeeze:0,joints:null}
    :{...noHeadsetHand(),joints:jointsOf(side,at,0,[.15,.12,.16,.16,.16])};
  const rest=pose([-.22,1.01,.56]),right=pose([.22,1.01,.56]);
  const near:Pose={p:[-.12,1.07,.68],q:[.5,0,0,Math.sqrt(.75)]};
  const lean:Vec3=[.085,-.045,-.215];
  const place=(at:Pose,d:Vec3):Pose=>({p:add(at.p,d),q:at.q});
  const go=(from:Pose,to:Pose,a:Vec3,b:Vec3)=>{
    for(let i=1;i<=45;i++){
      const u=i/45,delta=lerp3(a,b,u);
      frame={head:pose(add(eyes,delta)),left:hand("left",place({p:lerp3(from.p,to.p,u),q:qSlerp(from.q,to.q,u)},delta)),
        right:hand("right",place(right,delta))};
      e.step(1);
    }
    e.step(14);
  };
  const zero:Vec3=[0,0,0];
  go(rest,rest,zero,zero);sample(mode+".seat");
  go(rest,near,zero,zero);sample(mode+".near");
  go(near,near,zero,lean);sample(mode+".lean");
  go(near,rest,lean,lean);sample(mode+".leanRest");
  frame={head:pose(add(eyes,lean)),left:noHeadsetHand(),right:noHeadsetHand()};
  e.step(10);sample(mode+".lost");
  live.endSession(e.lastInputs??null);frame=null;
  e.step(1);sample(mode+".exit");
  e.step(60);sample(mode+".mouse");
}
console.log({snapshots:reports.length,bad});
assert.equal(bad,0,"presented rig must follow the marked arm solution within 0.1 mm");
