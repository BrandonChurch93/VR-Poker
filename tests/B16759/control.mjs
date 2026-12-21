// B16759. A geometric feasibility study only. Neither imports nor starts the game.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {Vector3, Quaternion, Triangle} from "three";
import {gap} from "./gap.mjs";
const read=(name,sha)=>{
  const bytes=readFileSync(join(process.argv[2],name));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
  return bytes;
};
const samples=JSON.parse(readFileSync(new URL("./envelope.json",import.meta.url))).samples;
const raw=read("geometry.ndjson.gz","5a124456b02a1caad6156f0ab5563d13aeaf97eb14f376134be20182c20d8afe");
const frames=new Map(gunzipSync(raw).toString().trim().split("\n").map(s=>{const r=JSON.parse(s);return [r.tick,r]}));
const v=p=>new Vector3(...p), sub=(a,b)=>a.clone().sub(b), add=(a,b)=>a.clone().add(b);
const deg=Math.PI/180;
const swing=(a,b)=>new Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
const roll=(a,angle)=>new Quaternion().setFromAxisAngle(a.clone().normalize(),angle);
const nearest=(t,p)=>t.closestPointToPoint(p,new Vector3());
const surface=(faces,points)=>faces.map(([a,b,c])=>new Triangle(points[a],points[b],points[c])).filter(t=>t.getArea()>0);
const positions=mesh=>mesh.verts.map(([,x,y,z])=>new Vector3(x,y,z));
const around=(p,c,q)=>add(c,sub(p,c).applyQuaternion(q));
const fixed=(n)=>Number(n.toFixed(6));
const results=[],stats={};
// If an end pad point reaches a triangle, the terminal pivot lies in both
// the base's 82 mm ball and every halfspace n.X >= min(n.triangle) - pad.
// Upper bound distance from that cap to the index knuckle, for any
// possible thumb rotations, not just the constructed poses.
function capBound(B,I,dart){
  const R=.08201,pad=.03138; // outward rounded in metres
  const i=sub(I,B),u=i.clone().normalize();
  let limit=0;
  for(const t of dart){
    const p=[t.a,t.b,t.c].map(a=>sub(a,B));
    const normals=[u,...p.map(a=>a.clone().normalize()),sub(nearest(t,B),B).normalize()];
    // Finer samples improve the upper bound; no samples exclude a feasible point.
    for(const a of normals.slice(1))for(let k=1;k<8;k++)normals.push(a.clone().lerp(u,k/8).normalize());
    let bound=Infinity;
    for(const n of normals){
      const h=Math.min(...p.map(x=>x.dot(n)))-pad;
      if(h>R){bound=0;break;}
      const z=i.dot(n),rad=Math.sqrt(Math.max(0,i.lengthSq()-z*z));
      const far=h<=-R*z/i.length()?R+i.length():Math.hypot(h-z,Math.sqrt(Math.max(0,R*R-h*h))+rad);
      bound=Math.min(bound,far);
    }
    limit=Math.max(limit,bound);
  }
  return 1000*limit;
}
// Elbow of two fixed-length links, with an azimuthal control.
function elbow(b,p,a,c,guide,az){
  const u=sub(p,b),d=u.length();
  if(d>a+c||d<Math.abs(a-c)||d<1e-9)return null;
  u.normalize();
  const h=(a*a+d*d-c*c)/(2*d);
  const n=guide.clone().addScaledVector(u,-guide.dot(u)).normalize().applyQuaternion(roll(u,az));
  if(n.lengthSq()<.99)return null;
  return b.clone().addScaledVector(u,h).addScaledVector(n,Math.sqrt(Math.max(0,a*a-h*h)));
}
const pred=(mesh,re)=>mesh.faces.filter(f=>f.every(i=>re.test(mesh.verts[i][0])));
const controls=[0,5,10,15];
for(const s of samples){
  const f=frames.get(s.tick),dartFrame=frames.get(s.dart),hand=f.hand;
  assert.equal(dartFrame.id,f.id);assert.deepEqual(f.centre,dartFrame.centre);
  const dart=surface(dartFrame.dart.faces,positions(dartFrame.dart));
  const points=positions(hand);
  const bones=Object.fromEntries(Object.entries(f.bones).map(([k,x])=>[k,v(x)]));
  const {hand_R:W,thumb_1_R:B,thumb_2_R:C,thumb_3_R:D,index_1_R:I,index_2_R:J,index_3_R:K}=bones;
  const target=v(f.centre);
  const tf=pred(hand,/^thumb_/),ix=pred(hand,/^index_/),other=pred(hand,/^(middle|ring|little|pinky)_/);
  const thumb=surface(tf,points),index=surface(ix,points);
  const tip=points.filter((p,i)=>hand.verts[i][0]==="thumb_3_R").sort((a,b)=>b.distanceTo(D)-a.distanceTo(D))[0];
  const lr=B.distanceTo(C),ls=C.distanceTo(D),lt=tip.distanceTo(D);
  assert(lr+ls<.08201&&lt<.03138);
  const out={tick:s.tick,phase:s.phase,base:{thumb:gap(thumb,dart).mm,index:gap(index,dart).mm,
    mutual:gap(thumb,index).mm},capMm:capBound(B,I,dart),cases:[]};
  // Real steel point, fins and brass all participate in the bound above.
  // Aim only at the barrel side faces, never at the tip or flights.
  const barrel=dart.slice(0,24);
  const closest=b=>barrel.map(t=>nearest(t,b)).sort((a,c)=>a.distanceTo(b)-c.distanceTo(b));
  const axis=sub(B,W).cross(sub(closest(B)[0],W)).normalize();
  for(const turn of controls){
    const q=roll(axis,turn*deg),b=around(B,W,q),i=around(I,W,q);
    const rotated=points.map(p=>around(p,W,q));
    const joints={};
    const pose=(name,at,dir,original)=>{
      const o=bones[name],rotation=swing(original,dir);
      joints[name]={at,o,rotation};
    };
    const record={turn,feasible:0,contact:0,crossing:0,clear:0,nearest:null};
    out.cases.push(record);
    // Keep the original index when not turning the wrist. Otherwise point
    // the two links at the centre without stretching or moving their base.
    const delta=sub(target,i),extent=I.distanceTo(J)+J.distanceTo(K);
    const k=turn?i.clone().addScaledVector(delta.clone().normalize(),Math.min(delta.length(),extent-1e-8)):K;
    record.indexError=1000*k.distanceTo(target);
    if(turn&&record.indexError>=8)continue;
    const j=turn?elbow(i,k,I.distanceTo(J),J.distanceTo(K),sub(around(J,W,q),i),0):J;
    if(!j)continue;
    pose("index_1_R",i,sub(j,i),sub(J,I));
    pose("index_2_R",j,sub(k,j),sub(K,J));
    pose("index_3_R",k,sub(k,j),sub(K,J));
    const posed=idx=>{
      const a=joints[hand.verts[idx][0]];
      return a?add(a.at,sub(points[idx],a.o).applyQuaternion(a.rotation)):rotated[idx];
    };
    const moved=(faces)=>surface(faces,points.map((_,n)=>posed(n)));
    const ind=moved(ix),rest=surface(other,rotated);
    record.index=gap(ind,dart).mm;
    const targets=closest(b);
    const used=[];
    for(const p of targets){
      if(used.some(a=>a.distanceTo(p)<.001))continue;
      used.push(p);
      for(let az=0;az<360;az+=30){
        const d=elbow(b,p,lr+ls,lt,sub(b,i),az*deg);
        if(!d)continue;
        const c=b.clone().lerp(d,lr/(lr+ls));
        pose("thumb_1_R",b,sub(c,b),sub(C,B));
        pose("thumb_2_R",c,sub(d,c),sub(D,C));
        pose("thumb_3_R",d,sub(p,d),sub(tip,D));
        const a=moved(tf);
        record.feasible++;
        const thumbMm=gap(a,dart).mm;
        const self=gap(a,ind),collides=self.mm===0;
        const pair=thumbMm<.001&&record.index<.001;
        if(pair)record.contact++;
        if(pair&&collides)record.crossing++;
        const clean=pair&&!collides&&gap(a,rest).mm>0;
        if(clean)record.clear++;
        const value=(clean?1e6:0)+(pair?1e4:0)+1000*d.distanceTo(i);
        if(!record.nearest||value>record.nearest.value)record.nearest={value,az,thumbMm,selfMm:self.mm,
          witness:[self.witness,self.prop],terminalToKnuckle:1000*d.distanceTo(i),
          thumb3:d.toArray(),thumb2:c.toArray(),thumb1:b.toArray(),index1:i.toArray(),index2:j.toArray(),index3:k.toArray(),
          wristMm:1000*around(W,W,q).distanceTo(W),thumbTurn:sub(C,B).angleTo(sub(c,b))/deg,
          endBend:sub(d,c).angleTo(sub(p,d))/deg};
      }
    }
  }
  results.push(out);
}
for(const a of controls){
  const rows=results.filter(r=>r.phase==="held").map(r=>r.cases.find(x=>x.turn===a));
  const sum=k=>rows.reduce((t,r)=>t+r[k],0);
  const peak=(key)=>Math.max(...rows.map((r,n)=>!r.nearest||!rows[n-1]?.nearest||n===24?0:
    v(r.nearest[key]).distanceTo(v(rows[n-1].nearest[key]))*1000));
  stats[a]={held:rows.length,tried:sum("feasible"),contact:sum("contact"),crossing:sum("crossing"),clear:sum("clear"),
    rowsWithClear:rows.filter(r=>r.clear>0).length,maxIndexMiss:Math.max(...rows.map(r=>r.indexError)),
    thumbTravel:peak("thumb3"),indexTravel:peak("index3")};
}
console.log(JSON.stringify(stats));
writeFileSync(new URL("./control.json",import.meta.url),JSON.stringify({stats,results},(k,v)=>typeof v==="number"?fixed(v):v,2)+"\n",{flag:"wx"});
