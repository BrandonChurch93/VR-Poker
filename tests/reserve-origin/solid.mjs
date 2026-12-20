// Offline: no world stepping. Measure rendered local meshes in millimetres.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const {Vector3:V,Quaternion:Q,Triangle,Ray}=createRequire(resolve("package.json"))("three");
const {parseGlb}=await import(pathToFileURL(resolve("src/scenes/sal/built/testing.ts")));
const dir=process.argv[2], X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
const p=o=>new V(...o.p).multiplyScalar(1000),rot=o=>new Q(...o.q);
const local=(a,b)=>p(b).sub(p(a)).applyQuaternion(rot(a).invert());
const round=x=>Number(x.toFixed(6));
const projections=(vertices,axis)=>{
  const values=vertices.map(v=>v.dot(axis));
  return [Math.min(...values),Math.max(...values)];
};
function model(o,g){
  const vertices=Array.from({length:g.attributes.position.count},(_,i)=>new V().fromBufferAttribute(g.attributes.position,i)
    .multiplyScalar(1000).applyQuaternion(rot(o)).add(p(o)));
  const triangles=[];
  for(let n=0;n<g.index.count;n+=3)triangles.push(new Triangle(...[0,1,2].map(i=>vertices[g.index.getX(n+i)])));
  return {vertices,triangles};
}
// Strict, transverse open edge / open triangle witness. A null result isn't proof of separation.
function cross(a,b){
  const ray=new Ray(),v=new V(),hit=new V(),bc=new V();
  for(const [i,f] of a.triangles.entries())for(const [edge,u,w] of [[0,f.a,f.b],[1,f.b,f.c],[2,f.c,f.a]]){
    const len=v.subVectors(w,u).length();
    if(len<1e-6)continue;
    ray.set(u,v.normalize());
    for(const [j,t] of b.triangles.entries()){
      if(!ray.intersectTriangle(t.a,t.b,t.c,false,hit))continue;
      const d=hit.distanceTo(u);
      if(d<=1e-5||d>=len-1e-5||!t.getBarycoord(hit,bc)||Math.min(...bc.toArray())<1e-6)continue;
      return {i,edge,j,xyz:hit.toArray().map(round)};
    }
  }
  return null;
}
// Negative means a certified gap. Positive is only an upper bound on the
// distance required to separate along a tested axis, not a collision test.
function support(a,b,axes){
  let best=Infinity;
  for(const axis of axes){
    if(axis.lengthSq()<1e-10)continue;
    axis.normalize();
    const [l,r]=projections(a.vertices,axis),[u,v]=projections(b.vertices,axis);
    best=Math.min(best,r-u,v-l);
  }
  return best;
}
function contact(a,b,cash,roll){
  const pair=b.id.startsWith("stack."),d=local(a,b), A=model(a,cash),B=model(b,pair?cash:roll);
  const axes=[X,Y,Z].map(v=>v.clone().applyQuaternion(rot(a)));
  axes.push(...[X,Y,Z].map(v=>v.clone().applyQuaternion(rot(b))));
  let nominal;
  if(pair){
    const radius=(o,v)=>{const q=v.clone().applyQuaternion(rot(o).invert());return 67*Math.abs(q.x)+3*Math.abs(q.y)+31.5*Math.abs(q.z)};
    nominal=Math.min(...axes.map(v=>radius(a,v)+radius(b,v)-Math.abs(v.dot(p(a).sub(p(b))))));
  }else{
    if(b.tipped||b.half!==.027)throw Error("unexpected roll");
    nominal=Math.min(30-Math.abs(d.y),33-Math.hypot(Math.max(0,Math.abs(d.x)-67),Math.max(0,Math.abs(d.z)-31.5)));
    // Axes tangent to an extruded polygon, including cross products of
    // its edges with the oriented stack's three axes.
    if(p(a).distanceTo(p(b))<126)for(const f of B.triangles){
      axes.push(f.getNormal(new V()));
      for(const [u,v] of [[f.a,f.b],[f.b,f.c],[f.c,f.a]])for(const axis of axes.slice(0,3))
        axes.push(new V().crossVectors(axis,u.clone().sub(v)));
    }
  }
  const bound=support(A,B,axes);
  let witness=null;
  if(bound>1e-5){
    witness=cross(A,B);
    if(!witness){witness=cross(B,A);if(witness)witness.reverse=true;}
  }
  return {nominal:round(nominal),support:round(bound),witness};
}
const result=[];
for(const tier of ["rough","film"]){
  const raw=JSON.parse(readFileSync(resolve(dir,tier+".json")));
  const {scene}=await parseGlb("public/models/table/table_props."+tier+".glb");
  const [cash,roll]=["banded-stack","roll"].map(id=>scene.getObjectByName("tablething"+id).geometry);
  const dims=[cash,roll].map(g=>{g.computeBoundingBox();return [g.index.count/3,...g.boundingBox.getSize(new V()).multiplyScalar(1000).toArray().map(round)]});
  const events=[];
  for(const e of raw.events){
    const frames=e.frames,poses=[],rolls=JSON.stringify(frames[0].rolls);
    let key="",maxWrist=0,maxStack=0,maxPad=0,maxHold=0;
    for(const [i,r] of frames.entries()){
      if(JSON.stringify(r.rolls)!==rolls)throw Error("roll moved");
      const [a,b]=r.stacks,all=[[a,b],...r.rolls.flatMap(o=>[[a,o],[b,o]])];
      const next=JSON.stringify(r.stacks.map(s=>[s.p,s.q]));
      const wrist=Math.max(...[1,raw.k].map(n=>i<n?0:new V(...r.wrist).distanceTo(new V(...frames[i-n].wrist))*1000));
      if(r.t>=e.touch[0]){
        maxWrist=Math.max(maxWrist,wrist);
        maxStack=Math.max(maxStack,...r.stacks.map((s,j)=>p(s).distanceTo(p(frames[i-1].stacks[j]))));
        maxPad=Math.max(maxPad,...r.pad.map(x=>x*1000));
        maxHold=Math.max(maxHold,...r.stacks.map((s,j)=>p(s).distanceTo(new V(...r.holds[j]).multiplyScalar(1000))));
      }
      if(next===key&&r.t!==e.touch[0]){poses.at(-1).end=r.t;continue;}
      key=next;
      poses.push({t:r.t,end:r.t,wrist:round(wrist),gap:r.gap===undefined?null:round(r.gap*1000),
        contacts:all.map(([u,v])=>contact(u,v,cash,roll))});
    }
    events.push({hand:e.hand,ids:e.ids,rolls:frames[0].rolls.map(r=>r.id),touch:e.touch[0],release:e.release,
      maxWrist,maxStack,maxPad,maxHold,poses});
  }
  result.push({tier,dims,events});
}
const text=JSON.stringify(result,null,2)+"\n";
if(process.argv[3])writeFileSync(resolve(dir,process.argv[3]),text,{flag:"wx"});
else console.log(text);
