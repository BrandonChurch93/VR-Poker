// Isolated diagnostic: node_modules/.bin/tsx tests/B15218/flat.probe.ts
// Mesh instrument adapted from B15196 c920ecde6. No test registration.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { gripFor, depthInHeld } from "../../src/hands/grips";
import { add, dist, lerp3, qConj, qMul, qSlerp, rot, smooth, sub } from "../../src/hands/math";
import { wristFor, CURLS, type HandPose } from "../../src/hands/poses";
import { bodied } from "../../src/hands/reach";
import { jointsOf } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { leaningHead } from "../lean-input";

import { readFileSync } from "node:fs";
import { Box3, Quaternion, Triangle, Vector3 } from "three";
import { builtHandPose } from "../../src/hands/built";
import { poseClayHand } from "../../src/hands/clay-pose";
import { readGlb } from "../../src/faces/glb";
import { loadClay } from "../../pipeline/look/bench/hands_tools/hold_fit";

const mm = (x: number) => +(1000*x).toFixed(5);
type Held = Pick<ReturnType<typeof builtHandPose>, "curl" | "around" | "pinch"> & { local: Pose; seat: Vec3 };

async function measure(side: HandSide, tick: number, tier: "rough" | "film", held: Held) {
  const clay = await loadClay(side, tier);
  poseClayHand(clay.rig, side, {p:[0,0,0],q:[0,0,0,1]}, held.pinch, held.curl, held.around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const wall = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)))
    .parts.get("table.thing.whiskey-bottle")!;
  const faces: Triangle[] = [];
  for (const part of wall.primitives) {
    const v = (i:number) => new Vector3().fromArray(part.positions,3*part.indices[i]!);
    for(let j=0;j<part.indices.length;j+=3) faces.push(new Triangle(v(j),v(j+1),v(j+2)));
  }
  const bounds=new Box3();
  for(const t of faces) {
    assert(t.getArea()>0);
    bounds.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
  }
  const center = new Vector3(...held.local.p), undo = new Quaternion(...held.local.q).invert();
  const p = new Vector3(), near = new Vector3(), seat = new Vector3(...held.seat);
  const a=new Vector3(), b=new Vector3(), c=new Vector3(), cross=new Vector3();
  let thumb = Infinity, index = Infinity, seatGap = Infinity, profile = 0, meshDepth = 0;
  const groups:Record<string,number>={};
  let witness:number[]=[];
  let deepest = "", vertex = -1, irregular = 0;
  for(let i=0;i<clay.index.length;i++) {
    const group=clay.group[i]!, v=clay.index[i]!;
    clay.mesh.getVertexPosition(v,p).applyMatrix4(clay.mesh.matrixWorld);
    if(group==="thumb pad") seatGap=Math.min(seatGap,p.distanceTo(seat));
    p.sub(center).applyQuaternion(undo);
    // Circular proxy only. Do not cull the real rounded-square corners with it.
    const depth=Math.min(.046-Math.hypot(p.x,p.z),.14-Math.abs(p.y));
    const insideBox=bounds.containsPoint(p);
    profile=Math.max(profile,depth);
    const best=group==="thumb pad"?thumb:group==="index"?index:0;
    if(!insideBox && bounds.distanceToPoint(p)>=best) continue;
    let gap=Infinity, sum=0;
    for(const t of faces) {
      gap=Math.min(gap,p.distanceTo(t.closestPointToPoint(p,near)));
      if(!insideBox) continue;
      a.subVectors(t.a,p).normalize(); b.subVectors(t.b,p).normalize(); c.subVectors(t.c,p).normalize();
      sum+=2*Math.atan2(a.dot(cross.crossVectors(b,c)),1+a.dot(b)+b.dot(c)+c.dot(a));
    }
    if(group==="thumb pad") thumb=Math.min(thumb,gap);
    if(group==="index") index=Math.min(index,gap);
    const w=Math.abs(sum/(4*Math.PI));
    if(!Number.isFinite(w) || Math.abs(w-Math.round(w))>1e-5) irregular++;
    if(w>.5)groups[group]=Math.max(groups[group]??0,mm(gap));
    if(w>.5 && gap>meshDepth){meshDepth=gap;deepest=group;vertex=v;witness=p.toArray().map(mm);}
  }
  const reading={side,tick,groups,tier,vertices:clay.index.length,faces:faces.length,irregular,deepest,vertex,witness,
    proxy:mm(profile),mesh:mm(meshDepth),seat:mm(seatGap),thumb:mm(thumb),index:mm(index)};
  console.log("CONTACT",JSON.stringify(reading));
  return {profile,meshDepth,thumb,index,seatGap,irregular};
}

