// Live control logic, dry arithmetic only. No player, device, encoder or output file.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {config} from "../../src/core/config.ts";
import {emptyWorld} from "../../src/core/world.ts";
import {HAND} from "../../src/hands/skeleton.ts";
import {makeThing} from "../../src/scenes/table/things.ts";
import {indexTipOf} from "../../src/shop/touch.ts";
import {BOOM_KEYS} from "../../src/shop/boomkeys.ts";
import {worksHeard,newWorkMemory} from "../../src/shop/hears.ts";
import {createShopEngine} from "../../src/shop/engine.ts";
import {hingeOf} from "../../src/shop/decks.ts";
import {doorShare} from "../../src/shop/boomdoor.ts";
import {deckWindows} from "../../src/shop/deck-cues.ts";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {TUNING} from "../../src/sound/tuning.ts";
import {peak,db} from "../../tools/lib/audiochecks.mjs";
import {sha,decode} from "../../pipeline/sound/lib/files.mjs";

const root=process.argv[2]??"out/work/B16959-final";
const report=join(root,"technical.json");
assert.equal(sha(report),"e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191");
const record=JSON.parse(readFileSync(report));
const regions=Object.fromEntries(record.regions.map(x=>[x.key,x]));
const tick=48000/config.clock.tickHz;
assert.equal(tick,800);
const origin=1752;

// A delivered shop receipt. One tip per key; no injected work or synthesized sound rows.
function contacts(delay,interrupt=null,after=0){
  const e=createShopEngine(),w=emptyWorld(config,1987),mem=newWorkMemory();
  e.buyDirect("boombox"); e.advanceTicks(600);
  let cursor=e.syncWorld(w);
  const uid=w.shop.bought.find(x=>x.item==="boombox").uid;
  const box=makeThing(w.things,"boombox",[0,1,.8],{id:uid,data:{bought:uid}});
  const edges=e.recordDeckCues();
  function pose(side,key){
    const h=w.hands[side];
    Object.assign(h,{tracked:true,pinch:0,curl:[0,0,0,0,0],holds:null,wrist:{p:[0,0,0],q:[0,0,0,1]}});
    const off=indexTipOf(side,h.wrist,h.pinch,h.curl);
    h.wrist.p=key?[box.p[0]+BOOM_KEYS.x[key]-off[0],
      box.p[1]+BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius-off[1],box.p[2]+BOOM_KEYS.z-off[2]]:[0,3,0];
  }
  const moved=[];
  for(let n=0;n<=delay+Math.max(37,after+1);n++){
    w.tick=e.tick=origin+n;
    e.readWorld(w);
    pose("left",n===0?"eject":interrupt && n===delay+after?interrupt:null);
    pose("right",n===delay?"play":null);
    const orders=new Map();
    for(const use of worksHeard(w,undefined,mem,config,orders,[],e.buying.looseItems)){
      assert.equal(use.item,"boombox");assert.equal(orders.get(use),uid);
      e.useItem(use,{kind:"boombox",uid});
    }
    e.step();cursor=e.syncWorld(w,cursor);
    const h=hingeOf(w.shop,uid);
    moved.push(doorShare(h.tapeDoorOpen,h.tapeDoorMovedAtTick,h.tapeDoorOpenAtMove,w.tick));
  }
  const rows=w.sound.events.filter(r=>r.source==="thing:"+uid);
  assert.deepEqual(rows.filter(r=>r.id==="tape.load").map(r=>r.tick),[origin+delay]);
  assert.deepEqual(rows.filter(r=>r.key==="boombox.tape"&&r.action==="play").map(r=>r.tick),[origin+delay]);
  assert.equal(rows.filter(r=>r.id==="tape.buttons").length,interrupt?3:2);
  const windows=deckWindows(edges);
  const expected=delay?["T1","T2"]:["T2"];
  if(delay&&(!interrupt||after>15))expected.push("T3");
  if(interrupt==="eject")expected.push("T1");
  assert.deepEqual(windows.map(x=>x.part),expected);
  if(delay>=18)assert.equal(moved[18],1);
  if(delay===1)assert(moved[1]>0&&moved[1]<1);
  const shut=windows.find(x=>x.part==="T3");
  if(shut){assert.equal(shut.startTick,origin+delay+15);assert.equal(moved[delay+15],0);assert(moved[delay+14]>0)}
  if(interrupt){
    for(const key of ["boombox.tape","boombox.hiss"])
      assert.deepEqual(rows.filter(r=>r.key===key&&r.action==="stop").map(r=>r.tick),[origin+delay+after]);
    for(const x of windows.filter(x=>x.part!=="T1"))assert.equal(x.endTick,origin+delay+after);
    if(interrupt==="eject")assert.equal(windows.at(-1).endTick,null);
  }
  return {delay,interrupt,after,opening:moved[delay],windows:windows.map(x=>{
    const {offsetFrames,frames}=regions[x.part],start=(x.startTick-origin)*tick;
    return {part:x.part,start,offset:offsetFrames,length:frames,
      stop:Math.min(start+frames,x.endTick===null?Infinity:(x.endTick-origin)*tick)};
  })};
}

