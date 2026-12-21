import assert from "node:assert/strict";
import { Quaternion, Vector3 as V } from "three";
import { THUMB_SIDE } from "../../src/hands/skeleton";
import { rad, up, type Hand, type Point, type Pose } from "./geometry";
import type { Rows } from "./solve";

// Bottle-local mm at the static place in layout.ts. This is a surrounding
// obstacle comparison, not a generated world or the moving B15218 table.
const cylinder = (r:number,h:number) => Math.hypot(Math.max(0,r),Math.max(0,h)) + Math.min(0,Math.max(r,h));
function box(x:number,y:number,z:number,hx:number,hy:number,hz:number,yaw:number) {
  const s = Math.sin(yaw*rad), c = Math.cos(yaw*rad);
  return (p:V) => {
    const a = Math.abs((p.x-x)*c-(p.z-z)*s)-hx, b = Math.abs(p.y-y)-hy, d = Math.abs((p.x-x)*s+(p.z-z)*c)-hz;
    return Math.hypot(Math.max(0,a),Math.max(0,b),Math.max(0,d)) + Math.min(0,Math.max(a,b,d));
  };
}
const nearby = {
  felt:(p:V)=>p.y+140,
  glass:(p:V)=>cylinder(Math.hypot(p.x+90,p.z-129)-39, Math.abs(p.y+97.5)-42.5),
  lighter:box(80,-105.3,65,34.2,34.7,6.5,17),
  leftPile:box(5.5,-116,-125,67,24,31.5,90),
  rightPile:box(79,-119,-115,67,21,31.5,93),
  die0:box(-240,-132,-41,8,8,8,-10),
  die1:box(-197,-132,-54,8,8,8,20),
};
const obstacles = Object.entries(nearby);
function normal(f:(p:V)=>number, p:V) {
  // Gradient of the obstacle only, no change to the stock pose.
  return new V().fromArray(["x","y","z"].map(key=>{
    const a=p.clone(),b=p.clone(), k=key as "x"|"y"|"z";
    a[k]+=.0001; b[k]-=.0001;
    return (f(a)-f(b))/.0002;
  })).normalize();
}
const round = (p:V) => cylinder(Math.hypot(p.x,p.z)-46,Math.abs(p.y)-140);
type Hit = { s:number; point:Point; local:V; n:V };

