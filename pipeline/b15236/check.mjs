// Independent receipt check. No game imports; does not alter the failed Vitest result.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const lines=readFileSync(new URL("trial.log",import.meta.url),"utf8").split("\n");
const rows=lines.filter(s=>s.startsWith("CROWN ")).map(s=>JSON.parse(s.slice(6)));
assert.equal(rows.length,2);
const [rest,h]=rows;
assert.deepEqual([rest.hit,h.hit],[false,true]);
for(const r of rows){
  assert.deepEqual(r.faults,[]);
  assert.equal(r.ledger,2);
  assert(r.next>r.end && r.end>r.until);
  assert.deepEqual(r.outcome.map(e=>e.kind),["pot_ended","pot_pushed","hand_ended"]);
  assert(Math.max(r.arm,r.drawn)<=.560002 && r.maxLean<=.45);
}
assert.deepEqual([rest.heard,rest.sent,rest.starts,rest.sounds,rest.lines],[[],[],[],[],[]]);
for(const k of ["presses","outcome","next","deal","until","target"]) assert.deepEqual(h[k],rest[k]);
assert(h.speed<2 && h.landing.up>=.05 && h.landing.radius<=1);
const tick=h.landing.tick;
assert(h.deal<=tick && tick<h.until && h.landing.dealer==="deal");
assert.deepEqual(h.heard,[{tick,by:"touch",what:"hair_ruffle.Vince"}]);
assert.equal(h.sent.length,1);
assert.equal(h.sent[0].event,"hands.hair.vince");
assert.equal(h.sent[0].raisedTick,tick);
assert.deepEqual(h.sounds,[["hair.ruffle","Vince"]]);
assert.deepEqual(h.lines,[690]);
assert.deepEqual(h.starts,[984]);
assert(h.sweep.length>1 && h.sweep.every(p=>p[1]>=.13));
const stroke=h.sweep[0][2]-h.sweep.at(-1)[2];
assert(stroke>=.14 && h.maxError<.001);
assert(h.start===984 && h.back-h.start===184 && h.back<=h.due);
console.log({stroke,samples:h.sweep.length,margin:h.due-h.back,end:h.end,next:h.next});
