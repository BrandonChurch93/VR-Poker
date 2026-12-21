// Offline CPU probe, one Vince rough posed sample. No radius, depth allowance, or rendering.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as T from "three";
import type { Pose } from "../../src/core/world";

// Exact on the represented binary coordinates. Reject any unrepresentable input.
const S = 2 ** 160;
type V = [bigint,bigint,bigint];
const axes = [0,1,2] as const;
function point(x:number,y:number,z:number):V {
  return [x,y,z].map(n => {
    assert(Number.isFinite(n) && Number.isInteger(n*S) && n*S/S === n);
    return BigInt(n*S);
  }) as V;
}
const sub = (a:V,b:V) => axes.map(i=>a[i]-b[i]) as V;
const dot = (a:V,b:V) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a:V,b:V) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]] as V;
const lo = (a:bigint,b:bigint)=>a<b?a:b;
const hi = (a:bigint,b:bigint)=>a>b?a:b;
function face(v:V[], ids:number[]=[], id=-1) {
  assert.equal(v.length,3);
  const edges=v.map((p,i)=>sub(v[(i+1)%3],p));
  const n=cross(edges[0],edges[1]);
  assert(n.some(Boolean),"degenerate face");
  const min=axes.map(i=>v.map(p=>p[i]).reduce(lo));
  const max=axes.map(i=>v.map(p=>p[i]).reduce(hi));
  return {v,ids,id,edges,n,min,max};
}
type F=ReturnType<typeof face>;
const signed=(f:F,p:V)=>dot(f.n,sub(p,f.v[0]));
type H={p:V,d:bigint};
const mm=({p,d}:H)=>p.map(x=>Number(x)/Number(d)/S*1000);
function slice(f:F,s:bigint[]) {
  const cuts:H[]=[];
  f.v.forEach((p,i)=>{
    const j=(i+1)%3;
    if (!s[i]) cuts.push({p,d:1n});
    if (s[i]*s[j]<0n) {
      const sign=s[i]>0n?1n:-1n;
      cuts.push({p:axes.map(k=>sign*(s[i]*f.v[j][k]-s[j]*p[k])) as V,d:sign*(s[i]-s[j])});
    }
  });
  assert(cuts.length===1 || cuts.length===2);
  return cuts;
}
const outside=(s:bigint[])=>s.every(x=>x>0n)||s.every(x=>x<0n);
const split=(s:bigint[])=>s.some(x=>x>0n)&&s.some(x=>x<0n);
function intersect(a:F,b:F) {
  if (axes.some(i=>a.max[i]<b.min[i]||b.max[i]<a.min[i])) return null;
  const sa=a.v.map(p=>signed(b,p)), sb=b.v.map(p=>signed(a,p));
  if (outside(sa)||outside(sb)) return null;
  if (!sa.some(Boolean)) {
    // Coplanar separating axes, inclusively flag even a single point of contact.
    for (const edge of [...a.edges,...b.edges]) {
      const u=cross(edge,a.n), x=a.v.map(p=>dot(u,p)),y=b.v.map(p=>dot(u,p));
      if (x.reduce(hi)<y.reduce(lo)||y.reduce(hi)<x.reduce(lo)) return null;
    }
    return {kind:"coplanar"};
  }
  const k=cross(a.n,b.n).findIndex(Boolean);
  assert(k>=0);
  const compare=(x:H,y:H)=>x.p[k]*y.d-y.p[k]*x.d;
  const sorted=(x:H[])=>x.sort((p,q)=>compare(p,q)<0n?-1:compare(p,q)>0n?1:0);
  const x=sorted(slice(a,sa)), y=sorted(slice(b,sb));
  const l=compare(x[0],y[0])>0n?x[0]:y[0];
  const r=compare(x.at(-1)!,y.at(-1)!)<0n?x.at(-1)!:y.at(-1)!;
  if (compare(l,r)>0n) return null;
  const kind=compare(l,r)<0n&&split(sa)&&split(sb)?"cross":"touch";
  const ends=[mm(l),mm(r)];
  return {kind,ends,lengthMm:Math.hypot(...ends[0].map((x,i)=>x-ends[1][i]))};
}
function topology(fs:F[]) {
  const edges=new Map<string,number[]>();
  for (const f of fs) f.v.forEach((p,i)=>{
    const a=p.join(), b=f.v[(i+1)%3].join(), key=a<b?a+":"+b:b+":"+a;
    const list=edges.get(key)??[];
    list.push(a<b?1:-1);
    edges.set(key,list);
  });
  return {edges:edges.size,bad:[...edges.values()].filter(v=>v.length!==2||v[0]+v[1]!==0).length};
}
// Strict half-ray parity. A ray through an edge, vertex or coincident plane
// is not a vote. Require two unambiguous agreeing directions.
function parity(p:V,fs:F[]) {
  const votes:boolean[]=[];
  directions: for (const dir of [[1n,0n,0n],[0n,1n,0n],[0n,0n,1n],[11n,17n,23n],[31n,-7n,13n]] as V[]) {
    let hits=0;
    for (const f of fs) {
      if (axes.some(i=>dir[i]>=0n&&p[i]>f.max[i]||dir[i]<=0n&&p[i]<f.min[i])) continue;
      const den=dot(dir,f.n), num=-signed(f,p);
      if (!den) { if (!num) continue directions; continue; }
      if (num*den<0n) continue;
      const sides=f.v.map((v,i)=>dot(dir,cross(sub(v,p),sub(f.v[(i+1)%3],p))));
      if (split(sides)) continue;
      if (!num||sides.includes(0n)) continue directions;
      hits++;
    }
    votes.push(hits%2===1);
    if (votes.length===2) return votes[0]===votes[1]?votes[0]:null;
  }
  return null;
}
const P=point;
function controls() {
  const a=face([P(-1,-1,0),P(1,-1,0),P(0,1,0)]);
  const b=face([P(-3,0,-1),P(3,0,-1),P(0,0,1)]);
  assert.equal(intersect(a,b)?.kind,"cross");
  assert.equal(intersect(face(b.v.slice().reverse()),a)?.lengthMm,1000);
  const moved=(f:F)=>face(f.v.map(([x,y,z])=>[z+BigInt(S),x-y,x+y] as V));
  assert.equal(intersect(moved(a),moved(b))?.kind,"cross");
  assert.equal(intersect(a,face([P(0,0,0),P(0,1,1),P(1,0,1)]))?.kind,"touch");
  assert.equal(intersect(a,a)?.kind,"coplanar");
  assert.equal(intersect(a,face([P(1,1,-1),P(1,1,1),P(.75,.8,1)])),null);
  assert.throws(()=>face([P(0,0,0),P(1,0,0),P(2,0,0)]),/degenerate/);
  const box=(r:number)=>{
    const g=new T.BoxGeometry(2*r,2*r,2*r),pos=g.getAttribute("position");
    return faces(g,i=>P(pos.getX(i),pos.getY(i),pos.getZ(i)));
  };
  const shell=[...box(2),...box(1).map(f=>face(f.v.slice().reverse()))];
  assert.equal(topology(shell).bad,0);
  assert(topology(shell.slice(1)).bad>0 && topology([...shell,shell[0]]).bad>0);
  assert.equal(parity(P(1.5,.25,.125),shell),true);
  assert.equal(parity(P(0,.25,.125),shell),false);
  assert.equal(parity(P(3,.25,.125),shell),false);
  const through=face([P(-5,.25,.125),P(5,.25,.125),P(0,5,.125)]);
  assert(through.v.every(p=>parity(p,shell)===false));
  assert(shell.some(f=>intersect(through,f)?.kind==="cross"));
  console.log("PASS controls: strict cross, reversed length, tangent, coplanar, overlapping-box miss, degenerate rejection, closed/open/nonmanifold, material/hollow/outside, pierced with corners clear");
}
function faces(g:T.BufferGeometry,get:(i:number)=>V,include=(ids:number[])=>true) {
  const count=g.index?.count??g.getAttribute("position").count;
  assert(count>0 && count%3===0);
  const fs:F[]=[];
  for(let i=0;i<count;i+=3) {
    const ids=axes.map(k=>g.index?.getX(i+k)??i+k);
    if(include(ids)) fs.push(face(ids.map(get),ids,i/3));
  }
  return fs;
}
controls();
const {config}=await import("../../src/core/config");
const {emptyWorld}=await import("../../src/core/world");
const {setTable}=await import("../../src/scenes/table/setup");
const {TABLE}=await import("../../src/scenes/table/layout");
const {salSipGlassPose}=await import("../../src/scenes/table/glass");
const {parseGlb}=await import("../../src/scenes/sal/built/testing");
const {joinHeld,menFile}=await import("../../src/scenes/men/holds.tool");
const hash=(file:string)=>createHash("sha256").update(readFileSync(file)).digest("hex");
const file="public/models/table/table_props.rough.glb";
const body=hash(menFile("Vince","body","rough")),props=hash(file);
assert.equal(body,"968dadd0f8a57101db1a9c90291b3c24121e2c27530958b3ba929958c6cd67dd");
assert.equal(props,"7aae4ee2e19fb736800d274b4f8a64b8e95cb0f587bc06f0d062954bb9e66a82");
const name="vince.action.sip.1", step=19, tick=76;
const row=JSON.parse(readFileSync("src/scenes/vince/built/glass.json","utf8")).performances[name];
assert(row.grab===12 && row.back===39 && row.grab<step && step<row.back);
const world=emptyWorld(config,2);
setTable(world.things);
const rest=world.things.list.find(t=>t.id==="glass.Vince");
assert(rest && rest.kind==="glass");
const man=await joinHeld("Vince","rough",false);
assert(!man.head);
const hold=():Pose=>({
  p:man.body.holds.R.getWorldPosition(new T.Vector3()).toArray() as Pose["p"],
  q:man.body.holds.R.getWorldQuaternion(new T.Quaternion()).toArray() as Pose["q"]
});
man.pose(name,row.grab);
man.root.updateMatrixWorld(true);
const grab=hold();
const {drawn}=man.drawAt(world as never,tick,{play:{name,step}}) as {drawn:{name:string,step:number}};
man.root.updateMatrixWorld(true);
assert(drawn.name===name && drawn.step===step);
const now=hold(), pose=salSipGlassPose(now,grab,{p:rest.p,q:rest.q},TABLE.feltY);
const inv=new T.Matrix4().compose(new T.Vector3(...pose.p),new T.Quaternion(...pose.q),new T.Vector3(1,1,1)).invert();
console.log(JSON.stringify({body,props,name,step,tick,row,grab,now,pose}));
const glb=await parseGlb(file), nodes:T.Mesh[]=[];
glb.scene.traverse(o=>{if((o as T.Mesh).isMesh&&o.name.replaceAll(".","")==="tablethingwhiskey-glass") nodes.push(o as T.Mesh);});
assert.equal(nodes.length,1);
const g=nodes[0].geometry, at=g.getAttribute("position");
const wall=faces(g,i=>P(at.getX(i),at.getY(i),at.getZ(i)));
const topo=topology(wall);
console.log(JSON.stringify({node:nodes[0].name,positions:at.count,wall:wall.length,topo}));
const hand:F[]=[], seam:F[]=[], points:V[]=[];
man.root.traverse(o=>{
  const m=o as T.SkinnedMesh;
  if(!m.isSkinnedMesh) return;
  const w=m.geometry.getAttribute("skinWeight"),idx=m.geometry.getAttribute("skinIndex");
  const owned=new Set<number>(), cache=new Map<number,V>();
  const get=(i:number)=>{
    if(!cache.has(i)){
      const p=m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      cache.set(i,P(p.x,p.y,p.z));
    }
    return cache.get(i)!;
  };
  for(let i=0;i<w.count;i++){
    let k=0;
    for(let j=1;j<4;j++) if(w.getComponent(i,j)>w.getComponent(i,k)) k=j;
    if(/^(hand|thumb_\d|index_\d|middle_\d|ring_\d|little_\d|pinky_\d)_R$/.test(m.skeleton.bones[idx.getComponent(i,k)].name)){
      owned.add(i);points.push(get(i));
    }
  }
  if(!owned.size) return;
  console.log(JSON.stringify({mesh:m.name,owned:owned.size}));
  for(const f of faces(m.geometry,get,ids=>ids.some(i=>owned.has(i)))) (f.ids.every(i=>owned.has(i))?hand:seam).push(f);
});
assert(points.length===722 && hand.length===994);
const prior=hand.find(f=>f.ids.slice().sort().join()==="4270,4272,4273");
assert(prior);
function measure(fs:F[]) {
  const hits=[];
  for(const h of fs) for(const t of wall) {
    const hit=intersect(h,t);
    if(hit) hits.push({hand:h.id,vertices:h.ids,glass:t.id,glassVertices:t.ids,...hit});
  }
  hits.sort((a,b)=>(b.lengthMm??0)-(a.lengthMm??0));
  return {faces:fs.length,pairs:fs.length*wall.length,cross:hits.filter(h=>h.kind==="cross").length,
    unresolved:hits.filter(h=>h.kind!=="cross").length,witnesses:hits.slice(0,8)};
}
const core=measure(hand),boundary=measure(seam);
const states=topo.bad?[]:points.map(p=>parity(p,wall));
const inside=states.filter(x=>x===true).length, unknown=points.length-states.filter(x=>x!==null).length;
const result=core.cross||boundary.cross||inside?"INTERSECTION":topo.bad||unknown||core.unresolved||boundary.unresolved?"INDETERMINATE":"NO_INTERSECTION_IN_SAMPLE";
console.log(JSON.stringify({frame:"glass local mm",points:points.length,inside,unknown,prior:measure([prior]),core,boundary,result},null,2));
man.dispose();
if(result!=="NO_INTERSECTION_IN_SAMPLE") process.exitCode=1;
