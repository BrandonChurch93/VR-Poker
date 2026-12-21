import assert from "node:assert/strict";
import {readFileSync as read,writeFileSync as save} from "node:fs";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
const base="out/work/B16256/";
const [a,b]=["fixed","moving"].map(k=>JSON.parse(read(base+k+".json")));
for(const k of ["projection","used","row","head","path","takeSha256"]) assert.deepEqual(a[k],b[k]);
assert.notEqual(a.sha256,b.sha256);
const results=[];
for(const x of [a,b]){
  const data=read(base+x.name);
  assert.equal(createHash("sha256").update(data).digest("hex"),x.sha256);
  assert.deepEqual([data.readUInt16LE(20),data.readUInt16LE(22),data.readUInt32LE(24),data.readUInt16LE(34),data.length],[1,2,48000,16,44+3200*x.ticks]);
  const windows=[];
  for(const [from,to] of [[0,.2],[.2,.4],[.4,.6],[.6,.8],[.8,1],[1,1.2],[1.2,1.38],[.2,1.38],[1.38,2.9]]){
    let L=0,R=0;
    for(let i=Math.round(from*48000);i<Math.round(to*48000);i++){
      L+=data.readInt16LE(44+4*i)**2;
      R+=data.readInt16LE(46+4*i)**2;
    }
    windows.push({from,to,rightOverLeftDb:L&&R?10*Math.log10(R/L):null,
      stereoRmsDbfs:L+R?10*Math.log10((L+R)/(2*48000*(to-from)*32768**2)):null});
  }
  const proc=spawnSync("ffmpeg",["-nostdin","-hide_banner","-i",base+x.name,"-filter:a","ebur128=peak=true","-f","null","-"],{encoding:"utf8"});
  assert.equal(proc.status,0);
  const summary=proc.stderr.split("Summary:").at(-1).trim();
  results.push({name:x.name,sha256:x.sha256,windows,summary});
}
const text=JSON.stringify(results,null,2)+"\n";
save(base+"pcm.json",text,{flag:"wx"});
console.log(text.trim());
