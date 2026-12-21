// B15715: who owns a discrete squeeze when a fallback supplied poses but no ticks?
// Browser-shaped callbacks only. The stock night reads all hands, holds and use edges.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetHand, headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, norm, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { JOINT_NAMES, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning as T } from "../../src/hands/tuning";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({p:[x,y,z],q}: Pose) => ({
  transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}},
});
const pad = (id:string, handedness = "right", value = 0) => ({
  id, handedness, gripSpace:{id}, gamepad:{buttons:[{value},{value}]},
});
const palm = (id:string, pinch:number) => ({
  id, handedness:"right", pinch, partial:false,
  hand:new Map(JOINT_NAMES.map((name,i)=>[name,{id,i}] as const)),
});
type Source = ReturnType<typeof pad> | ReturnType<typeof palm>;

for (const route of ["joint swap", "pad swap", "same owner", "real bridge"] as const)
it(route + ": an unticked fallback cannot pass the lighter's armed edge to another owner", async () => {
  const night = startNight({preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false});
  const {engine} = night, w = engine.world, first = stillInputs(0,config);
  const L = pad("L","left"), A = pad("A"), B = pad("B","right",1);
  const J1 = palm("J1",0), J2 = palm("J2",1);
  const device = Object.assign(new EventTarget(),{
    visibilityState:"visible", inputSources:[L,A] as Source[],
  });
  const change = (removed:Source[], added:Source[]) => {
    device.inputSources = device.inputSources.filter(s=>!removed.includes(s)).concat(added);
    device.dispatchEvent(Object.assign(new Event("inputsourceschange"),{session:device,removed,added}));
  };
  let space:unknown = {getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
  const renderer = {xr:{
    enabled:false, isPresenting:true, setSession:async()=>{}, setReferenceSpaceType(){},
    getReferenceSpace:()=>space, setReferenceSpace:(s:unknown)=>{space=s;}, getFrame:()=>current,
  }} as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform",class {});
  const xr = await startHeadsetSession({xr:{requestSession:async()=>device},renderer,config,
    onEnd(){ throw Error("unexpected end"); }});
  const reader = headsetSource(()=>xr.latest(),first);
  const live = sessionInputs(reader,()=>xr.latest());
  const item = w.things.list.find(t=>t.id==="lighter")!;
  const held = () => w.hands.right.holds===item.id && item.heldBy==="right" && item.where==="hand";
  const opens = () => w.sound.events.filter(e=>e.id==="lighter.open").map(e=>e.tick);
  const state = () => ({
    tick:w.tick-1, tracked:w.hands.right.tracked, held:held(), holds:w.hands.right.holds,
    holder:item.heldBy, where:item.where, latch:!!moreOf(w).right.awaitingOpen,
    lit:!!w.shop.lighterLit, owner:w.shop.lighterThing, opens:opens(),
  });
  const history:ReturnType<typeof state>[] = [], frames:unknown[] = [];
  let reads=0, split=-1;
  const observe = () => {
    if (split<0 || w.tick<=split || history.at(-1)?.tick===w.tick-1) return;
    history.push(state());
    assert(w.hands.left.tracked && w.hands.left.holds===null);
    assert(!w.hands.autoplay && !w.hands.presses.length);
  };
  night.setSource({get name(){return live.name;}, at(tick,world){
    observe(); reads++;
    const sample=live.at(tick,world);
    assert(sample.hands.left.tracked && sample.hands.right.holds===undefined);
    assert(!sample.presses.length && !sample.xrViewerGap && sample.xrHandoverAt===undefined);
    return sample;
  }});
  let wrist:Pose=restPose("right",config), lean:Vec3=[0,0,0];
  const left=restPose("left",config);
  const frame=()=>{
    const joints=new Map([J1,J2].map(j=>[j.id,jointsOf("right",wrist,j.pinch,[.05,.08,.95,.95,.95])] as const));
    current={
      session:device, getViewerPose:()=>({...pose({...first.head,p:add(first.head.p,lean)}),views:[]}),
      getPose:(s:typeof L.gripSpace)=>{
        assert(s===L.gripSpace || s===A.gripSpace || s===B.gripSpace);
        const {p,q}=s===L.gripSpace ? left : wrist;
        return pose({p:sub(p,rot(q,GRIP_TO_WRIST)),q});
      },
      getJointPose:({id,i}:{id:string;i:number})=>{
        if(id===J1.id && J1.partial && i===4) return null;
        const js=joints.get(id)!;
        return pose({p:jointPlace(js,i),q:jointTurn(js,i)});
      },
    };
    return xr.frame(current);
  };
  assert.equal(frame(),false);
  const ms=1000/config.clock.tickHz;
  const callback=(duration=1,count=1)=>{
    const t=w.tick, before=reads;
    assert(frame());
    const f=xr.latest()!, raw=headsetHand("right",f.right,first.hands.right);
    assert(f.right.grip && raw.tracked && !f.handGapSerial?.right);
    assert.equal(engine.follow(ms*duration),count);
    xr.drawn(); current=null;
    observe();
    assert.deepEqual([w.tick-t,reads-before],[count,count]);
    if(frames.length && (split<0 || t===split))
      frames.push({t,count,sources:device.inputSources.map(s=>s.id),joints:f.right.joints?.length,
        pad:[f.right.trigger,f.right.squeeze],raw:raw.pinch,read:engine.lastInputs?.hands.right.pinch,
        kind:reader.kinds().right,after:state()});
    return raw;
  };
  const step=(n:number)=>{for(let i=0;i<n;i++) callback();};
  const move=(to:Pose,n:number,body=lean)=>{
    const from=wrist, base=lean;
    for(let i=1;i<=n;i++){
      lean=lerp3(base,body,i/n);
      wrist={p:lerp3(from.p,to.p,i/n),q:qSlerp(from.q,to.q,i/n)};
      callback();
    }
  };
  try {
    // Stock table lighter. Squeeze supports the hold; index has not worked it.
    step(60);
    const g=graspPose("right",config,tablePort.shape(w,item.id)!), shoulder=shoulderOf("right",config);
    move({...g,p:add(g.p,[0,.1,0])},45,scale(norm(sub(g.p,shoulder)),Math.max(0,dist(g.p,shoulder)-.5)));
    move(g,12); step(5);
    A.gamepad.buttons[1].value=1;
    step(24); assert(held());
    move({...g,p:add(g.p,[0,.12,0])},18);
    if(route!=="pad swap") change([],[J1]);
    step(10);
    assert(held() && w.hands.right.gripBlend===1 && !w.shop.lighterLit && !opens().length);
    assert.equal(reader.kinds().right,route==="pad swap" ? "controller" : "tracked");
    assert(engine.lastInputs!.hands.right.pinch<=T.releasePinch);
    frames.push({armed:state(),pinch:engine.lastInputs!.hands.right.pinch,sources:device.inputSources.map(s=>s.id)});

    if(route==="pad swap"){
      // The two controllers never coexist. J1 bridges each removal in a callback only.
      change([],[J1]); assert(callback(.25,0).joints);
      change([A],[B]); assert(callback(.25,0).joints);
      change([J1],[]);
    } else if(route==="same owner"){
      change([A],[B]); step(2); // B's high trigger is dormant behind J1.
      assert(held() && !w.shop.lighterLit && w.hands.right.tracked);
      J1.partial=true; assert(!callback(.5,0).joints);
      J1.partial=false;
    } else {
      change([J1],[]);
      const bridge=route==="real bridge";
      assert(!callback(bridge ? 1 : .5,bridge ? 1 : 0).joints);
      assert(held() && !w.shop.lighterLit);
      assert.equal(reader.kinds().right,bridge ? "controller" : "tracked");
      change([],[J2]);
    }
    split=w.tick;
    const raw=callback(route==="real bridge" ? 3 : 2.5,3);
    assert.equal(!!raw.joints,route!=="pad swap");
    if(route!=="same owner") assert(raw.pinch>=T.grabPinch);
    step(12);
    assert.equal(history.length,15);
    if(route==="joint swap" || route==="pad swap"){
      assert(history.every(h=>!h.lit && h.owner===undefined && !h.opens.length),"inherited lighter actuation");
      assert.deepEqual(history.filter(h=>!h.tracked).map(h=>h.tick),[split]);
      assert(history.every(h=>h.holds===null && h.holder===null));
      assert(history.slice(1).every(h=>h.latch));
    } else {
      assert(history.every(h=>h.tracked && h.held && !h.latch && !h.lit && !h.opens.length));
      const active=route==="same owner" ? J1 : J2;
      active.pinch=0; callback();
      assert(engine.lastInputs!.hands.right.pinch<=T.releasePinch && held() && !w.shop.lighterLit);
      active.pinch=1; callback();
      assert(held() && w.shop.lighterLit && w.shop.lighterThing===item.id);
      step(3);
      assert.equal(opens().length,1);
    }
  } finally {
    console.log("B15715",JSON.stringify({route,split,frames,history,final:state()}));
  }
},60_000);
