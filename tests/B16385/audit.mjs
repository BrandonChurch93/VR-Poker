// One capture only. Wrap a contiguous slice in a WAV header; never remix or resample.
import {readFileSync as read,writeFileSync as write,readdirSync,copyFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const root="out/work/B16385-visit/",dest="tests/B16385/";
const receipt=JSON.parse(read(root+"receipt.json")),hz=receipt.audio.rate;
const names=readdirSync(root),sha=b=>createHash("sha256").update(b).digest("hex");
for(const file of names.filter(n=>n==="receipt.json"||n.endsWith(".png")).sort()){
  copyFileSync(root+file,dest+file);
  console.log(sha(read(dest+file)),file);
}
const offsets=names.filter(n=>/^pcm-\d+\.raw$/.test(n)).map(n=>Number(n.slice(4,-4))).sort((a,b)=>a-b);
const block=16384;
console.log({hz,first:offsets[0],end:offsets.at(-1)+block,blocks:offsets.length,gaps:receipt.gap,errors:receipt.errors});
const events=receipt.starts.map(x=>{
  const start=Math.round(hz*Math.max(x.ac,x.when));
  const end=start+receipt.decoded.find(d=>d.id===x.id).samples-Math.round(hz*x.offset);
  return {id:x.id,tick:x.tick,start,end,peak:x.peak,signal:x.signal?.tick,ended:x.ended?.tick};
});
console.log(events);
const spans=[];
for(const i of offsets){
  if(spans.at(-1)?.hi===i)spans.at(-1).hi+=block;
  else spans.push({lo:i,hi:i+block});
}
const choices=[];
for(const {lo,hi} of spans)for(const x of events)for(const y of events){
  if(x.start>y.start||x.start<lo||y.end>hi||!x.peak||!y.peak)continue;
  const seconds=Math.min(35,Math.floor((hi-lo)/hz),Math.max(18,Math.ceil((y.end-x.start)/hz)+6));
  if(seconds<15||y.end-x.start>hz*seconds)continue;
  const margin=Math.floor((seconds*hz-y.end+x.start)/2);
  const first=Math.max(lo,Math.min(x.start-Math.min(margin,hz*4),hi-seconds*hz)),last=first+seconds*hz;
  const inside=events.filter(e=>e.start>=first&&e.end<=last&&e.peak);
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
for(const x of events)console.log(x.id,(x.start-first)/hz,(x.end-first)/hz);
