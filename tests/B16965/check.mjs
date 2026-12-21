import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {build,checkedReader,inspect} from "./inventory.mjs";

const file=new URL("./closure.json",import.meta.url);
if(process.argv[2]==="--generate"){
  const data=build();
  const generated=JSON.stringify(data,null,2)+"\n";
  writeFileSync(file,generated,{flag:"wx"});
}
const read=checkedReader(),bytes=readFileSync(file);
const p=JSON.parse(bytes),by=id=>p.rows.find(r=>r.id===id);
const tickets=p.rows.filter(x=>x.ticket).map(x=>x.ticket);
const first=by("F1.42").ticket;
let passed=0;
function check(name,run){run();console.log("ok",++passed,name);}
check("13 exact local reviews, zero orders or decisions",()=>{
  assert.equal(tickets.length,13);
  assert.deepEqual(read(tickets),{inspectOnly:tickets.map(t=>t.id),orders:[],approvals:[],credits:0});
  assert.deepEqual(read([first]).inspectOnly,["F1.42"]);
});
check("all frozen cue families and no extra reach",()=>{
  assert.equal(p.rows.length,22);assert.equal(p.recordings.length,46);
  assert.equal(p.rows.filter(r=>r.owner).length,20);
  assert.equal(by("F1.16"),undefined);
  assert.equal(p.recordings.find(x=>x.id==="F1.16").manifest[0],"voice/F1.16");
  assert.equal(p.recordings.filter(x=>!x.manifest.length).reduce((s,x)=>s+x.sources.length,0),20);
  assert.equal(p.recordings.filter(x=>!x.manifest.length&&x.cut).length,14);
});
check("prior failure and exposure are not consent",()=>{
  assert.equal(p.rows.filter(x=>x.exposure.startsWith("1171")).length,10);
  assert.equal(by("F1.41").cards.length,3);
  assert.ok(by("F1.41").cards.every(c=>c.sha256!==by("F1.41").ticket.raw));
  assert.ok(p.rows.every(x=>x.decision===null&&x.hearing==="unknown"));
  assert.deepEqual(by("F1.17").priorRows.length,4);
  assert.equal(by("F1.15").priorRows.length,2);
  assert.ok(p.rows.every(x=>x.variants.every(v=>!v.maySend)));
});
check("preserve full physical variants and clock separation",()=>{
  assert.deepEqual(by("F1.28").survey.costs,[6,6,6]);
  assert.deepEqual(by("F1.30").survey.costs,[34,34]);
  assert.equal(Object.keys(p.exceptions.sips).length,3);
  assert.equal(p.exceptions.forces.length,6);
  assert.equal(p.exceptions.physical[1].cuts.length,1);
  assert.equal(p.exceptions.physical[0].cuts.length,3);
});
check("no implicit single-piece override or syllable reuse",()=>{
  assert.equal(by("F1.30").conditions.keepBothPassing,true);
  assert.deepEqual(by("F1.28").conditions.ticksPerAccent,[2,3]);
  assert.equal(by("F1.17").conditions.pilots.length,2);
  assert.equal(by("F1.17").conditions.pilots.every(x=>!x.approval),true);
  assert.equal(by("F1.40").conditions.met,false);
  assert.equal(p.exceptions.reachVariants.maySend,false);
  assert.equal(by("F1.38").conditions.alternateAllowed,false);
});
for(const [why,patch] of Object.entries({
  "foreign alias":{alias:by("F1.43").ticket.alias},"short alias":{alias:first.alias.slice(0,-1)},
  "mismatched stem":{stem:"voice/F1.42"},"foreign raw":{raw:by("F1.43").ticket.raw},
  "wrong actor":{owner:"Sal"},"role":{role:"breath-only"},"unknown key":{approved:true},
  "paid":{credits:1},"retry":{action:"retry"},"release":{action:"ship"},
  "raw stamp instead of PCM":{packet:{...first.packet,pcm:first.raw}},
  "altered timing":{packet:{...first.packet,timing:first.raw}},
  "incorrect gain":{packet:{...first.packet,gainDb:0}}
}))check(why,()=>assert.throws(()=>read([{...first,...patch}]),/noncanonical/));
for(const id of ["F1.13","F1.15","F1.16","F1.17","F1.21","F1.28","F1.30","F1.39","F1.40","F1.44","D2.r04","F1.99"])
  check("reject mixed batch "+id,()=>assert.throws(()=>read([first,{...first,id}]),/held/));
check("reject duplicate even identical",()=>assert.throws(()=>read([first,structuredClone(first)]),/duplicate/));
check("reject failed original and fabricated third",()=>{
  for(const take of ["F1.41.take1","F1.41.take1.third"])
    assert.throws(()=>read([{...by("F1.41").ticket,take}]),/noncanonical/);
});
check("reject empty, malformed, unbounded",()=>{
  for(const a of [[],null,{},[null],Array(14).fill(first)])assert.throws(()=>read(a));
});
check("reject ticket plus mutated inventory",()=>{
  const fake=structuredClone(p);fake.rows.find(x=>x.id==="F1.42").ticket.alias="D2.r04";
  assert.throws(()=>inspect([{...first,alias:"D2.r04"}],fake),/inventory changed/);
});
console.log({passed,sha256:createHash("sha256").update(bytes).digest("hex"),prices:p.ledger.prices,
  files:p.recordings.reduce((s,r)=>s+r.sources.length+Number(!!r.cut)+r.levelled.length,0)});
