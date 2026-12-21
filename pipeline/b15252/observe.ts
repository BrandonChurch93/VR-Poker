// The original probe deliberately computes watchSeat(bare wrist). Read the actual
// presented dial separately after the real UI draw and compare it to the GLB bone.
import * as T from "three";
import type { Ctx, FrameInfo, Pose, Stage, Vec3, World } from "../../src/core/world";
import { glassArms } from "../../src/hands/glass-arms";
import { add, dist, lerp3, toLocal, toRoom } from "../../src/hands/math";
import { armEnd, headLean, SLEEVE, xrArmPose } from "../../src/hands/sleeve";
import { touchedSpot, watchSpots } from "../../src/hands/watch";
import { watchWrist, WATCH_SEAT } from "../../src/hands/watch-seat";
import { buildWords as original } from "../../src/ui/words3d";

let xr=0, guardLines=0, guardMissing=0, boundaryFaults=0, maxHit=0, maxUI=0;
const vec=(v:T.Vector3):Vec3=>[v.x,v.y,v.z];
export function buildWords(stage:Stage,ctx:Ctx) {
  const words=original(stage,ctx);
  const hand=stage.root.getObjectByName("hands.built.left")!;
  const fore=hand.getObjectByName("forearm")!;
  const restQ=fore.quaternion.clone().invert(),restP=fore.position.clone();
  return {...words,draw(w:Readonly<World>,frame:FrameInfo){
    const result=words.draw(w,frame);
    if(!w.hands.more.bodyWithHead)return result;
    xr++;
    const wrist=watchWrist(w,ctx.config);
    const bone:Pose={p:vec(fore.position.clone().sub(restP)),q:fore.quaternion.clone().multiply(restQ).toArray() as Pose["q"]};
    const owner:Pose={p:vec(hand.position),q:hand.quaternion.toArray() as Pose["q"]};
    const strap=toRoom(owner,toRoom(bone,WATCH_SEAT.atM));
    const top=toRoom(owner,toRoom(bone,add(WATCH_SEAT.atM,[0,.003,0])));
    let ui=Infinity;
    if(stage.tier==="rough"){
      const mesh=stage.root.getObjectByName("ui.words.rough.lit") as T.Mesh;
      const a=mesh.geometry.getAttribute("position"),ix=mesh.geometry.index!;
      for(let k=0;k<mesh.geometry.drawRange.count;k++)
        ui=Math.min(ui,dist(vec(new T.Vector3().fromBufferAttribute(a,ix.getX(k))),strap));
    } else ui=dist(vec(stage.root.getObjectByName("ui.watch")!.position),strap);
    maxUI=Math.max(maxUI,ui);
    const at=toLocal(wrist,top);
    maxHit=Math.max(maxHit,dist(at,watchSpots(ctx.config,wrist).watch.at));
    for(const dx of [-.023,-.021,0,.021,.023]){
      const tip=add(at,[dx,0,0]);
      const hit=touchedSpot(ctx.config,tip,false,wrist)==="watch";
      if(hit!==(Math.abs(dx)<.022))boundaryFaults++;
    }
    // The separate real-dial path must still require a fresh crossing after loss.
    // Check geometry only; no injected press or release.
    const real=xrArmPose(w,w.hands.more.left.real);
    const center=watchSpots(ctx.config,real).watch.at;
    if(touchedSpot(ctx.config,center,false,real)!=="watch" ||
      touchedSpot(ctx.config,add(center,[0,0,.023]),false,real)!==null)boundaryFaults++;
    for(const side of ["left","right"] as const){
      const p=w.hands.more[side].shown??w.hands[side].wrist;
      const balls=glassArms(w,side==="left"?"right":"left",true);
      const n=Math.ceil(SLEEVE.forearmM/.008);
      const radius=Math.hypot(.05,SLEEVE.forearmM/(2*n));
      for(const arm of [{...p,lean:headLean(w)!},xrArmPose(w,p)]){
        guardLines++;
        const end=armEnd(side,arm,undefined,0).elbow;
        for(let i=0;i<=n;i++){
          const point=lerp3(p.p,end,i/n);
          if(!balls.some(b=>b.radius>=radius && dist(b.p,point)<1e-8))guardMissing++;
        }
      }
    }
    return result;
  }};
}
process.once("exit",()=>{
  console.log("B15252",JSON.stringify({xr,maxUI,maxHit,boundaryFaults,guardLines,guardMissing}));
  if(!(xr===24 && maxUI<=.0001 && maxHit<=.0001 && !boundaryFaults && !guardMissing))process.exitCode=1;
});
