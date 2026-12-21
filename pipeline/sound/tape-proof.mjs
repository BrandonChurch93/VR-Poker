// Offline measurement only. No release path: even a successful run returns no media.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {lstatSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {checkBasics,checkOne,checkReadBack,checkSound,db,peak,PIECE_MIN_SECONDS,soundingParts} from "../../tools/lib/audiochecks.mjs";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {decode,loudness,sha,wavHeader} from "./lib/files.mjs";
import {joinParts,MIXER_MEASURE,partLength,partPrompt,PART_ROWS,partsMayBuy} from "./lib/parts.mjs";
import {setsOf} from "./lib/ship.mjs";

const json=path=>JSON.parse(readFileSync(new URL("../../"+path,import.meta.url),"utf8"));
const cfg=json("config/showcase.json"), checks=cfg.elevenlabs.checks;
const id="tape.load", spec=PART_ROWS[id], row=json("sound/sounds.json").sounds.find(x=>x.id===id);
const formats=setsOf(json("audio/FORMAT.json")), rate=48000, limit=cfg.mix.truePeakMaxDb;
const held=new Set([
  "1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb",
  "b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981",
]);
const hash=b=>createHash("sha256").update(b).digest("hex");
function read(path,max){
  const s=lstatSync(path);
  assert(s.isFile() && s.size>0 && s.size<=max,"expected bounded regular file: "+path);
  return readFileSync(path);
}
function fields(obj,keys){
  assert(obj && typeof obj==="object" && !Array.isArray(obj),"record required");
  assert.deepEqual(Object.keys(obj).sort(),keys.split(" ").sort(),"unexpected record fields");
}
function pass(lines){
  for(const l of lines)assert(l.pass,l.name+": "+l.detail);
}
// The reviewer, not this program, classifies the answer against the requested event.
// Bind that classification to the exact blind text and source. No claims about listening.
function blind(rec,part){
  if(rec.status==="not-run"){
    fields(rec,"status reason");
    assert(typeof rec.reason==="string" && rec.reason.trim(),"not-run needs a reason");
    return "not-run";
  }
  fields(rec,"status answers");
  assert(rec.status==="recorded" && Array.isArray(rec.answers),"blind result");
  const ids=new Set();
  const votes=rec.answers.map(a=>{
    fields(a,"ask text identifies excluded");
    assert(typeof a.ask==="string" && a.ask.trim() && !ids.has(a.ask),"blind ask");
    ids.add(a.ask);
    assert(typeof a.text==="string" && a.text.trim() && typeof a.excluded==="boolean","blind text");
    assert([part.key,null].includes(a.identifies),"blind classification");
    return a.identifies===part.key && !a.excluded && !/\bVHS\b/i.test(a.text);
  });
  assert(votes[0]?votes.length===1:votes.length===3 && votes.filter(Boolean).length===2,"blind result rejected");
  return votes.length===1?"first":"two-of-three; review first";
}

function sources(dir,pin){
  const bytes=read(join(dir,"review.json"),65536);
  assert(/^[a-f0-9]{64}$/.test(pin) && hash(bytes)===pin,"review digest");
  const review=JSON.parse(bytes);
  fields(review,"row kind reviewer records");
  assert(review.row===id && ["fixture","candidate"].includes(review.kind),"scope");
  assert(typeof review.reviewer==="string" && review.reviewer.trim(),"reviewer");
  assert(Array.isArray(review.records) && review.records.length===3,"exactly three records");
  const calls=new Set(),files=new Set(),content=new Set();
  const parts=spec.parts.map((p,i)=>{
    const ref=review.records[i];
    fields(ref,"key identity recordSha256");
    assert(ref.key===p.key && ref.identity===p.what,"order/identity");
    const raw=read(join(dir,p.key+".json"),65536);
    assert(hash(raw)===ref.recordSha256,"record digest");
    const m=JSON.parse(raw);
    fields(m,"row kind key call model prompt file sha256 frames measured blind");
    assert(m.row===id && m.kind===review.kind && m.key===p.key && m.file===p.key+".wav","record identity");
    assert(typeof m.call==="string" && m.call.trim() && !calls.has(m.call),"duplicate or missing take");
    calls.add(m.call);
    assert(m.model===(review.kind==="fixture"?"fixture":cfg.elevenlabs.soundModel) && m.prompt===partPrompt(p),"part provenance");
    assert(m.measured==="pass","missing measured pass");
    assert(!held.has(m.sha256),"held whole take");
    const b=read(join(dir,m.file),600000),digest=hash(b);
    assert(!held.has(digest) && digest===m.sha256,"source digest");
    assert(!files.has(digest),"duplicate file"); files.add(digest);
    // Require the project's exact PCM header and byte count; do not let a forgiving
    // decoder accept a truncated stream, a wrong rate or an unexpected container.
    const channels=b.readUInt16LE(22);
    assert([1,2].includes(channels) && b.subarray(0,44).equals(wavHeader(b.length-44,rate,channels)),"PCM16/48k header");
    assert(Number.isSafeInteger(m.frames) && m.frames*2*channels===b.length-44,"frame count");
    pass([partLength(p,m.frames/rate,checks.lengthToleranceFraction)]);
    const mono=new Float32Array(m.frames);
    for(let c=0;c<channels;c++){
      const samples=Float32Array.from(mono,(_,n)=>b.readInt16LE(44+2*(n*channels+c))/32768);
      pass(checkBasics(samples,rate,null,checks));
      for(let n=0;n<m.frames;n++)mono[n]+=samples[n]/channels;
    }
    pass([...checkBasics(mono,rate,{seconds:p.seconds},checks),...checkOne(mono,rate,checks)]);
    const bursts=soundingParts(mono,rate,checks);
    assert(bursts.length && bursts.some(b=>b.end-b.start>=PIECE_MIN_SECONDS-1e-9),"no whole event");
    // Keep everything from first to last sound, including all internal quiet.
    const from=Math.round(bursts[0].start*rate),to=Math.round(bursts.at(-1).end*rate);
    const samples=mono.slice(from,to);
    const fingerprint=hash(Buffer.from(samples.buffer));
    assert(!content.has(fingerprint),"duplicate content"); content.add(fingerprint);
    return {rate,samples,evidence:{key:p.key,call:m.call,digest,channels,frames:m.frames,from,to,blind:blind(m.blind,p)}};
  });
  return {review,parts};
}

