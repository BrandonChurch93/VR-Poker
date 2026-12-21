// Millimetres. One registered material contact per hand and face, same home
// transform in all 16 cells. No world, scripted input, search or rig edit.
import assert from "node:assert/strict";
import { Quaternion as Q, Vector3 as V } from "three";
import { loadClay, type Group } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { poseClayHand, CLAY_FINGERS } from "../../src/hands/clay-pose";
import { HAND, THUMB_SIDE, thumbChain, fingerChain } from "../../src/hands/skeleton";
import { skinPoints } from "../../src/hands/grips";
import type { HandSide, FiveFingers } from "../../src/core/world";
import { nearby, round, surface } from "./wall";

const worldCentre = new V(328,880,199), worldQ = new Q();
const up = new V(0,1,0), z = new V(0,0,1);
const rad = Math.PI/180;
const curls: FiveFingers = [.1235,.2185,.2375,.2185,.19475];
const tiers = ["rough","film"] as const, hands = ["left","right"] as const;
type Tier = typeof tiers[number];
type Point = { id:number; group:Group; v:V };
type Hit = { point:Point; s:number; local:V };
const output = (row:unknown) => console.log(JSON.stringify(row));
const vec = (v:readonly number[]) => new V(v[0],v[1],v[2]).multiplyScalar(1000);
const min = (prev:Hit|undefined, point:Point, local:V, s:number):Hit =>
  prev && prev.s<=s ? prev : {point,local,s};

async function clay(side:HandSide,tier:Tier) {
  const { rig, mesh, index, group } = await loadClay(side,tier);
  poseClayHand(rig,side,{p:[0,0,0],q:[0,0,0,1]},0,curls,1);
  rig.root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const skin:Point[] = index.map((id,j)=>({
    id, group:group[j]!, v:mesh.getVertexPosition(id,new V()).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000)
  }));
  const bones = [thumbChain(side,curls[0],1),...[1,2,3,4].map(i=>fingerChain(side,i,curls[i]!))];
  const errors = ["thumb",...CLAY_FINGERS].flatMap((name,f)=>
    (f ? ["phalanx-proximal","phalanx-intermediate","phalanx-distal","tip"] :
      ["metacarpal","phalanx-proximal","phalanx-distal","tip"]).map((part,j)=>{
      const v = rig.bones[name+"-"+part]!.getWorldPosition(new V()).multiplyScalar(1000);
      return v.distanceTo(vec(bones[f]![j]!));
    }));
  const boneError = Math.max(...errors);
  assert(boneError<.01 && skin.length>6000);
  const tip = vec(bones[0]![3]!);
  // Same wrist-space seat constructed by wrapGrip. Cylinder projection in
  // hand Y/Z, with thumb-side X left unchanged (far from either end).
  const seat = new V(0,tip.y+64,tip.z+82).setLength(46).add(new V(tip.x,-64,-82));
  assert(Math.abs(tip.x-THUMB_SIDE(side)*3)<140);
  const spheres = curls.flatMap((curl,f)=>skinPoints(side,f,curl,1).map((p,j)=>({
    name:f+":"+j, v:vec(p.at), r:p.skin*1000
  })));
  const palm = [
    {name:"wrist",v:new V(),r:1000*HAND.wristRadius},
    {name:"palm",v:vec(HAND.palmCollider),r:1000*HAND.palmRadius},
    ...bones.slice(1).map((chain,i)=>({name:"knuckle:"+i,v:vec(chain[0]!),r:1000*HAND.knuckleRadius})),
    ...(side==="left" ? HAND.watchColliders.map((a,i)=>({name:"watch:"+i,v:vec(a.at),r:a.r*1000})) : [])
  ];
  return {side,tier,skin,tip,seat,boneError,spheres,palm};
}

