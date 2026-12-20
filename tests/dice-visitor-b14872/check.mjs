// Offline audit of the successful browser visit and the initial lobby observation.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const path=new URL("../../deliver/looks/B14872/",import.meta.url);
const load=file=>JSON.parse(readFileSync(new URL(file,path)));
const initial=load("first/receipt.json"),r=load("second/receipt.json");
assert.equal(initial.failure.phase,"lobby");
assert.equal(initial.inputs.length,0);
assert.equal(initial.before.enabled,false);
assert.deepEqual(initial.stamp,r.stamp);
assert.deepEqual(r.stamp,load("dist.stamp.json"));
assert.equal(r.stamp.commit,"2e4a0c8cf539cc4177abd76f31b5770db9599a67");
assert.equal(r.tree,"da2de69cdf2eb560c7e28160082d4b583b0f6519");
assert(!r.stamp.changes && r.cleanEnd && r.fresh && r.complete && !r.errors.length);
assert.deepEqual(r.before,{seat:false,sit:"Sit down",visible:true,enabled:true});
assert.deepEqual(r.after,r.before);
assert(r.dom.length && r.dom.every(e=>e[1]));
assert(r.history.every(([, ,s])=>!s.autoplay && s.total===800));
const mark=name=>r.marks.find(m=>m.label===name);
const events=(type,kind)=>r.events.filter(([, ,source,e])=>source===type && (!kind||e.kind===kind)).map(e=>e[3]);
const game=kind=>events("game",kind);
assert.equal(mark("01-dice").face.selected,"dice");
assert.deepEqual(events("spend"),[{stacks:1,to:"house",what:"dice"}]);
assert.deepEqual(game("money_spent").map(e=>[e.what,e.dollars]),[["dice",10]]);
assert.deepEqual(mark("served").bought.map(o=>o.item),["dice"]);
const uid=mark("served").bought[0].uid,ids=[uid,uid+".2"];
for(const name of ["served","02-held","released","03-flight","rest","05-next"]){
  const pair=mark(name).dice;
  assert.deepEqual(pair.map(t=>t.id),ids);
  assert(pair.every(t=>t.data.pair===uid));
}
assert(mark("02-held").dice.every(t=>t.heldBy==="right"));
const release=mark("released").tick-1;
assert(mark("released").dice.every(t=>!t.heldBy && t.data.thrown && t.data.throwTick===release));
assert(mark("03-flight").dice.every(t=>t.where==="air"));
const hits=r.events.filter(([, ,source,e])=>source==="table" && e.what==="hit" && e.on==="Sal" && ids.includes(e.id));
assert.deepEqual(hits.map(row=>row[3].id),[ids[1],ids[0]]);
const throws=game("thing_done").filter(e=>e.name.startsWith("hands.throw."));
assert.deepEqual(throws.map(e=>[e.name,e.happenedTick]),[["hands.throw.sal",hits[0][0]-1]]);
assert(mark("rest").dice.every(t=>t.asleep && t.data.restTick>release));
assert.deepEqual(game("move_refused"),[]);
assert.deepEqual(game("ante_paid").filter(e=>e.seat==="You").map(e=>[e.hand,e.dollars]),[[1,10],[2,10]]);
assert.deepEqual(game("move").filter(e=>e.seat==="You").map(e=>[e.move,e.dollars]),[["check",0],["call",20]]);
assert.deepEqual(game("cards_swapped").filter(e=>e.seat==="You").map(e=>e.count),[1]);
assert.deepEqual(game("pot_pushed").map(e=>e.to),[["Sal"]]);
assert.equal(game("hand_ended").length,1);
assert.equal(mark("05-next").hand,2);assert.equal(mark("05-next").cards.length,5);
assert.deepEqual(mark("05-next").pending,{actor:"You",what:"turn"});
assert.deepEqual(events("press"),["watch.help","watch.leave"]);
assert.deepEqual(game("player_left").map(e=>[e.hand,e.midHand]),[[2,true]]);
assert.deepEqual(game("night_ended").map(e=>[e.reason,e.handsPlayed]),[["left",1]]);
assert.equal(r.shots.length,6);
console.log({commit:r.stamp.commit,stepped:r.ticks,trusted:r.dom.length,uid,release,
  hitSteps:hits.map(row=>row[0]),answers:throws.length,paid:game("pot_pushed")[0].to,
  ended:game("hand_ended")[0].tick+1,next:mark("05-next").tick,exit:mark("over").tick,
  lobby:r.after,warnings:r.console.filter(line=>line.startsWith("warning:"))});
