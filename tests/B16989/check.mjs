// Check the saved evidence only. This is not another game or playback run.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {expectedStart} from "./onset.mjs";

const records = name => readFileSync(new URL(name,import.meta.url),"utf8").trim().split("\n").map(JSON.parse);
const facts=new Map(JSON.parse(readFileSync("public/audio/manifest.json")).record.voice.map(r=>[r.id,r]));
const rows=records("results.ndjson");
const codecs=["opus","mp3"];
const [initial]=records("initial-check.json");
assert.equal(initial.completed,11);
assert.deepEqual(initial.problems,codecs.flatMap(codec=>{
  const label=[1,61627,"F1.41",codec];
  return [[...label,"starts",[]],[...label,"panner",null,null,null],
    [...label,"offline",[],[["F1.41",61627,61627,0]]]];
}));
assert.deepEqual(rows.map(r=>r.onset),[10227,10966,3987,13454,22814,26350,35953,61627,67250,73085,75610]);
assert.equal(new Set(rows.map(r=>r.pin)).size,11);
const [control,wait]=records("controls.ndjson");
assert.equal(control.action.state,wait.action.state);
assert.equal(control.captured,false);
assert.equal(control.min,619);
assert.deepEqual(rows.at(-1).action,wait.action);
assert.equal(rows.at(-1).live.filler,72);
assert.equal(rows.at(-1).live.donnie,"fix his hair");
const tally={starts:0,whole:0,interrupted:0,silent:0};
for(const row of rows) {
  const {id,onset,opus,mp3}=row;
  assert.deepEqual(opus.words,mp3.words);
  assert.deepEqual(opus.plan,mp3.plan);
  assert.deepEqual(opus.duck,mp3.duck);
  assert.deepEqual(opus.at,mp3.at);
  for(const codec of codecs) {
    const r=row[codec];
    const {count,remaining}=expectedStart(row,r.words,k=>Math.round(48000*facts.get(k).files[codec].seconds));
    assert.equal(remaining,[13454,61627].includes(onset)?160:0);
    assert.equal(count,Number([10966,35953,73085].includes(onset)));
    assert.equal(r.plan.length,count);
    if(!count) {
      tally.silent++;
      assert.equal(r.at,undefined);
      assert.equal(r.full,0);
      assert.equal(r.tail,0);
      assert.deepEqual(r.duck,r.stock);
      continue;
    }
    tally.starts++;
    assert.equal(r.at.length,3);
    if(onset===73085) {
      tally.whole++;
      assert.equal(r.whole,true);
      assert.equal(r.full,66240);
      assert.equal(r.tail,0);
      assert.deepEqual(r.plan,[[id,onset,null,0]]);
      assert.deepEqual(r.duck,[[73085,316228],[73168,1000000]]);
      continue;
    }
    tally.interrupted++;
    const delay=onset===10966?45:3, next=onset+delay;
    assert.equal(r.whole,false);
    assert.equal(r.full,delay*800);
    assert.equal(r.tail,240);
    assert.deepEqual(r.plan,[[id,onset,next,240]]);
    assert.deepEqual(r.duck,[[onset-5,316228]]);
    assert.deepEqual(r.words.at(-1),[onset===10966?"B3.07":"F1.02",next,next*800,0]);
    assert.equal(r.overlap.extent,240);
    assert.equal(r.overlap.both,0);
    assert.ok(r.overlap.meter>240);
  }
}
assert.deepEqual(tally,{starts:6,whole:2,interrupted:4,silent:16});
console.log(tally);
