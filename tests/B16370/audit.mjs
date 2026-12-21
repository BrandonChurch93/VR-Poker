// Offline audit of recorded measurements only. Does not open the browser or start a game.
import {readFileSync,readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const rows=readFileSync("tests/B16370/native.log","utf8").split("\n").filter(s=>s.startsWith('{"arm":')).map(JSON.parse);
assert.deepEqual(rows.map(x=>x.arm),["normal","slow","mp3"]);
const sha=b=>createHash("sha256").update(b).digest("hex");
const stock=JSON.parse(readFileSync("tests/B16363/candidate.log.txt","utf8").split("\n").find(s=>s.startsWith('{"mode":"normal"')));
const targets={"D1.08":3800,"D1.09":3957,"D1.10":4062,"A6.23":4543,"B6.01":5253};
for(const {arm,requests,report:r,transfer} of rows){
  assert.equal(r.trusted,true);assert.deepEqual(r.errors,[]);assert.equal(r.decodeErrors,0);
  assert.equal(r.choice.set,arm==="mp3"?"second":"first");
  assert.equal(r.finish.tick,5400);assert.equal(r.finish.rate,48000);
  assert.equal(r.ante.at,3569);assert.ok(r.pool[0]<r.ante.at);
  for(const q of [r.ante,r.checks.D1,r.checks.A6])assert.deepEqual(q.loaded,[60,35]);
  assert.equal(r.checks.B6.state,"fetched");
  assert.equal(r.finish.loader.failedAsks+r.finish.loader.undecodable,0);
  assert.ok(r.finish.peakPCM<=96);assert.ok(r.reset.generation);
  assert.equal(r.reset.retained+r.reset.watched+r.reset.extraDecodes+r.reset.active,0);
  assert.equal(new Set(requests.map(x=>x.path)).size,requests.length);
  assert.equal(requests.reduce((sum,x)=>sum+x.sent,0),transfer);
  const partial=requests.filter(x=>x.sent<x.total);
  assert.equal(partial.length,arm==="normal"?0:1);
  if(partial.length){
    assert.ok(partial[0].last>partial[0].at&&partial[0].closed>=partial[0].last);
    assert.deepEqual(r.resident.map(row=>row[2]),[true,false]);
    assert.ok(r.resident[1][0]<r.ante.at);
  }
  const dir=arm==="mp3"?"public/audio/mp3/voice/":"public/audio/opus/voice/",ext=arm==="mp3"?".mp3":".ogg";
  const files=readdirSync(dir,{recursive:true}).filter(f=>f.endsWith(ext));
  const digests=files.map(f=>sha(readFileSync(dir+f)));
  assert.equal(r.starts.length,5);
  for(const [id,tick] of Object.entries(targets)){
    const row=r.starts.find(s=>s.decoded.id===id);
    assert.equal(row.tick,tick);assert.equal(row.state,"running");assert.equal(row.offset,0);
    assert.ok(row.max>0.002&&row.signal>=tick&&row.signal<5400);
    assert.equal(row.decoded.sha,sha(readFileSync(dir+id+ext)));
    assert.equal(digests.filter(h=>h===row.decoded.sha).length,1);
    assert.ok(row.decoded.frames>0&&row.decoded.rate===48000);
    assert.ok(r.speeches.some(([line,,,silent])=>line===id&&!silent));
    if(id==="B6.01")assert.equal(row.decoded.tick,5252);
  }
  for(const k of ["game","events","sound","seats","speeches","observable","streams"])assert.deepEqual(r[k],rows[0].report[k]);
  for(const k of ["events","sound","seats"])assert.equal(r[k],stock[k]);
  assert.equal(r.game,stock.states.game);
  console.log(arm,"verified",requests.length,"requests",transfer,"bytes",r.speeches.length,"speech rows",r.starts.length,"native signals");
}
