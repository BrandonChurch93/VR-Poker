// Extra B14760 comparison window. Body and scene are loaded only after replay.
import { strict as assert } from "node:assert";
import { Quaternion, SkinnedMesh, Vector3 } from "three";
import { config } from "../../src/core/config";
import type { Thing, World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { replay } from "./replay";

const {night}=await replay();
const worlds:World[]=[];
while(night.engine.world.tick<6340){
  night.engine.step(1);
  if(night.engine.world.tick>=6277) worlds.push(structuredClone(night.engine.world));
}
function skin(man:BuiltSal,side:string){
  const vertices:{mesh:SkinnedMesh;i:number;point:Vector3}[]=[];
  man.root.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return;
    const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
    const keep=mesh.skeleton.bones.map(b=>/^(hand|(?:thumb|index|middle|ring|little)_[123])_[LR]$/.test(b.name)&&b.name.endsWith(side));
    for(let i=0;i<position.count;i++){
      let sum=0;
      for(let j=0;j<4;j++)if(keep[skinIndex.getComponent(i,j)])sum+=skinWeight.getComponent(i,j);
      if(sum>=0.25) vertices.push({mesh,i,point:new Vector3()});
    }
  });
  assert(vertices.length);
  const wrist=man.root.getObjectByName("hand_"+side)!;
  const elbow=man.root.getObjectByName("forearm_"+side)!;
  const last=new Vector3(),joint=new Vector3(),v=new Vector3();
  return (w:World)=>{
    const wp=wrist.getWorldPosition(new Vector3()),ep=elbow.getWorldPosition(new Vector3());
    const move=last.distanceTo(wp),flex=joint.distanceTo(ep);
    last.copy(wp);joint.copy(ep);
    let step=0,felt=Infinity,rail=Infinity;
    for(const {mesh,i,point} of vertices){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      step=Math.max(step,point.distanceTo(v));
      point.copy(v);
      const r=Math.hypot(v.x,v.z);
      if(r<=TABLE.feltRadius)felt=Math.min(felt,v.y-TABLE.feltY);
      else if(r<=TABLE.radius)rail=Math.min(rail,v.y-TABLE.feltY-TABLE.railRise);
    }
    // Signed distance to nominal oriented solids; not visible mesh claims.
    // Skip distant solids using actual radius of the sampled points.
    const reach=Math.max(...vertices.map(x=>x.point.distanceTo(wp)));
    const gap=(o:Thing,limit:number)=>{
      const c=new Vector3(...o.p),q=new Quaternion(...o.q).invert();
      const {shape,size:[x,y,z]}=kindOf(o.kind);
      if(wp.distanceTo(c)>reach+Math.hypot(x,y,z)/2+Math.max(limit,0))return Infinity;
      let best=Infinity;
      for(const {point} of vertices){
        v.copy(point).sub(c).applyQuaternion(q);
        const dy=Math.abs(v.y)-y/2;
        const dx=shape==="box"?Math.abs(v.x)-x/2:Math.hypot(v.x,v.z)-x/2;
        const dz=shape==="box"?Math.abs(v.z)-z/2:-Infinity;
        best=Math.min(best,Math.hypot(Math.max(0,dx),Math.max(0,dy),Math.max(0,dz))+Math.min(0,Math.max(dx,dy,dz)));
      }
      return best;
    };
    let glass=Infinity,stack=Infinity,bill=Infinity,other=Infinity,id="-",money="-";
    for(const o of w.things.list){
      if(o.where!=="table" && o.where!=="air")continue;
      if(o.id==="glass.Sal")glass=gap(o,Infinity);
      else if(o.kind==="stack"){
        const d=gap(o,stack);
        if(d<stack){stack=d;money=o.id;}
      }else if(o.kind==="bill")bill=Math.min(bill,gap(o,bill));
      else if(o.kind!=="quarters" && o.kind!=="roll"){
        const d=gap(o,other);
        if(d<other){other=d;id=o.id;}
      }
    }
    return {t:w.tick,side,step,move,flex,felt,rail,glass,stack,bill,other,id,money};
  };
}
const mm=(n:number)=>Number.isFinite(n)?+(1000*n).toFixed(3):"-";
for(const tier of ["rough","film"] as const){
  const man=await joinFromDisk(tier);
  seatSal(man,config);
  const both=["L","R"].map(side=>skin(man,side));
  const rows=worlds.flatMap(w=>{
    man.drawAt(w,w.tick);
    man.root.updateMatrixWorld(true);
    return both.map(fn=>fn(w));
  });
  console.log(tier,"tick side maxSkin wrist elbow felt rail glass stack bill other id money (mm; - means absent/outside projected footprint)");
  for(const r of rows)if(r.t>=6279 && (r.t<=6298 || r.step>0.06 || r.glass<0 || r.rail<0 || r.felt<0))
    console.log(r.t,r.side,...[r.step,r.move,r.flex,r.felt,r.rail,r.glass,r.stack,r.bill,r.other].map(mm),r.id,r.money);
  for(const [from,to] of [[6280,6295],[6296,6340]])for(const side of ["L","R"]){
    const part=rows.filter(r=>r.side===side && r.t>=from && r.t<=to);
    const stats=(["step","move","flex","felt","rail","glass","stack","bill","other"] as const).map(k=>{
      const high=["step","move","flex"].includes(k);
      const peak=part.reduce((a,b)=>(high?b[k]>a[k]:b[k]<a[k])?b:a);
      return k+"="+mm(peak[k])+"@"+peak.t;
    });
    console.log("bounds",tier,from,to,side,stats.join(" "),"negative stack ticks",part.filter(r=>r.stack<0).length);
  }
  man.dispose();
}
