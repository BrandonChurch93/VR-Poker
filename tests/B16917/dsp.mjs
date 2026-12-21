// Stereo proof, adapted from B16888 bdda11b82567. Invoked only after stage.mjs has
// verified immutable buyer calls, distinct originals and the required blind records.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {lstatSync,mkdtempSync,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {brightHz,farFromOthers} from "../../pipeline/sound/lib/pieces.mjs";
import {checkBasics,checkOne,checkReadBack,checkSound,db,peak,PIECE_MIN_SECONDS,soundingParts} from "../../tools/lib/audiochecks.mjs";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {decode,loudness,sha,wavHeader} from "../../pipeline/sound/lib/files.mjs";
import {joinParts,M66,partLength,PART_ROWS,partsMayBuy} from "../../pipeline/sound/lib/parts.mjs";
import {setsOf,PEAK_MARGIN_DB} from "../../pipeline/sound/lib/ship.mjs";
import {solve,regions} from "../B16951/solve.mjs";

const json=path=>JSON.parse(readFileSync(new URL("../../"+path,import.meta.url),"utf8"));
const cfg=json("config/showcase.json"), checks=cfg.elevenlabs.checks;
const id="tape.load", spec=PART_ROWS[id], row=json("sound/sounds.json").sounds.find(x=>x.id===id);
const formats=setsOf(json("audio/FORMAT.json")), rate=48000, limit=cfg.mix.truePeakMaxDb;
const held=new Set([
  "1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb",
  "b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981",
]);
const hash=b=>createHash("sha256").update(b).digest("hex");
// These are the rejected whole takes, never join inputs. Refuse even a new
// valid header around a contiguous one-second excerpt of the original PCM.
function exclusions(){
  return ["take1","take1.remake"].map((suffix,i)=>{
    const b=read(new URL("../../audio/sfx/source/tape.load."+suffix+".wav",import.meta.url),600000);
    assert.equal(hash(b),[...held][i],"historical exclusion digest");
    return b.subarray(44);
  });
}
function read(path,max){
  const s=lstatSync(path);
  assert(s.isFile() && s.size>0 && s.size<=max,"expected bounded regular file: "+path);
  return readFileSync(path);
}
function pass(lines){
  for(const l of lines)assert(l.pass,l.name+": "+l.detail);
}
export function source(p,b,call,content){
    const rejected=exclusions(),digest=hash(b),m={frames:(b.length-44)/(2*b.readUInt16LE(22))};
    assert(!held.has(digest),"historic whole");
    // Require the project's exact PCM header and byte count; do not let a forgiving
    // decoder accept a truncated stream, a wrong rate or an unexpected container.
    const channels=b.readUInt16LE(22);
    assert([1,2].includes(channels) && b.subarray(0,44).equals(wavHeader(b.length-44,rate,channels)),"PCM16/48k header");
    assert(Number.isSafeInteger(m.frames) && m.frames*2*channels===b.length-44,"frame count");
    pass([partLength(p,m.frames/rate,checks.lengthToleranceFraction)]);
    assert(!rejected.some(pcm=>pcm.includes(b.subarray(44))),"held PCM excerpt");
    const original=Array.from({length:channels},(_,c)=>
      Float32Array.from({length:m.frames},(_,n)=>b.readInt16LE(44+2*(n*channels+c))/32768));
    const mono=fold(original);
    const bounds=[...original,mono].map(s=>{
      pass([...checkBasics(s,rate,{seconds:p.seconds},checks),...checkOne(s,rate,checks)]);
      const runs=soundingParts(s,rate,checks);
      assert(runs.some(r=>r.end-r.start>=PIECE_MIN_SECONDS-1e-9),"no whole event");
      return [Math.round(runs[0].start*rate),Math.round(runs.at(-1).end*rate)];
    });
    // Union, not intersection: a transient on just one side may not be trimmed.
    const from=Math.min(...bounds.map(b=>b[0])),to=Math.max(...bounds.map(b=>b[1]));
    const chans=[original[0].slice(from,to),original.at(-1).slice(from,to)];
    const fingerprint=hash(Buffer.from(mono.slice(from,to).buffer));
    assert(!content.has(fingerprint),"duplicate content"); content.add(fingerprint);
    return {chans,rate,evidence:{key:p.key,call,digest,channels,frames:m.frames,from,to,bounds,
      mapping:channels===1?"0→L,0→R":"0→L,1→R",foldSha256:fingerprint,
      seconds:(to-from)/rate,brightHz:brightHz(mono.slice(from,to),rate),
      trimmedSha256:chans.map(s=>hash(Buffer.from(s.buffer)))}};
}
function fold(chans){
  return chans.length===1?chans[0]:chans[0].map((v,i)=>(v+chans[1][i])/2);
}
export function stereoWav(chans,float){
  const width=float?4:2,bytes=Buffer.alloc(chans[0].length*2*width);
  const header=wavHeader(bytes.length,rate,2);
  if(float){
    header.writeUInt16LE(3,20); header.writeUInt32LE(rate*8,28);
    header.writeUInt16LE(8,32); header.writeUInt16LE(32,34);
  }
  chans.forEach((s,c)=>s.forEach((v,i)=>{
    assert(Number.isFinite(v) && (float || Math.abs(v)<=1),"invalid sample");
    if(float)bytes.writeFloatLE(v,4*(2*i+c));
    else bytes.writeInt16LE(Math.round(v*32767),2*(2*i+c));
  }));
  return Buffer.concat([header,bytes]);
}
function readings(chans,file){
  const mixer=truePeakDb(chans),ffmpeg=loudness(file).truePeak;
  assert([mixer,ffmpeg].every(Number.isFinite),"true peak unavailable");
  return {mixer,ffmpeg,max:Math.max(mixer,ffmpeg)};
}
export function checkCeiling(r){
  assert([r.mixer,r.ffmpeg].every(x=>Number.isFinite(x)&&x<=limit),"readback ceiling");
}
export function assemble(parts,tmp,calibration){
  // joinParts works in mono. Use the higher-peak side of each event as the
  // timing and gain reference only. Never play or encode that reference.
  const refs=parts.map(({chans})=>({rate,samples:peak(chans[0])>=peak(chans[1])?chans[0]:chans[1]}));
  const j=joinParts(id,refs,{rowSeconds:row.seconds,truePeakMaxDb:limit,
    under:calibration.under,joinSeconds:calibration.gap/rate});
  pass(j.lines);
  const stereo=[new Float32Array(j.sum.length),new Float32Array(j.sum.length)];
  const places=j.places.map((place,i)=>{
    const start=Math.round(place.start*rate),end=start+parts[i].chans[0].length;
    const gain=10**(place.gainDb/20);
    stereo.forEach((s,c)=>s.set(parts[i].chans[c].map(v=>v*gain),start));
    const laid=db(Math.max(...stereo.map(s=>peak(s.subarray(start,end)))));
    assert(Math.abs(laid-j.gains[i].targetPeakDb)<=M66.peakWithinDb,"laid peak");
    return {key:place.key,start,end,gainDb:place.gainDb,laidPeakDb:laid};
  });
  // Measure both actual channels jointly, not the reference channel or fold.
  const measure=chans=>{
    const file=join(tmp,"measure.wav");
    writeFileSync(file,stereoWav(chans,true));
    return readings(chans,file);
  };
  const before=measure(stereo);
  const gainDb=before.max>limit?limit-before.max-PEAK_MARGIN_DB:0;
  assert(gainDb>=-3,"M106 escalation required");
  const chans=gainDb?stereo.map(s=>s.map(v=>v*10**(gainDb/20))):stereo;
  const after=gainDb?measure(chans):before;
  checkCeiling(after);
  const gainBy=before.mixer>=before.ffmpeg?"mixer":"ffmpeg";
  return {chans,places,ceiling:{limit,before,gainBy,gainDb,after}};
}

