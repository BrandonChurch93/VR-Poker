// Local read-only technical probe. Neither a delivery manifest nor an approval.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {sha,decode} from "../../pipeline/sound/lib/files.mjs";

const dir="out/work/B16959-final";
let cache;
export function retained(){
  if(cache)return cache;
  const receipt=join(dir,"technical.json");
  assert.equal(sha(receipt),"e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191");
  const {regions,pcm,results}=JSON.parse(readFileSync(receipt));
  assert.deepEqual(regions.map(r=>[r.key,r.offsetFrames,r.frames]),
    [["T1",0,19680],["T2",34080,17280],["T3",65760,15840]]);
  const assets=["master.wav","proof.ogg","proof.mp3"].map((file,i)=>{
    const meta=[pcm,...results][i],path=join(dir,file);
    assert.equal(sha(path),meta.sha256);
    const d=decode(path);
    assert.equal(d.codec,meta.codec);
    assert.equal(d.channels,2);
    assert.equal(d.rate,48000);
    assert.equal(d.mono.length,81600);
    const spread=[...d.chans,d.mono].map(ch=>{
      const peaks=regions.map(r=>{
        let p=0;
        for(const n of ch.subarray(r.offsetFrames,r.offsetFrames+r.frames))p=Math.max(p,Math.abs(n));
        assert(p>0 && Number.isFinite(p));
        return 20*Math.log10(p);
      });
      return Math.max(...peaks)-Math.min(...peaks);
    });
    return {codec:d.codec,regions,channels:d.chans,spread,errors:meta.errors,
      passes:meta.errors.length===0 && spread.every(v=>v<=3)};
  });
  return cache=assets;
}
