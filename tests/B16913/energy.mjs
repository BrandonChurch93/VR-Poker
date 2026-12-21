// Match the logged stop sample and any actual release to both decodes.
// Fraction of the first sidecar burst's squared energy, not perception.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { fromSrc } from "../../tools/lib/src.mjs";

const {gainDbOf}=await fromSrc("sound","levels.ts");
const read=f=>JSON.parse(readFileSync(f));
const base="out/work/B16905-stage/";
const hash=f=>createHash("sha256").update(readFileSync(f)).digest("hex");
assert.equal(hash(base+"capsule.json"),"9f5d71d8b552a36b952f5a8f9587f86337039250c22dac49c2b2750f6a581f81");
const capsule=read(base+"capsule.json"), list=read(base+"public/audio/manifest.json");
const rows=readFileSync("tests/B16913/trace.ndjson","utf8").trim().split("\n").map(line=>JSON.parse(line));
const {mix}=read("config/showcase.json");
const samples=new Map();
function decode(id,codec) {
  const key=id+codec;
  if(samples.has(key)) return samples.get(key);
  const p=list.items[id].pieces[0], gain=10**(gainDbOf("voice",p,mix).gainDb/20);
  const file=list.record.voice.find(r=>r.id===id).files[codec].file;
  assert.equal(hash(base+file),capsule.output[file]);
  const b=execFileSync("ffmpeg",["-v","error","-i",base+file,"-ac","1","-ar","48000","-f","f32le","-"]);
  const a=Float64Array.from({length:b.length/4},(_,i)=>b.readFloatLE(i*4)*gain);
  assert.equal(a.length,Math.round(p.seconds*48000));
  samples.set(key,a);
  return a;
}
const round=n=>Math.round(n*1000)/1000;
for(const r of rows.filter(r=>r.id && !r.firstBurstComplete)){
  const {seed,id,tick,frames,tail,burst,reason,setOff,coming}=r;
  const [from,to]=burst.map(s=>Math.round(s*48000));
  const out={seed,id,tick,reason,ms:round(frames/48),releaseMs:round(tail/48),
    named:setOff.includes(reason),coming:coming.some(([key])=>key===reason)};
  for(const codec of ["opus","mp3"]){
    const a=decode(id,codec);
    assert.ok(from>=0 && to>from && to<=a.length && frames>=0 && frames+tail<=a.length);
    let energy=0,kept=0,top=0,all=0;
    for(let i=0;i<a.length;i++){
      const factor=i<frames?1:i>=frames+tail?0:(frames+tail-i)/tail;
      const dry=a[i]*factor;
      top=Math.max(top,Math.abs(dry));
      all+=dry*dry;
      if(i>=from && i<to){energy+=a[i]**2;kept+=dry*dry;}
    }
    assert.ok(energy>0);
    out[codec]={peak:round(20*Math.log10(top)),rms:round(10*Math.log10(all/(frames+tail))),
      retainedPct:round(100*kept/energy)};
  }
  console.log(JSON.stringify(out));
}