export function inspect(samples,places,gapFrames=Math.round(spec.join.startSeconds*rate)){
  assert(samples.length<=row.seconds*rate && samples.length===places.at(-1).end,"joined length");
  pass(checkSound(samples,rate,row,checks).filter(l=>l.name!=="length"));
  pass(checkOne(samples,rate,checks));
  const ranges=places.map(({key,start,end})=>{
    const s=samples.subarray(start,end),runs=soundingParts(s,rate,checks);
    assert(runs.some(r=>r.end-r.start>=PIECE_MIN_SECONDS-1e-9),"lost part "+key);
    return {key,peakDb:db(peak(s)),from:start+Math.round(runs[0].start*rate),
      to:start+Math.round(runs.at(-1).end*rate)};
  });
  const gaps=[];
  for(let i=0;i<2;i++){
    const gap=ranges[i+1].from-ranges[i].to,delta=ranges[2].peakDb-ranges[i].peakDb;
    assert(gap>=spec.join.minSeconds*rate && gap<=spec.join.maxSeconds*rate,"audible gap");
    const silence=samples.subarray(places[i].end,places[i+1].start);
    assert(silence.length===gapFrames && gapFrames>=rate*spec.join.minSeconds &&
      gapFrames<=rate*spec.join.maxSeconds,"gap frames");
    assert(peak(silence)<=peak(samples)*10**(-checks.silenceBelowPeakDb/20),"sound in gap");
    assert(delta>0 && delta<=spec.levels.under[places[i].key].maxDb,"T3 dominance");
    gaps.push(gap);
  }
  return {ranges,gaps};
}

