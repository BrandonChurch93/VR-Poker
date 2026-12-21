// Local dry run only. None of these generated signals represents a recording or a listening test.
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {PART_ROWS,partPrompt,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {wavHeader} from "../../pipeline/sound/lib/files.mjs";
import {prove} from "../../pipeline/sound/tape-proof.mjs";
const id="tape.load",rate=48000,hash=b=>createHash("sha256").update(b).digest("hex");
const dir=mkdtempSync(join(tmpdir(),"not-assets-"));
const write=(name,b)=>{writeFileSync(join(dir,name),b);return hash(b);};
const fixture=(i,{frequency=320+260*i,seconds=.16+.04*i,channels=i===1?2:1,hz=rate,frames=rate,clip=false}={})=>{
  const b=Buffer.alloc(frames*channels*2);
  for(let n=0;n<frames;n++){
    const t=n/rate-.05;
    if(t<=0 || t>=seconds)continue;
    const sample=clip?32767:Math.round(15000*Math.sin(2*Math.PI*frequency*t)*Math.sin(Math.PI*t/seconds)**2);
    for(let c=0;c<channels;c++)b.writeInt16LE(sample,2*(n*channels+c));
  }
  return Buffer.concat([wavHeader(b.length,hz,channels),b]);
};
const build=(mutate=()=>{})=>{
  const rows=PART_ROWS[id].parts.map((p,i)=>({
    bytes:fixture(i),identity:p.what,
    data:{row:id,kind:"fixture",key:p.key,call:"dry-"+i,model:"fixture",prompt:partPrompt(p),
      file:p.key+".wav",frames:rate,measured:"pass",blind:{status:"not-run",reason:"generated test signal"}},
  }));
  const review={row:id,kind:"fixture",reviewer:"test fixture only",records:[]};
  mutate(rows,review);
  review.records=rows.map(({data,identity,bytes})=>{
    data.sha256??=hash(bytes);
    write(data.file,bytes);
    return {key:data.key,identity,recordSha256:write(data.key+".json",JSON.stringify(data))};
  });
  return write("review.json",JSON.stringify(review));
};
let rejected=0;
const faults=[];
function reject(label,fn,re){
  try{assert.throws(fn,re,label);rejected++;}
  catch(e){faults.push(label+": "+(e.actual?.message??e.message));}
}
function bad(label,change,re){reject(label,()=>prove(dir,build(change)),re);}
try{
  const pin=build();
  try{
  const result=prove(dir,pin);
  assert.equal(result.asset,false);assert.equal(result.authorized,false);
  assert.equal(result.kind,"fixture");assert.equal(partsMayBuy().ok,false);
  assert.deepEqual(result.results.map(r=>[r.codec,r.channels,r.rate]),[["pcm_s16le",1,rate],["opus",2,rate],["mp3",2,rate]]);
  assert.deepEqual(result.places.map(p=>p.key),["T1","T2","T3"]);
  assert.equal(result.ceiling.readings.length,2);
  assert(result.results.every(r=>r.ranges.length===3));
  console.log(JSON.stringify(result));
  }catch(e){faults.push("positive: "+e.stack);}
  reject("unpinned",()=>prove(dir,"0".repeat(64)),/review digest/);
  write("T2.json","{}");reject("record swapped",()=>prove(dir,pin),/record digest/);
  build();write("T2.wav",fixture(0));reject("bytes changed",()=>prove(dir,pin),/source digest/);
  bad("order",r=>r.reverse(),/order/);
  bad("missing",r=>r.pop(),/exactly three/);
  bad("identity",r=>r[0].identity=r[2].identity,/identity/);
  bad("call",r=>r[2].data.call=r[0].data.call,/duplicate/);
  bad("file",r=>r[2].bytes=r[0].bytes,/duplicate file/);
  bad("same event stereo",r=>r[1].bytes=fixture(0,{channels:2}),/duplicate content/);
  bad("truncated",r=>r[0].bytes=r[0].bytes.subarray(0,-8),/header/);
  bad("short",r=>{r[0].data.frames=24000;r[0].bytes=fixture(0,{frames:24000});},/length/);
  bad("44.1",r=>r[0].bytes=fixture(0,{hz:44100}),/48k/);
  bad("silence",r=>r[0].bytes=fixture(0,{frequency:0}),/not silent/);
  bad("clipping",r=>r[0].bytes=fixture(0,{clip:true}),/no clipping/);
  bad("too long",r=>r.forEach((p,i)=>p.bytes=fixture(i,{seconds:.9})),/no longer/);
  bad("unmeasured",r=>r[0].data.measured=true,/measured/);
  bad("wrong prompt",r=>r[0].data.prompt=r[2].data.prompt,/provenance/);
  bad("claim",(_,r)=>r.approved=true,/fields/);
  bad("identity type",(_,r)=>r.kind="candidate",/record identity/);
  bad("unsupported blind pass",r=>r[1].data.blind={status:"pass",answers:[]},/blind/);
  bad("no reason",r=>r[0].data.blind.reason="",/reason/);
  const no={ask:"1",text:"VHS",identifies:"T1",excluded:false};
  bad("forbidden",r=>r[0].data.blind={status:"recorded",answers:[no]},/blind/);
  bad("two misses",r=>r[0].data.blind={status:"recorded",answers:[no,{...no,ask:"2"},{...no,ask:"3",text:"fixture"}]},/blind/);
  for(const digest of ["1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb",
    "b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981"]){
    bad("historical whole take",r=>r[0].data.sha256=digest,/held whole take/);
  }
  assert.equal(readdirSync(dir).length,7);
  console.log("Dry measurements only; rejected",rejected,"negative cases; no approval or asset.");
  assert.deepEqual(faults,[]);
}finally{rmSync(dir,{recursive:true,force:true});}
