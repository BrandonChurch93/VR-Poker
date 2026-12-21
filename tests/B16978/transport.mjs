import assert from "node:assert/strict";
import {test} from "node:test";
import {execFileSync} from "node:child_process";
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
import {harness} from "./candidate.mjs";
import {retained} from "./retained.mjs";

const [pcm,opus,mp3]=retained(), origin=1752;
const frames=s=>Math.round(s*48000);
const at=(n,part,deck=1)=>[n,part,"thing:bought."+deck];
const pair=[at(0,"T1"),at(18,"T2")],full=[...pair,at(33,"T3")];
const base=[[0,"eject"],[18,"play"]];
async function run(asset,actions=base,{leave=-1,miss=[],batch=[],until=60,whole=false}={}){
  const e=createShopEngine(),w=emptyWorld(config,1987,"live"),mem=newWorkMemory();
  for(let i=0;i<2;i++){e.buyDirect("boombox");e.advanceTicks(600);}
  let cursor=e.syncWorld(w,e.sounds.length);
  const boxes=w.shop.bought.map(({uid},i)=>makeThing(w.things,"boombox",[i ? .4 : -.4,1,.8],{id:uid,data:{bought:uid}}));
  const h=await harness(e,asset),motion=[];
  if(whole){
    // Counterfactual only: put the exact full private decode at the existing
    // single stock trigger. No sidecar and no filesystem or manifest entry.
    assert.equal(asset,null);
    const full={numberOfChannels:2,length:81600,sampleRate:48000,duration:1.7,
      getChannelData:i=>pcm.channels[i]};
    const {pieces,buffer}=h.loader;
    h.loader.pieces=id=>id==="tape.load"?[{file:"private.full",seconds:1.7,loop:null}]:pieces(id);
    h.loader.buffer=(id,n)=>id==="tape.load"?full:buffer(id,n);
  }
  for(let n=0;n<=until;n++){
    const tick=origin+n;
    e.tick=w.tick=tick;
    e.readWorld(w);
    const keys=actions.filter(a=>a[0]===n);
    for(const [i,side] of ["left","right"].entries()){
      const [,key,id=1]=keys[i]??[],hand=w.hands[side],box=boxes[id-1];
      Object.assign(hand,{tracked:true,pinch:0,curl:[0,0,0,0,0],holds:null,wrist:{p:[0,0,0],q:[0,0,0,1]}});
      const off=indexTipOf(side,hand.wrist,hand.pinch,hand.curl);
      hand.wrist.p=key?[box.p[0]+BOOM_KEYS.x[key]-off[0],
        box.p[1]+BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius-off[1],box.p[2]+BOOM_KEYS.z-off[2]]:[0,3,0];
    }
    const orders=new Map();
    for(const use of worksHeard(w,undefined,mem,config,orders,[],e.buying.looseItems))
      e.useItem(use,{kind:"boombox",uid:orders.get(use)});
    e.step();cursor=e.syncWorld(w,cursor);
    const d=hingeOf(w.shop,boxes[0].id);
    motion.push(doorShare(d.tapeDoorOpen,d.tapeDoorMovedAtTick,d.tapeDoorOpenAtMove,tick));
    w.tick=tick+1;
    if(n===leave)await h.leave();
    if(!batch.includes(n)){
      const raw=JSON.stringify(w.sound.events);
      h.draw(w,!miss.includes(n));h.draw(w);
      assert.equal(JSON.stringify(w.sound.events),raw);
    }
    h.audio.advance(1/60);
  }
  assert(!h.site.asked.some(s=>s.includes("tape.load")||s.includes("B16978")));
  assert.equal(h.player.stats().waitingForFile,0);
  return {...h,motion,rows:w.sound.events,summary:h.attacks.map(({source,window:v,tick})=>{
    assert.equal(frames(source.started.when),(tick-origin)*800);
    const r=asset.regions.find(x=>x.key===v.part);
    for(const c of [0,1]){
      const view=source.buffer.getChannelData(c);
      assert.equal(view.buffer,asset.channels[c].buffer);
      assert.equal(view.byteOffset-asset.channels[c].byteOffset,r.offsetFrames*4);
      assert.equal(view.length,r.frames);
    }
    return [tick-origin,v.part,v.source];
  })};
}

