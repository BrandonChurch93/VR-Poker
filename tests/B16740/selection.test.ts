import { expect,it } from "vitest";
import { Group, Mesh, Scene, Triangle, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { headsetSource } from "../../src/core/headset";
import { stillInputs,type World,type Stage,type Pose,type HandSide,type Vec3,type Ctx } from "../../src/core/world";
import { add,sub,scale,dist,norm,rot,lerp3,qSlerp,qSafe,toLocal,toRoom } from "../../src/hands/math";
import { gripFor,carriedAt } from "../../src/hands/grips";
import { graspPose,restPose,wristFor } from "../../src/hands/poses";
import { HAND,handPoints,pinchPointLocal } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning } from "../../src/hands/tuning";
import { tableSystem } from "../../src/scenes/table";
import { buildShopScene } from "../../src/shop/draw3d";
import { cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

const say=(key:string,data:unknown)=>console.log("B16740",key,JSON.stringify(data));
const rack=(w:World)=>w.things.list.filter(t=>t.kind==="dart"&&t.data.bought==="bought.1");
const mm=(n:number)=>Number((1000*n).toFixed(5));
const points=(v:Vec3)=>v.map(mm);
const near=(w:World,p:Vec3,side:HandSide)=>tablePort.near(w,p,.2,side,"aim");

// The two ordinary controller transforms. No input names a thing, no
// shortcut takes one, no motion occurs after trigger down, no release.
function device(){
  const first=stillInputs(0,config);
  const wrists={left:restPose("left",config) as Pose,right:restPose("right",config) as Pose};
  const state={lean:[0,0,0] as Vec3,trigger:{left:0,right:0}};
  const controller=(s:HandSide)=>{
    const {p,q}=wrists[s];
    return {joints:null,grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},squeeze:0,trigger:state.trigger[s]};
  };
  const source=headsetSource(()=>({head:{...first.head,p:add(first.head.p,state.lean)},
    left:controller("left"),right:controller("right")}),first);
  return {state,wrists,source};
}

// CPU shop geometry, not a proxy for the dart or a browser screenshot.
function geometry(ctx:Ctx,tier:"film"|"rough"){
  const scene=new Scene(),root=new Group();
  scene.add(root);
  const drawer=buildShopScene({scene,root,tier,standIn:()=>{}} as unknown as Stage,ctx);
  function read(w:World){
    drawer.draw(w,{frame:-1,tick:w.tick,shutter:0,next:null,seed:w.seed,tier,diagnostic:"none",captions:false},
      cardStateOfWorld(w),w.shop.card.dollars);
    scene.updateMatrixWorld(true);
    const faces=new Map<string,Triangle[]>();
    for(const d of rack(w)){
      const models=drawer.activePropsGroup.children.filter(o=>o.userData.thingId===d.id);
      expect(models).toHaveLength(1);
      const triangles:Triangle[]=[];
      // A sleeping rough dart's exact merged mesh feeds the visible still
      // batch (draw3d.ts:2590-2618). Its private copy is then hidden.
      // Read only this contributor, not a shadow or a second representation.
      const holder=models[0],batched=holder.userData.inStillShape===true;
      const part=batched?holder.userData.stillPart as Mesh:undefined;
      const readMesh=(o:import("three").Object3D)=>{
        const m=o as Mesh;
        if(!m.isMesh) return;
        const g=m.geometry;
        const v=(i:number)=>m.getVertexPosition(g.index?g.index.getX(i):i,new Vector3()).applyMatrix4(m.matrixWorld);
        for(let i=0;i+2<(g.index?.count??g.attributes.position.count);i+=3){
          const t=new Triangle(v(i),v(i+1),v(i+2));
          if(t.getArea()>0) triangles.push(t);
        }
      };
      if(part) readMesh(part);
      else holder.traverseVisible(readMesh);
      expect(triangles.length).toBeGreaterThan(0);
      faces.set(d.id,triangles);
    }
    return (id:string,p:Vec3)=>{
      const at=new Vector3(...p),out=new Vector3();
      let best=Infinity;
      for(const f of faces.get(id)!) best=Math.min(best,f.closestPointToPoint(at,out).distanceTo(at));
      return mm(best);
    };
  }
  return {read,dispose:()=>drawer.dispose()};
}

