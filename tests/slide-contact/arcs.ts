// Extra B14760 comparison window. Body and scene are loaded only after replay.
import { strict as assert } from "node:assert";
import { BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, Quaternion, SkinnedMesh, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { config } from "../../src/core/config";
import type { Thing, World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk, parseGlb } from "../../src/scenes/sal/built/testing";
import { triangleDeepest } from "../../src/scenes/men/holds.tool";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { replay } from "./replay";

const {night}=await replay();
const worlds:World[]=[];
while(night.engine.world.tick<6340){
  night.engine.step(1);
  if(night.engine.world.tick>=6277) worlds.push(structuredClone(night.engine.world));
}
function skin(man:BuiltSal,side:string,glassMesh:BufferGeometry,stackMesh:BufferGeometry,tier:string){
  const vertices:{mesh:SkinnedMesh;i:number;point:Vector3}[]=[];
  const faces:number[]=[];
  man.root.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return;
    const {skinIndex,skinWeight,position}=mesh.geometry.attributes;
    const keep=mesh.skeleton.bones.map(b=>/^(hand|(?:thumb|index|middle|ring|little)_[123])_[LR]$/.test(b.name)&&b.name.endsWith(side));
    const indices=new Map<number,number>();
    for(let i=0;i<position.count;i++){
      let sum=0;
      for(let j=0;j<4;j++)if(keep[skinIndex.getComponent(i,j)])sum+=skinWeight.getComponent(i,j);
      if(sum>=0.25) indices.set(i,vertices.push({mesh,i,point:new Vector3()})-1);
    }
    const idx=mesh.geometry.index;
    for(let i=0;i<(idx?.count??position.count);i+=3){
      const tri=[i,i+1,i+2].map(j=>indices.get(idx?idx.getX(j):j));
      if(tri.every(k=>k!==undefined))faces.push(...tri as number[]);
    }
  });
  assert(vertices.length);
  const geom=new BufferGeometry().setAttribute("position",new Float32BufferAttribute(new Float32Array(vertices.length*3),3));
  geom.setIndex(faces);
  let bvh:MeshBVH|undefined;
  let old:Vector3[]|undefined,prior:Matrix4|undefined,dist=Infinity;
  const sweep=process.argv.includes("--sweep") && side==="L";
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
    if(w.tick>=6279 && (sweep || glass<0.04 || stack<0.02)){
      vertices.forEach(({point:p},i)=>geom.attributes.position.setXYZ(i,p.x,p.y,p.z));
      if(!bvh)bvh=new MeshBVH(geom);else bvh.refit();
      const matrix=(o:Thing)=>new Matrix4().compose(new Vector3(...o.p),new Quaternion(...o.q),new Vector3(1,1,1));
      if(sweep || glass<0.04){
        const g=w.things.list.find(x=>x.id==="glass.Sal")!;
        const pose=matrix(g);
        const surface=bvh.closestPointToGeometry(glassMesh,pose)!.distance;
        if(sweep){
          if(old && prior){
            assert(prior.equals(pose),"sweep requires static glass");
            const start=old,tree=bvh;
            let near=Math.min(dist,surface),at=dist<surface?0:1,lower=Infinity,count=0;
            // Every barycentric point moves by at most step per tick under
            // linear vertex interpolation. Nearest endpoint is <= half a span away.
            function check(a:number,b:number,da:number,db:number){
              const bound=Math.min(da,db)-step*(b-a)/2;
              if(bound>=near-0.00015 || b-a<=1/512){
                lower=Math.min(lower,bound);
                return;
              }
              const mid=(a+b)/2;
              vertices.forEach(({point},i)=>{
                v.lerpVectors(start[i],point,mid);
                geom.attributes.position.setXYZ(i,v.x,v.y,v.z);
              });
              tree.refit();
              const d=tree.closestPointToGeometry(glassMesh,pose)!.distance;
              count++;
              if(d<near){near=d;at=mid;}
              check(a,mid,da,d);check(mid,b,d,db);
            }
            if(Math.min(dist,surface)-step/2<0.01)check(0,1,dist,surface);
            else lower=Math.min(dist,surface)-step/2;
            console.log("sweep",tier,w.tick-1+at,"end",w.tick,"mm",mm(lower),mm(near),"probes",count);
            vertices.forEach(({point:p},i)=>geom.attributes.position.setXYZ(i,p.x,p.y,p.z));
            tree.refit();
          }
          old=vertices.map(({point})=>point.clone());prior=pose.clone();dist=surface;
        }
        if(glass<0.04){
        const inv=pose.invert();
        const local=vertices.map(({point})=>point.clone().applyMatrix4(inv).toArray());
        let deep=glass;
        const [x,y]=kindOf("glass").size;
        for(let i=0;i<faces.length;i+=3){
          const a=local[faces[i]],b=local[faces[i+1]],c=local[faces[i+2]];
          if([0,1,2].some(j=>Math.min(a[j],b[j],c[j])>(j===1?y:x)/2+Math.max(deep,0) ||
            Math.max(a[j],b[j],c[j])<-(j===1?y:x)/2-Math.max(deep,0)))continue;
          deep=Math.min(deep,triangleDeepest(a,b,c,x/2,y/2));
        }
        console.log("glass",w.tick,side,"mesh gap",mm(surface),"solid cylinder",mm(deep));
        }
      }
      if(stack<0.02){
        const hits:string[]=[];
        for(const o of w.things.list)if(o.kind==="stack" && o.where==="table" && gap(o,0.02)<0.02){
          if(bvh.intersectsGeometry(stackMesh,matrix(o)))hits.push(o.id);
        }
        console.log("stack intersections",w.tick,side,hits.join(",")||"none");
      }
    }
    return {t:w.tick,side,step,move,flex,felt,rail,glass,stack,bill,other,id,money};
  };
}
const mm=(n:number)=>Number.isFinite(n)?+(1000*n).toFixed(3):"-";
for(const tier of ["rough","film"] as const){
  const man=await joinFromDisk(tier);
  seatSal(man,config);
  const props=await parseGlb("public/models/table/table_props."+tier+".glb");
  const glass=props.scene.getObjectByName("tablethingwhiskey-glass") as Mesh;
  const stack=props.scene.getObjectByName("tablethingbanded-stack") as Mesh;
  console.log("measuring",tier);
  const both=["L","R"].map(side=>skin(man,side,glass.geometry,stack.geometry,tier));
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
