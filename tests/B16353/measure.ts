import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterAll, expect, vi } from "vitest";
import type { HandSide, Vec3, World } from "../../src/core/world";
import { builtHandPose, headLean } from "../../src/hands/built";
import { captureClayHandRest, disposeClayHandRig, HAND_PART, poseClayHand, type ClayHandRig } from "../../src/hands/clay-pose";
import { handPoints } from "../../src/hands/skeleton";
import { add, dist, dot, norm, qConj, rot, sub } from "../../src/hands/math";
import { kindOf } from "../../src/scenes/table/kinds";
import { buildShopKindMesh } from "../../src/shop/props3d";

const rigs=new Map<HandSide,ClayHandRig>();
async function load(side:HandSide){
  const previous=rigs.get(side);
  if(previous) return previous;
  if(typeof self==="undefined") vi.stubGlobal("self",globalThis);
  if(typeof createImageBitmap==="undefined") vi.stubGlobal("createImageBitmap",async()=>({width:1,height:1,close(){}}));
  const bytes=readFileSync((process.env.B16353_HANDS??"public/models/hands")+"/"+side+"-hand.rough.glb");
  const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer,"");
  const rig=captureClayHandRest(gltf.scene);
  rigs.set(side,rig);
  return rig;
}
afterAll(()=>{
  for(const rig of rigs.values()) disposeClayHandRig(rig);
  vi.unstubAllGlobals();
});

// The rendered +Z face and opposite end in held coordinates, with the
// same anchor as draw3d.buildThingModel. Neither uses the pickup yaw.
function metal(){
  const kind=kindOf("clippers"), model=buildShopKindMesh("clippers","clippers",kind,true)!;
  model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(model), s=kind.size[2]/(box.max.z-box.min.z);
  const offset=box.getCenter(new THREE.Vector3()).multiplyScalar(s);
  offset.y=box.min.y*s+kind.size[1]/2;
  const front:Vec3[]=[], base:Vec3[]=[];
  model.traverse(o=>{
    if(!(o instanceof THREE.Mesh))return;
    const pos=o.geometry.getAttribute("position");
    for(let i=0;i<pos.count;i++){
      const v=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      const list=Math.abs(v.z-box.max.z)<1e-6?front:Math.abs(v.z-box.min.z)<1e-6?base:null;
      if(list) list.push(v.multiplyScalar(s).sub(offset).toArray() as Vec3);
    }
  });
  return {front,base};
}
const ends=metal();
const middle=(p:Vec3[])=>new THREE.Box3().setFromPoints(p.map(v=>new THREE.Vector3(...v))).getCenter(new THREE.Vector3()).toArray() as Vec3;

export async function measure(w:Readonly<World>,side:HandSide,label:string){
  const t=w.things.list.find(o=>o.id===w.hands[side].holds)!;
  expect(t.kind).toBe("clippers");
  expect(t.heldBy).toBe(side);
  expect(w.hands[side].gripBlend).toBe(1);
  const hand=builtHandPose(w,side), rig=await load(side), lean=headLean(w);
  const {wrist,pinch,curl,around}=hand;
  poseClayHand(rig,side,lean?{...wrist,lean,withHead:true}:wrist,pinch,curl,around);
  rig.root.updateMatrixWorld(true);
  const palm=handPoints(side,wrist,pinch,curl,around).palmPoint;
  const forward=rot(wrist.q,[0,0,-1]);
  const axial=(v:Vec3)=>dot(forward,sub(v,palm));
  const place=(v:Vec3)=>add(t.p,rot(t.q,v));
  const face=ends.front.map(place), tail=ends.base.map(place);
  expect(face.length).toBeGreaterThanOrEqual(4);
  expect(tail.length).toBeGreaterThanOrEqual(4);
  const axis=norm(sub(middle(face),middle(tail)));
  const skin:number[]=[];
  const steel=new THREE.Box3().setFromPoints(ends.front.map(v=>new THREE.Vector3(...v)));
  steel.min.z-=.018*kindOf("clippers").size[2]/.103;
  let inSteel=0;
  rig.root.traverse(m=>{
    if(!(m instanceof THREE.SkinnedMesh)) return;
    const part=m.geometry.getAttribute("_part");
    if(!part) return;
    m.skeleton.update();
    const v=new THREE.Vector3();
    for(let i=0;i<part.count;i++) if(Math.round(part.getX(i))===HAND_PART.clay){
      const pt=m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).toArray() as Vec3;
      skin.push(axial(pt));
      if(steel.containsPoint(new THREE.Vector3(...rot(qConj(t.q),sub(pt,t.p))))) inSteel++;
    }
  });
  skin.sort((a,b)=>a-b);
  const f=face.map(axial), b=tail.map(axial);
  const center=skin[Math.floor(skin.length/2)]!;
  const projection=dot(axis,forward);
  console.log("geometry",JSON.stringify({label,side,tick:w.tick-1,palm,wrist,tool:[t.p,t.q],id:t.id,
    palmFromWrist:dist(palm,wrist.p),forward,axis,projection,face:[Math.min(...f),Math.max(...f)],
    handle:[Math.min(...b),Math.max(...b)],skin:[skin[0],center,skin.at(-1)],vertexCount:skin.length,inSteel}));
  expect(skin.length).toBeGreaterThan(0);
  // Sign only: no arbitrary degree or new clearance allowance. The whole
  // face should lead the palm and typical skin, not trail the handle.
  expect.soft(projection,label+" end to end").toBeGreaterThan(0);
  expect.soft(Math.min(...f),label+" palm / skin").toBeGreaterThan(Math.max(0,center));
  expect.soft(Math.min(...f),label+" handle").toBeGreaterThan(Math.max(...b));
  return axis;
}
