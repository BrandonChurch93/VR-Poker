// Live mouse source; aim and timing adapted from B16834's input notes.
// Withdraw after the first splash. Test poker inputs in BOTH hands.
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {startNight, TAKE_SLICES} from "../../src/capture/worldtake";
import {eyesFovDegrees, gameViews} from "../../src/capture/views";
import {clockNumbers, config} from "../../src/core/config";
import type {Vec3} from "../../src/core/world";
import {add, rot, sub} from "../../src/hands/math";
import {mouseHands, type MouseEvent} from "../../src/hands/sources/mouse";
import {tablePort} from "../../src/hands/table-port";
import {pokerKeys} from "../../src/hands/shortcuts";
import {getHouseCardLayout} from "../../src/shop/card";
import {cardPointOfUv,cardPoseOfWorld,cardStateOfWorld} from "../../src/shop/touch";
import {readTheList} from "../../src/sound/testing/listread";

console.log((await readTheList()).said);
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
const recent:{tick:number;parts:string[];count:number}[]=[];
const kept:Record<string,number>={};
const save=(name:string)=>{
  const tick=w.tick, first=recent[0].tick;
  assert.equal(tick-first,8);
  kept[name]=tick;
  const slices=Object.fromEntries(TAKE_SLICES.map((s,i)=>[s,recent.map((r,k)=>[k,JSON.parse(r.parts[i])])]));
  const take={format:"vr-poker-world-take",version:1,mode:"capture",preset:w.preset,seed:w.seed,
    clock:clockNumbers(config),startTick:first,ticks:8,autoplay:w.hands.autoplay,cards:null,line:null,
    captions:w.ui.captionsOn,script:[],slices,sound:w.sound.events,soundCount:recent.map((r,k)=>[k,r.count]),
    standIns:night.set.standIns,disturbances:[]};
  writeFileSync(process.argv[2]+"/"+name+".json",JSON.stringify(take),{flag:"wx"});
  console.log("world",tick,name,w.shop.hair.salBald,w.hands.right.holds,w.men.Sal.action);
};
function step(n=1){
  for(let i=0;i<n;i++){
    night.engine.step(1);
    const t=w.tick-1;
    for(const p of night.set.shop.cardTouch().presses)if(!p.startsWith("shop.hover:"))pressed.push(p);
    for(const h of w.game.happenings){
      if(h.kind==="ante_paid"&&h.seat==="You")antes.push(t);
      if(h.kind==="hand_ended")ended=t;
      if("seat" in h&&h.seat==="You" || h.kind==="hand_ended"||h.kind==="hand_started"){
        console.log(t,JSON.stringify(h));
        if(h.kind==="move" && h.move==="fold")folds.push(t);
      }
    }
    if(t>4950 && (t<7150 || (antes.length===2 && t-antes[1]<=160))){
      recent.push({tick:w.tick,parts:TAKE_SLICES.map(s=>JSON.stringify(w[s])),count:w.sound.events.length});
      if(recent.length>9)recent.shift();
    }
    if(!w.shop.hair.salBald && growth<0){growth=t;save("contact");}
    if(growth>=0){
      assert(!w.shop.hair.salBald && !w.shop.hair.salNewHairCut);
      if(t===growth+120)save("reply");
    }
    if(antes.length===1 && t===antes[0]+210)save("shuffle");
    if(antes.length===2 && t===antes[1]+40)save("ante");
    if(antes.length===2 && t===antes[1]+150)save("second");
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
function hold(code:string,down:boolean,n:number){send({type:"key",code,down});step(n);}
function swap(){hold("Tab",true,1);hold("Tab",false,3);}
function tap(press:string,want=press,rest=120){
  const region=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press);
  assert(region); const [u,v,U,V]=region.uv;
  point(cardPointOfUv(cardPoseOfWorld(w)!,(u+U)/2,(v+V)/2));
  click("down",8);click("up",rest);
  assert.deepEqual(pressed.splice(0),[want]);
}
until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante"); step(120);
const tab="shop.category:Bad ideas";
tap(tab,"shop.card.pick");tap(tab);tap("shop.tile:tonic");tap("shop.buy");
const order=()=>w.things.list.find(r=>r.id===w.shop.bought[0]?.uid);
until(()=>!!order()?.asleep && order()?.where==="table" && !order()?.data.path);
step(70);const bottle=order()!; assert.equal(bottle.kind,"tonic");
point(bottle.p,24);hold("KeyE",true,60);point(bottle.p,18);point(bottle.p,6);
click("down",120);hold("KeyE",false,90);save("held");
move(.46,-.52,30);hold("KeyT",true,12);hold("KeyT",false,50);
swap();click("up",20);tap("shop.back");tap("shop.tile:hairspray");tap("shop.buy","shop.buy",55);
swap();click("down",3);save("before");
function target(){
  const h=w.men.Sal.headDrawn!;
  return mouse.screenOf(add(h.p,rot(h.q,[0,.75*h.halfM[1],0])))!.map(c=>Math.max(-.99,Math.min(.99,c)));
}
const a=target();move(a[0],a[1],12);hold("KeyE",true,12);hold("KeyT",true,1);
for(let i=0;i<800&&growth<0;i++){
  assert.equal(w.hands.right.holds,bottle.id);
  [x,y]=target();send({type:"move",x,y});step();
  if(i===380)save("approach");
}
assert(growth>0);step(14);save("pour");
hold("KeyT",false,5);hold("KeyE",false,5);move(.62,-.68,48);click("up",120);
for(let i=0;i<14000 && folds.length<2 && !w.game.over;i++){
  if(w.tick%30===0 && w.game.pending?.actor==="You"){
    const ask=w.game.pending.what;
    key=ask==="ante"?"a":ask==="turn"?"x":ask==="show"?"s":ask==="draw"?"d":"";
  }
  step();
  if(antes.length===2 && w.tick>antes[1]+1800)break;
}
const events=w.sound.events.filter(o=>o.action==="play"&&o.tick>4900&&/^(tonic|money|cards|G5)\./.test(o.id));
console.log({kept,growth,ended,antes,folds,orders:w.shop.bought});
writeFileSync(process.argv[2]+"/events.json",JSON.stringify(events),{flag:"wx"});
assert(antes.length===2 && antes[0]<ended && ended<antes[1]);
for(const id of ["tonic.splash","tonic.grow"])assert(events.some(o=>o.id===id&&o.tick===growth&&o.source==="Sal"));
assert(events.some(o=>o.tick>antes[1]&&o.id==="cards.deal"));
assert(folds.length===2 && folds[0]<ended && folds[1]>antes[1]);
