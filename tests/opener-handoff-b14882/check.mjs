// Offline receipt audit only; no browser or game needed.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const r=JSON.parse(readFileSync(new URL("../../deliver/looks/B14882/receipt.json",import.meta.url)));
assert.equal(r.stamp.commit,"478354a5b860175f1e2cdcd91d4d7bb4d22059d6");
assert.equal(r.tree,"23acd77f3005f82551d368aaced661399f4bd5ea");
assert(r.complete && r.cleanAtEnd && !r.stamp.changes && r.fresh && r.http===200);
assert(r.dom.length && r.dom.every(e=>e[1]) && !r.errors.length && !r.shopFaults.length);
assert(r.changes.every(([, ,s])=>s.total===800&&!s.autoplay&&!s.orders&&!s.bought&&!s.open&&s.made<=1));
const mark=name=>r.marks.find(m=>m.label===name);
const events=kind=>r.events.filter(([,source,e])=>source==="game"&&e.kind===kind);
const player=kind=>events(kind).filter(x=>x[2].seat==="You");
const poses=new Map(r.poses.map(p=>[p[0],p]));
const beer="beer_bottle.0";
assert(mark("ready").made===0 && !mark("ready").beer);
assert.equal(mark("01-taken").beer.data.from,"beer_case");
assert.deepEqual(r.events.filter(x=>x[1]==="activity"&&x[2].cue?.startsWith("beer.")).map(([t,,e])=>[t,e.cue,e.id]),
  [[3940,"beer.take",beer],[5287,"beer.pop",beer]]);
assert(!r.earlyPop && r.popAfterRetake);
assert(mark("03-laid").tool.asleep && mark("03-laid").beer.data.sealed);
assert(mark("04-right").right==="bottle_opener" && mark("04-right").beer.data.sealed);
assert.deepEqual(mark("05-after").caps.filter(x=>x.data.from===beer).map(x=>x.id),["cap.3"]);
const xz=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])*1000;
let peak=0,peakTick=0,second=0;
for(let t=3940;t<=10844;t++){
  const [,id,where,held,sealed,p,q,hand,tool,,,asleep]=poses.get(t);
  assert.equal(id,beer);
  assert.equal(sealed,t<5287);
  if(t<4176)assert.equal(held,"left");
  else {
    assert(where==="table" && !held && xz(p,r.bottleAim)===0 && p[1]===.855);
    assert(q[0]===0 && q[2]===0);
  }
  assert.equal(hand,t>=4512&&t<4827?"left":t>=5083&&t<5527?"right":null);
  if(t>=4827&&t<5083){assert.equal(xz(tool,r.toolAim),0);assert.equal(asleep,t>=4836);}
  if(t>=5527){
    second=Math.max(second,xz(tool,r.toolAim));
    assert.equal(xz(tool,poses.get(5527)[8]),0);
    if(t<=5631)assert.equal(asleep,t>=5536);
    const lift=1000*(tool[1]-.742);
    if(t>=5536&&lift>peak){peak=lift;peakTick=t;}
  }
}
assert(second<.00011 && peakTick===6527 && peak<2.743);
assert.equal(mark("returned").beer.data.fill,1);
assert.deepEqual(events("money_spent"),[]);assert.deepEqual(events("move_refused"),[]);
assert.deepEqual(player("ante_paid").map(x=>x[2].dollars),[10]);
assert.deepEqual(player("move").map(x=>[x[2].move,x[2].dollars]),[["check",0],["call",20]]);
assert.deepEqual(player("cards_swapped").map(x=>x[2].count),[1]);
assert.equal(mark("06-draw").dealt,5);
assert.deepEqual(events("pot_ended").map(x=>[x[2].endedBy,x[2].winners,x[2].potDollars]),[["showdown",["Sal"],100]]);
assert.equal(events("hand_ended")[0][2].dollarsAfter.You,170);
assert.equal(mark("after-show").hand,2);
console.log({heldLeft:4512,firstRest:4836,heldRight:5083,popped:5287,secondRest:5536,secondErrorMm:second,peakMm:peak,peakTick,hand:2});
