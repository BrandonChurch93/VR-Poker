// Mouse route derived from tests/B16850/record.ts, f23e16c. No renderer or state injection.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {startNight} from "../../src/capture/worldtake";
import {eyesFovDegrees, gameViews} from "../../src/capture/views";
import {config} from "../../src/core/config";
import type {Vec3} from "../../src/core/world";
import {add, rot, sub} from "../../src/hands/math";
import {mouseHands, type MouseEvent} from "../../src/hands/sources/mouse";
import {tablePort} from "../../src/hands/table-port";
import {pokerKeys} from "../../src/hands/shortcuts";
import {getHouseCardLayout} from "../../src/shop/card";
import {cardPointOfUv,cardPoseOfWorld,cardStateOfWorld} from "../../src/shop/touch";
import {readTheList} from "../../src/sound/testing/listread";

import {placeOf} from "../../src/sound/places";
import {speakerOfLine, finiteMouth} from "../../src/sound/line-mouth";
import type {Manifest} from "../../src/sound/manifest";
const manifest:Manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const files=new Set<string>();
function check(id:string,take:number,offsetTicks:number){
  const p=manifest.items[id].pieces[take];
  for(const set of Object.values(manifest.sets)){
    const file="public/audio/"+set.dir+"/"+p.file+"."+set.ext;
    if(files.has(file))continue;
    files.add(file);
    const buf=execFileSync("ffmpeg",["-v","error","-i",file,"-ar","48000","-ac","1","-f","f32le","-"],{maxBuffer:8000000});
    const samples=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
    let ms=0;
    for(;ms*48+480<=samples.length;ms+=10){
      let power=0;
      for(let j=ms*48;j<ms*48+480;j++)power+=samples[j]**2;
      if(power/480>1e-5)break;
    }
    const after=ms-offsetTicks*1000/60;
    console.log(file,p.seconds,samples.length/48000,ms,after);
    if(id==="tonic.splash" && take===0)assert(ms>=950 && after>=60 && after<=100);
    assert(ms*48+480<=samples.length && Math.abs(samples.length/48000-p.seconds)<.05);
  }
}
console.log((await readTheList()).said);
for(const mode of ["original","repeat","miss","empty"]){
console.log(mode);
const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
const w=night.engine.world, {aim,from}=gameViews["room.v1"], aspect=16/9;
const mouse=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
const keys=pokerKeys(),send=(e:MouseEvent)=>mouse.push(w.tick,e);
let key="",x=0,y=-.2,growth=-1,ended=-1;
night.setSource({name:mouse.name,at(t,world){
  const input=mouse.at(t,world);
  if(key){
    const stamp=keys.press(world,key);
    assert(stamp); console.log(t,stamp); input.presses.push(stamp); key="";
  }
  return input;
}});

const antes:number[]=[],folds:number[]=[],pressed:string[]=[];
const charges:string[]=[], triggers:number[]=[];
let pickup=-1;
function step(n=1){
  for(let i=0;i<n;i++){
    const first=w.sound.events.length;
    night.engine.step(1);
    const t=w.tick-1;
    for(const p of night.set.shop.cardTouch().presses)if(!p.startsWith("shop.hover:"))pressed.push(p);
    for(const h of w.game.happenings){
      if(h.kind==="money_spent"){charges.push(h.what);console.log("paid",t,h);if(h.what==="tonic")assert.equal(h.dollars,30);}
      if(h.kind==="ante_paid"&&h.seat==="You")antes.push(t);
      if(h.kind==="hand_ended")ended=t;
      if("seat" in h&&h.seat==="You" || h.kind==="hand_ended"||h.kind==="hand_started"){
        console.log(t,JSON.stringify(h));
        if(h.kind==="move" && h.move==="fold")folds.push(t);
      }
    }
    if(w.hands.right.holds===w.shop.bought[0]?.uid && pickup<0 && w.hands.right.holds){
      pickup=t;console.log("pickup",t,w.hands.right.holds);
    }
    if(!w.shop.hair.salBald && growth<0){growth=t;console.log("growth",t);}
    if(growth>=0)assert(!w.shop.hair.salBald && !w.shop.hair.salNewHairCut);
    for(let i=first;i<w.sound.events.length;i++){
      const e=w.sound.events[i];
      if(e.action!=="play"||!(/^(tonic\.|G5\.)/.test(e.id)||e.tick===pickup))continue;
      console.log(JSON.stringify(e));
      if(e.id.startsWith("tonic.")||/^G5\.(1[0345]|r02)$/.test(e.id)){
        assert(!e.silent && e.gain>0 && !e.loop && e.rate===1);
        assert.equal(e.offsetTicks,e.id==="tonic.splash"&&e.take===0?54:0);
        const open=e.id==="tonic.open";
        if(e.kind==="line"){
          assert.deepEqual(e.at,placeOf(e.source,w,config));
          if(e.id==="G5.13"){
            assert.equal(speakerOfLine(e),"Sal");
            const mouth=w.men.Sal.headDrawn?.mouth;
            console.log("drawn mouth",mouth);assert(finiteMouth(mouth));
          }
        }
        else{
          assert.equal(e.source,open?"tonic":"Sal");
          assert.deepEqual(e.at,open?w.things.list.find(r=>r.kind==="tonic")!.p:w.men.Sal.headDrawn!.p);
        }
        check(e.id,e.take,e.offsetTicks);
      }
    }
  }
}
function until(ok:()=>boolean,max=6000){
  for(let i=0;i<max && !ok();i++)step();
  assert(ok(),"timeout at "+w.tick);
}
function move(a:number,b:number,n=20){
  for(let k=n;k>0;k--){x+=(a-x)/k;y+=(b-y)/k;send({type:"move",x,y});step();}
  step(10);
}
function point(p:Vec3,n=20){const at=mouse.screenOf(p);assert(at);move(at[0],at[1],n);}
function click(type:"up"|"down",n:number){send({type:"move",x,y});send({type});step(n);}
function hold(code:string,down:boolean,n:number){if(code==="KeyT"&&down)triggers.push(w.tick);send({type:"key",code,down});step(n);}
function swap(){hold("Tab",true,1);hold("Tab",false,3);}
function tap(press:string,want=press,rest=120){
  const region=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press);
  assert(region); const [u,v,U,V]=region.uv;
  point(cardPointOfUv(cardPoseOfWorld(w)!,(u+U)/2,(v+V)/2));
  click("down",8);click("up",rest);
  assert.deepEqual(pressed.splice(0),[want]);
}
until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante"); step(120);
const cues=()=>w.sound.events.filter(e=>e.action==="play"&&e.id.startsWith("tonic."));
if(mode==="empty"){
  assert(!w.hands.right.holds);hold("KeyT",true,60);hold("KeyT",false,60);
  assert(!w.hands.right.holds && !charges.length && !cues().length && growth<0);
  console.log("empty",triggers,w.tick);continue;
}
const tab="shop.category:Bad ideas";
tap(tab,"shop.card.pick");tap(tab);tap("shop.tile:tonic");tap("shop.buy");
const order=()=>w.things.list.find(r=>r.id===w.shop.bought[0]?.uid);
until(()=>!!order()?.asleep && order()?.where==="table" && !order()?.data.path);
step(70);const bottle=order()!; assert.equal(bottle.kind,"tonic");
point(bottle.p,24);hold("KeyE",true,60);point(bottle.p,18);point(bottle.p,6);
click("down",120);hold("KeyE",false,90);
move(.46,-.52,30);hold("KeyT",true,12);hold("KeyT",false,50);
swap();click("up",20);tap("shop.back");tap("shop.tile:hairspray");tap("shop.buy","shop.buy",55);
swap();click("down",3);
assert.deepEqual(cues().map(e=>e.id),["tonic.open"]);
assert(pickup>=0 && pickup<triggers[0] && cues()[0].tick===triggers[0]);
if(mode==="miss"){
  hold("KeyT",true,600);hold("KeyT",false,10);
  console.log("miss",triggers,w.tick,charges);
  assert.equal(w.hands.right.holds,bottle.id);
  assert.deepEqual(charges,["tonic","hairspray"]);
  assert(growth<0 && cues().length===1);continue;
}
function target(){
  const h=w.men.Sal.headDrawn!;
  return mouse.screenOf(add(h.p,rot(h.q,[0,.75*h.halfM[1],0])))!.map(c=>Math.max(-.99,Math.min(.99,c)));
}
const a=target();move(a[0],a[1],12);hold("KeyE",true,12);hold("KeyT",true,1);
for(let i=0;i<800&&growth<0;i++){
  assert.equal(w.hands.right.holds,bottle.id);
  [x,y]=target();send({type:"move",x,y});step();

}
assert(growth>0);step(14);
assert.deepEqual(cues().map(e=>e.id),["tonic.open","tonic.splash","tonic.grow"]);
if(mode==="repeat"){
  hold("KeyT",false,8);hold("KeyT",true,65);
  console.log("repeat",triggers,w.tick,w.hands.right.holds);
}
hold("KeyT",false,5);hold("KeyE",false,5);move(.62,-.68,48);click("up",120);
for(let i=0;i<14000 && folds.length<2 && !w.game.over;i++){
  if(w.tick%30===0 && w.game.pending?.actor==="You"){
    const ask=w.game.pending.what;
    key=ask==="ante"?"a":ask==="turn"?"x":ask==="show"?"s":ask==="draw"?"d":"";
  }
  step();
  if(antes.length===2 && w.tick>antes[1]+1800)break;
}
const events=w.sound.events.filter(e=>e.action==="play");
const reply=events.filter(e=>e.id==="G5.13");
console.log({growth,ended,antes,folds,orders:w.shop.bought,triggers,charges,cues:cues().map(e=>e.id)});
assert(antes.length===2 && antes[0]<ended && ended<antes[1]);
assert.equal(reply.length,1);assert.equal(reply[0].source,"Sal.mouth");
assert.equal(reply[0].tick,growth+12);
for(const id of ["tonic.splash","tonic.grow"])assert(events.some(o=>o.id===id&&o.tick===growth&&o.source==="Sal"));
assert(events.some(o=>o.tick>antes[1]&&o.id==="cards.deal"));
assert(folds.length===2 && folds[0]<ended && folds[1]>antes[1]);
assert.deepEqual(w.shop.bought.map(o=>o.item),["tonic","hairspray"]);
assert.deepEqual(charges,["tonic","hairspray"]);
assert.deepEqual(events.filter(e=>/^G5\.(1[345]|r02)$/.test(e.id)).map(e=>e.id),["G5.13","G5.r02","G5.14","G5.15"]);
assert.deepEqual(cues().map(e=>e.take),mode==="repeat"?[0,1,1,0]:[0,1,1]);
if(mode==="repeat")assert.equal(cues()[3].tick,triggers[2]);
assert.deepEqual(cues().map(e=>e.id),["tonic.open","tonic.splash","tonic.grow",...(mode==="repeat"?["tonic.splash"]:[])]);
}
