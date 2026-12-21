import { expect, it } from "vitest";
import * as T from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Ctx, Stage, World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { buildShopScene } from "../../src/shop/draw3d";
import { cardStateOfWorld } from "../../src/shop/touch";
import { dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { readTheList } from "../../src/sound/testing/listread";

// Unsigned separation of the two triangle surfaces. A crossing is zero,
// not a measurement of penetration depth. Box bounds only prune the search.
const V=T.Vector3, closest=new V(), ray=new T.Ray();
function distance(a:T.Triangle,b:T.Triangle) {
  let best=Infinity;
  const x=[a.a,a.b,a.c], y=[b.a,b.b,b.c];
  for (const [vs,face] of [[x,b],[y,a]] as const) for(let i=0;i<3;i++){
    const p=vs[i], q=vs[(i+1)%3];
    ray.origin.copy(p);
    ray.direction.subVectors(q,p).normalize();
    if(ray.intersectTriangle(face.a,face.b,face.c,false,closest) && p.distanceToSquared(closest)<=p.distanceToSquared(q)) return 0;
    best=Math.min(best,p.distanceToSquared(face.closestPointToPoint(p,closest)));
  }
  // Remaining case: interior of edge to interior of edge.
  const u=new V(),v=new V(),w=new V();
  for(let i=0;i<3;i++) for(let j=0;j<3;j++){
    u.subVectors(x[(i+1)%3],x[i]); v.subVectors(y[(j+1)%3],y[j]); w.subVectors(x[i],y[j]);
    const A=u.dot(u),B=u.dot(v),C=v.dot(v),D=u.dot(w),E=v.dot(w),den=A*C-B*B;
    if(den<=0) continue;
    const s=(B*E-C*D)/den, t=(A*E-B*D)/den;
    if(s>=0 && s<=1 && t>=0 && t<=1) best=Math.min(best,w.addScaledVector(u,s).addScaledVector(v,-t).lengthSq());
  }
  return best;
}
type Node={box:T.Box3; faces?:T.Triangle[]; kids?:Node[]};
function tree(f:T.Triangle[]):Node {
  const box=new T.Box3();
  for(const t of f) box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
  if(f.length<=5) return {box,faces:f};
  const size=box.getSize(new V()), a=size.x>size.y?(size.x>size.z?"x":"z"):(size.y>size.z?"y":"z");
  f.sort((t,u)=>t.a[a]+t.b[a]+t.c[a]-u.a[a]-u.b[a]-u.c[a]);
  const i=Math.floor(f.length/2);
  return {box,kids:[tree(f.slice(0,i)),tree(f.slice(i))]};
}
function lower(a:T.Box3,b:T.Box3){
  const x=Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x);
  const y=Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y);
  const z=Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z);
  return x*x+y*y+z*z;
}
function gap(hand:T.Triangle[], dart:T.Triangle[]) {
  if(!hand.length || !dart.length) throw Error("missing geometry");
  const root=tree(dart), box=new T.Box3();
  let best=Infinity, witness=-1;
  const visit=(t:T.Triangle,i:number,n:Node)=>{
    if(lower(n.box,box)>=best) return;
    if(n.kids) {
      const [a,b]=n.kids;
      const first=lower(a.box,box)<lower(b.box,box);
      visit(t,i,first?a:b); visit(t,i,first?b:a);
    }
    if(n.faces) for(const f of n.faces){
      const d=distance(t,f);
      if(d<best) {best=d;witness=i;}
    }
  };
  for(let i=0;i<hand.length && best>0;i++){
    const f=hand[i];
    box.makeEmpty().expandByPoint(f.a).expandByPoint(f.b).expandByPoint(f.c);
    visit(f,i,root);
  }
  if(!Number.isFinite(best)) throw Error("no witness");
  return {mm:Math.sqrt(best)*1000,witness};
}

// Same dominant-bone inclusion as holds.tool.ts:309–345. No wrist proxy.
function surface(root:T.Object3D, hand:boolean) {
  const f:T.Triangle[]=[], bones:string[]=[];
  root.traverse(o=>{
    const m=o as T.SkinnedMesh;
    if(!m.isMesh || (hand && !m.isSkinnedMesh)) return;
    const g=m.geometry, idx=g.index, si=g.getAttribute("skinIndex"), sw=g.getAttribute("skinWeight");
    const verts:(T.Vector3|undefined)[]=[], name:string[]=[];
    for(let i=0;i<g.attributes.position.count;i++){
      if(hand){
        let k=0;
        for(let j=1;j<4;j++) if(sw.getComponent(i,j)>sw.getComponent(i,k)) k=j;
        name[i]=m.skeleton.bones[si.getComponent(i,k)].name;
        if(!/^(hand|thumb_\d|index_\d|middle_\d|ring_\d|little_\d|pinky_\d)_R$/.test(name[i])) continue;
      }
      verts[i]=m.getVertexPosition(i,new V()).applyMatrix4(m.matrixWorld);
    }
    const at=(i:number)=>idx?idx.getX(i):i;
    for(let i=0;i+2<(idx?.count??verts.length);i+=3){
      const a=verts[at(i)], b=verts[at(i+1)], c=verts[at(i+2)];
      if(!a||!b||!c) continue;
      const t=new T.Triangle(a,b,c);
      if(t.getArea()===0) continue;
      f.push(t);
      if(hand) bones.push([...new Set([name[at(i)],name[at(i+1)],name[at(i+2)]])].join("+"));
    }
  });
  return {f,bones};
}

