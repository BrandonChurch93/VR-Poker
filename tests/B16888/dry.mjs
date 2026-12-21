// Local dry run only. None of these generated signals represents a recording or a listening test.
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,readFileSync,rmSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {PART_ROWS,partPrompt,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {wavHeader} from "../../pipeline/sound/lib/files.mjs";
import {prove,checkMapping,checkCeiling,inspect} from "../../tools/cassette-b16888/prove.mjs";
const id="tape.load",rate=48000,hash=b=>createHash("sha256").update(b).digest("hex");
const dir=mkdtempSync(join(tmpdir(),"not-assets-"));
const write=(name,b)=>{writeFileSync(join(dir,name),b);return hash(b);};
const fixture=(i,{frequency=320+260*i,seconds=.16+.04*i,channels=i===0?1:2,asymmetric=false,invert=false,hz=rate,frames=rate,clip=false}={})=>{
  const b=Buffer.alloc(frames*channels*2);
  for(let n=0;n<frames;n++){
    const t=n/rate-.05;
    if(t<=0 || t>=seconds)continue;
    const sample=clip?32767:Math.round(15000*Math.sin(2*Math.PI*frequency*t)*Math.sin(Math.PI*t/seconds)**2);
    const right=asymmetric?Math.round(14500*Math.sin(2*Math.PI*(frequency+410)*t)*Math.sin(Math.PI*t/seconds)**2):sample;
    b.writeInt16LE(sample,2*n*channels);
    if(channels===2)b.writeInt16LE(invert?-sample:right,4*n+2);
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
  for(const suffix of ["take1","take1.remake"]){
    const original=readFileSync(new URL("../../audio/sfx/source/tape.load."+suffix+".wav",import.meta.url));
    bad("raw held WAV",r=>r[0].bytes=original,/held whole take/);
    const pcm=original.subarray(44+800,44+800+4*rate);
    bad("held excerpt",r=>r[0].bytes=Buffer.concat([wavHeader(pcm.length,rate,2),pcm]),/held PCM excerpt/);
  }
  bad("anti-phase",r=>r[1].bytes=fixture(1,{invert:true}),/not silent/);
  bad("frame metadata",r=>r[1].data.frames--,/frame count/);
  bad("call whitespace",r=>r[2].data.call=" dry-0",/duplicate/);
  bad("wrong model",r=>r[2].data.model="other",/provenance/);
  for(const meter of ["mixer","ffmpeg"]){
    reject("ceiling "+meter,()=>checkCeiling({mixer:-3,ffmpeg:-3,[meter]:-.99}),/ceiling/);
  }
  const l=Float32Array.of(1,0,-1,0),r=Float32Array.of(0,1,0,-1);
  const region=[{key:"T1",start:0,end:4}];
  for(const [label,tracks] of [["swap",[r,l]],["left duplicated",[l,l]],["silenced",[l,new Float32Array(4)]]]){
    reject(label,()=>checkMapping([l,r],tracks,region),/correspondence/);
  }
  const near=l.map((x,i)=>x+.1*r[i]);
  reject("near mono collapse",()=>checkMapping([l,near],[l,l],region),/difference/);
  const control=new Float32Array(3*9600+2*14400);
  const places=["T1","T2","T3"].map((key,i)=>{
    const start=i*24000,end=start+9600;
    control.fill(i===2?.6:.5,start,end);
    return {key,start,end};
  });
  inspect(control,places);
  reject("gap contamination",()=>inspect(control.slice().fill(.1,12000,14000),places),/sound in gap/);
  reject("T3 no longer loudest",()=>inspect(control.slice().fill(.65,0,9600),places),/dominance/);
  reject("lost frame",()=>inspect(control.subarray(1),places),/length/);
  for(const asymmetric of [false,true]){
    const label=asymmetric?"asymmetric":"dual-mono";
    try{
      const pin=build(rows=>{
        if(asymmetric)rows.forEach((p,i)=>p.bytes=fixture(i,{channels:2,asymmetric}));
      });
      const result=prove(dir,pin);
      assert.equal(result.asset,false);assert.equal(result.authorized,false);
      assert.equal(result.kind,"fixture");assert.equal(partsMayBuy().ok,false);
      assert.equal(result.reviewSha256,pin);
      assert.deepEqual(result.places.map(p=>p.key),["T1","T2","T3"]);
      assert.deepEqual(result.parts.map(p=>p.channels),asymmetric?[2,2,2]:[1,2,2]);
      let frames=0;
      result.parts.forEach((p,i)=>{
        assert.equal(p.digest,hash(fixture(i,asymmetric?{channels:2,asymmetric}:{})));
        assert(p.from>=2400 && p.from<=3360 && p.to<rate);
        assert(Math.abs(p.to-(.21+i*.04)*rate)<=960);
        assert.equal(result.places[i].start,frames);
        frames+=p.to-p.from;
        assert.equal(result.places[i].end,frames);
        if(i<2)frames+=14400;
      });
      assert(frames<=3*rate);
      assert.deepEqual(result.results.map(r=>[r.codec,r.kbps]),[["opus",128],["mp3",192]]);
      for(const r of [result.master,...result.results]){
        assert.equal(r.channels,2);assert.equal(r.rate,rate);assert.equal(r.frames,frames);
        assert(r.tp.mixer<=-1 && r.tp.ffmpeg<=-1);
        if(r!==result.master)assert.deepEqual(r.before,result.master.tp);
        for(const m of r.mapping)assert(asymmetric?m.side>.95:m.side===null);
        assert.equal(r.tracks.length,3);
        for(const t of r.tracks)assert(t.gaps.length===2 && t.gaps.every(g=>g>=7200 && g<=21600));
      }
      console.log(JSON.stringify({label,...result}));
    }catch(e){faults.push(label+": "+e.stack);}
  }
  assert.equal(readdirSync(dir).length,7);
  console.log("Dry measurements only; rejected",rejected,"negative cases; no approval or asset.");
  assert.deepEqual(faults,[]);
}finally{rmSync(dir,{recursive:true,force:true});}
