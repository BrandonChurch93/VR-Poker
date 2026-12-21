// Private transport probe. No rendered mix, output device or tape.load registration.
import assert from "node:assert/strict";
import {config} from "../../src/core/config.ts";
import {emptyWorld} from "../../src/core/world.ts";
import {makeThing} from "../../src/scenes/table/things.ts";
import {createShopEngine} from "../../src/shop/engine.ts";
import {deckWindows} from "../../src/shop/deck-cues.ts";
import {tapeWindow,tapeGain} from "../../src/sound/tape-window.ts";

// Input is an accepted shop command, not a synthesized edge. Compare the
// ordered results against explicit part + attack tick expectations.
const base="0e 18p",all="1@0 2@18 3@33",pair="1@0 2@18";
const cases=[
  ["normal",base,all],
  ["recorded spacing","0e 254p","1@0 2@254 3@269"],
  ["no open","0p 8s 15p",""],
  ["first tick reversal","0e 1p","1@0 2@1 3@16"],
  ["same tick, no motion","0e 0p",""],
  ["repeat eject","0e 5e 30e","1@0"],
  ["repeat play",base+" 24p",all],
  ["stop opening","0e 7s","1@0"],
  ["stop before",base+" 24s",pair],
  ["stop on close",base+" 33s",pair],
  ["stop both",base+" 34s",all],
  ["eject before",base+" 24e",pair+" 1@24"],
  ["eject on close",base+" 33e",pair+" 1@33"],
  ["eject both",base+" 34e",all+" 1@34"],
  ["reload",base+" 24e 27p",pair+" 1@24 2@27 3@42"],
  ["idle other",base+" 24eB",pair+" 1@24B 3@33"],
  ["handoff","0e 10eB 18p 24pB","1@0 1@10B 2@18 2@24B 3@39B"],
  ["two openings","0e 0eB","1@0 1@0B"],
  ["handoff closed",base+" 24pB",pair],
  ["stop after end",base+" 60s",all],
  ["quick reversals","0e 2p 4e 6p 8e 10p","1@0 2@2 1@4 2@6 1@8 2@10 3@25"],
];
function trace([name,input,expected],regions){
  const engine=createShopEngine(),world=emptyWorld(config,1987,"live");
  for(let i=0;i<2;i++){engine.buyDirect("boombox");engine.advanceTicks(600);}
  let cursor=engine.syncWorld(world,engine.sounds.length);
  const boxes=world.shop.bought.map(({uid},i)=>
    makeThing(world.things,"boombox",[i ? .4 : -.4,1,.8],{id:uid,data:{bought:uid}}));
  const origin=1752,commands=input.split(" ").map(cmd=>{
    const [,at,key,b]=cmd.match(/^(\d+)([eps])(B?)$/);
    return {at:Number(at),uid:boxes[b?1:0].id,kind:({e:"eject",p:"play",s:"stop"})[key]};
  });
  engine.recordDeckCues();
  const edges=[],live=new Map();
  let carry=[];
  for(let n=0;n<=commands.at(-1).at+40;n++){
    world.tick=engine.tick=origin+n;engine.readWorld(world);
    for(const {at,kind,uid} of commands)if(at===n)
      engine.useItem({item:"boombox",kind},{kind:"boombox",uid});
    engine.step();cursor=engine.syncWorld(world,cursor);
    const batch=engine.drainDeckCues().map(e=>({...e,tick:e.tick-origin}));
    if(!batch.length)continue;
    edges.push(...batch);
    const windows=deckWindows(batch,carry);
    for(const w of windows)live.set(w.token,w);
    carry=windows.filter(w=>w.endTick===null);
  }
  engine.disposeDeckCues();
  const windows=deckWindows(edges);
  assert.deepEqual([...live.values()],windows);
  // A same-tick zero-travel reversal has no audible reseat in this candidate.
  // Keep its control edge for cancellation, not an attack. Never mutate stock.
  const audible=windows.filter(w=>{
    const edge=edges.find(e=>e.rowIndex===w.rowIndex && e.tick===w.startTick && e.source===w.source);
    if(w.part==="T2")return edge.share>0;
    if(w.part==="T1")return edge.share<1;
    return edge.kind==="settled" && edge.share===0;
  });
  const attacks=audible.map(w=>w.part[1]+"@"+w.startTick+(w.source==="thing:"+boxes[1].id?"B":"")).join(" ");
  assert.equal(attacks,expected,name);
  const voices=audible.map(w=>tapeWindow(w,regions,81600));
  for(const v of voices){
    assert.equal(tapeGain(v,v.start),1);
    assert.equal(tapeGain(v,v.end),0);
    if(v.release!==null){
      assert.equal(tapeGain(v,v.release),1);
      assert.equal(v.end,Math.min(v.naturalEnd,v.release+96));
      assert(Math.abs(tapeGain(v,v.end-1)-(1-(v.end-1-v.release)/96))<1e-12);
    }else assert.equal(tapeGain(v,v.end-1),1);
  }
  return {name,input,attacks,voices};
}
export function schedules(regions){
  const runs=cases.map(c=>trace(c,regions));
  assert.equal(runs.length,21);
  return runs;
}