// Require each decoded event to match its own channel. Where the sides differ,
// also compare the stereo difference signal: mono collapse or a swap must fail.
function similarity(a,b){
  let aa=0,bb=0,ab=0;
  for(let i=0;i<a.length;i++){aa+=a[i]*a[i];bb+=b[i]*b[i];ab+=a[i]*b[i];}
  return aa&&bb?ab/Math.sqrt(aa*bb):0;
}
export function checkMapping(source,decoded,places){
  return places.map(({key,start,end})=>{
    const [l,r,a,b]=[...source,...decoded].map(s=>s.subarray(start,end));
    const left=similarity(l,a),right=similarity(r,b);
    assert(left>.9 && right>.9,"channel correspondence");
    const side=l.map((v,i)=>v-r[i]),out=a.map((v,i)=>v-b[i]);
    const correlation=peak(side)?similarity(side,out):null;
    if(correlation===null)assert(peak(out)<=peak(l)*.01,"dual mono diverged");
    else assert(correlation>.8,"stereo difference lost");
    return {key,left,right,side:correlation};
  });
}
export function compose(parts,root){
  assert(!partsMayBuy().ok&&parts.length===3,"closed-plan proof only");
  assert.deepEqual(parts.map(p=>p.evidence.key),["T1","T2","T3"]);
  const calibration=solve(parts);
  assert(calibration.feasible,"M50 preflight: "+JSON.stringify(calibration));
  const tmp=mkdtempSync(join(root,"private-"));
    const {chans,places,ceiling}=assemble(parts,tmp,calibration);
    const wav=join(tmp,"stereo.wav");
    writeFileSync(wav,stereoWav(chans,false));
    function verify(file,codec){
      const d=decode(file);
      assert(d.codec===codec && d.channels===2 && d.rate===rate,"codec or format");
      const tp=readings(d.chans,file); checkCeiling(tp);
      const mapping=checkMapping(chans,d.chans,places);
      const tracks=[...d.chans,d.mono].map((s,c)=>{
        pass(checkReadBack(c===2?fold(chans):chans[c],rate,s,d.rate,checks));
        return {channel:["L","R","fold"][c],mixer:truePeakDb([s]),...inspect(s,places,calibration.gap)};
      });
      return {codec,channels:d.channels,rate,frames:d.mono.length,sha256:sha(file),tp,mapping,tracks};
    }
    const master=verify(wav,"pcm_s16le");
    assert.deepEqual(formats.map(s=>[s.name,s.sfx.channels,s.rate]),[["opus",2,rate],["mp3",2,rate]]);
    const results=formats.map(set=>{
      const file=join(tmp,"proof."+set.ext);
      execFileSync("ffmpeg",["-v","error","-nostdin","-i",wav,"-map","0:a:0",
        "-af","pan=stereo|c0=c0|c1=c1",...set.codec,"-b:a",set.sfx.kbps+"k",
        "-ar",String(rate),"-map_metadata","-1","-fflags","+bitexact","-flags:a","+bitexact",file]);
      return {...verify(file,set.name),before:master.tp,kbps:set.sfx.kbps};
    });
    const evidence=parts.map(p=>p.evidence);
    return {status:"PRIVATE MEASUREMENT ONLY",authorized:false,privateDir:tmp,
      parts:evidence,far:farFromOthers(evidence),places,ceiling,master,results,calibration,regions:regions(places)};
}