const trials=[120,18,1,0].map(n=>contacts(n));
const pairs=Array.from({length:25},(_,i)=>contacts(i+1));
const interruptions=["stop","eject"].flatMap(k=>Array.from({length:35},(_,i)=>contacts(18,k,i+1)));
console.log("controls",JSON.stringify(trials));
console.log("cut examples",JSON.stringify(interruptions.filter(x=>x.after===15||x.after===16)));
const rnd=x=>Number(x.toFixed(6));
function score(d){
  const views=[...d.chans,d.mono];
  const sample=(s,w,n)=>n>=w.start&&n<w.stop?s[w.offset+n-w.start]:0;
  function jumps(t,n){
    const at=(s,i)=>t.windows.reduce((sum,w)=>sum+sample(s,w,i),0);
    return views.map(s=>rnd(Math.abs(at(s,n)-at(s,n-1))));
  }
  // Only overlapping spans plus a sinc guard for the local true peak.
  function overlap(w,v){
    const from=v.start,to=Math.min(w.stop,v.stop);
    if(to<=from)return null;
    const readings=views.map(s=>{
      const span=Float32Array.from({length:to-from+64},(_,j)=>{
        const i=from+j-32;
        return sample(s,w,i)+sample(s,v,i);
      });
      return [rnd(db(peak(span.subarray(32,-32)))),rnd(truePeakDb([span]))];
    });
    return {frames:to-from,readings};
  }
  // Compare hard stop, a hypothetical linear release of the outgoing
  // instance alone, and never cutting the latch. No new audio is stored.
  function local(t,mode){
    const n=(t.delay+t.after)*tick;
    const fade=Math.round(48000*TUNING.stopFadeSeconds);
    const frames=mode==="uncut"?Math.max(0,regions.T1.frames-n):fade;
    return views.map(s=>{
      const span=Float32Array.from({length:frames+64},(_,j)=>{
        const i=n+j-32;
        let sum=0;
        for(const w of t.windows){
          if(i<w.start||i>=w.start+w.length)continue;
          const g=i<w.stop||mode==="uncut"?1:mode==="tail"?Math.max(0,1-(i-w.stop)/fade):0;
          sum+=s[w.offset+i-w.start]*g;
        }
        return sum;
      });
      return rnd(truePeakDb([span]));
    });
  }
  const edges=Object.values(regions).map(r=>[r.key,...views.map(s=>
    [rnd(s[r.offsetFrames]),rnd(s[r.offsetFrames+r.frames-1])])]);
  const schedules=trials.map(t=>{
    const starts=[...new Set(t.windows.flatMap(w=>[w.start,w.stop]))].sort((a,b)=>a-b);
    const transitions=starts.map(n=>[n,jumps(t,n)]);
    const [a,b,c]=t.windows;
    return {delay:t.delay,transitions,uncut:t.delay>0&&t.delay<25?local(t,"uncut"):null,
      tail:local(t,"tail"),hard:local(t,"hard"),
      simultaneous:c?overlap(b,c):null};
  });
  const worst=(set,which)=>set.map(t=>{
    const n=(t.delay+t.after)*tick,step=jumps(t,n);
    return {at:which==="play"?t.delay:t.after,step,max:Math.max(...step)};
  }).sort((a,b)=>b.max-a.max)[0];
  const cuts=Object.fromEntries(["play","stop","eject"].map(k=>[k,
    worst(k==="play"?pairs:interruptions.filter(x=>x.interrupt===k),k)]));
  const extremes=interruptions.filter(t=>t.after===15||t.after===16).map(t=>[t.interrupt,t.after,jumps(t,(t.delay+t.after)*tick)]);
  const worstTail=Object.fromEntries(["play","stop","eject"].map(k=>[k,
    (k==="play"?pairs:interruptions.filter(x=>x.interrupt===k))
      .map(t=>({at:t.interrupt?t.after:t.delay,tail:local(t,"tail")}))
      .sort((a,b)=>Math.max(...b.tail)-Math.max(...a.tail))[0]]));
  return {edges,schedules,cuts,extremes,worstTail};
}
for(const [i,file] of ["master.wav","proof.ogg","proof.mp3"].entries()){
  const f=join(root,file),proof=[record.pcm,...record.results][i];
  assert.equal(sha(f),proof.sha256);
  const d=decode(f);
  assert.equal(d.rate,48000);assert.equal(d.channels,2);assert.equal(d.mono.length,81600);
  assert.equal(d.codec,proof.codec);
  console.log(file,JSON.stringify(score(d)));
}
assert.deepEqual(record.results[1].errors,["fold: T3 dominance"]);
console.log("HOLD; 99 measured control sequences. No audio output.");
