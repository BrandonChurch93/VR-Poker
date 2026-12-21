// Mouse route derived from B16870 trace.ts d1c74514d, B16850 f23e16c. No renderer or state injection.
import assert from "node:assert/strict";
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
console.log((await readTheList()).said);
let up=-1,release=-1,settled=-1,holdTicks=0,emptyTicks=0,peak=0;
let bottleId="",previous:Vec3|null=null,phase="purchase";
const distance=(a:Vec3,b:Vec3)=>Math.hypot(...sub(a,b));
const transitions:{tick:number,held:string|null}[]=[];
let last:string|null=null;
function mark(name:string){
  const b=order();
  console.log(name,JSON.stringify({tick:w.tick-1,phase,uid:b?.id,bottle:b?.p,where:b?.where,
    asleep:b?.asleep,held:b?.heldBy,left:w.hands.left.holds,right:w.hands.right.holds,
    sal:w.men.Sal.headDrawn?.p,hair:w.shop.hair.salBald?"bald":"grown",ask:w.game.pending}));
}
function inspect(t:number){
  const b=order();
  if(!bottleId||!b)return;
  assert.equal(b.id,bottleId);
  const {left,right}=w.hands;
  if(right.holds!==last){
    transitions.push({tick:t,held:right.holds});last=right.holds;mark("grip transition");
    if(!last)release=t;
  }
  if(pickup<0)return;
  assert.equal(left.holds,null,"other hand "+t);
  if(release<0){
    assert(right.holds===bottleId&&b.heldBy==="right"&&b.where==="hand","lost grip "+t);
    if(growth>=0){
      if(previous)peak=Math.max(peak,distance(b.p,previous));
      previous=[...b.p];holdTicks++;
    }
  }else{
    assert(up>=0&&release>=up,"released before button-up "+t);
    assert(!right.holds&&!b.heldBy,"unexpected re-grab "+t);emptyTicks++;
    if(settled<0&&b.asleep&&b.where==="table"){settled=t;mark("settled");}
    if(settled>=0)assert.equal(b.where,"table");
  }
}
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

      }
    }
    inspect(t);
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
const tab="shop.category:Bad ideas";
tap(tab,"shop.card.pick");tap(tab);tap("shop.tile:tonic");tap("shop.buy");

until(()=>!!order()?.asleep && order()?.where==="table" && !order()?.data.path);
step(70);const bottle=order()!; assert.equal(bottle.kind,"tonic");
bottleId=bottle.id;mark("delivered");phase="take";point(bottle.p,24);hold("KeyE",true,60);point(bottle.p,18);point(bottle.p,6);
click("down",120);hold("KeyE",false,90);
move(.46,-.52,30);hold("KeyT",true,12);hold("KeyT",false,50);
swap();click("up",20);tap("shop.back");tap("shop.tile:hairspray");tap("shop.buy","shop.buy",55);
swap();click("down",3);
assert.deepEqual(cues().map(e=>e.id),["tonic.open"]);
assert(pickup>=0 && pickup<triggers[0] && cues()[0].tick===triggers[0]);
phase="track";const head=[...w.men.Sal.headDrawn!.p] as Vec3;
function target(){
  const h=w.men.Sal.headDrawn!;
  return mouse.screenOf(add(h.p,rot(h.q,[0,.75*h.halfM[1],0])))!.map(c=>Math.max(-.99,Math.min(.99,c)));
}
const a=target();move(a[0],a[1],12);hold("KeyE",true,12);hold("KeyT",true,1);
for(let i=0;i<800&&growth<0;i++){
  assert.equal(w.hands.right.holds,bottle.id);
  [x,y]=target();send({type:"move",x,y});step();

}
assert(growth>0);mark("contact");
const displacement=distance(head,w.men.Sal.headDrawn!.p);
assert(displacement>.05);
phase="withdraw";hold("KeyT",false,7);hold("KeyE",false,1);move(.74,-.37,18);step(52);mark("away");
phase="carry";move(.48,-.74,12);step(55);mark("carry");
assert.equal(w.hands.right.holds,bottle.id);
phase="drop";up=w.tick;click("up",120);mark("after up");
move(-.75,.76,7);step(85);mark("after leave");
assert(settled>=release&&release>=up);
assert.deepEqual(transitions,[{tick:pickup,held:bottleId},{tick:release,held:null}]);
assert.equal(order(),bottle);
assert.equal(w.game.pending?.what,"ante");
assert.equal(w.game.pending?.actor,"You");
phase="poker";key="a";step();
until(()=>w.sound.events.some(e=>e.id==="cards.deal"&&e.action==="play"&&e.tick>up),2400);
step(210);mark("deal");
until(()=>w.game.pending?.what==="turn"&&w.game.pending.actor==="You",3200);mark("player turn");
const events=w.sound.events.filter(e=>e.action==="play");
const reply=events.filter(e=>e.id==="G5.13");
const deal=events.filter(e=>e.id==="cards.deal"&&e.tick>antes[0]);
console.log("result",JSON.stringify({pickup,triggers,growth,headTravelM:displacement,up,release,settled,holdTicks,emptyTicks,
  peakHeldStepM:peak,antes,firstDeal:deal[0]?.tick,dealCues:deal.length,charges,transitions,orders:w.shop.bought,
  after:events.filter(e=>e.kind==="line"&&e.tick>=growth).map(e=>[e.id,e.tick,e.gain,e.silent??false])}));
assert(peak<.075);
assert.equal(antes.length,1);assert(antes[0]>settled&&deal.length>0);
assert.equal(reply.length,1);assert.equal(reply[0].source,"Sal.mouth");assert.equal(reply[0].tick,growth+12);
assert.deepEqual(cues().map(e=>e.id),["tonic.open","tonic.splash","tonic.grow"]);
for(const id of ["tonic.splash","tonic.grow"])assert(events.some(o=>o.id===id&&o.tick===growth&&o.source==="Sal"));
assert.deepEqual(w.shop.bought.map(o=>o.item),["tonic","hairspray"]);
assert.deepEqual(charges,["tonic","hairspray"]);
assert.deepEqual(events.filter(e=>/^G5\.(1[345]|r02)$/.test(e.id)).map(e=>e.id),["G5.13","G5.r02","G5.14","G5.15"]);
assert.equal(w.hands.right.holds,null);assert.equal(w.hands.left.holds,null);
assert.equal(order()?.asleep,true);
assert.equal(order()?.where,"table");
console.log("PASS");
function order(){return w.things.list.find(r=>r.id===w.shop.bought[0]?.uid);}