test("empty shipped load; strict two-format approval remains false",()=>{
  const stock=JSON.parse(execFileSync("git",["show","HEAD:public/audio/manifest.json"],{maxBuffer:8000000}));
  assert.equal(stock.items["tape.load"],undefined);
  assert.deepEqual([pcm,opus,mp3].map(x=>x.passes),[true,true,false]);
  assert.deepEqual(mp3.errors,["fold: T3 dominance"]);
  assert.equal(mp3.spread[2].toFixed(6),"3.091352");
});
test("disabled parity: no master, no new logs or changes to transport",async()=>{
  const a=await run(null),b=await run(pcm);
  assert.deepEqual(a.summary,[]);
  assert.deepEqual(a.rows,b.rows);
  assert.deepEqual(a.motion,b.motion);
  assert.equal(b.audio.starts.length-a.audio.starts.length,3);
  assert(!a.audio.starts.some(s=>s.buffer.length===81600));
  assert(!b.audio.starts.some(s=>s.buffer.length===81600));
  a.close();b.close();
});
test("negative: one full master on the stock load starts the closure 1.120 s late",async()=>{
  const r=await run(null,base,{whole:true});
  const loads=r.audio.starts.filter(s=>s.buffer.length===81600);
  assert.equal(loads.length,1);
  const [s]=loads;
  assert.equal(s.buffer.getChannelData(0),pcm.channels[0]);
  assert.equal(s.playbackRate.value,1);
  assert.equal(s.started.offset,0);
  assert.equal(s.stopped,null);
  assert.equal(frames(s.started.when),18*800);
  const close=r.motion.findIndex((share,i)=>i>18 && share===0);
  assert.equal(close,33);
  assert.equal(frames(s.started.when)+pcm.regions[2].offsetFrames-close*800,53760);
  r.close();
});
for(const asset of [pcm,opus,mp3])test(asset.codec+" timing only: actual settled tick, not full-file lag",async()=>{
  const r=await run(asset);
  assert.deepEqual(r.summary,full);
  assert(r.motion[32]>0 && r.motion[33]===0);
  const [load]=r.rows.filter(x=>x.id==="tape.load");
  assert.equal(load.tick,origin+18);
  assert.deepEqual(r.rows.filter(x=>x.tick===load.tick).map(x=>x.id),
    ["tape.buttons","tape.load","tape.hiss",config.music.tape.id]);
  const [,seat,close]=r.attacks;
  const elapsed=frames(close.source.started.when-seat.source.started.when);
  assert.equal(elapsed,12000);
  assert.equal(close.window.offset-elapsed,53760);
  assert.equal(seat.source.buffer.length-elapsed,5280);
  assert(r.attacks.every(a=>!a.source.connected));
  r.close();
});
for(const [name,keys,options,expected,cuts] of [
  ["stop before closure",[[24,"stop"]],{},pair,[[1,24]]],
  ["stop on closure",[[33,"stop"]],{},pair,[[1,33]]],
  ["stop both tails",[[34,"stop"]],{},full,[[1,34],[2,34]]],
  ["eject both tails without cutting latch",[[34,"eject"]],{},[...full,at(34,"T1")],[[1,34],[2,34]]],
  ["eject reload",[[24,"eject"],[27,"play"]],{},[...pair,at(24,"T1"),at(27,"T2"),at(42,"T3")],[[1,24],[2,27]]],
  ["play again",[[24,"play"]],{},full,[]],
  ["overlapping idle deck",[[24,"eject",2]],{},[...pair,at(24,"T1",2),at(33,"T3")],[]],
  ["handoff",[[10,"eject",2],[24,"play",2]],{},[pair[0],at(10,"T1",2),pair[1],at(24,"T2",2),at(39,"T3",2)],[[2,24]]],
  ["leave and return",[],{leave:24},pair,[[1,24,2400]]],
  ["leave then fresh reload",[[28,"eject"],[31,"play"]],{leave:24},
    [...pair,at(28,"T1"),at(31,"T2"),at(46,"T3")],[[1,24,2400],[2,31]]],
  ["missed onset no late resume",[],{miss:[18]},[pair[0],full[2]],[]],
  ["missed settlement no catchup",[],{batch:[33]},pair,[]],
  ["batched stop",[[24,"stop"]],{batch:[24,25]},pair,[[1,26]]],
  ["play and stop unseen",[[20,"stop"]],{batch:[18,19]},[pair[0]],[]],
])test(name,async()=>{
  const r=await run(opus,[...base,...keys],options);
  assert.deepEqual(r.summary,expected);
  for(const [i,t,n=96] of cuts){
    const {source:s,gain}=r.attacks[i];
    assert.notEqual(s.stopped,null);
    assert.equal(frames(s.stopped),t*800+n);
    if(n===96)assert.deepEqual(gain.calls.slice(-3).map(c=>[c.kind,c.value,frames(c.time)]),
      [["cancel",1,t*800],["set",1,t*800],["ramp",0,t*800+96]]);
  }
  for(const [i,a] of r.attacks.entries())if(!cuts.some(c=>c[0]===i)){
    if(i===0 || (name==="handoff" && i===1))continue; // opening released by Play
    assert.equal(a.source.stopped,null,"no stale stop on "+a.window.token);
    assert.equal(a.gain.value,1);
  }
  r.close();
});
test("same tick eject then play: no spurious opening or settlement",async()=>{
  const r=await run(opus,[[0,"eject"],[0,"play"]]);
  assert.deepEqual(r.summary,[at(0,"T2")]);r.close();
});
