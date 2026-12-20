// Offline arithmetic only. No imports from the game, no playback.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const raw = readFileSync(new URL("./one.ndjson", import.meta.url));
assert.equal(createHash("sha256").update(raw).digest("hex"), "7873690c244b3109c161a0c49fe3d69732d199bd0effdec3793eba94e762f2aa");
const rows = raw.toString().trim().split("\n").map(JSON.parse);
const diff = (a,b) => a.map((x,i)=>x-b[i]);
const distance = (a,b) => Math.hypot(...diff(a,b));
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
for (const hit of rows.filter(x=>x.fire)) {
  const frames=rows.filter(x=>x.label===hit.label && x.particles.length);
  const axial=dot(diff(hit.wick,hit.no.from),hit.no.along);
  const upper=axial + .03*1.14*.8 + .002 + .02/Math.SQRT2;
  let all=Infinity, hot=Infinity, count=0;
  for (const [i,row] of frames.entries()) {
    assert.equal(row.world,hit.t+i+1);
    assert.equal(row.particles.length,8);
    assert.ok(row.grips.every(([,tracked,blend])=>tracked && blend===1));
    for (const [name,x,y,z,size,opacity] of row.particles) {
      assert.ok(opacity>.002);
      const gap=distance([x,y,z],row.sal.p)-Math.max(...row.sal.half)-size/Math.SQRT2;
      all=Math.min(all,gap);
      if(name!=="glow")hot=Math.min(hot,gap);
      count++;
    }
  }
  assert.equal(frames.length,41);
  console.log({path:hit.label,t:hit.t,centerGap:distance(...hit.held),axial,
    conservativeFlameForwardLimit:upper,nozzleToSal:distance(hit.no.from,hit.sal.p),
    wickToSal:distance(hit.wick,hit.sal.p),sootUntil:hit.marks.sootUntil,
    samples:frames.length,count,all,hot});
}
for(const {game,h} of rows.filter(r=>r.h))console.log(game,h.name??[h.what,h.dollars,h.to]);
