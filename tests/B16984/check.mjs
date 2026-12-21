import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {retained} from "../B16978/retained.mjs";
import {measure,plan,runs} from "./math.mjs";
for(const [file,expected] of [["README.md","38156c63706b4f946ba225d25039630caac03b1d"],
  ["transport.mjs","64610d60fd99f6acb53a26a51715b80e04e449f9"]])
  assert.equal(execFileSync("git",["hash-object","tests/B16978/"+file],{encoding:"utf8"}).trim(),expected);
const assets=retained();
const native=JSON.parse(readFileSync(new URL("./native.json",import.meta.url)));
assert.equal(native.state,"suspended");
assert.equal(native.time,0);
const pcm=measure(assets[0].channels,assets[0].channels).byView[2];
const fmt=x=>JSON.stringify(x,(_,v)=>typeof v==="number"?Number(v.toFixed(7)):v);
for(const a of assets){
  const {byView,diag,cuts}=measure(a.channels,assets[0].channels);
  assert(byView.every((v,i)=>v.delta===0 && Math.abs(v.spread-a.spread[i])<1e-9));
  assert(Object.values(cuts).every(c=>c.residual.every(x=>x===0)));
  assert.equal(cuts.stopBefore.end,24*800+96);
  assert.equal(cuts.stopBoth.end,34*800+96);
  assert.equal(cuts.leave.end,24*800+2400);
  assert.equal(plan(runs.controller)[2].start-plan(runs.controller)[1].start,12000);
  assert.equal(byView[2].spread<=3,a.codec!=="mp3");
  const graph=native.codecs[["master.wav","proof.ogg","proof.mp3"][assets.indexOf(a)]];
  assert.deepEqual([graph.frames,graph.channels,graph.rate,graph.scheduled,graph.disconnected],
    [81600,2,48000,15,15]);
  assert.deepEqual(graph.cuts,JSON.parse(fmt(cuts)));
  assert.equal(graph.fold.delta,0);
  assert.equal(graph.fold.spread<=3,a.codec!=="mp3");
  assert(Math.abs(graph.fold.spread-byView[2].spread)<0.000003);
  for(const r of [graph.fold,byView[2]]){
    assert.equal(r.onsetSpread,r.spread);
    assert.equal(r.inclusiveSpread,r.spread);
    assert(r.onset[1].pos<215200 && r.onset[2].pos>=220480);
  }
  const diffs=byView[2].isolated.map((x,i)=>x-pcm.isolated[i]);
  assert(Math.abs(diffs[2]-diffs[0]-(byView[2].spread-pcm.spread))<1e-9);
  console.log("change vs PCM",fmt(diffs),"net",fmt(diffs[2]-diffs[0]));
  // Separate a retiring voice from any new onset. Last retained sample
  // before its exclusive end, not a claim of measured device silence.
  for(const key of ["stopBefore","stopBoth","leave","reload"]){
    const list=plan(runs[key]).filter(v=>v.release<v.end);
    const last=list.map(v=>{
      const index=v.offset+v.end-1-v.start;
      assert(index>=v.offset && index<v.offset+v.length);
      const [l,r]=a.channels.map(c=>c[index]);
      return Math.max(Math.abs(l),Math.abs(r),Math.abs((l+r)/2))/v.ramp;
    });
    console.log(a.codec,key,"last retiring magnitude FS",fmt(last));
  }
  console.log(a.codec,fmt({spreads:byView.map(x=>x.spread),fold:byView[2],diag}));
  if(a===assets[0])console.log(fmt(cuts));
}
