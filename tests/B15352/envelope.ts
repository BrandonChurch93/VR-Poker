// Pure geometry only. B15333 probe/pose.json, probe/device.js:16,65–78
// and error.json: the open right controller at the Help milestone.
import assert from "node:assert/strict";
import {config as c} from "../../src/core/config";
import type {Pose, Quat, Vec3} from "../../src/core/world";
import {add,dist,dot,len,lerp3,norm,qNorm,rot,scale,sub,toLocal,toRoom} from "../../src/hands/math";
import {handPoints} from "../../src/hands/skeleton";
import {handsTuning as T} from "../../src/hands/tuning";
import {watchButton} from "../../src/hands/watch-seat";
import {watchSpots,touchedSpot,farFromSpot,type WatchItem} from "../../src/hands/watch";
import {watchPose} from "../../src/hands/poses";

const eyes: Vec3 = [.085,1.155,.685];
const left = {...watchPose(c,eyes),lean:sub(eyes,[0,1.2,.9]),withHead:true};
const b = watchButton(left,c), spots = watchSpots(c,left), r = T.watchTouchM;
const facing = dot(rot(left.q,[0,1,0]),norm(sub(eyes,left.p)));
assert(facing >= T.watchFacing && dist(eyes,left.p)<=T.watchWithinM);
const rest: Pose = {p:[.14,.825,.52],q:[.04993,.04426,-.00221,.99777]};
const q: Quat = [.30972652877262463,.21011026195305987,-.7717386786692793,.5141425551753834];
const index = (w:Pose) => handPoints("right",w,0,[.3,.25,.3,.3,.3]).tips[1];
const offset = index({p:[0,0,0],q});
const wrist = (tip:Vec3):Pose => ({p:sub(toRoom(left,tip),offset),q});
const dial = (h:number) => wrist(add(b.at,scale(b.out,h)));
const pad = (k:"seat"|"leave",h:number) => wrist(add(spots[k].at,[0,h,0]));
const names: WatchItem[] = ["watch","seat","leave"];
const mm = (v:number) => +(v*1000).toFixed(3);
const at = (pose:Pose) => toLocal(left,index(pose));
const hit = (p:Vec3) => touchedSpot(c,p,true,left);
console.log({spots, facing,restMm:mm(dist(at(rest),b.at)),tapMm:mm(dist(at(dial(.015)),b.at))});

// Controller command: linear position and normalized quaternion chord.
// Fixed curls make the tip a rigid offset. With nonnegative dot and
// endpoint norms >= .999, chord norm >= .999/sqrt(2). Its unit direction
// speed is <= 2/.999; physical rotation speed <= 4/.999 rad per unit u.
// Distances to closed pads/point are 1-Lipschitz. Deduct the nearest
// sample's maximum possible travel to bound the entire continuous sweep.
function sweep(name:string,a:Pose,z:Pose,allowed?:WatchItem,n=1000) {
  assert(a.q.reduce((v,x,i)=>v+x*z.q[i],0)>=0);
  for(const p of [a,z]) assert(Math.abs(Math.hypot(...p.q)-1)<.001);
  const bound=(dist(a.p,z.p)+4.02*len(offset))/(2*n);
  const minima=[Infinity,Infinity,Infinity], hits:string[]=[];
  for(let i=0;i<=n;i++){
    const u=i/n;
    const tip=at({p:lerp3(a.p,z.p,u),q:qNorm(a.q.map((x,j)=>x*(1-u)+z.q[j]*u) as Quat)});
    const h=hit(tip);
    if(h) hits.push(h+":"+i);
    names.forEach((k,j)=>minima[j]=Math.min(minima[j],farFromSpot(tip,spots[k])));
  }
  const margin=mm(Math.min(...minima.filter((_,i)=>names[i]!==allowed))-bound-r);
  console.log(name,{minMm:minima.map(mm),margin,first:hits[0],last:hits.at(-1)});
  return {margin,hits};
}
const raise:Pose={p:[.14,.825,.70],q:rest.q}, turned:Pose={p:raise.p,q};
const clear=(name:string,a:Pose,z:Pose)=>assert(sweep(name,a,z).margin>0);
for(const k of ["leave","seat"] as const) {
  const above=pad(k,.056),hold=pad(k,.010);
  console.log(k,{above:above.p,hold:hold.p});
  const direct=sweep("direct "+k,rest,above,undefined,30);
  if(k==="leave") assert.deepEqual(direct.hits,["watch:19","watch:20","watch:21","watch:22"]);
  clear("withdrawn to "+k,dial(.080),above);
  clear("turned to "+k,turned,above);
  assert(sweep("press "+k,above,hold,k).margin>0);
  assert.equal(hit(at(above)),null);
  assert.equal(hit(at(hold)),k);
  assert(farFromSpot(at(hold),spots[k])<r);
}
clear("rest to rear",rest,raise);
clear("turn low",raise,turned);
clear("turned to watch",turned,dial(.080));
assert(sweep("intentional tap",dial(.080),dial(.015),"watch").margin>0);
assert.equal(hit(at(dial(.080))),null);
assert.equal(hit(at(dial(.015))),"watch");
console.log("ticks",c.clock.tickHz*T.watchTapAgainSeconds,c.clock.tickHz*T.watchHoldSeconds);