async function inspect(side:HandSide){
  const n=startNight({preset:"night.later",mode:"live",seed:19637,byHands:true,autoplay:false});
  const {engine}=n,w=engine.world,uid="whiskey_bottle";
  const hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  let pose:HandPose|undefined;
  const follow=leaningHead();
  n.setSource({name:"scripted",at(t,w){
    const input=hands.at(t,w);
    assert(!input.presses.length && input.hands.left.holds===undefined && input.hands.right.holds===undefined);
    if(!pose)return input;
    const {p,q,pinch,curl}=pose, wrist={p,q};
    input.hands[side]={tracked:true,wrist,pinch,curl,joints:jointsOf(side,wrist,pinch,curl)};
    input.head=follow(input);
    input.hands.right=bodied(input.hands.right);
    input.hands.left=bodied(input.hands.left);
    return input;
  }});
  while(w.tick<4800 && w.game.pending?.actor!=="You")engine.step(1);
  assert.equal(w.game.pending?.what,"ante");
  const before=w.game.stepNumber,bottle=()=>w.things.list.find(t=>t.id===uid)!;
  const home:Vec3=[...bottle().p],shape=tablePort.shape(w,uid)!,grip=gripFor(side,shape);
  const eyes=seatEyes(config),shoulder=shoulderOf(side,config),checks=config.hands.checks;
  const start=engine.lastInputs!.hands[side];
  pose={...start.wrist,curl:start.curl,pinch:start.pinch};
  // Upright thumb, fingers straight ahead, palm toward the flat wall.
  // This is a tracked wrist target, never an assignment to the held object or the drawn hand.
  const q=qConj(grip.thingInHand.q),p=wristFor(q,grip.thingInHand.p,home);
  const open={p,q,pinch:0,curl:CURLS.open},closed={...open,curl:CURLS.fist};
  const over={...open,p:add(p,[0,.24,0])},up={...closed,p:add(p,[0,.17,0])};
  const frames=new Map<string,{tick:number;g:Held;full:boolean;count:number}>();
  let grab=-1,release=-1,full=0,held=0,reach=0,err=0,lift=0,under=0,clear=Infinity,deep=0,rest=0;
  let pre=0,axis=0,center=0,vertical=1;
  function move(to:HandPose,count:number){
    const from=pose!;
    for(let i=1;i<=count;i++){
      const u=smooth(i/count);
      pose={p:lerp3(from.p,to.p,u),q:qSlerp(from.q,to.q,u),pinch:0,
        curl:from.curl.map((v,j)=>v+(to.curl[j]!-v)*u) as FiveFingers};
      engine.step(1);
      const t=bottle(),h=w.hands[side],m=moreOf(w)[side],raw=engine.lastInputs!,space=clearances(w);
      clear=Math.min(clear,space.head,space.hands);
      reach=Math.max(reach,dist(raw.hands[side].wrist.p,add(shoulder,sub(raw.head.p,eyes))));
      under=Math.max(under,underFelt(w,{port:tablePort}));
      vertical=Math.min(vertical,rot(t.q,[0,1,0])[1]);
      if(h.holds!==null){
        assert(h.holds===uid && t.heldBy===side && m.thingInHand && m.wrapped && release<0,
          JSON.stringify({tick:w.tick,side,holds:h.holds,wrapped:m.wrapped}));
        if(grab<0)grab=w.tick;
        held++;
        const built=builtHandPose(w,side),back=qConj(built.wrist.q);
        const local={p:rot(back,sub(t.p,built.wrist.p)),q:qMul(back,t.q)};
        const g={local,curl:[...built.curl] as FiveFingers,pinch:built.pinch,around:built.around,seat:grip.thumbSeat};
        const seated=h.gripBlend===1;
        if(seated){
          full++;
          center=Math.max(center,dist(local.p,grip.thingInHand.p));
          axis=Math.max(axis,dist(rot(local.q,[0,1,0]),rot(grip.thingInHand.q,[0,1,0])));
        }
        // Collapse only numerically identical relative poses (1e-10 m / quaternion / curl).
        const key=JSON.stringify([seated,g],(_,x)=>typeof x==="number"?Math.round(x*1e10):x);
        const prev=frames.get(key);
        if(prev)prev.count++;else frames.set(key,{tick:w.tick,g,full:seated,count:1});
        err=Math.max(err,dist(add(h.wrist.p,rot(h.wrist.q,m.thingInHand.p)),t.p));
        deep=Math.max(deep,depthInHeld(side,h.curl,m.thingInHand,shape,true,m.around));
        lift=Math.max(lift,t.p[1]-home[1]);
      }else if(grab<0)pre=Math.max(pre,dist(home,t.p));
      else if(release<0)release=w.tick;
      if(release>=0&&t.asleep)rest=Math.max(rest,dist(home,t.p));
    }
  }
  move(over,62);move(open,36);move(open,15);
  move(closed,12);move(closed,12);move(up,30);move(up,12);
  move(closed,32);move(closed,15);move(open,12);
  move(over,34);move({...over,p:add(over.p,[0,0,.22])},26);move(pose,95);
  const t=bottle(),end=dist(home,t.p);
  const pathOK=grab>0 && release>grab && full>48 && held-full<=Math.round(checks.blendInSeconds*config.clock.tickHz)
    && reach<=SLEEVE.upperArmM+SLEEVE.forearmM && Math.max(err,under)<1e-6 && clear>0
    && deep*1000<=checks.skinDeepMm && lift>.1 && vertical>.99 && t.heldBy===null && t.where==="table"
    && t.asleep && t.data.fill===.4 && !w.shop.bought.length && w.game.stepNumber===before
    && w.game.pending?.what==="ante" && Math.max(end,rest)*1000<=checks.returnToleranceMm && Math.max(axis,center)<1e-5;
  console.log("PATH",JSON.stringify({side,home,grab,release,full,held,reach,err,lift,under,clear,deep,pre,rest,end,vertical,
    axis,center,pathOK,where:t.where,asleep:t.asleep,owner:t.heldBy,fill:t.data.fill,tick:w.tick,distinct:frames.size}));
  for(const {tick,g,full,count} of frames.values()){
    const v=rot(qMul(qConj(grip.thingInHand.q),g.local.q),[1,0,0]);
    const spinDeg=Math.atan2(-v[2],v[0])*180/Math.PI;
    console.log("POSE",JSON.stringify({side,tick,full,count,spinDeg,g}));
    for(const tier of ["rough","film"] as const){
      const m=await measure(side,tick,tier,g);
      assert(!m.irregular && Number.isFinite(m.thumb+m.index+m.seatGap+m.meshDepth));
      if(Math.max(m.meshDepth,m.profile)*1000>checks.skinDeepMm || (full&&m.seatGap*1000>checks.thumbSeatMm))
        console.log("OUTSIDE",side,tier,tick);
    }
  }
  if(!pathOK)process.exitCode=1;
}
await readTheList();
for(const side of ["right","left"] as const){
  try{await inspect(side);}catch(e){console.error(side,e);process.exitCode=1;}
}
