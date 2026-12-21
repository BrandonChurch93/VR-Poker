import {test} from "node:test";
import assert from "node:assert/strict";
import {deckWindows} from "../../src/shop/deck-cues.ts";
import {tapeWindow,tapeGain,tapeVoices,TAPE_RELEASE_FRAMES} from "../../src/sound/tape-window.ts";
import {TUNING} from "../../src/sound/tuning.ts";

const regions=[["T1",0,19680],["T2",34080,17280],["T3",65760,15840]]
  .map(([key,offsetFrames,frames])=>({key,offsetFrames,frames}));
const edge=(kind,tick,rowIndex,source="thing:A")=>({kind,tick,rowIndex,source,at:[0,1,.8],share:kind==="reseat"?1:0});
const start=edge("release",0,1),play=edge("reseat",1,2),close=edge("settled",16,2);
const event=(w,ramp)=>tapeWindow(w,regions,81600,ramp);
const batch=(edges,ramp)=>deckWindows(edges).map(w=>event(w,ramp)).filter(Boolean);

test("first frame unattenuated, stop holds at unity, exact frame before silence",()=>{
  const [a,b,c]=batch([start,play,close]);
  assert.deepEqual([a.start,a.release,a.end,b.start,b.end,c.start,c.end],[0,800,896,800,18080,12800,28640]);
  assert.deepEqual([a.offset,b.offset,c.offset],[0,34080,65760]);
  assert.deepEqual([-1,0,799,800,848,896].map(n=>tapeGain(a,n)),[0,1,1,1,.5,0]);
  assert(Math.abs(tapeGain(a,895)-1/96)<1e-12);
  assert.equal(tapeGain(b,800),1);assert.equal(tapeGain(c,12800),1);
  assert.equal(b.end-c.start,5280);
});
test("cancellation through the closure tick cannot synthesize an impact",()=>{
  for(const k of ["stop","release"]){
    const result=batch([start,play,edge(k,16,3),edge("retire",16,4),close]);
    assert.deepEqual(result.map(x=>x.part),k==="stop"?["T1","T2"]:["T1","T2","T1"]);
    assert.equal(result[1].end,12896);
  }
});
test("two outgoing marker voices and a new latch share one tick without key collision",()=>{
  const earlier=[start,play,close];
  const before=batch(earlier).slice(1);
  const all=batch([...earlier,edge("release",17,3),edge("retire",17,4)]);
  for(const order of [all,[...all].reverse()]){
    const voices=tapeVoices(before,order,13600);
    assert.deepEqual(voices.map(x=>x.part),["T2","T3","T1"]);
    assert.deepEqual(voices.map(x=>tapeGain(x,13648)),[.5,.5,1]);
    assert.deepEqual(tapeVoices(voices,order,13696),[all.at(-1)]);
  }
});
test("incremental drains match continuously running offline tokens across sixty reversals",()=>{
  const log=Array.from({length:60},(_,i)=>edge(i%2?"reseat":"release",i,10+i));
  const offline=batch(log);
  let carry=[],live=[];
  for(const e of log){
    const now=800*e.tick,windows=deckWindows([e],carry);
    carry=windows.filter(w=>w.endTick===null);
    const due=windows.map(w=>event(w));
    live=tapeVoices(live,due,now);
    assert.deepEqual(tapeVoices(live,due,now),live);
    for(const n of [now,now+95,now+96,now+799]){
      const active=voices=>voices.filter(x=>tapeGain(x,n)>0).map(x=>[x.token,tapeGain(x,n)]);
      assert.deepEqual(active(live),active(offline));
    }
  }
});
test("no held zero-length attack, missed start, backfill or stale stop",()=>{
  const tie=batch([start,edge("reseat",0,2)]);
  assert.deepEqual(tie.map(w=>w.part),["T2"]);
  assert.deepEqual(tapeVoices([],tie,1),[]);
  const [x]=batch([start]),[old]=batch([start,play]);
  assert.deepEqual(tapeVoices([],[old],800),[]);
  const other={...x,source:"thing:B"};
  assert.deepEqual(tapeVoices([other],[old],800),[other]);
  assert.deepEqual(tapeVoices([x],[old],900),[]);
});
test("natural end always wins over a late release, never reaches another region",()=>{
  const [x]=batch([start,edge("stop",24,2)],2400);
  assert.equal(x.end,19680);assert.equal(tapeGain(x,x.end),0);
  const [y]=batch([start,edge("stop",25,2)]);
  assert.equal(y.release,null);assert.equal(y.end,19680);
});
test("stock linear end model and hard-cut control; no change to tuning",()=>{
  const floor=Math.round(TUNING.stopFadeSeconds*48000);
  assert.equal(floor,2400);assert.equal(TAPE_RELEASE_FRAMES,96);
  const [x]=batch([start,play],floor);
  for(let j=0;j<=floor;j++)assert(Math.abs(tapeGain(x,800+j)-(floor-j)/floor)<1e-12);
  const [hard]=batch([start,play],0);
  assert.equal(tapeGain(hard,800),0);
});
test("reject unsafe frame or overlapping marker",()=>{
  const [w]=deckWindows([start]);
  assert.throws(()=>event(w,1.2),RangeError);
  assert.throws(()=>tapeWindow(w,regions,81599),RangeError);
  assert.throws(()=>tapeWindow(w,regions.map(r=>({...r,offsetFrames:0})),81600),RangeError);
  assert.throws(()=>event({...w,startTick:Number.MAX_SAFE_INTEGER}),RangeError);
});
