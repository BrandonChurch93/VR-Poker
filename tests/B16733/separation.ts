// Geometry arithmetic from B16713 skin.test.ts (470808f7c6f03beccea596f7e36baf64c30404c7), with both witnesses.
import * as T from "three";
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
  const original=dart.slice(), root=tree(dart), box=new T.Box3();
  let best=Infinity, witness=-1, prop=-1;
  const visit=(t:T.Triangle,i:number,n:Node)=>{
    if(lower(n.box,box)>=best) return;
    if(n.kids) {
      const [a,b]=n.kids;
      const first=lower(a.box,box)<lower(b.box,box);
      visit(t,i,first?a:b); visit(t,i,first?b:a);
    }
    if(n.faces) for(const f of n.faces){
      const d=distance(t,f);
      if(d<best) {best=d;witness=i;prop=original.indexOf(f);}
    }
  };
  for(let i=0;i<hand.length && best>0;i++){
    const f=hand[i];
    box.makeEmpty().expandByPoint(f.a).expandByPoint(f.b).expandByPoint(f.c);
    visit(f,i,root);
  }
  if(!Number.isFinite(best)) throw Error("no witness");
  return {mm:Math.sqrt(best)*1000,witness,prop};
}


type Mesh = {verts:[string,number,number,number][],faces:number[][]};
function triangles(m:Mesh){
  const points=m.verts.map(([,x,y,z])=>new V(x,y,z));
  return m.faces.map(([a,b,c],i)=>({i,t:new T.Triangle(points[a],points[b],points[c]),
    labels:[a,b,c].map(j=>m.verts[j][0])})).filter(r=>r.t.getArea()>0);
}
export function measure(m:{hand:Mesh,dart:Mesh}){
  const h=triangles(m.hand),d=triangles(m.dart);
  const subset=(re:RegExp)=>{
    const f=h.filter(r=>r.labels.every(l=>re.test(l)));
    if(!f.length||!d.length)return {count:f.length,mm:null};
    const {mm,witness,prop}=gap(f.map(r=>r.t),d.map(r=>r.t));
    return {count:f.length,mm,handFace:f[witness].i,dartFace:d[prop].i,labels:f[witness].labels};
  };
  return {dartFaces:d.length,whole:subset(/./),index:subset(/^index_\d_R$/),thumb:subset(/^thumb_\d_R$/)};
}
