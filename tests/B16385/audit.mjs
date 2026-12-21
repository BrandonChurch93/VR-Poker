// One capture only. Wrap a contiguous slice in a WAV header; never remix or resample.
import {readFileSync as read,writeFileSync as write,readdirSync,copyFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
const root="out/work/B16385-visit/",dest="tests/B16385/";
const receipt=existsSync(root+"receipt.json")?JSON.parse(read(root+"receipt.json")):null,hz=receipt?.audio.rate??48000;
const names=readdirSync(root),sha=b=>createHash("sha256").update(b).digest("hex");
for(const file of names.filter(n=>n==="receipt.json"||n.endsWith(".png")).sort()){
  copyFileSync(root+file,dest+file);
  console.log(sha(read(dest+file)),file);
}
const offsets=names.filter(n=>/^pcm-\d+\.raw$/.test(n)).map(n=>Number(n.slice(4,-4))).sort((a,b)=>a-b);
const block=16384;
console.log({hz,first:offsets[0],end:offsets.at(-1)+block,blocks:offsets.length,gaps:receipt?.gap,errors:receipt?.errors,partial:!receipt});
// For incomplete uploads, use PNG UTC relative to nearest progress stamp
// only as a search window, then align directly on captured waveform samples.
const windows=[];
if(!receipt){
  const logs=read(dest+"visit.log","utf8").split("\n").filter(x=>x.startsWith("{")).map(x=>JSON.parse(x));
  const pics=logs.filter(x=>x.name?.endsWith(".png"));
  const trace=logs.filter(x=>x.progress);
  console.log("Inferred sample rate from AudioContext/received block count (partial)",trace.at(-1).progress.blocks*block/trace.at(-1).progress.ac);
  for(const [idx,id] of ["D1.08","D1.09","D1.10","A6.23","B6.01"].entries()){
    const pic=pics[idx],t=Date.parse(pic.utc),p=trace.filter(x=>Date.parse(x.utc)<=t).at(-1);
    const center=Math.round(hz*(p.progress.ac+(t-Date.parse(p.utc))/1000-4));
    const bytes=JSON.parse(read("public/faces/"+id+".json"));
    windows.push({id,picture:pic.name,start:center,end:center+Math.round(bytes.seconds*hz)});
  }
}
const events=receipt?receipt.starts.map(x=>{
  const start=Math.round(hz*Math.max(x.ac,x.when));
  const end=start+receipt.decoded.find(d=>d.id===x.id).samples-Math.round(hz*x.offset);
  return {id:x.id,tick:x.tick,start,end,peak:x.peak,signal:x.signal?.tick,ended:x.ended?.tick};
}):windows;
console.log(events);
const spans=[];
for(const i of offsets){
  if(spans.at(-1)?.hi===i)spans.at(-1).hi+=block;
  else spans.push({lo:i,hi:i+block});
}
const choices=[];
// A slow renderer can miss a line in the rAF meter. Independently match each
// original decoded Opus waveform against the final two channels near its start.
for(const x of events){
  const span=spans.find(s=>s.lo<=x.start&&s.hi>=x.end);
  if(!span){console.log(x.id,"capture discontinuity or missing samples");continue;}
  const range=receipt?hz:12*hz;
  const lo=Math.max(span.lo,x.start-range),hi=Math.min(span.hi,x.end+range);
  const chunk=Buffer.alloc((hi-lo)*8);
  for(const i of offsets.filter(i=>i+block>lo&&i<hi)){
    read(root+"pcm-"+i+".raw").copy(chunk,Math.max(0,i-lo)*8,Math.max(0,lo-i)*8,Math.min(block,hi-i)*8);
  }
  const result=JSON.parse(execFileSync("python3",["-c",`
import numpy as np, scipy.signal as signal, subprocess, json, sys
pcm=np.frombuffer(sys.stdin.buffer.read(),dtype="<f4").reshape(-1,2).astype(float)
voice=np.frombuffer(subprocess.check_output(["ffmpeg","-loglevel","error","-i",sys.argv[1],"-f","f32le","-ac","1","-ar",sys.argv[2],"-"]),dtype="<f4").astype(float)
N=len(voice)
rows=[]
for ch in pcm.T:
    dots=signal.correlate(ch,voice,mode="valid",method="fft")
    j=int(np.argmax(np.abs(dots)))
    norm=np.linalg.norm(ch[j:j+N])*np.linalg.norm(voice)
    nulls=[]
    for k in (j-4*48000,j+4*48000,j-2*N,j+2*N):
        if k<0 or k+N>len(ch):continue
        denom=np.linalg.norm(ch[k:k+N])*np.linalg.norm(voice)
        nulls.append([k-j,float(dots[k]/denom) if denom else 0])
    rows.append([j,float(dots[j]/norm) if norm else 0,N,nulls])
print(json.dumps(rows))
`,"public/audio/opus/voice/"+x.id+".ogg",String(hz)],{input:chunk}));
  const [lag,correlation,n]=result.slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
  x.match=lo+lag;x.correlation=correlation;
  console.log(x.id,"matched sample",x.match,"exclusive end",x.match+n,"search from",lo,"L/R [lag, normalized correlation, samples, nulls [relative lag, correlation]]",JSON.stringify(result));
  if(!receipt){x.end=x.match+n;x.start=x.match;}
}
for(const {lo,hi} of spans)for(const x of events)for(const y of events){
  if(x.start>y.start||x.start<lo||y.end>hi||!(Math.abs(x.correlation)>.1)||!(Math.abs(y.correlation)>.1))continue;
  const seconds=Math.min(35,Math.floor((hi-lo)/hz),Math.max(18,Math.ceil((y.end-x.start)/hz)+6));
  if(seconds<15||y.end-x.start>hz*seconds)continue;
  const margin=Math.floor((seconds*hz-y.end+x.start)/2);
  const first=Math.max(lo,Math.min(x.start-Math.min(margin,hz*4),hi-seconds*hz)),last=first+seconds*hz;
  const inside=events.filter(e=>e.start>=first&&e.end<=last&&Math.abs(e.correlation)>.1);
  const partial=events.filter(e=>e.end>first&&e.start<last&&!inside.includes(e));
  const score=100*inside.length-10*partial.length+Math.min(3,(x.start-first)/hz,(last-y.end)/hz);
  choices.push({first,last,seconds,score,ids:inside.map(e=>e.id)});
}
choices.sort((a,b)=>b.score-a.score);
console.log({spans:spans.length,choice:choices[0]});
assert.ok(choices.length,"No complete target in a contiguous 15–35 second window");
const {first,last,seconds}=choices[0];
const pcm=Buffer.alloc(seconds*hz*8);
let at=first;
for(const i of offsets){
  if(i+block<=first||i>=last)continue;
  const bytes=read(root+"pcm-"+i+".raw");
  assert.equal(bytes.length,block*8);
  const lo=Math.max(i,first),hi=Math.min(i+block,last);
  assert.equal(lo,at);
  bytes.copy(pcm,(lo-first)*8,(lo-i)*8,(hi-i)*8);
  at=hi;
}
assert.equal(at,last);
let peak=0,L=0,R=0,diff=0;
for(let k=0;k<pcm.length;k+=8){
  const l=pcm.readFloatLE(k),r=pcm.readFloatLE(k+4);
  peak=Math.max(peak,Math.abs(l),Math.abs(r));L+=l*l;R+=r*r;diff+=(l-r)**2;
}
assert.ok(Number.isFinite(peak)&&L>0&&R>0&&diff>0);
const rms=x=>Math.sqrt(x/(last-first));
const header=Buffer.alloc(56);
header.write("RIFF");header.writeUInt32LE(pcm.length+48,4);header.write("WAVEfmt ",8);
header.writeUInt32LE(16,16);header.writeUInt16LE(3,20);header.writeUInt16LE(2,22);
header.writeUInt32LE(hz,24);header.writeUInt32LE(hz*8,28);header.writeUInt16LE(8,32);header.writeUInt16LE(32,34);
header.write("fact",36);header.writeUInt32LE(4,40);header.writeUInt32LE(last-first,44);
header.write("data",48);header.writeUInt32LE(pcm.length,52);
const file=dest+"exchange.wav";
write(file,Buffer.concat([header,pcm]),{flag:"wx"});
assert.ok(read(file).subarray(56).equals(pcm));
console.log({first,last,seconds,peak,leftRms:rms(L),rightRms:rms(R),sideDifferenceRms:rms(diff),pcm:sha(pcm),wav:sha(read(file))});
for(const x of events)if(x.match)console.log(x.id,"relative matched seconds",(x.match-first)/hz,(x.match+x.end-x.start-first)/hz);
const captions={"D1.08":"Sal: Kid, your friend doesn't say much.","D1.09":"Donnie: He's shy.","D1.10":"Vince: I like him already.","A6.23":"Donnie: Bet!","B6.01":"Sal: On you, new guy."};
const stamp=i=>new Date(Math.round(1000*(i-first)/hz)).toISOString().slice(11,23);
const cues=events.filter(e=>choices[0].ids.includes(e.id)).map(e=>stamp(e.match)+" --> "+stamp(e.match+e.end-e.start)+"\n"+captions[e.id]);
write(dest+"exchange.vtt","WEBVTT\n\n"+cues.join("\n\n")+"\n",{flag:"wx"});