function writeMono(file,samples,float){
  const bytes=Buffer.alloc(samples.length*(float?4:2));
  const header=wavHeader(bytes.length,rate,1);
  if(float){
    header.writeUInt16LE(3,20); header.writeUInt32LE(rate*4,28);
    header.writeUInt16LE(4,32); header.writeUInt16LE(32,34);
  }
  samples.forEach((v,i)=>{
    assert(Number.isFinite(v) && (float || Math.abs(v)<=1),"invalid sample");
    if(float)bytes.writeFloatLE(v,i*4); else bytes.writeInt16LE(Math.round(v*32767),i*2);
  });
  writeFileSync(file,Buffer.concat([header,bytes]));
}
function rowChecks(samples,places){
  // M66 compares the original take lengths to their calls, the sum only to its maximum.
  assert(samples.length<=row.seconds*rate,"joined length");
  pass(checkSound(samples,rate,row,checks).filter(l=>l.name!=="length"));
  pass(checkOne(samples,rate,checks)); // do not let the generic stray-tail trim remove T3
  const ranges=places.map(p=>{
    const start=Math.round(p.start*rate),end=start+Math.round(p.seconds*rate);
    const segment=samples.subarray(start,end),runs=soundingParts(segment,rate,checks);
    assert(runs.length,"lost part "+p.key);
    return {peakDb:db(peak(segment)),start:start/rate+runs[0].start,end:start/rate+runs.at(-1).end};
  });
  for(let i=0;i<2;i++){
    const gap=ranges[i+1].start-ranges[i].end,delta=ranges[2].peakDb-ranges[i].peakDb;
    assert(gap>=spec.join.minSeconds-1e-9 && gap<=spec.join.maxSeconds+1e-9,"audible gap");
    assert(delta>0 && delta<=spec.levels.under[places[i].key].maxDb+1e-9,"T3 must be loudest within 3 dB");
  }
  return ranges;
}

export function prove(dir,pin){
  assert(!partsMayBuy().ok,"offline closed-plan proof only");
  const {review,parts}=sources(dir,pin);
  const tmp=mkdtempSync(join(tmpdir(),"cassette-proof-"));
  try{
    const measure=[MIXER_MEASURE,{by:"ffmpeg ebur128",read:s=>{
      const file=join(tmp,"measure.wav"); writeMono(file,s,true);
      return loudness(file).truePeak;
    }}];
    const j=joinParts(id,parts,{rowSeconds:row.seconds,truePeakMaxDb:limit,measure});
    pass(j.lines); rowChecks(j.samples,j.places);
    assert(j.ceiling.held && j.ceiling.gainDb>=-3,"M106 escalation required");
    const wav=join(tmp,"proof.wav");
    writeMono(wav,j.samples,false);
    const results=[];
    function verify(file,codec,channels){
      const d=decode(file);
      assert(d.codec===codec && d.channels===channels && d.rate===rate,"codec or format");
      pass(checkReadBack(j.samples,rate,d.mono,d.rate,checks));
      const ranges=rowChecks(d.mono,j.places);
      for(const c of d.chans){
        pass(checkReadBack(j.samples,rate,c,d.rate,checks));
        rowChecks(c,j.places);
      }
      const mixer=truePeakDb(d.chans),ffmpeg=loudness(file).truePeak;
      assert([mixer,ffmpeg].every(v=>Number.isFinite(v) && v<=limit),"readback ceiling "+codec);
      results.push({codec,channels,rate,sha256:sha(file),seconds:d.seconds,mixer,ffmpeg,ranges});
    }
    verify(wav,"pcm_s16le",1);
    for(const set of formats){
      const file=join(tmp,"proof."+set.ext);
      // An implicit -ac 2 downscales mono by sqrt(1/2), already beyond the 3 dB
      // readback threshold before encoding. Carry the verified sample on each
      // channel explicitly. One event, no summed copy, no codec-specific gain.
      execFileSync("ffmpeg",["-v","error","-nostdin","-i",wav,"-af","pan=stereo|c0=c0|c1=c0",
        ...set.codec,"-b:a",set.sfx.kbps+"k",
        "-ac",String(set.sfx.channels),"-ar",String(set.rate),"-map_metadata","-1","-fflags","+bitexact","-flags:a","+bitexact",file]);
      verify(file,set.name,2);
    }
    return {status:"OFFLINE MEASUREMENT ONLY",authorized:false,asset:false,kind:review.kind,
      reviewSha256:pin,parts:parts.map(p=>p.evidence),ceiling:j.ceiling,places:j.places,results};
  }finally{rmSync(tmp,{recursive:true,force:true});}
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  assert(process.argv.length===4,"usage: node pipeline/sound/tape-proof.mjs DIR INDEPENDENT_REVIEW_SHA256");
  console.log(JSON.stringify(prove(process.argv[2],process.argv[3]),null,2));
}
