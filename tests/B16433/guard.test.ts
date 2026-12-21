import { beforeAll, expect, it } from "vitest";
import { seatSal } from "../../src/scenes/sal/built/man";
import { WRIST_LIMITS as limits } from "../../src/scenes/sal/built/wrist";
import { RIGHT_CLEAR_CUSHION_M } from "../../src/scenes/sal/built/sip";
import { kindOf } from "../../src/scenes/table/kinds";
import assert from "node:assert/strict";
import * as THREE from "three";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { InputSource, World } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { salCashPoseAt } from "../../src/scenes/sal/built/cashreach";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { readTheList } from "../../src/sound/testing/listread";
// Input ticks and viewport-relative pointer positions from B16422 gift.json,
// trace.trusted (dac33f2f). No placed stack, injected hits, cues or arm poses.
const seed = 16422, id = "stack.You.14", clock = clockNumbers();
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const mouseFrames = new Map<number, World>();
const cases = { MOUSE: mouseFrames, ALONE: new Map<number,World>(), RUNNING: new Map<number,World>() };
const cash = (w: World) => w.things.list.find(t => t.id === id)!;
// The throws from men.salcash, sampling every adjacent tick, including
// the transition from the previous action, not just whole puppet steps.
beforeAll(()=>{
  for(const [frames,lead] of [[cases.ALONE,560],[cases.RUNNING,30]] as const){
    const n=startNight({preset:"night.later",seed:1987});
    const w=n.engine.world;
    const hands=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
    const source:InputSource & {gripBlend:number}={name:"scripted",gripBlend:1,at:(t,w)=>hands.at(t,w)};
    n.setSource(source);
    n.engine.step(lead);
    const eye=tablePort.layout(w).menEyes.Sal;
    hands.add([{do:"take",hand:"left",thing:id},{do:"toss",hand:"left",toward:[eye[0],eye[2]]},{do:"rest",hand:"left"}]);
    let previous:World|undefined;
    for(let i=0;i<420;i++){
      n.engine.step(1);
      if (salCashPoseAt(w,w.tick,K)) {
        if(!frames.size && previous) frames.set(previous.tick,previous);
        frames.set(w.tick,structuredClone(w));
      } else if(frames.size){
        frames.set(w.tick,structuredClone(w));
        break;
      } else previous=structuredClone(w);
    }
    assert(frames.size>2);
  }
},60000);
beforeAll(async () => {
  const frames=mouseFrames;
  await readTheList();
  const n = startNight({ preset: "night.later", mode: "live", seed, byHands: true, autoplay: false });
  const { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const point = (tick: number, x: number, y: number) =>
    mouse.push(tick, { type: "move", x: x / 640 - 1, y: 1 - y / 360 });
  point(412,389.268310546875,588.4043579101562);
  point(458,389.268310546875,588.4043579101562);
  mouse.push(458,{type:"down"});
  point(548,653.4713745117188,264.27691650390625);
  for (const down of [true,false]) mouse.push(594,{type:"key",code:"KeyT",down,shift:down});
  point(594,653.4713745117188,264.27691650390625);
  mouse.push(594,{type:"up"});
  const w = n.engine.world, hit: number[] = [], spend: number[] = [];
  while(w.tick < 766) {
    const tick = w.tick;
    n.engine.step(1);
    if (w.things.happened.some(e=>e.what==="hit" && e.on==="Sal" && e.id===id)) hit.push(tick);
    for (const e of w.game.happenings) if(e.kind==="money_spent") {
      assert.deepEqual([e.what,e.to,e.stacks,e.dollars],["hands.cash:"+id,"Sal",1,10]);
      spend.push(tick);
    }
    if(w.tick >= 645) frames.set(w.tick,structuredClone(w));
  }
  const cues = w.sound.events.filter(e=>e.id==="catch.palm").map(e=>[e.tick,e.at]);
  const t = cash(frames.get(648)!);
  console.log(JSON.stringify({hit,spend,cues,kept:t.data.keptTick,launch:t.data.keptLeaves,owner:t.owner}));
  assert.deepEqual([hit, spend, t.owner, t.data.keptTick, t.data.keptLeaves],[[645],[646],"Sal",647,735]);
  assert.deepEqual(cues,[[647,t.p]]);
  assert.equal(cash(w).asleep,true);
},60000);

// A separate body-only assertion. The stack is NOT expected to move here.
// The still-RED table question remains in B16430 at d904942.
for (const [scenario,frames] of Object.entries(cases))
for (const tier of ["rough","film"] as const) it(scenario+" "+tier+": hands stay safe through the catch", async()=>{
  const man=await joinFromDisk(tier,{stepped:scenario!=="MOUSE"});
  try {
    seatSal(man,config);
    const mesh=man.root.getObjectByName("sal_body") as THREE.SkinnedMesh;
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const hand=(side:"L"|"R")=>{
      const wrist=man.root.getObjectByName("hand_"+side)!;
      const joints:THREE.Object3D[]=[];
      wrist.traverse(o=>{ if((o as THREE.Bone).isBone) joints.push(o); });
      const set=new Set(joints.map(b=>mesh.skeleton.bones.indexOf(b as THREE.Bone)));
      const skin:number[]=[];
      for(let i=0;i<position.count;i++){
        let sum=0;
        for(let j=0;j<4;j++)if(set.has(skinIndex.getComponent(i,j)))sum+=skinWeight.getComponent(i,j);
        if(sum>.5)skin.push(i);
      }
      assert(skin.length>0);
      const tips=joints.filter(o=>/_3_[RL]$/.test(o.name));
      assert(tips.length>=4);
      const points=()=>[...joints.map(o=>new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)),
        ...tips.map(o=>new THREE.Vector3(0,limits.fingertipOffsetM,0).applyMatrix4(o.matrixWorld))];
      const angles=()=>{
        const q=new THREE.Euler().setFromQuaternion(wrist.quaternion,"YXZ");
        return [q.x*180/Math.PI,q.z*180/Math.PI*(side==="R"?1:-1)];
      };
      return {skin,wrist,points,angles};
    };
    const L=hand("L"),R=hand("R");
    let minHands=Infinity,minGlass=Infinity,minMoney=Infinity,maxFlex=0,maxRadial=0,maxUlnar=0;
    let maxLeft=0,maxRight=0,maxTip=0,maxPad=0,fullGap=0,full=0,seek=0;
    const pad=man.root.getObjectByName("index_3_R")!;
    type V=THREE.Vector3;
    let prev:{l:V[];r:V[];p:V}|undefined;
    const samples=new Map<number,number[]>();
    const matrices=()=>[...L.wrist.matrixWorld.elements,...R.wrist.matrixWorld.elements,...pad.matrixWorld.elements];
    for(const [tick,w] of frames) {
      const {order}=man.drawAt(w,tick);
      man.root.updateMatrixWorld(true);
      mesh.skeleton.update();
      const pose=salCashPoseAt(w,tick,K);
      if(pose)assert(order.includes("cash")&&!order.includes("line"));
      const l=L.points(),r=R.points(),p=new THREE.Vector3().setFromMatrixPosition(pad.matrixWorld);
      const left=L.angles(),right=R.angles();
      let sep=Infinity,glass=Infinity,money=Infinity;
      for(const a of l)for(const b of r)sep=Math.min(sep,a.distanceTo(b));
      const g=w.things.list.find(t=>t.id==="glass.Sal")!;
      assert.equal(g.where,"table");
      const props=w.things.list.filter(t=>t.where==="table"&&(t.id==="roll.Sal.0"||t.kind==="stack"&&t.owner==="Sal"))
        .map(t=>({p:new THREE.Vector3(...t.p),q:new THREE.Quaternion(...t.q).invert(),size:kindOf(t.kind).size,roll:t.kind==="roll"}));
      assert(props.length>0);
      const v=new THREE.Vector3(),u=new THREE.Vector3();
      for(const h of [L,R])for(const i of h.skin) {
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
        glass=Math.min(glass,Math.max(Math.hypot(v.x-g.p[0],v.z-g.p[2])-.039,Math.abs(v.y-g.p[1])-.0425));
        if(h!==R)continue;
        for(const t of props){
          u.copy(v).sub(t.p);
          if(t.roll)money=Math.min(money,Math.max(Math.hypot(u.x,u.z)-t.size[0]/2,Math.abs(u.y)-t.size[1]/2));
          else {
            u.applyQuaternion(t.q);
            money=Math.min(money,Math.max(Math.abs(u.x)-t.size[0]/2,Math.abs(u.y)-t.size[1]/2,Math.abs(u.z)-t.size[2]/2));
          }
        }
      }
      const dl=prev?prev.l[0].distanceTo(l[0]):0,dr=prev?prev.r[0].distanceTo(r[0]):0;
      const dp=prev?prev.p.distanceTo(p):0;
      const tip=prev?Math.max(...[...l,...r].map((v,i)=>v.distanceTo([...prev!.l,...prev!.r][i]))):0;
      const gap=pose?p.distanceTo(new THREE.Vector3(...pose.R.at)):null;
      console.log("ARM "+JSON.stringify({tier,scenario,tick,left,right,dl,dr,tip,dp,sep,glass,money,share:pose?.R.share,gap,wrist:r[0],pad:p}));
      if(pose?.R.share===1){fullGap=Math.max(fullGap,gap!);full++;}
      for(const [x,z] of [left,right]){
        maxFlex=Math.max(maxFlex,Math.abs(x));maxRadial=Math.max(maxRadial,-z);maxUlnar=Math.max(maxUlnar,z);
      }
      maxLeft=Math.max(maxLeft,dl);maxRight=Math.max(maxRight,dr);maxPad=Math.max(maxPad,dp);maxTip=Math.max(maxTip,tip);
      minHands=Math.min(minHands,sep);minGlass=Math.min(minGlass,glass);minMoney=Math.min(minMoney,money);
      prev={l,r,p};samples.set(tick,matrices());
    }
    const ticks=[...frames.keys()];
    const seeks=scenario==="MOUSE"?[736,648,766,660,737,648,678,679,675,652,671,678]:ticks.reverse();
    for(const tick of seeks){
      man.drawAt(frames.get(tick)!,tick);
      man.root.updateMatrixWorld(true);
      seek=Math.max(seek,...matrices().map((n,i)=>Math.abs(n-samples.get(tick)![i])));
    }
    console.log("RESULT "+JSON.stringify({tier,scenario,skin:[L.skin.length,R.skin.length],minHands,minGlass,minMoney,maxFlex,maxRadial,maxUlnar,
      maxLeft,maxRight,maxPad,maxTip,full,fullGap,seek}));
    expect(full).toBeGreaterThan(0);
    expect.soft(fullGap).toBeLessThan(.003);
    expect.soft(seek).toBeLessThan(1e-6);
    expect.soft(Math.max(maxLeft,maxRight)).toBeLessThanOrEqual(.060);
    expect.soft(minHands).toBeGreaterThanOrEqual(limits.handClearanceM);
    expect.soft(minGlass).toBeGreaterThanOrEqual(0);
    expect.soft(minMoney).toBeGreaterThanOrEqual(RIGHT_CLEAR_CUSHION_M);
    expect.soft(maxFlex).toBeLessThanOrEqual(limits.flexMaxDeg+.001);
    expect.soft(maxRadial).toBeLessThanOrEqual(limits.radialMaxDeg+.001);
    expect.soft(maxUlnar).toBeLessThanOrEqual(limits.ulnarMaxDeg+.001);
  }finally{man.dispose();}
},120000);
