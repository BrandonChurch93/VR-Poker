// Read saved measurements only. No engine, input, renderer or network.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const hash=b=>createHash("sha256").update(b).digest("hex");
const read=f=>gunzipSync(readFileSync(f)).toString();
const parse=s=>{
  const lines=s.split("\n");
  const stats=JSON.parse(lines[0]);
  const tick=lines.map(l=>l.replace(/^ROWS (left|right) /,"")).filter(l=>l.startsWith('{"tick":')).map(l=>JSON.parse(l));
  assert.equal(tick.length,stats.stop);
  tick.forEach((t,i)=>assert.equal(t.tick,i+1));
  return {stats,tick};
};
// Trial one's combined stdout/stderr inserts Vitest's failure summary
// between 'dra' and 'wArm' of left row 344. Only join these two pieces.
const log=read("chain1.log.gz").split("\n");
assert(log[357].endsWith('"dra') && log[404].startsWith('wArm"'));
log.splice(357,48,log[357]+log[404]);
const [L,R]=log.join("\n").split("CHAIN ").slice(1).map(parse);
const again=parse(read("chain2.log.gz").split("CHAIN ")[1]);
assert.deepEqual(L,again);
console.log("Identical left summary and all rows:",L.tick.length);
for(const {stats:s,tick} of [L,R]){
  const held=tick.filter(t=>t.phase==="pull1"&&t.holder===s.side);
  const before=tick[held[0].tick-2].handle;
  const rows=held.map(t=>{
    const previous=tick[t.tick-2].handle;
    const dx=t.handle[0]-previous[0],dz=t.handle[2]-previous[2],dy=t.handle[1]+t.mm/1000-before[1];
    const a=t.wrists.find(v=>v.s===s.side);
    const predicted=Math.hypot(dx,dy,dz);
    return {tick:t.tick,grip:a.roomContact.grip,dx,dy,dz,residual:Math.abs(a.roomContact.grip-predicted)};
  });
  console.log(s.side,{errors:s.errors,loops:s.loops,paid:s.paid,paidAt:s.paidAt,stop:s.stop,
    over:rows.filter(r=>r.grip>=.0005).length,first:rows.find(r=>r.grip>=.0005),last:rows.at(-1),
    worstResidualM:Math.max(...rows.map(r=>r.residual))});
}
const shots=readFileSync("chainrender1.log","utf8").split("\n").filter(s=>s.startsWith("FRAME ")).map(s=>JSON.parse(s.slice(6)));
assert.equal(shots.length,12);
assert.equal(readdirSync("world").length,48);
for(const {t,png,world,frame,startTick} of shots){
  assert.equal(startTick+2*frame,t);
  for(let i=t-2;i<=t+1;i++){
    const w=JSON.parse(read("world/"+i+".json.gz")).world;
    assert.equal(w.tick,i);
    assert.equal(w.mode,"live");
    assert.deepEqual(w.hands.head,L.tick[i-1].head);
    assert.equal(w.room.lamp.chainHeldBy,L.tick[i-1].holder);
    assert.equal(w.room.lamp.chainPull*1000,L.tick[i-1].mm);
    assert.equal(w.room.lamp.level,L.tick[i-1].level);
    if(i===t)assert.equal(hash(JSON.stringify(w)),world);
  }
  assert.equal(hash(readFileSync("eyes/"+t+".png")),png);
}
console.log("Verified",shots.length,"original PNGs, 48 live world samples");
