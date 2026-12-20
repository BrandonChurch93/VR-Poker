// Offline receipt only. This verifies the game's attribution, not a stream striking a face.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const dir=new URL("../../deliver/looks/B14886/",import.meta.url);
const load=name=>JSON.parse(readFileSync(new URL(name,dir)));
const r=load("receipt.json"),mark=label=>r.marks.find(m=>m.label===label);
const rows=source=>r.events.filter(e=>e[2]===source);
const game=kind=>rows("game").map(e=>e[3]).filter(e=>e.kind===kind);
const player=kind=>game(kind).filter(e=>e.seat==="You");
const things=name=>game("thing_done").filter(e=>e.name===name);
const at=t=>r.history.find(e=>e[0]===t)[2];
const range=(a,b)=>r.history.filter(e=>e[0]>=a&&e[0]<=b).map(e=>e[2]);
const paid=s=>s.served.find(g=>g[0]==="bought.1");
assert.deepEqual(r.stamp,load("dist.stamp.json"));
assert.equal(r.stamp.commit,"fb08a312a129f62582215b04d46df89723c2fa95");
assert.equal(r.tree,"be1eb8c547f088e14ba5b55b80b507572fba4526");
assert(r.complete&&r.finishedPoker&&r.cleanStart&&r.cleanEnd&&!r.stamp.changes&&r.fresh&&!r.errors.length);
assert.equal(r.dom.length,53);assert(r.dom.every(e=>e[1]));
assert.equal(r.ticks,15147);assert.equal(r.shots.length,11);
assert.deepEqual(r.before,{seat:false,sit:"Sit down",visible:true,enabled:true});
assert.deepEqual(r.after,r.before);
assert.deepEqual(game("money_spent").map(e=>[e.what,e.to,e.dollars]),[["glass","house",10]]);
assert.deepEqual(mark("served").bought.map(g=>[g.item,g.uid]),[["glass","bought.1"]]);
assert.equal(things("hands.fist.vince").length,1);
assert.equal(mark("fist").temper.Vince,2);
for(const [, ,s] of r.history){
  assert(!s.autoplay&&!s.dodge&&s.total===800);
  assert.deepEqual(s.served.find(g=>g[0]==="glass.You"),["glass.You",null,"table",true,0.5]);
}
const five=mark("01-five");
assert(five.cards.length===5&&five.cash===190&&five.pot===40);
for(const s of range(6564,7241)){
  assert(s.left==="bought.1"&&paid(s)[1]==="left"&&s.grab[0]===6563);
  assert.equal(s.cash,180);assert.equal(s.pot,40);
  assert.deepEqual(s.cards,five.cards);assert.deepEqual(s.pending,five.pending);
}
assert.equal(at(6564).left,"bought.1");
const tip=mark("07-tip");
assert(tip.measure.flow&&tip.measure.gap<0.4&&tip.temper.Vince===3);
assert.deepEqual(rows("table").filter(e=>e[3].what==="spill").map(e=>[e[0],e[3].id,e[3].on]),[[7035,"bought.1","felt"]]);
assert.deepEqual(rows("sound").filter(e=>e[3].id==="liquid.poured").map(e=>[e[0],e[3].source]),[[7035,"Vince"]]);
assert.deepEqual(things("hands.drink.vince").map(e=>e.happenedTick),[7034]);
assert.deepEqual(things("temper.vince.3").map(e=>e.answerTo),[{event:"hands.drink.vince",tick:7034}]);
assert.deepEqual(rows("take").map(e=>[e[0],e[3]]),[[7241,["bought.1"]]]);
assert.equal(at(7241).left,"bought.1");
assert.equal(at(7243).left,null);
assert.equal(paid(at(7242))[2],"away");
for(const s of range(7242,12367)){
  assert.equal(paid(s)[2],"away");assert.deepEqual(s.kept,[["bought.1",true]]);
}
assert.deepEqual(player("move").map(e=>[e.move,e.dollars]),[["check",0],["call",20]]);
assert.deepEqual(player("cards_swapped").map(e=>e.count),[1]);
assert.deepEqual(game("move_refused"),[]);
assert.equal(r.marks.find(m=>m.pending?.what==="show").pot,100);
assert.deepEqual(game("pot_pushed").map(e=>e.to),[["Sal"]]);
assert.deepEqual(game("hand_ended").map(e=>[e.tick+1,e.dollarsAfter.You]),[[12368,160]]);
assert.deepEqual(rows("back").map(e=>[e[0],e[3].map(g=>g.id)]),[[12368,["bought.1"]]]);
assert.equal(paid(at(12369))[2],"table");assert.equal(paid(at(12384))[3],true);
const next=mark("10-next");
assert(next.hand===2&&next.cards.length===5&&next.cash===150&&next.pot===50);
assert.equal(paid(next)[2],"table");
assert.deepEqual(player("ante_paid").map(e=>e.dollars),[10,10]);
assert.deepEqual(game("night_ended").map(e=>[e.reason,e.handsPlayed]),[["left",1]]);
console.log({trusted:r.dom.length,ticks:r.ticks,spillSurface:"felt",gapM:tip.measure.gap,drink:"Vince",taken:7241,returned:12368});