export function measure(h:Hand, pose:Pose, relative:number, quarter:number, rows?:Rows) {
  const angle = THUMB_SIDE(h.side)*(relative+quarter*90);
  const label = h.side + "/" + h.tier + "/" + angle;
  const q = h.rot.clone().multiply(new Quaternion().setFromAxisAngle(up,angle*rad));
  const undo = q.clone().invert(), p = new V();
  const limits = obstacles.map(()=>({ s:Infinity, point:null as Point|null, local:new V() }));
  const contacts = new Map<string,Hit>();
  let worst:Hit|undefined, root:Hit|undefined, clay = Infinity, skel = Infinity, seat = Infinity;
  let closest:Point|undefined;
  const proxyBySphere:number[] = [];
  function surrounds(v:Point, radius:number) {
    for (let j=0; j<obstacles.length; j++) {
      const s = obstacles[j]![1](p)-radius, best = limits[j]!;
      if (s < best.s) { best.s=s; best.point=v; best.local.copy(p); }
    }
  }
  for (const v of pose.points) {
    p.copy(v.p).sub(h.centre).applyQuaternion(undo);
    surrounds(v,0);
    if (v.group==="thumb pad" && v.p.distanceTo(h.seat)<seat) {
      seat=v.p.distanceTo(h.seat); closest=v;
    }
    const r = Math.hypot(p.x,p.z);
    const proxy = round(p);
    clay = Math.min(clay,proxy);
    if (rows && proxy<6)
      rows.restrict(v,normal(round,p).applyQuaternion(q),proxy,-3.5,label+"/round");
    // A point farther out cannot be inside, or supply the desired contact.
    if (r>h.wall.outer+10 || Math.abs(p.y)>150) continue;
    const {s,n} = h.wall.query(p);
    n.applyQuaternion(q);
    if (rows && s<6) rows.restrict(v,n,s,-3.5,label+"/wall");
    if (!worst || s<worst.s) worst={ s, point:v, local:p.clone(), n };
    if (v.group==="thumb root" && (!root || s<root.s)) root={ s, point:v, local:p.clone(), n };
    // Opposing contact requires a pad on the wrist side and fingers beyond
    // the axis, not a palm or web intersection on the same side.
    if (v.group==="palm" || v.group==="thumb root") continue;
    if (v.group==="thumb pad" ? v.p.z<=h.centre.z : v.p.z>=h.centre.z) continue;
    if (s<(contacts.get(v.group)?.s??Infinity))
      contacts.set(v.group,{ s, point:v, local:p.clone(), n });
  }
  for (const v of pose.spheres) {
    p.copy(v.p).sub(h.centre).applyQuaternion(undo);
    surrounds(v,v.radius);
    const s = round(p)-v.radius;
    proxyBySphere.push(s);
    skel = Math.min(skel,s);
    if (rows) rows.restrict(v,normal(round,p).applyQuaternion(q),s,s>=0 ? 0 : -3.5,label+"/sphere");
  }
  assert(worst && closest && Number.isFinite(seat+skel+clay));
  const signed = (v:Hit) => ({...h.wall.witness(v.local,v.s),group:v.point.group,vertex:v.point.i});
  const mesh = signed(worst);
  const pad = contacts.get("thumb pad");
  const fingers = [...contacts.entries()].filter(([name])=>name!=="thumb pad").sort((a,b)=>a[1].s-b[1].s);
  const tipSeat = Math.max(0,pose.thumb.distanceTo(h.seat)-1000*HAND_RADIUS);
  const gaps = Object.fromEntries([...contacts].map(([name,v])=>[name,v.s]));
  const environment = Object.fromEntries(obstacles.map(([name],j)=>[name,limits[j]!.s]));
  const errors:string[]=[];
  if (mesh.signedMm < -4) errors.push("mesh");
  if (clay < -4) errors.push("round clay");
  if (skel < -4) errors.push("skeleton");
  if (seat > 8 || tipSeat>8) errors.push("seat");
  if (!pad || pad.s>0) errors.push("pad");
  if (fingers.length<3 || fingers[2]![1].s>0) errors.push("opposition");
  if (rows) {
    if (pad) rows.restrict(pad.point,pad.n.clone().negate(),-pad.s,.25,label+"/pressure");
    for (const [,v] of fingers.slice(0,3))
      rows.restrict(v.point,v.n.clone().negate(),-v.s,.25,label+"/pressure");
    for (const v of [closest,pose.spheres.find(v=>v.group==="thumb pad" && v.radius===9.5)!]) {
      const d = v.p.clone().sub(h.seat);
      // Inscribed cube: sufficient linearized bound around the fixed seat.
      const limit = (v===closest ? 8 : 8+1000*HAND_RADIUS)/Math.sqrt(3);
      for (const dir of [new V(1,0,0),new V(0,1,0),new V(0,0,1)]) for (const sg of [1,-1])
        rows.restrict(v,dir.clone().multiplyScalar(sg),d.dot(dir)*sg,-limit,label+"/seat");
    }
    for (let j=0; j<limits.length; j++) {
      const best=limits[j]!, [name,f]=obstacles[j]!;
      if (best.s<8) rows.restrict(best.point!,normal(f,best.local).applyQuaternion(q),best.s,Math.min(0,best.s),label+"/"+name);
    }
  }
  // Independently confirm the controlling pad and third opposing contact.
  return { label, angle, mesh, thumbRoot:root && signed(root), thumbPad:pad && signed(pad),
    third:fingers[2] && signed(fingers[2][1]),
    clay, skel, seat, tipSeat, gaps, environment, errors, proxyBySphere, boneError:pose.boneError };
}
const HAND_RADIUS=.0095;
export type Reading = ReturnType<typeof measure>;
export function compare(a:Reading,b:Reading) {
  assert(a.label===b.label);
  const reasons = [...b.errors];
  for (const [name,s] of Object.entries(a.environment))
    if (b.environment[name]! < Math.min(0,s)) reasons.push(name);
  if (a.clay>=0 && b.clay<0) reasons.push("new round clay");
  if (a.proxyBySphere.some((s,i)=>s>=0 && b.proxyBySphere[i]!<0)) reasons.push("new skeleton penetration");
  return reasons;
}
