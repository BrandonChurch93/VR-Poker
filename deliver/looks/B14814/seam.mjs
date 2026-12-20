// No engine, scene changes, optimization or new candidate. Evaluate saved
// B14809 points against the existing release and initial-flight formulas.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const gitJSON=(commit,b,file)=>JSON.parse(execFileSync("git",["show",commit+":deliver/looks/"+b+"/"+file+".json"],{maxBuffer:1e7}));
const entries=gitJSON("9cc0f97f0","B14809","forward");
const pi=Math.PI, deg=180/pi, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mm=p=>p.map(v=>v*1000);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const norm=p=>Math.hypot(...p);
const gap=([x,y,z],theta,roll)=>{
  const c=Math.cos(theta),s=Math.sin(theta);
  x-=roll[0]; z-=roll[2];
  // Same 134×6×63 mm proxy and 33 mm roll radius as the flight checks;
  // not a mesh result. Signed horizontal distance to disc when above <797.
  const a=Math.max(0,Math.abs(x*c-z*s)-67);
  const b=Math.max(0,Math.abs(x*s+z*c)-31.5);
  return Math.hypot(a,b)-33;
};
// data.toYaw, from the original full-registration 93 rough measurements
// at these four releases. turns=0 throughout. No film toYaw is assumed:
// film spin agrees wherever the measured inputs agree, not a new read.
const targets=[[3.08058,2.2634],[2.06344,1.68654],[1.98366,2.96071],[1.68654,1.97349]];
for(const tier of ["rough","film"]){
  const saved=gitJSON("11751233f","B14802",tier);
  const ref=gitJSON("c1b3b9dc1","B14790","e3d4a7570-"+tier);
  assert.equal(saved.before,ref.hashes.before);
  for(const [i,e] of saved.events.entries()){
    const r=ref.records[i], p=entries.find(o=>o.tier===tier&&o.hand===e.hand).turned;
    const last=e.frames.at(-1), roll=mm(last.rolls.find(o=>o.id==="roll.Vince.0").p);
    const slots=(e.release-e.touch[0])/saved.k;
    assert.deepEqual(e.ids,r.ids);
    assert.deepEqual(e.to,r.to);
    const starts=e.from.map(v=>sub(p.upper,mm(sub(e.from[0],v))));
    const col=r.end[1]<r.end[0]&&e.to[0][1]===e.to[1][1];
    for(const [j,id] of e.ids.entries()){
      const q=last.stacks[j].q;
      const original=2*Math.atan2(q[1],q[3]), parallel=Math.round(original/pi)*pi;
      assert(Math.abs((original-parallel)*deg-p.rotationDegrees[j])<1e-6);
      const top=starts[j], to=mm(e.to[j]), d=norm(sub(top,to));
      const n=r.end[j]-e.release, u=1-(1-1/n)**2;
      assert.equal(Math.ceil(d/25),n);
      const fromOrig=original+wrap(targets[i][j]-original)*u;
      const fromParallel=parallel+wrap(targets[i][j]-parallel)*u;
      // Conditional paymentFan launch, ignoring any rejection by a taller
      // obstacle. For a non-level pair show just the nominal goAt formula,
      // BEFORE ordinary obstacle lag/rise/side corrections.
      const lower=starts[1], radius=Math.hypot(lower[0],lower[2]);
      const first=col ? [top[0]-10*lower[0]/radius,
        top[1]+Math.sqrt((p.push-1e-6)**2-100),top[2]-10*lower[2]/radius] :
        top.map((v,k)=>v+(to[k]-v)*u);
      const leap=Math.abs(wrap(fromOrig-parallel));
      const out=[tier,e.hand,id,n,d,Math.min(d-25*(n-1),25*n-d),p.push,parallel*deg,
        Math.abs(original-parallel)*deg/(slots-1),gap(top,original,roll),gap(top,parallel,roll),
        leap*deg,2*Math.hypot(67,31.5)*Math.sin(leap/2),Math.abs(wrap(fromParallel-parallel))*deg,
        col?"column":"nominal",first[1],gap(first,parallel,roll),gap(first,fromParallel,roll)];
      console.log(out.map(x=>typeof x==="number"?+x.toFixed(4):x).join(" "));
    }
  }
}
