// Live starting bottle, no purchase, tilt or activation.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatEyes } from "../../src/core/headset";
import type { FiveFingers, Pose, Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { gripFor, depthInHeld } from "../../src/hands/grips";
import { add, dist, lerp3, qConj, qMul, qSlerp, rot, smooth, sub } from "../../src/hands/math";
import { carryPose, CURLS, type HandPose } from "../../src/hands/poses";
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

async function measure(tier: "rough" | "film", held: Held) {
  const clay = await loadClay("right", tier);
  poseClayHand(clay.rig, "right", {p:[0,0,0],q:[0,0,0,1]}, held.pinch, held.curl, held.around);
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
    expect(t.getArea()).toBeGreaterThan(0);
    bounds.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
  }
  const center = new Vector3(...held.local.p), undo = new Quaternion(...held.local.q).invert();
  const p = new Vector3(), near = new Vector3(), seat = new Vector3(...held.seat);
  const a=new Vector3(), b=new Vector3(), c=new Vector3(), cross=new Vector3();
  let thumb = Infinity, index = Infinity, seatGap = Infinity, profile = 0, meshDepth = 0;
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
    if(w>.5 && gap>meshDepth){meshDepth=gap;deepest=group;vertex=v;witness=p.toArray().map(mm);}
  }
  const reading={tier,vertices:clay.index.length,faces:faces.length,irregular,deepest,vertex,witness,
    proxy:mm(profile),mesh:mm(meshDepth),seat:mm(seatGap),thumb:mm(thumb),index:mm(index)};
  console.log("CONTACT",JSON.stringify(reading));
  return {profile,meshDepth,thumb,index,seatGap,irregular};
}

