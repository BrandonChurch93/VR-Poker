// Exact vertical directional clearance by evaluating the extremal depth
// difference at the vertices of the intersection of projected triangles.
// Includes the other face's projected vertices and pairs of crossing edges.
import { createRequire } from "node:module";
import { readFileSync,writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const {Vector3:V,Quaternion:Q}=createRequire(resolve("package.json"))("three");
const {parseGlb}=await import(pathToFileURL(resolve("src/scenes/sal/built/testing.ts")));
const dir=process.argv[2],read=name=>JSON.parse(readFileSync(resolve(dir,name+".json")));
function faces(o,g){
  const ps=Array.from({length:g.attributes.position.count},(_,i)=>new V().fromBufferAttribute(g.attributes.position,i)
    .applyQuaternion(new Q(...o.q)).add(new V(...o.p)).multiplyScalar(1000));
  return Array.from({length:g.index.count/3},(_,n)=>{
    const v=[0,1,2].map(i=>ps[g.index.getX(3*n+i)]);
    const x=v.map(p=>p.x),z=v.map(p=>p.z);
    return {v,l:Math.min(...x),r:Math.max(...x),b:Math.min(...z),t:Math.max(...z),
      edges:v.map((p,i)=>[p,v[(i+1)%3].clone().sub(p)])};
  });
}
const det=(a,b)=>a.x*b.z-a.z*b.x;
const inside=x=>x>=-1e-9&&x<=1+1e-9;
function lift(A,B){
  let up=-Infinity,down=-Infinity;
  const add=d=>{up=Math.max(up,d);down=Math.max(down,-d)};
  function vertices(a,b,sign){
    const [u,v,w]=b.v,j=v.clone().sub(u),k=w.clone().sub(u),D=det(j,k);
    if(Math.abs(D)<1e-10)return;
    for(const p of a.v){
      const q=p.clone().sub(u),s=det(q,k)/D,t=det(j,q)/D;
      if(inside(s)&&inside(t)&&inside(s+t))add(sign*(s*j.y+t*k.y-q.y));
    }
  }
  for(const a of A)for(const b of B){
    if(a.r<b.l||a.l>b.r||a.t<b.b||a.b>b.t)continue;
    vertices(a,b,1);vertices(b,a,-1);
    for(const [u,j] of a.edges)for(const [v,k] of b.edges){
      const D=det(j,k);if(Math.abs(D)<1e-10)continue;
      const q=v.clone().sub(u),s=det(q,k)/D,t=det(q,j)/D;
      if(inside(s)&&inside(t))add(q.y+t*k.y-s*j.y);
    }
  }
  return [up,down].map(v=>Number(v.toFixed(6)));
}
const rows=[];
for(const {tier,events} of read("solids")){
  const raw=read(tier);
  const {scene}=await parseGlb("public/models/table/table_props."+tier+".glb");
  const [cash,roll]=["banded-stack","roll"].map(id=>scene.getObjectByName("tablething"+id).geometry);
  for(const [i,e] of events.entries())for(const pose of e.poses){
    const frame=raw.events[i].frames.find(r=>r.t===pose.t);
    const [a,b]=frame.stacks.map(o=>faces(o,cash)),v=faces(frame.rolls.find(o=>o.id==="roll.Vince.0"),roll);
    const pair=lift(a,b),vince=[a,b].map((s,j)=>pose.contacts[j+3].witness?lift(s,v):null);
    rows.push({tier,hand:e.hand,t:pose.t,end:pose.end,pair,vince});
  }
}
writeFileSync(resolve(dir,"vertical.json"),JSON.stringify(rows,null,2)+"\n",{flag:"wx"});
