// B16445. Inputs from B16442 and row check from B16430; distance from
// deformed hand vertices to the box of the live instanced stack.
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, vi } from "vitest";
import type { Ctx, FrameInfo } from "../../src/core/world";
import { system } from "../../src/scenes/table";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { LOADER_GLOBALS } from "../table.helpers";
import * as layer from "../../src/scenes/sal/built/cashreach";
import { gestureFree } from "../../src/scenes/men/gesture";
import { createHash } from "node:crypto";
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
const cases = { MOUSE: mouseFrames, EAST:new Map<number,World>(), WEST:new Map<number,World>(), SHORT:new Map<number,World>(), ALONE: new Map<number,World>(), RUNNING: new Map<number,World>() };
const cash = (w: World) => w.things.list.find(t => t.id === id)!;
// The throws from men.salcash, sampling every adjacent tick, including
// the transition from the previous action, not just whole puppet steps.
beforeAll(()=>{
  for(const [frames,lead] of [[cases.ALONE,560],[cases.RUNNING,30],[cases.EAST,560],[cases.WEST,560],[cases.SHORT,560]] as const){
    const n=startNight({preset:"night.later",seed:1987});
    const w=n.engine.world;
    const hands=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
    const source:InputSource & {gripBlend:number}={name:"scripted",gripBlend:1,at:(t,w)=>hands.at(t,w)};
    n.setSource(source);
    n.engine.step(lead);
    const eye=tablePort.layout(w).menEyes.Sal;
    const offset = frames===cases.EAST ? .36 : frames===cases.WEST ? -.36 : 0;
    hands.add([{do:"take",hand:"left",thing:id},{do:"toss",hand:"left",toward:[eye[0]+offset,frames===cases.SHORT ? -.49 : eye[2]]},{do:"rest",hand:"left"}]);

    for(let i=0;i<300;i++){
      n.engine.step(1);
      if(cash(w).where==="air" || frames.size)frames.set(w.tick,structuredClone(w));
      if(frames.size>=75)break;
    }
    assert.equal(frames.size,75);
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
    if(w.tick >= 594) frames.set(w.tick,structuredClone(w));
  }
  const cues = w.sound.events.filter(e=>e.id==="catch.palm").map(e=>[e.tick,e.at]);
  const t = cash(frames.get(648)!);
  console.log(JSON.stringify({hit,spend,cues,kept:t.data.keptTick,launch:t.data.keptLeaves,owner:t.owner}));
  assert.deepEqual([hit, spend, t.owner, t.data.keptTick, t.data.keptLeaves],[[645],[646],"Sal",647,735]);
  assert.deepEqual(cues,[[647,t.p]]);
  assert.equal(cash(w).asleep,true);

},60000);
afterEach(()=>{ disposeTable(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
for(const [scenario,frames] of Object.entries(cases))
for(const tier of ["rough","film"] as const) it(scenario+" "+tier+": measure live flight", async()=>{
  const scene=new THREE.Scene(),root=new THREE.Group();
  scene.add(root);
  const stage={scene,root,tier,camera:new THREE.PerspectiveCamera(),standIn:()=>{}};
  const ctx={config,clock} as Ctx;

  let called=false;
  const make=layer.makeCashReach;
  vi.spyOn(layer,"makeCashReach").mockImplementation((...a)=>{
    const f=make(...a);
    return (...b)=>{called=true;return f(...b);};
  });
  const man=await joinFromDisk(tier,{stepped:scenario!=="MOUSE"});
  try {
    vi.stubGlobal("window",{});
    for(const [key,value] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(key,value);
    vi.spyOn(GLTFLoader.prototype,"loadAsync").mockImplementation(async url=>{
      const name=url.includes("table_props.")?"table_props":"table";
      return new GLTFLoader().parseAsync(Uint8Array.from(readFileSync("public/models/table/"+name+"."+tier+".glb")).buffer,"");
    });
    await buildTable(stage,ctx);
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
      return {skin,wrist,points,angles,n:joints.length};
    };
    const L=hand("L"),R=hand("R");
    let minHands=Infinity,minGlass=Infinity,minMoney=Infinity,maxFlex=0,maxRadial=0,maxUlnar=0;

    let maxLeft=0,maxRight=0,maxTip=0,maxPad=0,seek=0;
    const bridge:number[]=[];
    const miss=["EAST","WEST","SHORT"].includes(scenario);
    const pad=man.root.getObjectByName("index_3_R")!;
    type V=THREE.Vector3;
    let prev:{l:V[];r:V[];p:V}|undefined;
    const samples=new Map<number,number[]>();
    const matrices=()=>[...L.wrist.matrixWorld.elements,...R.wrist.matrixWorld.elements,...pad.matrixWorld.elements];
    for(const [tick,w] of frames) {

      const frame:FrameInfo={tick,frame:-1,seed,tier,diagnostic:"none",shutter:0,next:null,captions:false};
      system.draw!(w,frame);
      const t=cash(w);
      const rows:THREE.Matrix4[]=[];
      root.traverseVisible(o=>{
        if(o.name!=="every stack")return;
        const mesh=o as THREE.InstancedMesh;
        for(let i=0;i<mesh.count;i++) if(mesh.userData.rows[i]===id){
          const m=new THREE.Matrix4();
          mesh.getMatrixAt(i,m);
          rows.push(m);
        }
      });
      assert.equal(rows.length,1);
      const inv=rows[0].invert(),size=kindOf("stack").size;
      const box=new THREE.Box3(new THREE.Vector3(...size).multiplyScalar(-.5),new THREE.Vector3(...size).multiplyScalar(.5));
      let skin=Infinity;
      called=false;
      const {order,now}=man.drawAt(w,tick);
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
        if(h===R)skin=Math.min(skin,box.distanceToPoint(u.copy(v).applyMatrix4(inv)));
        glass=Math.min(glass,Math.max(Math.hypot(v.x-g.p[0],v.z-g.p[2])-.039,Math.abs(v.y-g.p[1])-.0425));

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
      const state=w.men.Sal;
      const answering=state.action==="answer"&&state.args?.[0]==="hands.cash.sal";
      const move=(a:V[],b:V[],start:number,n:number)=>Math.max(...a.slice(start,n).map((v,i)=>v.distanceTo(b[start+i])));
      const jointR=prev?move(r,prev.r,0,R.n):0, tipR=prev?move(r,prev.r,R.n,r.length):0;
      const jointL=prev?move(l,prev.l,0,L.n):0, tipL=prev?move(l,prev.l,L.n,l.length):0;
      const hash=(a:V[])=>createHash("sha256").update(JSON.stringify(a)).digest("hex");

      const release=[w.hands.more.left,w.hands.more.right].map(h=>[h.lastHeld,h.letGoAt]);
      console.log("FLIGHT "+JSON.stringify({tier,scenario,tick,action:state.action,step:now.step,answering,release,
        where:t.where,pos:t.p,velocity:t.v,data:t.data,owner:t.owner,held:t.heldBy,skin,called,free:gestureFree(state,tick),order,
        events:w.things.happened.filter(e=>e.id===id),share:pose?.R.share,gap,dl,dr,dp,jointR,tipR,jointL,tipL,sep,glass,money,
        left,right,p,wrist:r[0],L:hash(l),R:hash(r)}));
      if(miss){
        assert(!w.things.happened.some(e=>e.id===id&&e.on==="Sal"&&e.what==="hit"));
        assert(!answering&&t.owner!=="Sal");
      }
      if(!answering && (scenario!=="MOUSE" || tick<618))assert(!order.includes("cash"));
      if(scenario==="MOUSE"&&tick>=644&&tick<=648)bridge.push(skin);
      if(!answering && t.where==="air" && t.owner==="You" || scenario==="MOUSE"&&tick>=648&&tick<=671){
      for(const [x,z] of [left,right]){
        maxFlex=Math.max(maxFlex,Math.abs(x));maxRadial=Math.max(maxRadial,-z);maxUlnar=Math.max(maxUlnar,z);
      }
      maxLeft=Math.max(maxLeft,dl);maxRight=Math.max(maxRight,dr);maxPad=Math.max(maxPad,dp);maxTip=Math.max(maxTip,jointR,tipR);
      minHands=Math.min(minHands,sep);minGlass=Math.min(minGlass,glass);minMoney=Math.min(minMoney,money);
      }
      prev={l,r,p};samples.set(tick,matrices());
    }
    const ticks=[...frames.keys()];
    const seeks=ticks.reverse();
    for(const tick of seeks){
      man.drawAt(frames.get(tick)!,tick);
      man.root.updateMatrixWorld(true);
      seek=Math.max(seek,...matrices().map((n,i)=>Math.abs(n-samples.get(tick)![i])));
    }

    console.log("RESULT "+JSON.stringify({tier,scenario,minHands,minGlass,minMoney,maxFlex,maxRadial,maxUlnar,maxLeft,maxRight,maxPad,maxTip,seek,bridge}));
    expect.soft(seek).toBeLessThan(1e-6);
    expect.soft(Math.max(maxLeft,maxRight,maxPad,maxTip)).toBeLessThanOrEqual(.060);
    expect.soft(minHands).toBeGreaterThanOrEqual(limits.handClearanceM);
    expect.soft(minGlass).toBeGreaterThanOrEqual(0);
    expect.soft(minMoney).toBeGreaterThanOrEqual(RIGHT_CLEAR_CUSHION_M);
    expect.soft(maxFlex).toBeLessThanOrEqual(limits.flexMaxDeg+.001);
    expect.soft(maxRadial).toBeLessThanOrEqual(limits.radialMaxDeg+.001);
    expect.soft(maxUlnar).toBeLessThanOrEqual(limits.ulnarMaxDeg+.001);
    if(scenario==="MOUSE"){
      expect(bridge).toHaveLength(5);
      // At least 15 mm nearer at every incoming, impact, rebound and first kept draw.
      const baseline=[.081248,.089921,.108279,.120299,.085505];
      bridge.forEach((gap,i)=>expect.soft(gap,"skin "+(644+i)).toBeLessThan(baseline[i]-.015));
    }
  }finally{man.dispose();}
},120000);