it("returns the starting whiskey upright, with the seated hand clear of the square corners",async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",mode:"live",seed:19637,byHands:true,autoplay:false});
  const {engine}=n,w=engine.world;
  const hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  let pose:HandPose|undefined,inspect=false;
  const follow=leaningHead();
  n.setSource({name:"scripted",at(t,w){
    const input=hands.at(t,w);
    if(input.presses.length||input.hands.left.holds!==undefined||input.hands.right.holds!==undefined)
      throw Error("unexpected command");
    if(!inspect)return input;
    if(pose){
      const {p,q,pinch,curl}=pose, wrist={p,q};
      input.hands.right={tracked:true,wrist,pinch,curl,joints:jointsOf("right",wrist,pinch,curl)};
    }
    input.head=follow(input);
    input.hands.right=bodied(input.hands.right);
    input.hands.left=bodied(input.hands.left);
    return input;
  }});
  function until(done:()=>boolean){
    for(let i=0;i<4800&&!done();i++)engine.step(1);
    expect(done()).toBe(true);
  }
  until(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
  const before=w.game.stepNumber;
  const uid="whiskey_bottle";
  const bottle=()=>w.things.list.find(t=>t.id===uid)!;
  expect(bottle()).toMatchObject({kind:uid,where:"table",data:{fill:.4}});
  expect(w.shop.bought).toHaveLength(0);
  const seated:Held[]=[];
  let axisError=0,centerError=0,shapeError=0,matchError=0;
  const home:Vec3=[...bottle().p], shape=tablePort.shape(w,uid)!;
  const eyes=seatEyes(config), shoulder=shoulderOf("right",config);
  inspect=true;
  let grab=-1,release=-1,full=0,held=0,reach=0,err=0,up=1,lift=0,under=0,clear=Infinity,deep=0,rest=0;
  const step=()=>{
    engine.step(1);
    const t=bottle(),h=w.hands.right,m=moreOf(w).right,raw=engine.lastInputs!;
    if(t.data.fill!==.4)throw Error("fill changed");
    const space=clearances(w);
    clear=Math.min(clear,space.head,space.hands);
    reach=Math.max(reach,dist(raw.hands.right.wrist.p,add(shoulder,sub(raw.head.p,eyes))));
    under=Math.max(under,underFelt(w,{port:tablePort}));
    if(h.holds!==null){
      if(h.holds!==uid||t.heldBy!=="right"||!m.thingInHand||!m.wrapped||release>=0)
        throw Error(JSON.stringify({tick:w.tick,holds:h.holds,uid,release,wrapped:m.wrapped}));
      if(grab<0)grab=w.tick;
      held++;
      if(h.gripBlend===1){
        full++;
        const grip=gripFor("right",shape),g=builtHandPose(w,"right");
        const back=qConj(g.wrist.q),local={p:rot(back,sub(t.p,g.wrist.p)),q:qMul(back,t.q)};
        centerError=Math.max(centerError,dist(local.p,grip.thingInHand.p));
        axisError=Math.max(axisError,dist(rot(local.q,[0,1,0]),rot(grip.thingInHand.q,[0,1,0])));
        shapeError=Math.max(shapeError,Math.abs(g.around-1),Math.abs(g.pinch-grip.pinch),
          ...g.curl.map((x,j)=>Math.abs(x-grip.curl[j]!)));
        const prev=seated[0];
        if(!prev)seated.push({local,curl:[...g.curl],pinch:g.pinch,around:g.around,seat:grip.thumbSeat});
        else matchError=Math.max(matchError,dist(local.p,prev.local.p),dist(rot(local.q,[1,0,0]),rot(prev.local.q,[1,0,0])));
      }
      err=Math.max(err,dist(add(h.wrist.p,rot(h.wrist.q,m.thingInHand.p)),t.p));
      deep=Math.max(deep,depthInHeld("right",h.curl,m.thingInHand,shape,true,m.around));
      lift=Math.max(lift,t.p[1]-home[1]);
    }else if(grab>=0&&release<0)release=w.tick;
    if(release>=0&&t.asleep)rest=Math.max(rest,dist(home,t.p));
    up=Math.min(up,rot(t.q,[0,1,0])[1]);
  };
  hands.add([{do:"take",hand:"right",thing:uid},{do:"wait",seconds:.32}]);
  for(let i=0;i<360&&!hands.idle();i++)step();
  expect(w.hands.right.holds).toBe(uid);
  expect(gripFor("right",shape).core).toBe("whiskey bottle");
  const at=engine.lastInputs!.hands.right;
  pose={...at.wrist,curl:at.curl,pinch:at.pinch};
  const move=(to:HandPose,count:number)=>{
    const from=pose!;
    for(let i=1;i<=count;i++){
      const u=smooth(i/count);
      pose={p:lerp3(from.p,to.p,u),q:qSlerp(from.q,to.q,u),pinch:0,
        curl:from.curl.map((v,j)=>v+(to.curl[j]!-v)*u) as FiveFingers};
      step();
    }
  };
  const down=carryPose("right",config,shape,add(home,[0,.0015,0]));
  move({...down,p:add(down.p,[0,.18,0])},30);
  move(down,38);move(down,16);
  const loose={...down,curl:CURLS.open};
  move(loose,10);
  const lifted={...loose,p:add(down.p,[0,.23,0])};
  move(lifted,26);
  const away={...lifted,p:add(lifted.p,[0,0,.2])};
  move(away,24);move(away,104);
  const t=bottle(),end=dist(home,t.p);
  console.log("RELEASE",JSON.stringify({uid,home,grab,release,full,held,reach,err,up,lift,under,clear,deep,rest,
    end,where:t.where,asleep:t.asleep,fill:t.data.fill,owner:t.heldBy,final:t.p,tick:w.tick}));
  console.log("FIT",JSON.stringify({centerError,axisError,shapeError,matchError,pose:seated[0]}));
  const checks=config.hands.checks;
  expect(full).toBeGreaterThan(48);
  const metrics=[await measure("rough",seated[0]!),await measure("film",seated[0]!)];
  expect(hands.skipped).toEqual([]);
  expect(grab).toBeGreaterThan(0);expect(release).toBeGreaterThan(grab);
  expect(held-full).toBeLessThanOrEqual(Math.round(checks.blendInSeconds*config.clock.tickHz));
  expect(reach).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
  expect(Math.max(err,under)).toBeLessThanOrEqual(1e-6);
  expect(clear).toBeGreaterThan(0);
  expect(deep*1000).toBeLessThanOrEqual(checks.skinDeepMm);
  expect(lift).toBeGreaterThan(.1);
  expect(up).toBeGreaterThan(.99);
  expect(t).toMatchObject({heldBy:null,where:"table",asleep:true,data:{fill:.4}});
  expect(w.shop.bought.length).toBe(0);
  expect(w.game.stepNumber).toBe(before);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  expect(Math.max(rest,end)*1000).toBeLessThanOrEqual(checks.returnToleranceMm);
  expect(Math.max(axisError,centerError,matchError,shapeError)).toBeLessThan(1e-5);
  for(const m of metrics){
    expect(m.irregular).toBe(0);
    expect(Number.isFinite(m.index+m.thumb)).toBe(true);
    expect(m.seatGap*1000).toBeLessThanOrEqual(checks.thumbSeatMm);
    expect(Math.max(m.meshDepth,m.profile)*1000).toBeLessThanOrEqual(checks.skinDeepMm);
  }
},60_000);
   121
