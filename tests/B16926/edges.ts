import assert from "node:assert/strict";
import { test } from "node:test";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { HAND } from "../../src/hands/skeleton";
import { indexTipOf } from "../../src/shop/touch";
import { BOOM_KEYS, keysPressed, newKeysOn, type BoomKey } from "../../src/shop/boomkeys";
import { createShopEngine } from "../../src/shop/engine";
import { deckWindows, type DeckWindow } from "../../src/shop/deck-cues";

function room(enabled = true) {
  const e = createShopEngine(), w = emptyWorld(config, 1987);
  for (let i = 0; i < 2; i++) { e.buyDirect("boombox"); e.advanceTicks(600); }
  let cursor = e.syncWorld(w);
  const [a, b] = w.shop.bought.map(({uid}, i) =>
    makeThing(w.things, "boombox", [i ? .4 : -.4, 1, .8], {id:uid, data:{bought:uid}}));
  assert.equal(b.id, "bought.2");
  const edges = enabled ? e.recordDeckCues() : [];
  const on = newKeysOn(), h = w.hands.left;
  const origin: Vec3 = [0,0,0];
  Object.assign(h, { tracked:true, pinch:0, curl:[0,0,0,0,0], holds:null, wrist:{p:origin,q:[0,0,0,1]} });
  const off = indexTipOf("left", h.wrist, h.pinch, h.curl);
  function frame(t:number, key?:BoomKey, deck = a) {
    w.tick = e.tick = t;
    e.readWorld(w);
    const [x,y,z] = deck.p;
    h.wrist.p = key ? [x+BOOM_KEYS.x[key]-off[0], y+BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius-off[1],
      z+BOOM_KEYS.z-off[2]] : [0,3,0];
    const orders = new Map();
    for (const action of keysPressed(w,on,orders))
      e.useItem(action,{kind:"boombox",uid:orders.get(action)});
    e.step();
    cursor = e.syncWorld(w,cursor);
  }
  return {e,w,a,b,edges,frame, windows:()=>deckWindows(edges),
    summary:()=>deckWindows(edges).map(x=>[x.part,x.startTick,x.endTick])};
}

test("actual tip contacts; recorded control ticks, motion, position, exact stock parity",()=>{
  function run(enabled:boolean) {
    const r=room(enabled);
    for(let t=1752;t<=2143;t++) {
      if(t===1887) r.a.p[0]=-.55;
      r.frame(t,t===1752||t===1991?"eject":t>=1872&&t<1878||t===2111?"play":t===1904?"stop":undefined);
    }
    return r;
  }
  const r=run(true), stock=run(false);
  assert.deepEqual(r.w.sound.events,stock.w.sound.events);
  assert.deepEqual(r.e.exportMemory(),stock.e.exportMemory());
  assert.deepEqual(stock.e.drainDeckCues(),[]);
  assert.deepEqual(r.summary(),[["T1",1752,1872],["T2",1872,1904],["T3",1887,1904],
    ["T1",1991,2111],["T2",2111,null],["T3",2126,null]]);
  assert.deepEqual(r.windows().slice(0,3).map(x=>x.at[0]),[-.4,-.4,-.55]);
  for(const x of r.windows()){
    const row=r.w.sound.events[x.rowIndex];
    assert.equal(row.source,x.source);
    assert.equal(row.id,x.part==="T1"?"tape.buttons":"tape.load");
  }
});

test("mid-swing reversal, running Eject's own stop cannot kill its latch, held/repeated taps",()=>{
  const r=room();
  r.frame(1300,"eject"); r.frame(1301,"play"); r.frame(1302);
  r.frame(1303,"play"); r.frame(1304,"eject"); r.frame(1305); r.frame(1306,"eject");
  r.frame(1316); r.frame(1320,"stop");
  assert.deepEqual(r.summary(),[["T1",1300,1301],["T2",1301,1304],["T1",1304,1320]]);
  assert.ok(r.edges.some(x=>x.kind==="retire"&&x.tick===1304));
  assert.ok(r.edges[1].share>0 && r.edges[1].share<1);
});

test("other deck idle stop cannot interrupt; handoff retires only old deck",()=>{
  const r=room();
  r.frame(1300,"eject");r.frame(1320,"play");r.frame(1321,"stop",r.b);
  r.frame(1322,"eject",r.b);r.frame(1323,"play",r.b);r.frame(1335);r.frame(1338);
  assert.deepEqual(r.summary(),[["T1",1300,1320],["T2",1320,1323],["T1",1322,1323],["T2",1323,null],["T3",1338,null]]);
  assert.equal(r.windows()[4].source,"thing:"+r.b.id);
});

for(const cause of ["stop","eject","late","away","leave"] as const)
  test(cause+" on settlement boundary: no stale T3",()=>{
    const r=room();r.frame(1300,"eject");r.frame(1320,"play");
    if(cause==="away") r.a.where="away";
    if(cause==="leave") r.e.onNightEnd();
    r.frame(cause==="late"?1336:1335,cause==="stop"||cause==="eject"?cause:undefined);
    r.frame(1350);
    assert.equal(r.windows().some(x=>x.part==="T3"),false);
    assert.ok(r.windows()[1].endTick);
  });

test("incremental consumption and disposal",()=>{
  const r=room();
  let carry: readonly DeckWindow[]=[];
  const closed:DeckWindow[]=[];
  for(const [t,k] of [[1300,"eject"],[1320,"play"],[1335,undefined],[1340,"stop"]] as const){
    r.frame(t,k);
    const all=deckWindows(r.e.drainDeckCues(),carry);
    closed.push(...all.filter(x=>x.endTick!==null));carry=all.filter(x=>x.endTick===null);
    assert.deepEqual(r.e.drainDeckCues(),[]);
  }
  assert.equal(carry.length,0);
  assert.deepEqual(closed.map(x=>x.part),["T1","T2","T3"]);
  r.e.disposeDeckCues();r.frame(1341,"eject");assert.deepEqual(r.e.drainDeckCues(),[]);
});

test("zero-distance reversal: preserve stock request, no zero-length latch or imaginary impact",()=>{
  const r=room();
  r.frame(1300,"eject");r.frame(1300,"play");r.frame(1315);
  assert.equal(r.w.sound.events.filter(x=>x.id==="tape.load").length,1);
  assert.deepEqual(r.summary(),[["T2",1300,null]]);
});

test("stale settlement index and duplicate settlement cannot start an extra part",()=>{
  const r=room();
  r.frame(1300,"eject");r.frame(1320,"play");r.frame(1335);
  const [release,reseat,shut]=r.edges;
  const before=structuredClone(r.edges);
  assert.deepEqual(deckWindows([release,reseat,{...shut,rowIndex:release.rowIndex},shut,shut]),r.windows());
  assert.deepEqual(r.edges,before);
  r.e.restoreMemory(r.e.exportMemory());
  assert.deepEqual(r.e.drainDeckCues(),[]);
});
