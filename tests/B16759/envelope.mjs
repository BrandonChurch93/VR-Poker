// No game replay or joint changes. Supply the archived B16733 directory.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Vector3, Triangle, Matrix4 } from "three";

const evidence=process.argv[2];
const sha=b=>createHash("sha256").update(b).digest("hex");
const raw=readFileSync(join(evidence,"geometry.ndjson.gz"));
assert.equal(sha(raw),"5a124456b02a1caad6156f0ab5563d13aeaf97eb14f376134be20182c20d8afe");
const trail=readFileSync(join(evidence,"trail.json"));
assert.equal(sha(trail),"091149a30c6750de3260df0e429a03293ca0070707f7c1af25b239bcc360ae28");
const frames=new Map(gunzipSync(raw).toString().trim().split("\n").map(s=>{const r=JSON.parse(s);return [r.tick,r]}));
const rows=JSON.parse(trail);
const V=p=>new Vector3(...p);
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});

// Radius about thumb_1_R. A bone's local rotations cannot add more than
// its pivot-to-vertex distance plus the lengths of preceding links. For
// skin blends, sum the weighted bounds on the same vertex. A triangle
// with all three corners in this ball is contained in the ball.
async function rig(tier){
  const body=readFileSync("public/assets/men/vince-body."+tier+".glb");
  const {scene}=await new GLTFLoader().parseAsync(body.buffer.slice(body.byteOffset,body.byteOffset+body.length),"");
  scene.updateMatrixWorld(true);
  const base=scene.getObjectByName("thumb_1_R"),wrist=base.parent;
  assert.equal(wrist.name,"hand_R");
  const bones={},counts={}; let max=0,at=null,vertices=0;
  const dist=(a,b)=>a.getWorldPosition(new Vector3()).distanceTo(b.getWorldPosition(new Vector3()));
  const anchor=dist(base,wrist);
  scene.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    const g=m.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
    for(let i=0;i<si.count;i++){
      let k=0;
      for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
      const label=m.skeleton.bones[si.getComponent(i,k)].name;
      if(!/^thumb_[123]_R$/.test(label))continue;
      vertices++;
      const p=new Vector3().fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.bindMatrix);
      let sum=0,radius=0;
      for(let j=0;j<4;j++){
        const weight=sw.getComponent(i,j);
        if(!weight)continue;
        const bi=si.getComponent(i,j),bone=m.skeleton.bones[bi];
        counts[bone.name]=(counts[bone.name]??0)+1;
        const posed=p.clone().applyMatrix4(new Matrix4().multiplyMatrices(bone.matrixWorld,m.skeleton.boneInverses[bi]));
        let r=posed.distanceTo(bone.getWorldPosition(new Vector3()));
        let root=bone;
        while(root!==base&&root!==wrist){
          assert(root.parent?.isBone,root.name);
          const link=dist(root,root.parent);
          bones[root.name]=link*1000;
          r+=link;
          root=root.parent;
        }
        if(root===wrist)r+=anchor;
        assert(weight>=0);
        sum+=weight;
        radius+=weight*r;
      }
      assert(Math.abs(sum-1)<1e-5);
      if(radius>max){max=radius;at={mesh:m.name,i,label};}
    }
  });
  assert(vertices>0);
  return {tier,sha:sha(body),anchor:anchor*1000,bones,vertices,counts,max:max*1000,at};
}
const rigs=await Promise.all(["rough","film"].map(rig));
function nearest(p,dart){
  const verts=dart.verts.map(([,x,y,z])=>new Vector3(x,y,z));
  let min=Infinity,face;
  dart.faces.forEach(([a,b,c],i)=>{
    const t=new Triangle(verts[a],verts[b],verts[c]);
    if(!t.getArea())return;
    const d=t.closestPointToPoint(p,new Vector3()).distanceTo(p);
    if(d<min){min=d;face=i;}
  });
  assert(Number.isFinite(min));
  return {mm:min*1000,face};
}
const samples=[];
for(const r of rows){
  if(!(r.held||r.approach?.phase==="asked"||r.stuck?.fromTick===r.tick))continue;
  const hand=frames.get(r.tick),frame=frames.get(r.held?r.held.since-1:r.tick);
  assert.equal(frame.id,r.id);assert.deepEqual(frame.centre,hand.centre);
  const p=V(hand.bones.thumb_1_R),anchor=p.distanceTo(V(hand.bones.hand_R))*1000;
  const {mm,face}=nearest(p,frame.dart);
  const limits=rigs.map(g=>g.max*anchor/g.anchor);
  samples.push({id:r.id,tick:r.tick,phase:r.approach?.phase??"throw",dart:frame.tick,anchor,mm,face,
    limits,shortfall:mm-Math.max(...limits)});
}
assert.equal(samples.length,52);
console.log(JSON.stringify({rigs,samples},null,2));
