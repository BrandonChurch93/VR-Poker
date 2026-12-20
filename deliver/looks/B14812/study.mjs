// Offline geometry calculation only. No engine, giver, clock, IK, or draw overrides.
// Run from product checkout with node --import tsx; input is record.mjs stdout.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const {Vector3:V,Quaternion:Q,Triangle,Ray}=createRequire(resolve("package.json"))("three");
const {kindOf}=await import(resolve("src/scenes/table/kinds.ts"));
const {parseGlb}=await import(resolve("src/scenes/sal/built/testing.ts"));
const {outlinesMeet,width,height,depth,clearThrough}=await import(resolve("tests/donnie-rail-clear/geometry.ts"));
const witnesses=JSON.parse(execFileSync("git",["show","9cc0f97f029224d8ae833b5229ca0a3c892e4e49:deliver/looks/B14809/forward.json"]));
const rows=readFileSync(process.argv[2],"utf8").split("\n").filter(s=>s.startsWith("POSE ")).map(s=>JSON.parse(s.slice(5)));
if(rows.length!==4)throw Error("wrong event count");
const {scene}=await parseGlb("public/models/table/table_props."+rows[0].tier+".glb");
const v=p=>new V(...p),vec=o=>({id:o.id,center:v(o.p),turn:new Q(...o.q)});
const axis=new V(0,1,0);
const cash=scene.getObjectByName("tablethingbanded-stack"),roll=scene.getObjectByName("tablethingroll");
const {seatThree}=await import(resolve("src/scenes/men/nightwrists.tool.ts"));
const seat=await seatThree(rows[0].tier,false);
// Match the vertex order of skinOf(root,true) in the recorder, then
// retain only faces whose three dominant weights are in Vince's hand.
const indices=[];let count=0;
seat.men.Vince.root.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  const g=m.geometry,id=g.attributes.skinIndex,weight=g.attributes.skinWeight;
  const map=new Map();
  for(let i=0;i<id.count;i++){
    let best=0;
    for(let j=1;j<4;j++)if(weight.getComponent(i,j)>weight.getComponent(i,best))best=j;
    if(/^(hand|(?:thumb|index|middle|ring|little|pinky)_\d+)_R$/.test(m.skeleton.bones[id.getComponent(i,best)].name))map.set(i,count++);
  }
  for(let i=0;i<(g.index?.count??id.count);i+=3){
    const ids=[0,1,2].map(j=>map.get(g.index?g.index.getX(i+j):i+j));
    if(ids.every(n=>n!==undefined))indices.push(ids);
  }
});
seat.leave();
function handFaces(pts,b,radius){
  if(count!==pts.length)throw Error("vertex traversal mismatch");
  const faces=[];
  for(const ids of indices){
    const p=ids.map(i=>pts[i]);
    if(p.some(v=>v.distanceTo(b.center)<radius))faces.push(new Triangle(...p));
  }
  return {pts,faces};
}
function shape(mesh,b){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index;
  const pts=Array.from({length:p.count},(_,i)=>new V().fromBufferAttribute(p,i).applyQuaternion(b.turn).add(b.center));
  const faces=Array.from({length:ix.count/3},(_,i)=>new Triangle(...[0,1,2].map(j=>pts[ix.getX(3*i+j)])));
  return {pts,faces};
}
function strict(a,b){
  const ray=new Ray(),out=new V(),bary=new V(),delta=new V();
  for(const f of a.faces)for(const [u,w] of [[f.a,f.b],[f.b,f.c],[f.c,f.a]]){
    delta.subVectors(w,u);const len=delta.length();if(len<1e-9)continue;
    ray.set(u,delta.normalize());
    for(const g of b.faces){
      if(!ray.intersectTriangle(g.a,g.b,g.c,false,out))continue;
      const d=out.distanceTo(u);
      if(d>1e-9&&d<len-1e-9&&g.getBarycoord(out,bary)&&Math.min(bary.x,bary.y,bary.z)>1e-7)return out.toArray();
    }
  }
  return null;
}
function solids(a,b){
  const s=shape(cash,a),r=shape(roll,b);
  // Positive separates the entire original meshes; otherwise look for strict crossing.
  let gap=-Infinity;
  for(const z of [axis,new V(1,0,0),new V(0,0,1),new V(1,0,0).applyQuaternion(a.turn),new V(0,0,1).applyQuaternion(a.turn)]){
    const m=s.pts.map(p=>p.dot(z)),n=r.pts.map(p=>p.dot(z));
    gap=Math.max(gap,Math.min(...m)-Math.max(...n),Math.min(...n)-Math.max(...m));
  }
  return {gap,cross:gap>0?null:strict(s,r)??strict(r,s)};
}
function proxy(a,b,o){
  if(Math.abs(a.center.y-b.center.y)>=height/2+o.half-1e-9)return false;
  const {shape,size}=kindOf(o.kind);
  if(shape!=="disc"&&!o.tip)return outlinesMeet(a,b,size[0],size[2]);
  const d=b.center.clone().sub(a.center).applyQuaternion(a.turn.clone().invert());
  return Math.hypot(Math.max(0,Math.abs(d.x)-width/2),Math.max(0,Math.abs(d.z)-depth/2))<(o.tip?Math.hypot(size[1],size[2]):size[0])/2-1e-9;
}
const over=(points,box)=>{
  const q=box.turn.clone().invert();
  return points.map(p=>p.clone().sub(box.center).applyQuaternion(q)).filter(p=>Math.abs(p.x)<=width/2&&Math.abs(p.z)<=depth/2);
};
const gap=(points,box)=>Math.min(...over(points,box).map(p=>p.y))-height/2;
const baseline=JSON.parse(execFileSync("git",["show","11751233f85cd4a787a2ffbabc5fe9ccf249a7c9:deliver/looks/B14802/"+rows[0].tier+".json"],{maxBuffer:12e6}));
for(const row of rows){
  const {tier,hand,touch,end,k,from,frames,ids}=row;
  const ref=witnesses.find(w=>w.hand===hand&&w.tier===tier).turned;
  const old=baseline.events.find(e=>e.hand===hand);
  const start=v(from[0]),dest=v(ref.upper).multiplyScalar(.001),beats=(end-touch)/k;
  const chord=start.distanceTo(dest);
  const result={tier,hand,variant:row.variant,touch,end,ends:row.ends,
    originalMaxError:0,wristMax:0,returnMax:0,fixedPad:0,newPad:0,watch:1,minSkin:1,minRoll:1,
    crossings:[],props:[],newProps:[],unresolved:[],samples:[],handFaces:indices.length,strictHand:[],strictCash:[]};
  let previous,previousBoxes,previousProps,offset;
  for(const f of frames){
    const j=(f.t-touch)/k,at=v(f.wrist);
    if(j<0){previous=at;continue}
    if(j>beats){
      const r=at.addScaledVector(offset,1-(j-beats)/4);
      result.returnMax=Math.max(result.returnMax,previous.distanceTo(r));
      previous=r;continue;
    }
    const real=ids.map(id=>vec(f.objects.find(o=>o.id===id)));
    const reference=old.frames.find(g=>g.t===f.t);
    for(const i of [0,1])result.originalMaxError=Math.max(result.originalMaxError,real[i].center.distanceTo(v(reference.stacks[i].p)));
    const u=j===beats?1:(1-.001*ref.push/chord)*j/(beats-1);
    const top=start.clone().lerp(dest,u);
    const boxes=real.map((box,i)=>{
      const theta=2*Math.atan2(box.turn.y,box.turn.w);
      const yaw=Math.round(theta/Math.PI)*Math.PI;
      return {id:box.id,center:top.clone().add(v(from[i])).sub(start),
        turn:new Q().setFromAxisAngle(axis,yaw+(theta-yaw)*Math.max(0,1-j/(beats-1)))};
    });
    const pads=f.pads.map(v),handPts=f.hand.map(v),skin=pads.map(p=>p.clone());
    const distance=(s,b)=>Math.max(...b.map(box=>Math.min(...s.map(p=>p.distanceTo(box.center)))));
    const fixed=distance(skin,boxes);
    result.fixedPad=Math.max(result.fixedPad,fixed);
    const drift=top.clone().sub(real[0].center);
    for(const p of pads)p.add(drift);
    const reheight=.0005-gap(pads,boxes[0]);
    if(!Number.isFinite(reheight))throw Error("missing projected pad");
    if(j)drift.y+=reheight;
    const moved=skin.map(p=>p.add(drift));
    const actual=handPts.map(p=>p.add(drift));
    const wr=at.add(drift),step=wr.distanceTo(previous);
    result.wristMax=Math.max(result.wristMax,step);
    result.newPad=Math.max(result.newPad,distance(moved,boxes));
    result.watch=Math.min(result.watch,...boxes.map(b=>b.center.distanceTo(v(f.watch))));
    const rollBox=vec(f.objects.find(o=>o.id==="roll.Vince.0"));
    const toRoll=actual.map(p=>p.clone().sub(rollBox.center).applyQuaternion(rollBox.turn.clone().invert()));
    // Real roll's enclosing cylinder along local X; not the tabletop disc proxy.
    const skinRoll=Math.min(...toRoll.map(p=>Math.max(Math.abs(p.x)-.033,Math.hypot(p.y,p.z)-.027)));
    const skinTop=gap(actual,boxes[0]);
    for(const [pose,pts,pair] of [["actual",handPts,real],["translated",actual,boxes]]){
      for(const [what,mesh,box] of [["roll",roll,rollBox],["upper",cash,pair[0]],["lower",cash,pair[1]]]){
        const h=handFaces(pts,box,.11),object=shape(mesh,box);
        const hit=strict(h,object)??strict(object,h);
        if(hit)result.strictHand.push([f.t,pose,what,hit]);
      }
    }
    result.minSkin=Math.min(result.minSkin,skinRoll);
    const current=new Map();
    for(const o of f.objects){
      if(ids.includes(o.id))continue;
      const b=vec(o);
      current.set(o.id,b);
      for(const i of [0,1]){
        if(proxy(real[i],b,o))result.props.push([f.t,i,o.id]);
        if(proxy(boxes[i],b,o)){
          result.newProps.push([f.t,i,o.id]);
          const mesh=scene.getObjectByName(kindOf(o.kind).part.replaceAll(".",""));
          if(mesh?.geometry?.index){
            const a=shape(cash,boxes[i]),other=shape(mesh,b);
            const hit=strict(a,other)??strict(other,a);
            if(hit)result.strictCash.push([f.t,i,o.id,hit]);
          }
        }
        if(o.kind==="stack"&&previousProps?.has(o.id)&&!clearThrough(previousBoxes[i],previousProps.get(o.id),boxes[i],b))
          result.unresolved.push([f.t,i,o.id]);
        if(o.kind!=="roll")continue;
        const then=solids(real[i],b),now=solids(boxes[i],b);
        if(then.cross)result.crossings.push([f.t,i,o.id,then.cross]);
        result.minRoll=Math.min(result.minRoll,now.gap);
      }
    }
    result.samples.push({t:f.t,step,drift:drift.toArray(),reheight,skinTop,skinRoll,fixed,pad:distance(moved,boxes),newGap:gap(moved,boxes[0])});
    previousBoxes=boxes;previousProps=current;previous=wr;offset=drift;
  }
  console.log(JSON.stringify(result));
}
