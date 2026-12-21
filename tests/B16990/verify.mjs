import assert from "node:assert/strict";
import {readFileSync,realpathSync} from "node:fs";
import {dir,inputs,json,digest,masterHash,receiptHash} from "./input.mjs";
import {decode,loudness} from "../../pipeline/sound/lib/files.mjs";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {checkReadBack,db,peak} from "../../tools/lib/audiochecks.mjs";

export const pin="a3ab4db266a6f0aca2ce607d1b51f827fc48202d3b725a0997494b6fb7a05bff";
const cfg=json("config/showcase.json"),checks=cfg.elevenlabs.checks;
export const limit=cfg.mix.truePeakMaxDb;
const names=["max","L","R","fold"];
export const factor=d=>10**(d/20);
export function bounds(levels){
  return [0,1].map(i=>{
    // b = unadjusted T3 minus Ti peak; x = Gi minus G3.
    // 0 < b-x <= 3 across ALL views and all three encodings.
    const rows=levels.flatMap(({codec,parts})=>names.map((view,j)=>({
      codec,view,b:parts[2].p[j]-parts[i].p[j]})));
    const lo=Math.max(...rows.map(r=>r.b-3)),hi=Math.min(...rows.map(r=>r.b));
    assert(lo<hi,"no linked scalar interval: HOLD");
    const x=(lo+hi)/2;
    return {key:"T"+(i+1),lo,hi,x,marginDb:(hi-lo)/2,rows};
  });
}
function lag(ref,x){
  let max=-Infinity,k;
  for(let s=-32;s<=32;s++){
    let ab=0,aa=0,bb=0;
    for(let i=0;i<ref.length;i++){
      const a=ref[i],b=x[i+s]??0;
      aa+=a*a;bb+=b*b;ab+=a*b;
    }
    const r=ab/Math.sqrt(aa*bb);
    if(r>max){max=r;k=s;}
  }
  assert(k===0 && max>.9,"mapping or timing drift");
  return {lag:k,r:max};
}
const views=([l,r])=>[l,r,l.map((v,i)=>(v+r[i])/2)];
export function inspect(){
  assert.equal(realpathSync(dir),dir);
  const bytes=readFileSync(dir+"/encoded.json");
  assert.equal(digest(bytes),pin);
  const encoded=JSON.parse(bytes);
  assert.equal(encoded.masterHash,masterHash);assert.equal(encoded.receiptHash,receiptHash);
  const regions=inputs();
  const refs=regions.map(({raw,frames})=>views([0,1].map(c=>
    Float32Array.from({length:frames},(_,i)=>raw.readInt16LE(4*i+2*c)/32768))));
  const levels=["pcm","opus","mp3"].map(codec=>{
    const parts=regions.map(({key,frames,rawSha256},i)=>{
      const ref=refs[i];
      let data=ref,ffmpeg=null;
      if(codec!=="pcm"){
        const item=encoded.records.find(r=>r.key===key && r.codec===codec);
        assert.equal(item.rawSha256,rawSha256);
        const path=dir+"/"+item.name;
        assert.equal(digest(readFileSync(path)),item.sha256);
        const d=decode(path);
        assert.equal(d.rate,48000);assert.equal(d.codec,codec);assert.equal(d.channels,2);
        data=[...d.chans,d.mono];
        ffmpeg=loudness(path).truePeak;assert(Number.isFinite(ffmpeg));
      }
      const p=data.map(x=>db(peak(x)));
      const tp=data.map(x=>truePeakDb([x]));
      const metrics=data.map((x,j)=>{
        assert.equal(x.length,frames);
        const readback=checkReadBack(ref[j],48000,x,48000,checks);
        assert(readback.every(c=>c.pass),JSON.stringify(readback));
        const edge=Math.abs(x.at(-1));
        const tail=db(peak(x.subarray(frames-480)));
        const refTail=db(peak(ref[j].subarray(frames-480)));
        assert(Number.isFinite(tail) && tail>refTail-6,"tail lost");
        return {...lag(ref[j],x),tail,refTail,edge,head:Math.abs(x[0])};
      });
      return {key,data,frames,p:[Math.max(p[0],p[1]),...p],tp,ffmpeg,metrics};
    });
    return {codec,parts};
  });
  const intervals=bounds(levels);
  const relative=[...intervals.map(j=>j.x),0];
  return {regions:regions.map(({raw,...r})=>r),encoded,levels,intervals,relative};
}
export function verify(bank,commonDb=0){
  const {levels,relative,intervals}=bank;
  const gainDb=relative.map(x=>x+commonDb),gain=gainDb.map(factor);
  const results=levels.map(({codec,parts})=>{
    const rows=parts.map(({data,p,tp,ffmpeg,...meta},i)=>{
      const scaled=data.map(x=>x.map(s=>s*Math.fround(gain[i])));
      const final=scaled.map(x=>db(peak(x)));
      const post=scaled.map(x=>truePeakDb([x]));
      assert(Math.max(...post,(ffmpeg??-Infinity)+gainDb[i])<=limit);
      assert(Math.min(...final)>checks.peakMinDb);
      return {...meta,p,tp,ffmpeg,post,final:[Math.max(final[0],final[1]),...final]};
    });
    const deltas=[0,1].map(i=>rows[2].final.map((v,j)=>v-rows[i].final[j]));
    assert(deltas.flat().every(d=>d>0 && d<=3));
    return {codec,rows,deltas};
  });
  return {gainDb,gain,commonDb,intervals,results};
}