async function build(tier:"film"|"rough", ctx:Ctx) {
  const man=await joinHeld("Vince",tier,true) as unknown as BuiltVince;
  reachVince(man,config);
  const scene=new T.Scene(), root=new T.Group();
  scene.add(root);
  const drawer=buildShopScene({scene,root,tier,standIn:()=>{}} as unknown as Stage,ctx);
  const tip=man.root.getObjectByName("index_3_R")!;
  return (w:World,id:string)=>{
    const draw=man.drawAt(w,w.tick);
    const pose=linePoseAt(w,"Vince",w.tick,4,draw.order.includes("answer"));
    drawer.draw(w,{frame:-1,tick:w.tick,shutter:0,next:null,seed:w.seed,tier,diagnostic:"none",captions:false},cardStateOfWorld(w),w.shop.card.dollars);
    scene.updateMatrixWorld(true);
    const models=drawer.activePropsGroup.children.filter(o=>o.userData.thingId===id);
    expect(models).toHaveLength(1);
    const model=models[0], p=new V().fromArray(model.userData.middle).applyQuaternion(model.quaternion).add(model.position);
    const held=dartsHeldOf(w).find(d=>d.id===id);
    if(held) expect(p.distanceTo(new V(...held.from))).toBeLessThan(1e-7);
    const h=surface(man.root,true), d=surface(model,false);
    const {mm,witness}=gap(h.f,d.f);
    return {tier,shop:w.tick-1,image:w.tick,held:!!held,mm,nearest:h.bones[witness],
      indexMm:tip.getWorldPosition(new V()).distanceTo(p)*1000,handTris:h.f.length,dartTris:d.f.length,
      line:pose?.id,step:pose?.step,share:pose?.R.share,applied:draw.order.includes("line"),act:draw.drawn.name,p:p.toArray()};
  };
}

it("B16641 paid Vince route: skin against the shop model each image through release",async()=>{
  console.log((await readTheList()).said);
  const night=startNight({preset:"night.later",seed:1987});
  const e=night.engine,w=e.world, hands=scriptedHands(config,tablePort,e.ctx.random);
  const tiers=[await build("rough",e.ctx),await build("film",e.ctx)];
  let n=0,paid=0;
  night.setSource({...hands,at(tick,world){
    const input=hands.at(tick,world);
    if(n++===30) input.presses.push("shop.buy:darts");
    return input;
  }});
  const before=new Set(w.things.list.map(t=>t.id));
  const served=()=>w.things.list.find(t=>t.kind==="dart"&&!before.has(t.id)&&t.asleep);
  for(let i=0;i<2400 && !served();i++){
    e.step(1);
    for(const s of w.shop.spends) if(s.what==="darts" && s.to==="house") paid+=s.stacks;
  }
  const obj=served()!, id=obj.id;
  console.info("PURCHASE",id,paid,w.tick,w.shop.bought);
  expect(paid).toBe(2);
  e.step(120);
  const eyes=tablePort.layout(w).menEyes.Vince;
  hands.add([{do:"take",hand:"left",thing:id},{do:"toss",hand:"left",toward:[eyes[0],eyes[2]]},{do:"rest",hand:"left"}]);
  let hit=-1, since=-1, release=-1, count=0;
  const rows:ReturnType<(typeof tiers)[number]>[]=[];
  for(let i=0;i<480;i++){
    e.step();
    const tick=w.tick-1;
    if(w.things.happened.some(h=>h.id===id && h.what==="hit" && h.on==="Vince")) hit=tick;
    const held=dartsHeldOf(w).find(d=>d.id===id && d.man==="Vince");
    if(held){since=held.since;release=held.throwTick!;count++;}
    if(obj.where==="air" || hit>=0) for(const read of tiers) rows.push(read(w,id));
    if(release>=0 && tick>=release+12) break;
  }
  for(const r of rows.filter(x=>x.shop>=since-5)) console.log("WITNESS",JSON.stringify(r));
  const board=stuckDartsOf(w).find(d=>d.id===id);
  console.info("CATCH",JSON.stringify({id,hit,since,release,count,board}));
  expect(hit).toBeGreaterThan(0);
  expect(since).toBe(hit+1);
  expect(count).toBe(24);
  expect(board).toMatchObject({by:"Vince",fromTick:release,tick:release+12});
  expect(w.sound.events.filter(r=>r.id==="catch.palm")).toMatchObject([{tick:since,source:"Vince"}]);
  expect(night.set.shop.dispatchedEvents().filter(x=>x.event==="use.darts.hit.vince")).toHaveLength(1);
  for(const tier of ["rough","film"]){
    const held=rows.filter(r=>r.tier===tier && r.held);
    expect(held.map(r=>r.shop)).toEqual(Array.from({length:24},(_,i)=>since+i));
    expect(held.some(r=>r.line==="G3.05"&&r.applied)).toBe(true);
  }
},180000);
