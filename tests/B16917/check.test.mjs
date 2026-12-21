import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {audit,baseline,ledgerPin,run,review,transport} from "./stage.mjs";
import {source} from "./dsp.mjs";
import {PART_ROWS} from "../../pipeline/sound/lib/parts.mjs";
import {timing} from "./cue.mjs";

const hash=b=>createHash("sha256").update(b).digest("hex");
const csv=execFileSync("git",["cat-file","blob",baseline+":audio/LEDGER.csv"]);
test("actual 856; no receipt, blind or playback implied",()=>{
  const s=run(baseline,ledgerPin);
  assert.deepEqual([s.rows,s.total,s.remaining,s.guardRoom,s.capRoom,s.status,s.measured.length],
    [856,25493,3,506,907,"HOLD",0]);
  assert(!s.authorized&&!s.mix&&!s.pending);
});
test("stale 855",()=>{
  const stale=readFileSync("audio/LEDGER.csv").subarray(0,343315);
  assert.throws(()=>audit(stale,hash(stale)));
});
test("no blind pin in advance",()=>assert.throws(()=>run(baseline,ledgerPin,[ledgerPin])));
test("no transport without completed genuine review",()=>assert.throws(()=>transport(baseline,ledgerPin,[])));
test("archived source IDs are not a buyer commit",()=>assert.throws(()=>run("HEAD",ledgerPin),/full buyer/));
test("truncated history fails even under its own digest",()=>{
  const cut=csv.subarray(0,-1);assert.throws(()=>audit(cut,hash(cut)));
});
test("wrong independent ledger pin",()=>assert.throws(()=>audit(csv,hash(Buffer.alloc(0)))));
test("prior rejection cannot be removed",()=>{
  const b=Buffer.from(csv.toString().replace("check not passed","checks now passed"));
  assert.throws(()=>audit(b,hash(b)));
});
for(const key of ["take1","take1.remake"]){
  const b=readFileSync("audio/sfx/source/tape.load."+key+".wav");
  test("reject actual whole "+key,()=>assert.throws(()=>source(PART_ROWS["tape.load"].parts[0],b,0,new Set()),/historic whole/));
}
test("no missing blind answers",()=>{
  const b=Buffer.from(JSON.stringify({key:"T1",question:"What do you hear?",sha256:ledgerPin,asks:[]}));
  assert.throws(()=>review("T1",ledgerPin,b,hash(b),new Set()),/missing blind/);
});
test("normal shop control and conservative timing bounds only",()=>{
  const t=timing();console.log(JSON.stringify(t));
  assert.equal(t.shutTicks,15);
  assert(t.earliestT3ExcludingSounds>t.shutSeconds);
});
