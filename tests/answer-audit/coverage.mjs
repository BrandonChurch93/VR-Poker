// Run from the repo root: node tests/answer-audit/coverage.mjs second.json
// Read only. The source matrix is a reviewed transcription pinned to the
// four schedulers, not a set of inferred PASSes. Only second.json is live.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
const read = p=>readFileSync(p,"utf8"), json=p=>JSON.parse(read(p));
const files = {
  "shop.joined-comeback":"709af537d7d318c901934b71350af8cf3091e86bde3c6c8051283757b688c63e",
  "shop-reaction-matrix/others":"816edc8267456f0c9a3e544c07e07b8a75958e5d0972cc6cae1bffb5829bef4e",
  "shop-reaction-matrix/boundaries":"991b1d122e6259c48d1b32501b94a750a2e48701ffdab906593505a5c53a33f1",
  "shop-last-chance/offer":"ce38e3b98b1b21c53908dc7bfceed0ebc6fae0accec9c0b2ee2579b318acb40b"
};
for(const [file,hash] of Object.entries(files))
  assert.equal(createHash("sha256").update(read("tests/"+file+".test.ts")).digest("hex"),hash,file);
const [long,short] = Object.keys(files).slice(0,2).map(f=>
  JSON.parse(read("tests/"+f+".test.ts").match(/const stages = (\[.*?\])/)[1]));
const rows=json("script/shop_events.json").events, moments=json("script/moments.json").moments;
const aims = {
  lighter:"use.lighter.flame",beer:"hands.drink",glass:"hands.drink",whiskey_bottle:"hands.drink",
  dice:"hands.throw",peanuts:"hands.peanut",darts:"use.darts.hit",ball:"use.ball.hit",quarters:"use.quarters.hit",
  camera:"use.camera.shot",hairspray:"use.hairspray.spray",firecrackers:"use.firecrackers.single",
  extinguisher:"use.extinguisher.blast",clippers:"use.clippers",tonic:"use.tonic"
};
const room = {flare:["strike"],boombox:["play","stop"],bottle_rocket:["launch"]};
const cases = [];
for(const [item,prefix] of Object.entries(aims)) for(const man of ["Sal","Vince","Donnie"]) {
  const zone = item==="clippers"?{Sal:"sides",Vince:"hair",Donnie:"mullet"}[man]:
    item==="tonic"?(man==="Sal"?"grow":"nothing"):null;
  cases.push({item,man,events:[[prefix,zone,man.toLowerCase()].filter(Boolean).join(".")]});
}
for(const [item,kinds] of Object.entries(room))
  cases.push({item,man:"ROOM",events:kinds.map(k=>"use."+item+"."+k)});
assert.equal(cases.length,48);
const observed=json(process.argv[2]).testResults.flatMap(t=>t.assertionResults);
assert.deepEqual(observed.map(t=>t.meta.trace.route).sort(),["Donnie only","three men"]);
const trace=observed.find(r=>r.meta.trace.route==="three men").meta.trace;
assert.deepEqual(trace.refused,[]);
assert(trace.events.some(e=>e.kind==="hand_ended") && trace.events.some(e=>e.kind==="night_ended"));
const marks=Object.fromEntries(trace.actions.map(a=>{
  const hit=trace.dispatched.find(d=>d.event===a.event && d.man===a.man && d.moment===a.moment);
  assert(hit);
  const line=trace.lines.find(l=>l.lineId===a.id && l.setOffTick===hit.dispatchedTick);
  assert(line);
  const contact=a.man!=="Sal";
  assert.equal(a.receipt,contact?hit.dispatchedTick:-1);
  assert.equal(a.bookings[0][4],contact?hit.dispatchedTick:line.startTick);
  return [a.event,a.id+":"+a.active[0]+"active/"+a.poses[0]+"pose"];
}));
const scheduled=new Set();
const table=[["item","target","event","moment","candidate IDs:speaker:act (not guaranteed)",...long,...short,"keys_offer","observed primary only (red route)"]];
for(const {item,man,events} of cases) {
  const old=item==="camera"&&man==="Vince"||item==="extinguisher"&&man==="Sal";
  for(const event of events) {
    scheduled.add(event);
    const row=rows.find(r=>r.event===event); assert(row,event);
    assert.equal(row.man,man==="ROOM"?null:man);
    const entries=row.moment?moments.find(m=>m.id===row.moment).entries:[];
    table.push([item,man,event,row.moment??"nonverbal",entries.map(a=>
      [a.id,a.speaker,a.kind==="cue"?"cue":a.act||"-"].join(":")).join(" | ")||"-",
      ...long.map(()=>"J"),...short.map(()=>item==="extinguisher"?"B":"R"),
      old?"K":marks[event]?"NEW-red":"?",marks[event]??"-"]);
  }
}
const rest=rows.filter(r=>r.event.startsWith("use.")&&!scheduled.has(r.event));
const uses=rows.filter(r=>r.event.startsWith("use."));
console.error({ordinary:cases.length*(long.length+short.length),keysOld:2,keysNew:Object.keys(marks).length,
  useNames:uses.length,notSelectedAsPrimary:rest.map(r=>r.event),results:observed.map(r=>[r.status,r.meta.trace.errors])});
console.log(table.map(r=>r.join("\t")).join("\n"));