function measure(h:Awaited<ReturnType<typeof clay>>,wall:ReturnType<typeof surface>,face:number) {
  const sign=THUMB_SIDE(h.side), spin=sign*(-11.25+90*face);
  const gP=new V(sign*3,-64,-82);
  const gQ=new Q().setFromAxisAngle(z,-sign*Math.PI/2).multiply(new Q().setFromAxisAngle(up,spin*rad));
  const wQ=worldQ.clone().multiply(gQ.clone().invert());
  const wP=worldCentre.clone().sub(gP.clone().applyQuaternion(wQ));
  const world=(v:V)=>v.clone().applyQuaternion(wQ).add(wP);
  const inverseB=worldQ.clone().invert(), inverseG=gQ.clone().invert();
  let residual=world(gP).distanceTo(worldCentre);
  const local=(v:V)=>{
    const p=world(v).sub(worldCentre).applyQuaternion(inverseB);
    residual=Math.max(residual,p.distanceTo(v.clone().sub(gP).applyQuaternion(inverseG)));
    return p;
  };
  const qError=1-Math.abs(wQ.clone().multiply(gQ).dot(worldQ));
  assert(Math.abs(qError)<1e-12 && new V(sign,0,0).applyQuaternion(wQ).distanceTo(up)<1e-10);
  const seatLocal=local(h.seat);
  assert(Math.abs(Math.hypot(seatLocal.x,seatLocal.z)-46)<1e-8);
  const environment = Object.entries(nearby).map(([name,f])=>({name,f,minimum:Infinity,by:""}));
  const surroundings=(p:V,r:number,by:string)=>{
    for (const ob of environment) {
      const s=ob.f(p)-r;
      if (s<ob.minimum) {ob.minimum=s; ob.by=by;}
    }
  };
  const nearest = new Map<Group,Hit>();
  let mesh:Hit|undefined, root:Hit|undefined, clayRound=Infinity, seatDist=Infinity, seatId=-1;
  for (const pt of h.skin) {
    const p=local(pt.v);
    surroundings(p,0,"skin:"+pt.id);
    const s=wall.query(p).s;
    assert(Number.isFinite(s));
    clayRound=Math.min(clayRound,round(p));
    mesh=min(mesh,pt,p,s);
    if (pt.group==="thumb root") root=min(root,pt,p,s);
    const pad=pt.group==="thumb pad";
    if (pad && pt.v.distanceTo(h.seat)<seatDist) {seatDist=pt.v.distanceTo(h.seat);seatId=pt.id;}
    if (pt.group==="thumb root" || pt.group==="palm") continue;
    if (pad ? pt.v.z<=gP.z : pt.v.z>=gP.z) continue;
    nearest.set(pt.group,min(nearest.get(pt.group),pt,p,s));
  }
  const signed=(hit:Hit)=>({
    group:hit.point.group, id:hit.point.id, ...wall.witness(hit.local,hit.s)
  });
  const pad=nearest.get("thumb pad");
  const opp=[...nearest.values()].filter(hit=>hit.point.group!=="thumb pad").sort((a,b)=>a.s-b.s);
  assert(mesh && root && pad && opp.length===4);
  const skel=h.spheres.map(s=>{
    const p=local(s.v);
    surroundings(p,s.r,"bone:"+s.name);
    return {name:s.name,round:round(p)-s.r,wall:wall.query(p).s-s.r};
  });
  for (const b of h.palm) surroundings(local(b.v),b.r,b.name);
  const sphereRound=Math.min(...skel.map(p=>p.round));
  const sphereOnSquare=skel.reduce((a,b)=>a.wall<=b.wall?a:b);
  const tipGap=Math.max(0,h.tip.distanceTo(h.seat)-1000*HAND.tipRadius);
  const fails:string[]=[];
  if (mesh.s< -4) fails.push("mesh");
  if (clayRound< -4) fails.push("round clay");
  if (sphereRound<0) fails.push("skeletal proxy");
  if (sphereOnSquare.wall< -4) fails.push("skeletal vs wall");
  if (seatDist>8 || tipGap>8) fails.push("thumb seat");
  if (pad.s>0 || opp[2]!.s>0) fails.push("opposition");
  if ([pad,...opp.slice(0,3)].some(hit=>hit.local.y< -132 || hit.local.y>38)) fails.push("not on straight body");
  for (const ob of environment) if (!Number.isFinite(ob.minimum) || ob.minimum<0) fails.push(ob.name);
  assert(residual<1e-8 && Number.isFinite(seatDist+tipGap+clayRound+sphereRound+sphereOnSquare.wall));
  // A necessary static reach screen, not a pose or elbow solve. Both
  // shoulder positions from AG seat, no free vertical lean.
  const shoulder=new V(-sign*200,1040,900);
  const hDist=Math.hypot(wP.x-shoulder.x,wP.z-shoulder.z);
  const unleaned=wP.distanceTo(shoulder);
  const armAfterLean=Math.hypot(Math.max(0,hDist-350),wP.y-shoulder.y);
  const reach=armAfterLean<=540;
  const span=Math.acos(Math.max(-1,Math.min(1,z.clone().applyQuaternion(wQ).dot(shoulder.sub(wP).normalize()))))/rad;
  const row={side:h.side,tier:h.tier,face,spin,gP:gP.toArray(),gQ:gQ.toArray(),wP:wP.toArray(),wQ:wQ.toArray(),
    residual,qError,unleaned,armAfterLean,reach,shoulderLineDeg:span,
    vertices:h.skin.length,triangles:wall.triangles,boneError:h.boneError,mesh:signed(mesh),root:signed(root),
    pad:signed(pad),opposed:opp.map(signed),clayRound,sphereRound,sphereOnSquare,seatDist,seatId,tipGap,
    seatWrist:h.seat.toArray(),seatBottle:seatLocal.toArray(),environment:environment.map(({f,...d})=>d),fails};
  output(row);
  return row;
}

async function main() {
  assert(process.env.VRPOKER_REFERENCE_COPY && process.env.GIT_NO_LAZY_FETCH==="1");
  const rows:ReturnType<typeof measure>[]=[];
  output({kind:"start",centre:worldCentre.toArray(),q:worldQ.toArray(),curls,raise:70});
  for (const tier of tiers) {
    const wall=surface(tier);
    assert(wall.triangles===(tier==="rough"?768:1152));
    for (const side of hands) {
      const h=await clay(side,tier);
      for (let face=0;face<4;face++) rows.push(measure(h,wall,face));
    }
  }
  const bySide=hands.map(side=>({side,faces:[0,1,2,3].filter(face=>{
    const pair=rows.filter(r=>r.side===side && r.face===face);
    return pair.length===2 && pair.every(r=>r.reach && !r.fails.length);
  })}));
  const rejected=rows.filter(r=>r.fails.length).length;
  const ok=rows.length===16 && !rejected && bySide.every(b=>b.faces.length>0);
  output({kind:"end",count:rows.length,rejected,bySide,ok});
  if (!ok) process.exitCode=1;
}
main().catch(error=>{ console.error(error); process.exitCode=1; });
