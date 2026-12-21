// Standalone sensitivity measurement, not a registered test. All distances in m internally, mm in output.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, Quaternion, Triangle, Vector3 } from "three";
import { GROUPS, loadClay, type Clay } from "../../pipeline/look/bench/hands_tools/hold_fit";
import type { FiveFingers, Vec3 } from "../../src/core/world";
import { readGlb } from "../../src/faces/glb";
import { poseClayHand } from "../../src/hands/clay-pose";
import { gripFor } from "../../src/hands/grips";
import { qAxis, qMul } from "../../src/hands/math";

const mm=(x:number)=>+(1000*x).toFixed(5);
const oblique=2*Math.atan2(.0637673,.7042256); // B15196 measured right local rotation
const origin:Vec3=[.328,.88,.199];
const zero:Vec3=[0,0,0];
const point=new Vector3(),near=new Vector3(),a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3();
const signedCylinder=(radial:number,axial:number)=>
  Math.min(0,Math.max(radial,axial))+Math.hypot(Math.max(0,radial),Math.max(0,axial));

function bottle(tier:"rough"|"film"){
  const part=readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)))
    .parts.get("table.thing.whiskey-bottle")!;
  const faces:Triangle[]=[],bounds=new Box3();
  let maxRadius=0;
  for(const prim of part.primitives){
    const v=(i:number)=>new Vector3().fromArray(prim.positions,3*prim.indices[i]!);
    for(let i=0;i<prim.indices.length;i+=3){
      const t=new Triangle(v(i),v(i+1),v(i+2));
      assert(t.getArea()>0);
      faces.push(t);
      for(const p of [t.a,t.b,t.c]){
        bounds.expandByPoint(p);
        maxRadius=Math.max(maxRadius,Math.hypot(p.x,p.z));
      }
    }
  }
  // Euclidean nearest triangle; generalised winding distinguishes actual crossings from float.
  function signed(p:Vector3){
    const check=bounds.containsPoint(p);
    let d=Infinity,sum=0;
    for(const t of faces){
      d=Math.min(d,t.closestPointToPoint(p,near).distanceToSquared(p));
      if(!check)continue;
      a.subVectors(t.a,p).normalize();b.subVectors(t.b,p).normalize();c.subVectors(t.c,p).normalize();
      sum+=2*Math.atan2(a.dot(normal.crossVectors(b,c)),1+a.dot(b)+b.dot(c)+c.dot(a));
    }
    const w=Math.abs(sum/(4*Math.PI));
    assert(Number.isFinite(w)&&Math.abs(w-Math.round(w))<1e-5);
    return (w>.5?-1:1)*Math.sqrt(d);
  }
  return {maxRadius,bounds,signed};
}

function profile(clay:Clay,wall:ReturnType<typeof bottle>,tier:string){
  const side=clay.side,hand=side==="left"?1:-1;
  const grip=gripFor(side,{id:"whiskey_bottle",kind:"whiskey_bottle",p:origin,q:[0,0,0,1],
    radius:.046,halfHeight:.14,flat:false,where:"table"});
  const seat=new Vector3(...grip.thumbSeat);
  // Fixed opening derivative. No fit search, object transform, finger-bone edits or new grip acquisition.
  // Keep the little finger as a control; it was within depth in both B15218 tiers.
  const base=grip.curl,opened:FiveFingers=[base[0]-.02,base[1]-.02,base[2]-.02,base[3]-.02,base[4]];
  let worst=0;
  function check(name:string,p:Vec3,spin:number,curl:FiveFingers,around:number){
    poseClayHand(clay.rig,side,{p:zero,q:[0,0,0,1]},0,curl,around);
    clay.rig.root.updateMatrixWorld(true);clay.mesh.skeleton.update();
    const center=new Vector3(...p);
    const undo=new Quaternion(...qMul(grip.thingInHand.q,qAxis([0,1,0],spin))).invert();
    const mins=GROUPS.map(()=>Infinity);
    let seatGap=Infinity,felt=Infinity,glass=Infinity,envelope=Infinity,actor="",corner=0;
    for(let i=0;i<clay.index.length;i++){
      const group=clay.group[i]!,k=GROUPS.indexOf(group);
      clay.mesh.getVertexPosition(clay.index[i]!,point).applyMatrix4(clay.mesh.matrixWorld);
      if(group==="thumb pad")seatGap=Math.min(seatGap,point.distanceTo(seat));
      point.sub(center).applyQuaternion(undo);
      // Static home-centre control only. The table glass is the original disc proxy, not the rendered taper.
      felt=Math.min(felt,point.y+.14);
      glass=Math.min(glass,signedCylinder(Math.hypot(point.x+.09,point.z-.129)-.039,Math.abs(point.y+.0975)-.0425));
      const bound=signedCylinder(Math.hypot(point.x,point.z)-wall.maxRadius,Math.abs(point.y)-.14);
      if(bound<envelope){
        envelope=bound;actor=group;
        // With right-handed rotation about Y, the local XZ polar angle increases by spin.
        corner=Math.PI/4-Math.atan2(point.z,point.x);
        corner-=Math.round(corner/(Math.PI/2))*Math.PI/2;
      }
      if(!wall.bounds.containsPoint(point)&&wall.bounds.distanceToPoint(point)>=mins[k]!)continue;
      mins[k]=Math.min(mins[k]!,wall.signed(point));
    }
    assert(mins.every(Number.isFinite));
    console.log(JSON.stringify({side,tier,name,deg:+(spin*180/Math.PI).toFixed(5),
      signed:mins.map(mm),seat:mm(seatGap),felt:mm(felt),glass:mm(glass),envelope:mm(envelope),actor}));
    return corner;
  }
  console.log(JSON.stringify({side,tier,maxRadius:mm(wall.maxRadius),base,opened,p:grip.thingInHand.p}));
  // The initial and penultimate blend offsets were measured on the left at ticks 499 and 504.
  // The right values mirror them for geometry only. No right capture is implied.
  const cases:[string,Vec3,number][]=[
    ["first",[hand*.073,-.09037660869,-.0974904],0],
    ["blend",[hand*.073,-.06462820732,-.082369],0],
    ["flat",grip.thingInHand.p,0],
    ["default",grip.thingInHand.p,-hand*oblique],
    ["corner",grip.thingInHand.p,0]
  ];
  for(const [stage,p,angle] of cases){
    const spin=stage==="corner"?worst:angle;
    const corner=check(stage,p,spin,base,1);
    if(stage==="flat")worst=corner;
    check(stage+"-open",p,spin,opened,.96);
  }
}
console.log("Signed minima, negative inside, mm",GROUPS);
for(const tier of ["rough","film"] as const){
  const wall=bottle(tier);
  for(const side of ["left","right"] as const)profile(await loadClay(side,tier),wall,tier);
}
