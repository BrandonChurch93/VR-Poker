// Closed-deck Play and Stop. No Eject, frame capture, tape injection or edits to the night.
import assert from "node:assert/strict";
import {startNight} from "../../src/capture/worldtake";
import {eyesFovDegrees,gameViews} from "../../src/capture/views";
import {config} from "../../src/core/config";
import type {World} from "../../src/core/world";
import {sub} from "../../src/hands/math";
import {mouseHands,type MouseEvent} from "../../src/hands/sources/mouse";
import {tablePort} from "../../src/hands/table-port";
import {readTheList} from "../../src/sound/testing/listread";
import {doorShareOf} from "../../src/shop/boomdoor";

console.log((await readTheList()).said);
const n=startNight({preset:"night.later",seed:451,mode:"live",byHands:true,autoplay:false});
const w=n.engine.world,{aim,from}=gameViews["room.v1"];
const make=()=>mouseHands(config,tablePort,{aspect:16/9,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,16/9)});
const mouse=make(),send=(e:MouseEvent)=>mouse.push(w.tick,e);
let calls=0,x=-.9,y=.95,pinch=-1;
n.setSource({name:mouse.name,at(t,world){
  const input=mouse.at(t,world);pinch=input.hands.right.pinch;
  if(calls++===30)input.presses.push("shop.buy:boombox");
  return input;
}});
const box=()=>w.things.list.find(t=>t.kind==="boombox"&&t.id===w.shop.bought[0]?.uid);
const tape=()=>w.sound.events.filter(e=>e.id.startsWith("tape.")||e.key==="boombox.tape");
function step(k=1){
  while(k-->0){
    n.engine.step(1);
    assert(!w.shop.tapeDoorOpen && doorShareOf(w)===0);
  }
}
function move(a:number,b:number,k:number){
  for(;k>0;k--){x+=(a-x)/k;y+=(b-y)/k;send({type:"move",x,y});step();}
}
function point(k:number){
  const p=box()!.p;
  const aim=mouse.screenOf([p[0],p[1]+.149,p[2]]);
  assert(aim);move(aim[0],aim[1],k);
}
for(let i=0;i<2400&&!box()?.asleep;i++)step();
assert(box()?.asleep);
move(-.9,.95,5);send({type:"down"});step(2);move(.9,-.95,20);send({type:"up"});step(5);
point(20);step(10);send({type:"key",code:"KeyE",down:true});step(60);point(6);step(20);
send({type:"down"});step(120);send({type:"key",code:"KeyE",down:false});step(120);
const id=box()!.id;
assert.equal(w.hands.right.holds,id);assert.equal(tape().length,0);
const grip=w.hands.more.right;
console.log("ready",w.tick,w.shop.bought,box()?.heldBy,box()?.where,w.ui.screen,w.hands.right.tracked,
  w.hands.right.gripBlend,grip.awaitingOpen,grip.recovering,grip.recoveryStep,w.hands.more.bodyWithHead,
  w.hands.autoplay,w.game.over,w.game.view?.nightOver,w.ui.helpOpen,w.ui.hold);

const t=(down:boolean):MouseEvent=>({type:"key",code:"KeyT",down});
// Isolated negative unit controls. Never hand these copies to the live engine.
function guards(){
  const copy=()=>JSON.parse(JSON.stringify(w)) as World;
  const fork=()=>{const m=make();m.load(mouse.save());return m;};
  const negatives:[string,(v:World)=>void][]=[
    ["off seat",v=>v.ui.screen="page"],["over",v=>v.game.over=true],
    ["help",v=>v.ui.helpOpen=true],["leave",v=>v.ui.hold={item:"leave",fromTick:w.tick}],
    ["autoplay",v=>v.hands.autoplay=true],["XR body",v=>v.hands.more.bodyWithHead=true],
    ["tracking",v=>v.hands.right.tracked=false],["opening",v=>v.hands.more.right.awaitingOpen=true],
    ["recovery",v=>v.hands.more.right.recovering=true],["recovery step",v=>v.hands.more.right.recoveryStep=true],
    ["unsettled",v=>v.hands.right.gripBlend=.4],["lost grip",v=>v.hands.right.holds=null],
    ["changed grip",v=>v.hands.right.holds="glass.You"],
    ["other hand",v=>v.things.list.find(o=>o.id===id)!.heldBy="left"],
    ["broken",v=>v.things.list.find(o=>o.id===id)!.data.broken=true],
    ["no receipt",v=>v.shop.bought=[]],
  ];
  for(const [why,disable] of negatives){
    const a=copy(),b=copy();disable(a);disable(b);
    const m=fork(),control=fork();
    m.push(w.tick,t(true));m.push(w.tick,t(false));
    const actual=m.at(w.tick,a),expected=control.at(w.tick,b);
    assert.deepEqual(actual.hands,expected.hands,why);
    assert(!(m.save() as {s:{shutter?:unknown}}).s.shutter,why);
  }
  for(const [label,events] of [
    ["cancel",[t(true),t(false),{type:"cancel"}]],
    ["switch",[t(true),t(false),{type:"key",code:"Tab",down:true}]],
    ["focused",[{type:"key",code:"KeyT",focused:true,down:true},t(false)]],
    ["old",[t(true),t(false)]],
  ] as [string,MouseEvent[]][]){
    const m=fork();
    for(const e of events)m.push(w.tick-(label==="old"?1:0),e);
    const hands=m.at(w.tick,w).hands;
    assert.equal(hands.right.pinch,0,label);assert(!hands.left.holds,label);
  }
  console.log("blocked",w.shop.boomboxPlaying,negatives.length+4);
  const skipped=fork();skipped.push(w.tick,t(true));skipped.push(w.tick,t(false));
  return skipped;
}
const misses:string[]=[];
function stroke(label:string,span:number,repeat=false){
  const at=w.tick,i=tape().length,playing=w.shop.boomboxPlaying;
  send(t(true));
  if(repeat&&!span){send(t(false));send(t(true));}
  for(let k=0;k<span;k++){if(repeat)send(t(true));step();}
  send(t(false));step();
  const last=pinch;step(20);
  const rows=tape().slice(i);
  console.log(label,at,span,playing,"→",w.shop.boomboxPlaying,last,rows.map(e=>e.action+":"+e.id));
  if(!rows.length){misses.push(label);return;}
  assert(rows.every(e=>e.tick===at&&e.source==="thing:"+id));
  assert.deepEqual(rows.map(e=>e.action+":"+e.id),playing?
    ["play:tape.buttons","stop:tape.donnie","stop:tape.hiss"]:
    ["play:tape.buttons","play:tape.hiss","play:tape.donnie"]);
  assert.equal(w.shop.boomboxPlaying,!playing);
}
const skippedPlay=guards();
stroke("quick Play",0);
assert(w.shop.boomboxPlaying);
assert.equal(skippedPlay.at(w.tick,w).hands.right.pinch,0);
const skippedStop=guards();
stroke("quick Stop",0);
assert.equal(skippedStop.at(w.tick,w).hands.right.pinch,0);
assert(!w.shop.boomboxPlaying);
stroke("duplicate Play",0,true);stroke("duplicate Stop",0,true);
stroke("held Play",45,true);stroke("held Stop",45,true);
stroke("ordinary Play",6);stroke("ordinary Stop",6);
assert.deepEqual(misses,[]);
assert.equal(w.hands.right.holds,id);assert.equal(w.shop.bought.length,1);
assert(!w.shop.boomboxPlaying && !tape().some(e=>e.id==="tape.load"));
