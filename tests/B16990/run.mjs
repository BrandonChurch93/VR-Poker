import {inspect,verify,pin,limit} from "./verify.mjs";
import {schedules} from "./events.mjs";
import {stress} from "./stress.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const bank=inspect(),runs=schedules(bank.regions);
const reference=verify(bank),proof=verify(bank,-4.1);
const gains=[0.651573036605017,0.6196548659376586,0.6237348354824193];
assert(gains.every((g,i)=>g>0 && g<=1 && Math.abs(g-proof.gain[i])<1e-12));
const tests=bank.levels.map(({codec,parts})=>{
  const pre=stress(runs,parts,reference.gain);
  assert(pre.find(c=>c.name==="two openings").tp>limit);
  const measured=stress(runs,parts,gains);
  assert(measured.every(c=>c.tp===null || c.tp<=limit));
  return {codec,initialMax:Math.max(...pre.flatMap(c=>c.tp??[])),measured};
});
const manifest={id:"B16990",private:true,activated:false,source:bank.encoded.masterHash,
  receipt:pin,rate:48000,channels:2,framesPerTick:800,releaseFrames:96,commonDb:-4.1,
  parts:bank.regions.map(({key,on,offsetFrames,frames},i)=>({
    key,on,masterOffset:offsetFrames,frames,gain:gains[i],fileOffset:0,
    files:bank.encoded.records.filter(r=>r.key===key).map(({codec,name,sha256})=>({codec,name,sha256}))
  }))};
if(process.argv.includes("--native")){
  const report=JSON.parse(readFileSync(new URL("./native.json",import.meta.url)));
  assert.equal(report.time,0);
  for(const codec of ["opus","mp3"]){
    const r=report[codec];
    assert.equal(r.cases,21);
    assert(r.peak<=limit && r.deltas.flat().every(x=>x>0&&x<=3));
    assert.deepEqual(r.frames,[19680,17280,15840]);
  }
}
console.log(JSON.stringify({manifest,proof,tests},null,2));