type Aim="grasp"|"pinch";
it("one paid rack: two hands, grip alignment, seams and shaft offsets",async()=>{
  console.log((await readTheList()).said);
  const n=startNight({preset:"night.later",seed:16740,mode:"live",autoplay:false,byHands:true});
  const e=n.engine,w=e.world,live=device(),spend:unknown[]=[];
  n.setSource({name:"controllers",at(t,world){
    const input=live.source.at(t,world);
    if(t===52) input.presses.push("shop.buy:darts");
    return input;
  }});
  while(w.tick<2400&&!(rack(w).length===3&&rack(w).every(t=>t.asleep))){
    e.step(1);
    for(const r of w.game.happenings) if(r.kind==="money_spent") spend.push({...r});
  }
  e.step(42);
  const original=rack(w).map(t=>({id:t.id,p:[...t.p],q:[...t.q],owner:t.owner,where:t.where,asleep:t.asleep}));
  say("paid",{seed:w.seed,frame:w.tick,spend,order:w.shop.bought,original});
  expect(spend).toMatchObject([{what:"darts",stacks:2,dollars:20}]);
  expect(rack(w)).toHaveLength(3);
  expect(rack(w).every(t=>t.where==="table"&&t.owner==="You"&&t.asleep)).toBe(true);
  const snap=structuredClone(w);
  const mid=rack(snap).sort((a,b)=>a.p[0]-b.p[0])[1]!;
  const cash=snap.things.list.filter(t=>t.owner==="You"&&t.where==="table"&&["roll","stack"].includes(t.kind))
    .sort((a,b)=>dist(a.p,mid.p)-dist(b.p,mid.p))[0];
  const region=near(snap,mid.p,"right").filter(t=>t.kind!=="dart").map(t=>[t.id,t.kind,mm(dist(t.p,mid.p)-t.radius)]);
  say("context",{region,nearestCash:cash&&[cash.id,cash.kind,points(cash.p),mm(dist(cash.p,mid.p))]});
  // Sample the exact sort rule separately from real controller approaches.
  for(const offset of [-10,10]){
    const at=add(mid.p,[offset/1000,.018,0]);
    say("seamQuery",{at:points(at),scores:near(snap,at,"right").filter(t=>t.kind==="dart").map(t=>[t.id,dist(t.p,at)-t.radius])});
  }
  const rough=geometry(e.ctx,"rough"),film=geometry(e.ctx,"film");
  function trial(side:HandSide,aim:Aim,x:number,z:number,full=false){
    // Each fork starts at exactly the same paid frame. Only hands and table
    // run in the forks. The final branch continues the actual complete night.
    const a=full?w:structuredClone(snap),dev=full?live:device();
    const hs=handsSystem(tablePort),ts=tableSystem({}),ctx={...e.ctx,random:createRandom(a.seed)};
    const step=()=>{
      if(full){e.step(1);return;}
      const tick=a.tick,input=dev.source.at(tick,a);
      if(input.hands[side].holds!==undefined) throw Error("unexpected named input");
      hs.step(a,input,tick,ctx);
      ts.step(a,input,tick,ctx);
      a.tick++;
    };
    const target=add(mid.p,[x/1000,0,z/1000]);
    const shape=tablePort.shape(a,mid.id)!;
    const g=graspPose(side,config,{...shape,p:target});
    const pose:Pose=aim==="grasp"?g:{q:g.q,p:wristFor(g.q,pinchPointLocal(side),add(target,[0,.018,0]))};
    const shoulder=shoulderOf(side,config),lean=scale(norm(sub(pose.p,shoulder)),Math.max(0,dist(pose.p,shoulder)-.49));
    function move(to:Pose,count:number){
      const from=dev.wrists[side],base=dev.state.lean;
      for(let i=1;i<=count;i++){
        dev.wrists[side]={p:lerp3(from.p,to.p,i/count),q:qSlerp(from.q,to.q,i/count)};
        dev.state.lean=lerp3(base,lean,i/count);
        step();
      }
    }
    move({...pose,p:add(pose.p,[0,.095,0])},54);
    move(pose,16);
    for(let i=0;i<8;i++) step();
    expect(a.hands[side].holds).toBeNull();
    dev.state.trigger[side]=1;
    const down=a.tick;
    let pre:World;
    do{
      pre=structuredClone(a);
      step();
    }while(a.hands[side].holds===null&&a.tick-down<16);
    const id=a.hands[side].holds,m=a.hands.more[side],t=a.tick-1;
    const before=pre.hands[side],clay={p:before.wrist.p,q:qSafe(before.wrist.q)};
    expect(before.tracked).toBe(true);
    expect(pre.hands.more[side].recovering).not.toBe(true);
    const pinch=toRoom(clay,pinchPointLocal(side)),carry=toRoom(clay,carriedAt(gripFor(side,shape)));
    const after=a.hands[side],tips=handPoints(side,after.wrist,after.pinch,after.curl,m.around??0).tips;
    const ordered=near(pre,pinch,side);
    const R=rough.read(pre),F=film.read(pre);
    const choices=ordered.filter(s=>s.kind==="dart").map(s=>{
      const delta=toLocal(s,pinch),reach=dist(pinch,s.p)-Math.max(s.radius,s.halfHeight);
      const box=Math.hypot(...delta.map((v,i)=>Math.max(0,Math.abs(v)-s.boxHalf![i])));
      return {id:s.id,p:points(s.p),radius:mm(s.radius),centre:mm(dist(pinch,s.p)),score:mm(dist(pinch,s.p)-s.radius),
        eligible:reach<=handsTuning.grabReachM&&!s.reserved&&s.where==="table"&&s.owner==="You",
        box:mm(box),rough:R(s.id,pinch),film:F(s.id,pinch),target:mm(dist(target,s.p)),
        carry:mm(dist(carry,s.p)),carryMesh:F(s.id,carry),thumb:F(s.id,tips[0]),index:F(s.id,tips[1])};
    });
    const eligible=choices.filter(c=>c.eligible),first=eligible[0],selected=choices.find(c=>c.id===id);
    const gap=(field:"film"|"rough"|"box")=>selected?+(selected[field]-Math.min(...eligible.map(c=>c[field]))).toFixed(5):null;
    const actual=a.things.list.find(d=>d.id===id);
    const row={full,side,aim,x,z,down,t,id,gotAt:m.grabbedAt,taken:actual?.data.takenTick,heldBy:actual?.heldBy,
      target:points(target),requestedPinch:points(toRoom(pose,pinchPointLocal(side))),pinch:points(pinch),carry:points(carry),
      actualTips:tips.slice(0,2).map(points),tipRadius:mm(HAND.tipRadius),first:first?.id,
      other:ordered.filter(s=>s.kind!=="dart").map(s=>[s.id,s.kind,mm(dist(s.p,pinch)-s.radius),s.reserved??false]),
      choices,excessMm:[gap("rough"),gap("film"),gap("box")]};
    say("close",row);
    if(id){
      expect(m.grabbedAt).toBe(t);
      expect(actual?.heldBy).toBe(side);
      if(selected){
        expect(selected.eligible).toBe(true);
        expect(actual?.data.takenTick).toBe(t);
        expect(first?.id).toBe(id);
      }
    }
    return row;
  }
  try{
    const rows:ReturnType<typeof trial>[]=[];
    for(const side of ["left","right"] as const){
      for(const x of [-20,0,20]) rows.push(trial(side,"grasp",x,0));
      for(const x of [-20,-10,0,10,20,-60]) rows.push(trial(side,"pinch",x,0));
      for(const z of [-30,30]) rows.push(trial(side,"pinch",0,z));
    }
    const full=trial("left","grasp",-20,0,true);
    say("matrix",rows.map(r=>[r.side,r.aim,r.x,r.z,r.pinch,r.id,r.first,r.excessMm]));
    expect(full.id).toBe(rows[0].id);
    expect(full.pinch).toEqual(rows[0].pinch);
    expect(rows.filter(r=>r.id&&r.choices.some(c=>c.id===r.id)).length).toBeGreaterThan(0);
  }finally{rough.dispose();film.dispose();}
});
