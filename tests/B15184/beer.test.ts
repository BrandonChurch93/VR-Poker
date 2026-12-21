// Distinct near-inner case cell, sealed lift only. Never buy, open, sip, wager,
// inject a hold, move an object directly, or substitute a shop model.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { Quaternion, Triangle, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import type { FiveFingers, Inputs, Pose, Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { builtHandPose } from "../../src/hands/built";
import { poseClayHand } from "../../src/hands/clay-pose";
import { depthInHeld, gripFor } from "../../src/hands/grips";
import { add, dist, lerp3, norm, qConj, qMul, qSlerp, rot, smooth, sub } from "../../src/hands/math";
import { CURLS, sideTurn, wristFor, type HandPose } from "../../src/hands/poses";
import { bodied } from "../../src/hands/reach";
import { jointsOf, qFacing } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { BEER_OUT, PUSH } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { readGlb } from "../../src/faces/glb";
import { readTheList } from "../../src/sound/testing/listread";
import { loadClay } from "../../pipeline/look/bench/hands_tools/hold_fit";

const checks = config.hands.checks;
const mm = (x: number) => +(1000*x).toFixed(5);
type Held = Pick<ReturnType<typeof builtHandPose>, "curl" | "around" | "pinch"> & { local: Pose; seat: Vec3 };

async function measure(tier: "rough" | "film", held: Held) {
  const clay = await loadClay("left", tier);
  poseClayHand(clay.rig, "left", {p:[0,0,0],q:[0,0,0,1]}, held.pinch, held.curl, held.around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const wall = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)))
    .parts.get("table.thing.beer-bottle")!;
  const faces: Triangle[] = [];
  for (const part of wall.primitives) {
    const v = (i:number) => new Vector3().fromArray(part.positions,3*part.indices[i]!);
    for(let j=0;j<part.indices.length;j+=3) faces.push(new Triangle(v(j),v(j+1),v(j+2)));
  }
  const center = new Vector3(...held.local.p), undo = new Quaternion(...held.local.q).invert();
  const p = new Vector3(), near = new Vector3(), seat = new Vector3(...held.seat);
  const a=new Vector3(), b=new Vector3(), c=new Vector3(), cross=new Vector3();
  let thumb = Infinity, index = Infinity, seatGap = Infinity, profile = 0, metal = 0;
  let deepest = "", vertex = -1, irregular = 0;
  for(let i=0;i<clay.index.length;i++) {
    const group=clay.group[i]!, v=clay.index[i]!;
    clay.mesh.getVertexPosition(v,p).applyMatrix4(clay.mesh.matrixWorld);
    if(group==="thumb pad") seatGap=Math.min(seatGap,p.distanceTo(seat));
    p.sub(center).applyQuaternion(undo);
    // The sealed bottle's entire mesh fits the r=30, hh=115 cylinder.
    const depth=Math.min(.03-Math.hypot(p.x,p.z),.115-Math.abs(p.y));
    profile=Math.max(profile,depth);
    const best=group==="thumb pad"?thumb:group==="index"?index:0;
    if(depth<0 && -depth>=best) continue;
    let gap=Infinity, sum=0;
    for(const t of faces) {
      gap=Math.min(gap,p.distanceTo(t.closestPointToPoint(p,near)));
      if(depth<0) continue;
      a.subVectors(t.a,p).normalize(); b.subVectors(t.b,p).normalize(); c.subVectors(t.c,p).normalize();
      sum+=2*Math.atan2(a.dot(cross.crossVectors(b,c)),1+a.dot(b)+b.dot(c)+c.dot(a));
    }
    if(group==="thumb pad") thumb=Math.min(thumb,gap);
    if(group==="index") index=Math.min(index,gap);
    const w=Math.abs(sum/(4*Math.PI));
    if(!Number.isFinite(w) || Math.abs(w-Math.round(w))>1e-5) irregular++;
    if(w>.5 && gap>metal){metal=gap;deepest=group;vertex=v;}
  }
  const reading={tier,vertices:clay.index.length,faces:faces.length,irregular,deepest,vertex,
    proxy:mm(profile),mesh:mm(metal),seat:mm(seatGap),thumb:mm(thumb),index:mm(index)};
  console.log("CONTACT",JSON.stringify(reading));
  return {profile,metal,thumb,index,seatGap,irregular};
}

