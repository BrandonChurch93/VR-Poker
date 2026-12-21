import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,realpathSync} from "node:fs";
import {resolve} from "node:path";
import {wavHeader} from "../../pipeline/sound/lib/files.mjs";

export const digest=b=>createHash("sha256").update(b).digest("hex");
export const masterHash="2c56d7cf1b9333b2ee62686472ea0b5674f501fdb034a0c0adf31490d04b708d";
export const receiptHash="e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191";
export const dir=resolve("out/work/B16990");
export const json=path=>JSON.parse(readFileSync(path,"utf8"));
export function inputs(){
  assert.equal(realpathSync("out/work"),resolve("out/work"));
  const receipt=readFileSync("out/work/B16959-final/technical.json");
  assert.equal(digest(receipt),receiptHash);
  const {places,regions,pcm}=JSON.parse(receipt);
  const master=readFileSync("out/work/B16959-final/master.wav");
  assert.equal(digest(master),masterHash);assert.equal(pcm.sha256,masterHash);
  assert.equal(master.length,44+4*81600);
  assert(master.subarray(0,44).equals(wavHeader(81600*4,48000,2)));
  assert.deepEqual(regions.map(r=>[r.key,r.on,r.offsetFrames,r.frames]),[
    ["T1","release",0,19680],["T2","reseat",34080,17280],["T3","settled",65760,15840]]);
  return regions.map(({key,on,offsetFrames,frames},i)=>{
    const {start,end}=places[i];
    assert(start===offsetFrames && end-start===frames);
    const raw=master.subarray(44+4*start,44+4*end);
    return {key,on,offsetFrames,frames,raw,rawSha256:digest(raw)};
  });
}
