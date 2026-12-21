// Desktop delivery and view gesture adapted from hands.mouse-boombox-eject.test.ts.
// The only setup press is the order. All transport input is through mouseHands.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {Group} from "three";
import {startNight,TAKE_SLICES} from "../../src/capture/worldtake";
import {eyesFovDegrees,gameViews} from "../../src/capture/views";
import {clockNumbers,config} from "../../src/core/config";
import type {Vec3} from "../../src/core/world";
import {sub} from "../../src/hands/math";
import {mouseHands,type MouseEvent} from "../../src/hands/sources/mouse";
import {tablePort} from "../../src/hands/table-port";
import {buildBoomDoor} from "../../src/shop/boomdoor3d";
import {buildBoomKeys} from "../../src/shop/boomkeys3d";
import {readTheList} from "../../src/sound/testing/listread";

console.log((await readTheList()).said);
const dir=process.argv[2];
const manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const seed=877,night=startNight({preset:"night.later",seed,mode:"live",byHands:true,autoplay:false});
const w=night.engine.world,{aim,from}=gameViews["room.v1"],aspect=16/9;
const mouse=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
let samples=0;
night.setSource({name:mouse.name,at(t,world){
  const input=mouse.at(t,world);
  if(samples++===30)input.presses.push("shop.buy:boombox");
  return input;
}});
const box=()=>w.things.list.find(t=>t.kind==="boombox"&&t.id===w.shop.bought[0]?.uid);
const group=new Group(),door=buildBoomDoor(group),keys=buildBoomKeys(group);
const tape=()=>w.sound.events.filter(e=>e.id.startsWith("tape.")||e.key==="boombox.tape");
const recent:{parts:string[],count:number}[]=[];
let record=false,share=0,down:string[]=[],x=-.9,y=.95;
function save(name:string){
  console.log(name,w.tick,share,down,w.hands.right.holds,w.shop.boomboxPlaying);
  if(!dir)return;
  assert.equal(recent.length,9);
  const slices=Object.fromEntries(TAKE_SLICES.map((s,i)=>[s,recent.map((r,k)=>[k,JSON.parse(r.parts[i])])]));
  writeFileSync(dir+"/"+name+".json",JSON.stringify({format:"vr-poker-world-take",version:1,mode:"capture",
    preset:w.preset,seed:w.seed,clock:clockNumbers(config),startTick:w.tick-8,ticks:8,autoplay:w.hands.autoplay,
    cards:null,line:null,captions:w.ui.captionsOn,script:[],slices,sound:w.sound.events,
    soundCount:recent.map((r,k)=>[k,r.count]),standIns:night.set.standIns,disturbances:[]}),{flag:"wx"});
}
function step(n=1){
  for(let j=0;j<n;j++){
    const start=w.sound.events.length;
    night.engine.step(1);
    if(!box())continue;
    door.draw(w);keys.draw(w);
    const row=door.last().shown[0],buttons=keys.last().shown[0];
    if(!row||!buttons){assert(!record);continue;}
    assert.equal(row.thing,box()!.id);assert.equal(buttons.thing,row.thing);
    share=row.share;down=[...buttons.down];
    if(record){
      assert.equal(w.hands.right.holds,box()!.id);
      assert.equal(down.includes("play"),w.shop.boomboxPlaying);
      if(dir){
        recent.push({parts:TAKE_SLICES.map(s=>JSON.stringify(w[s])),count:w.sound.events.length});
        if(recent.length>9)recent.shift();
      }
    }
    for(const e of w.sound.events.slice(start)){
      if(e.id.startsWith("tape.")||e.key==="boombox.tape"||e.kind==="music")
        console.log(e.tick,e.action,e.id,e.source,e.key,share,down);
    }
  }
}
const send=(e:MouseEvent)=>mouse.push(w.tick,e);
const key=(code:string,down:boolean,shift=false)=>send({type:"key",code,down,shift});
function tap(code:string,span:number,rest:number,shift=false){
  key(code,true,shift);step(span);key(code,false,shift);step(rest);
}
function go(a:number,b:number,n:number){
  for(let k=n;k>0;k--){x+=(a-x)/k;y+=(b-y)/k;send({type:"move",x,y});step();}
}
function point(p:Vec3,n:number){const s=mouse.screenOf(p);assert(s);go(s[0],s[1],n);}
function top():Vec3{const p=box()!.p;return [p[0],p[1]+.149,p[2]];}
for(let i=0;i<2400&&!box()?.asleep;i++)step();
console.log("delivery",w.tick,w.shop.bought,box()?.p);assert(box()?.asleep);
go(-.9,.95,5);send({type:"down"});step(2);go(.9,-.95,20);send({type:"up"});step(5);
point(top(),20);step(10);key("KeyE",true);step(60);point(top(),6);step(20);
send({type:"down"});step(120);assert.equal(w.hands.right.holds,box()!.id);
tap("Tab",2,8);send({type:"up"});step(5);key("KeyE",false);step(105);
go(.91,-.9,5);send({type:"down"});step(2);go(.02,-.10,24);send({type:"up"});step(35);
tap("Tab",2,8);point([.066,.741,.35],15);send({type:"down"});step(80);
tap("KeyF",2,100);record=true;step(10);save("closed");
assert.equal(tape().length,0);assert.equal(share,0);
function eject(){
  const i=tape().length;
  tap("KeyT",8,170,true);
  console.log("ejected",w.tick,share,down,tape().slice(i).map(e=>e.action+":"+e.id));
  assert.equal(share,1);assert(!w.shop.boomboxPlaying);
  assert.equal(tape().slice(i).filter(e=>e.id==="tape.buttons").length,1);
}
eject();save("open");
// Fork only the mouse at this actual settled grip. No injected world or shop state.
// These controls never feed a second hand source into the engine.
const fork=()=>{
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  m.load(mouse.save());return m;
};
function probe(label:string,dt:number,...extra:MouseEvent[]){
  const m=fork();
  for(const down of [true,false])m.push(w.tick+dt,{type:"key",code:"KeyT",down});
  for(const event of extra)m.push(w.tick,event);
  const hands=m.at(w.tick,w).hands;
  console.log(label,hands.right.pinch,hands.right.holds,hands.left.holds);
  assert.equal(hands.right.pinch,0);assert(!hands.left.holds);
  assert.equal(hands.right.holds,box()!.id);
}
probe("focus loss",0,{type:"cancel"});
probe("switch",0,{type:"key",code:"Tab",down:true});
probe("late",-1);
const skipped=fork();
for(const down of [true,false])skipped.push(w.tick,{type:"key",code:"KeyT",down});
for(const span of [6,0]){
  const i=tape().length,at=w.tick;
  key("KeyT",true);
  // Even if duplicate down edges get past main.ts's e.repeat guard.
  for(let t=0;t<span;t++){if(t>0)key("KeyT",true);step();}
  key("KeyT",false);step(8-span);
  if(span===6)save("closing");
  if(span===6)assert.equal(skipped.at(w.tick,w).hands.right.pinch,0);
  step(24);
  if(span===6)save("playing");
  const rows=tape().slice(i);
  console.log("Play",span,at,w.tick,share,down,rows.map(e=>e.id));
  assert.equal(share,0);assert(w.shop.boomboxPlaying);
  assert.deepEqual(rows.map(e=>e.id),["tape.buttons","tape.load","tape.hiss",config.music.tape.id]);
  assert(rows.every(e=>e.tick===at&&e.action==="play"&&e.source==="thing:"+box()!.id));
  assert.equal(w.sound.events.filter(e=>e.tick===at&&e.action==="stop"&&e.key==="radio").length,1);
  assert.deepEqual(down,["play"]);
  if(span===6){
    const beforeStop=tape().length;
    tap("KeyT",5,24);
    assert.deepEqual(tape().slice(beforeStop).map(e=>e.action+":"+e.id),["play:tape.buttons","stop:"+config.music.tape.id,"stop:tape.hiss"]);
    assert(!w.shop.boomboxPlaying);assert.equal(share,0);
    eject();
  }
}
assert(!manifest.items["tape.load"]&&manifest.notShipped.some((r:{row:string})=>r.row==="tape.load"));
door.dispose();keys.dispose();