it("near inner case cell: the live left wrap seats on a sealed bottle and stays clear on lift",async()=>{
  await readTheList();
  const night=startNight({preset:"night.later",mode:"live",seed:3141,byHands:true,autoplay:false});
  const {engine}=night, w=engine.world;
  const script=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  let pose:HandPose|undefined, head:Inputs["head"]|undefined;
  night.setSource({name:"scripted",at(tick,world){
    const input=script.at(tick,world);
    if(!pose||!head)return input;
    const {p,q,pinch,curl}=pose,wrist={p,q};
    return {...input,head,hands:{right:bodied(input.hands.right),
      left:bodied({tracked:true,wrist,pinch,curl,joints:jointsOf("left",wrist,pinch,curl)})}};
  }});
  while(w.tick<7200&&w.game.pending?.actor!=="You")engine.step(1);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const before=w.game.stepNumber, crate=tablePort.shape(w,"beer_case")!, eyes=seatEyes(config);
  const target=add(crate.p,[.06,crate.halfHeight+BEER_OUT.midOverM,.025]);
  const q=sideTurn("left",config,target), p=wristFor(q,PUSH.grip,target);
  const start=engine.lastInputs!, initial=start.hands.left;
  pose={...initial.wrist,curl:initial.curl,pinch:initial.pinch}; head=start.head;
  const lean:Vec3=[-.205,-.135,-.04];
  const open:HandPose={p,q,pinch:0,curl:CURLS.open}, closed={...open,curl:CURLS.fist};
  const seated:Held[]=[];
  let first=-1, full=0, heldTicks=0, reach=0, clearance=Infinity, under=0, axisError=0, centerError=0;
  let shapeError=0, movingDepth=0, from=0, lift=0, matchError=0;
  const bottle=()=>w.things.list.find(t=>t.kind==="beer_bottle");
  function move(ticks:number,to:HandPose,body:Vec3) {
    const origin=pose!, look=head!, eye=add(eyes,body);
    const turn=qFacing(norm(sub(target,eye)),[0,-1,.0001]);
    for(let i=1;i<=ticks;i++){
      const u=smooth(i/ticks);
      pose={p:lerp3(origin.p,to.p,u),q:qSlerp(origin.q,to.q,u),pinch:0,
        curl:origin.curl.map((x,j)=>x+(to.curl[j]!-x)*u) as FiveFingers};
      head={p:lerp3(look.p,eye,u),q:qSlerp(look.q,turn,u)};
      engine.step(1);
      const raw=engine.lastInputs!, h=w.hands.left, gaps=clearances(w);
      if(raw.hands.left.holds!==undefined||raw.hands.right.holds!==undefined||raw.presses.length)
        throw Error("named input");
      reach=Math.max(reach,dist(raw.hands.left.wrist.p,add(shoulderOf("left",config),sub(raw.head.p,eyes))));
      clearance=Math.min(clearance,gaps.head,gaps.hands);
      under=Math.max(under,underFelt(w,{port:tablePort}));
      if(!h.holds&&first<0)continue;
      const t=bottle(),m=moreOf(w).left;
      if(!t||h.holds!==t.id||t.heldBy!=="left"||!t.data.sealed||!m.wrapped||!m.thingInHand)
        throw Error(JSON.stringify({tick:w.tick,hold:h.holds,beer:t?.id,wrapped:m.wrapped}));
      if(first<0){first=w.tick;from=t.p[1];}
      lift=Math.max(lift,t.p[1]-from); heldTicks++;
      const shape=tablePort.shape(w,t.id)!, grip=gripFor("left",shape), g=builtHandPose(w,"left");
      movingDepth=Math.max(movingDepth,depthInHeld("left",g.curl,m.thingInHand,shape,true,g.around));
      if(h.gripBlend<1)continue;
      full++;
      if(grip.core!=="beer bottle")throw Error("not the core hold");
      const back=qConj(g.wrist.q), local={p:rot(back,sub(t.p,g.wrist.p)),q:qMul(back,t.q)};
      centerError=Math.max(centerError,dist(local.p,grip.thingInHand.p));
      axisError=Math.max(axisError,dist(rot(local.q,[0,1,0]),rot(grip.thingInHand.q,[0,1,0])));
      shapeError=Math.max(shapeError,Math.abs(g.around-1),Math.abs(g.pinch-grip.pinch),
        ...g.curl.map((x,j)=>Math.abs(x-grip.curl[j]!)));
      const prev=seated[0];
      if(!prev)seated.push({local,curl:[...g.curl],pinch:g.pinch,around:g.around,seat:grip.thumbSeat});
      else matchError=Math.max(matchError,dist(local.p,prev.local.p),dist(rot(local.q,[1,0,0]),rot(prev.local.q,[1,0,0])));
    }
  }
  move(32,pose,[0,0,0]);move(44,pose,lean);
  move(50,{...open,p:add(p,[0,.12,0])},lean);move(19,open,lean);move(12,open,lean);
  expect(bottle()).toBeUndefined();
  move(11,closed,lean);move(16,closed,lean);
  const raised={...closed,p:add(p,[.065,.17,.018])};
  move(32,raised,lean);move(18,raised,lean);
  console.log("LIVE",JSON.stringify({target,first,full,heldTicks,lift,reach,clearance,under,axisError,centerError,
    matchError,shapeError,movingDepth,pose:seated[0],stock:w.things.made["beer.made"],tick:w.tick}));
  expect(bottle()?.data).toMatchObject({from:crate.id,sealed:true,fill:1});
  expect(w.things.made["beer.made"]).toBe(1);
  expect(w.game.stepNumber).toBe(before);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  expect(full).toBeGreaterThan(48);
  expect(heldTicks-full).toBeLessThanOrEqual(Math.round(checks.blendInSeconds*config.clock.tickHz));
  const metrics=[await measure("rough",seated[0]!),await measure("film",seated[0]!)];
  expect(lift).toBeGreaterThan(.1);
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
  expect(clearance).toBeGreaterThan(0);
  expect(under).toBeLessThanOrEqual(1e-6);
  expect(Math.max(axisError,centerError,matchError,shapeError)).toBeLessThan(1e-5);
  expect(movingDepth*1000).toBeLessThanOrEqual(checks.skinDeepMm);
  for(const m of metrics){
    expect(m.irregular).toBe(0);
    expect(m.seatGap*1000).toBeLessThanOrEqual(checks.thumbSeatMm);
    expect(Math.max(m.metal,m.profile)*1000).toBeLessThanOrEqual(checks.skinDeepMm);
  }
},60_000);
