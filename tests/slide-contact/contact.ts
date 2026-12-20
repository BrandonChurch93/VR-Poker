// Node 20: node --import tsx tests/slide-contact/contact.ts
// Does not register a hand giver in the running night: collect the worlds first.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Box3, BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, Quaternion, SkinnedMesh, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { config } from "../../src/core/config";
import type { Thing, World } from "../../src/core/world";
import { seatSal, type BuiltSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { buildShopKindMesh } from "../../src/shop/props3d";
import { replay } from "./replay";

const { night, timing } = await replay();
console.log(timing.said);
const frames = new Map<number,World>();
const keys = [5325,5326,5388,5395,5396,5404,5405,6209,6210,6240,6271,6272,6273,
  ...Array.from({length:13},(_,i)=>6278+i)];
while (night.engine.world.tick < 6300) {
  night.engine.step(1);
  const w = night.engine.world;
  if ((w.tick >= 5320 && w.tick <= 5410) || w.tick >= 6204) frames.set(w.tick,structuredClone(w));
}

// Match buildThingModel in shop/draw3d: X is the longest axis for both models,
// bottom aligned to the nominal half-height. Neither object turns in this take.
function prop(kind: "quarters"|"ball", rough: boolean) {
  const row = kindOf(kind);
  const model = buildShopKindMesh(kind,kind,row,rough);
  const box = new Box3().setFromObject(model);
  const k = row.size[0]/box.getSize(new Vector3()).x;
  const center = box.getCenter(new Vector3()).multiplyScalar(k);
  center.y = box.min.y*k+row.size[1]/2;
  const coords: number[] = [];
  model.traverse(o => {
    if (!(o instanceof Mesh)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const p = g.attributes.position;
    for (let i=0;i<p.count;i++) coords.push(...new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).multiplyScalar(k).sub(center).toArray());
  });
  const geo = new BufferGeometry().setAttribute("position",new Float32BufferAttribute(coords,3));
  geo.computeBoundingBox();
  console.log(kind, "triangles", coords.length/9, "size mm",geo.boundingBox!.getSize(new Vector3()).multiplyScalar(1000).toArray());
  return { geo, bottom: geo.boundingBox!.min.y };
}

// Retain triangles wholly weighted to the palm and fingers (>=25% total at
// each vertex), with their actual deformed vertex positions each frame.
function hand(man: BuiltSal, side: string) {
  const vertices: {m:SkinnedMesh; i:number}[] = [];
  const faces: number[] = [];
  man.root.traverse(m => {
    if (!(m instanceof SkinnedMesh)) return;
    const {skinIndex,skinWeight,position} = m.geometry.attributes;
    const map = new Map<number,number>();
    for (let i=0;i<position.count;i++) {
      let sum = 0;
      for(let j=0;j<4;j++) {
        const name = m.skeleton.bones[skinIndex.getComponent(i,j)].name;
        if (/^(hand|(?:thumb|index|middle|ring|little)_[123])_[LR]$/.test(name) && name.endsWith(side)) sum+=skinWeight.getComponent(i,j);
      }
      if(sum>=0.25) map.set(i,vertices.push({m,i})-1);
    }
    const idx = m.geometry.index;
    for(let i=0;i<(idx?.count ?? position.count);i+=3) {
      const tri = [i,i+1,i+2].map(n => map.get(idx ? idx.getX(n) : n));
      if (tri.every(n => n !== undefined)) faces.push(...tri as number[]);
    }
  });
  assert(faces.length);
  console.log(side,vertices.length,"vertices",faces.length/3,"triangles");
  const geom = new BufferGeometry().setAttribute("position",new Float32BufferAttribute(new Float32Array(vertices.length*3),3));
  geom.setIndex(faces);
  const pts = vertices.map(() => new Vector3());
  let bvh: MeshBVH | undefined;
  return () => {
    let jump=0, dip=0;
    for(let j=0;j<vertices.length;j++) {
      const {m,i} = vertices[j];
      const v = m.getVertexPosition(i,new Vector3()).applyMatrix4(m.matrixWorld);
      jump=Math.max(jump,pts[j].distanceTo(v));
      if (Math.hypot(v.x,v.z)<=TABLE.feltRadius) dip=Math.max(dip,TABLE.feltY-v.y);
      pts[j].copy(v);
      geom.attributes.position.setXYZ(j,v.x,v.y,v.z);
    }
    if (!bvh) bvh=new MeshBVH(geom); else bvh.refit();
    return {jump,dip,pts,bvh};
  };
}

// Smooth enclosing primitives; negative values are vertex intrusion
// estimates only. Surface separation is independently triangle-to-triangle.
function envelope(p: Vector3, o: Thing) {
  const [x,y,z] = p.clone().sub(new Vector3(...o.p)).toArray();
  if (o.kind==="ball") return Math.hypot(x,y,z)-0.03;
  const dx=Math.abs(x)-0.035, dr=Math.hypot(y,z)-0.01215;
  return Math.min(Math.max(dx,dr),0)+Math.hypot(Math.max(0,dx),Math.max(0,dr));
}
function moneyGap(pts:Vector3[], money:Thing[]) {
  let best=Infinity, id="";
  const p = new Vector3();
  for(const o of money) {
    const c = new Vector3(...o.p), q=new Quaternion(...o.q).invert();
    const [x,y,z]=kindOf(o.kind).size;
    if (c.distanceTo(pts[0])>best+0.35) continue;
    for(const v of pts) {
      p.copy(v).sub(c).applyQuaternion(q);
      const d=Math.max(Math.abs(p.x)-x/2,Math.abs(p.y)-y/2,Math.abs(p.z)-z/2);
      if (d<best) { best=d; id=o.id; }
    }
  }
  return {best,id};
}
const mm=(x:number) => +(x*1000).toFixed(3);
for (const tier of ["rough","film"] as const) {
  console.log(tier);
  const man=await joinFromDisk(tier);
  seatSal(man,config);
  const left=hand(man,"L"), right=hand(man,"R");
  const ball=prop("ball",tier==="rough"), quarters=prop("quarters",tier==="rough");
  const saved=new Map<number,{hash:string;pts:Vector3[]}>();
  const wrists=["hand_L","hand_R"].map(name=>man.root.getObjectByName(name)!);
  const sample=(w:World) => {
    const shown=man.drawAt(w,w.tick);
    man.root.updateMatrixWorld(true);
    const l=left(), r=right();
    const hash=createHash("sha256").update(JSON.stringify([...l.pts,...r.pts])).digest("hex");
    return {l,r,hash,shown};
  };
  for (const [uid,start,end] of [["bought.6",5325,5404],["bought.7",6209,6288]] as const) {
    console.log("tick gap envelope bottom leftStep rightStep leftDip rightDip moneyL moneyR (mm)");
    const mesh=uid==="bought.6"?ball:quarters;
    const rows:Record<"t"|"gap"|"env"|"bottom"|"l"|"r"|"ld"|"rd"|"ml"|"mr",number>[]=[];
    let previous:Vector3[]=[];
    for (let t=start-5;t<=end+2;t++) {
      const w=frames.get(t)!;
      const {l,r,hash,shown}=sample(w);
      if(keys.includes(t)) saved.set(t,{hash,pts:[...l.pts,...r.pts].map(v=>v.clone())});
      const now=wrists.map(o=>o.getWorldPosition(new Vector3()));
      if(keys.includes(t)) {
        const s=w.men.Sal;
        console.log("wrist",t,now.map((p,i)=>[mm(p.distanceTo(previous[i])),...p.toArray().map(mm)]).flat().join(" "),
          s.action,s.before?.action,s.cutOf?.action,w.shop.takeOff?.thing,shown.now.name,shown.now.step,shown.order.join("/"));
      }
      previous=now;
      const o=w.things.list.find(x=>x.id===uid);
      const bills=w.things.list.filter(x=>["stack","bill","roll"].includes(x.kind) && x.where!=="away");
      const ml=moneyGap(l.pts,bills), mr=moneyGap(r.pts,bills);
      if(o) assert.deepEqual(o.q,[0,0,0,1]);
      const gap=o?l.bvh.closestPointToGeometry(mesh.geo,new Matrix4().makeTranslation(...o.p))!.distance:NaN;
      const env=o?Math.min(...l.pts.map(v=>envelope(v,o))):NaN;
      const bottom=o?o.p[1]+mesh.bottom-TABLE.feltY:NaN;
      if (t>start-5) rows.push({t,gap,env,bottom,l:l.jump,r:r.jump,ld:l.dip,rd:r.dip,ml:ml.best,mr:mr.best});
      if (keys.includes(t) || t>=start+63 || t===start-1 || t===start+2 || t===start+32)
        console.log(t,...[gap,env,bottom,l.jump,r.jump,l.dip,r.dip,ml.best,mr.best].map(mm),ml.id,mr.id);
    }
    for (const [name,from,to] of [["approach",start-4,start],["carry",start+1,start+63],["push",start+64,start+70],["tail",start+71,end+1]] as const) {
      const part=rows.filter(x=>x.t>=from && x.t<=to);
      const stats=["gap","env","bottom","l","r","ld","rd","ml","mr"].map(key=>{
        const k=key as keyof typeof rows[number];
        const sorted=[...part].sort((a,b)=>a[k]-b[k]);
        const lo=sorted[0], hi=sorted[sorted.length-1];
        return key+"="+mm(lo[k])+"@"+lo.t+".."+mm(hi[k])+"@"+hi.t;
      });
      console.log(uid,name,stats.join(" "),"intersections",part.filter(x=>x.gap<1e-7).length,"of",part.length);
    }
  }
  let exact=0;
  for(const [t,{hash,pts}] of [...saved].reverse()) {
    const {hash:seek,l,r}=sample(frames.get(t)!);
    if(seek===hash) ++exact;
    else console.log("reverse discrepancy mm",tier,t,1000*Math.max(...[...l.pts,...r.pts].map((p,i)=>p.distanceTo(pts[i]))));
  }
  console.log("exact reverse seeks",exact,"of",saved.size);
  man.dispose();
}
