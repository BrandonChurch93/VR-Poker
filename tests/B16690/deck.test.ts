// Paid controls after focus loss. Reuse the physical input choreography of
// tests/deck-controls/pair.test.ts, not its assertions or its run. No world writes.
import { beforeAll, expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { add, cross, lerp3, norm, qAxis, qSlerp, rot, sub } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { BOOM_KEYS, keyUnder } from "../../src/shop/boomkeys";
import { standingOrders } from "../../src/shop/cap";
import { deckPlaying, hingeOf, type DeckShop } from "../../src/shop/decks";
import { usePress } from "../../src/shop/gags";
import { indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async()=>console.log((await readTheList()).said));
const A="bought.1", B="bought.2";
const routes=["script","physical","single"] as const;
for(const route of routes) it("paid deck / "+route,()=>{
  const n=startNight({mode:"live",seed:41,byHands:true,autoplay:false});
  const w=n.engine.world, shop=n.set.shop, view=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{ahead:sub(view.aim,view.from),aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9)});
  const pair=route!=="single", cost:number[]=[], inputs:[number,string][]=[], states:unknown[]=[], caps:unknown[]=[];
  const queue:string[]=[];
  let wrist:Pose|undefined, turn=Infinity, gone=-1, held=false, phase="delivery";
  const thing=(id:string)=>w.things.list.find(t=>t.id===id);
  const snap=(label:string)=>{
    const d=(w.shop as DeckShop).decks;
    const state={label,t:w.tick-1,focus:d?.focus,held:w.hands.left.holds,a:thing(A)?.where,
      b:pair?thing(B)?.where:undefined,playing:w.shop.boomboxPlaying,A:deckPlaying(w.shop,A),B:deckPlaying(w.shop,B),
      openA:hingeOf(w.shop,A).tapeDoorOpen,openB:hingeOf(w.shop,B).tapeDoorOpen,
      duck:shop.engine().recovery.room.radioDucked,radio:w.room.radio.pieceId};
    states.push(state);return state;
  };
  n.setSource({name:mouse.name,at(tick,world){
    const i=mouse.at(tick,world);
    if(wrist)i.hands.right.wrist=wrist;
    if(tick>=turn)i.head.q=qAxis([0,1,0],-170*Math.PI/180*Math.min(1,(tick-turn)/60));
    if(tick===30 || (pair && tick===40))queue.push("shop.buy:boombox");
    if(queue.length){
      const p=queue.shift()!;
      i.presses.push(p);inputs.push([tick,p]);
    }
    return i;
  }});
  function step(count=1){
    for(let k=0;k<count;k++){
      if(w.tick>=12000 || w.game.over)throw Error("bounded at "+w.tick);
      n.engine.step(1);
      for(const h of w.game.happenings){
        if(h.kind==="money_spent")cost.push(h.dollars);
        if(h.kind==="keys_offered" || h.kind==="deal_started")throw Error("outside solvent ante");
      }
      if(held && w.hands.left.holds!==B)throw Error("lost B "+w.tick);
      if(w.shop.gone.length){
        caps.push([w.tick-1,[...w.shop.gone],standingOrders(w.things.list,w.hands.head)]);
        if(w.shop.gone.includes(A)){gone=w.tick-1;snap("eviction");}
      }
    }
  }
  const key=(what:"switch"|"lean"|"tip",down:boolean)=>
    mouse.push(w.tick,{type:"key",code:mouseKeys.keys.find(k=>k.do===what)!.codes[0]!,down});
  function pickB(){
    const second=thing(B)!;
    let x=-.9,y=.95;
    const move=(tx:number,ty:number,count:number)=>{
      const x0=x,y0=y;
      for(let j=1;j<=count;j++){
        x=x0+(tx-x0)*j/count;y=y0+(ty-y0)*j/count;
        mouse.push(w.tick,{type:"move",x,y});step();
      }
    };
    key("switch",true);step(2);key("switch",false);step(10);
    move(.9,.95,5);mouse.push(w.tick,{type:"down"});step(2);
    move(-.9,-.95,20);mouse.push(w.tick,{type:"up"});step(5);
    const top=()=>mouse.screenOf([second.p[0],second.p[1]+.149,second.p[2]]);
    move(...top()!,20);step(10);key("lean",true);step(60);
    const p=top();if(p)move(...p,6);
    step(20);mouse.push(w.tick,{type:"down"});step(120);
    key("lean",false);move(0,1-520/720*2,20);step(120);
    expect(w.hands.left.holds).toBe(B);held=true;
    expect(second).toMatchObject({data:{bought:B},heldBy:"left"});
    snap("took B");
  }
  function fingerA(){
    const first=thing(A)!,hand=w.hands.right;
    const offset=indexTipOf("right",{p:[0,0,0],q:[0,0,0,1]},hand.pinch,hand.curl);
    const dir=norm(offset),q=qAxis(norm(cross(dir,[0,-1,0])),Math.acos(-dir[1]));
    const reach=(lift:number,count:number)=>{
      const local:Vec3=[BOOM_KEYS.x.play,BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius+lift,BOOM_KEYS.z];
      const p=sub(add(first.p,rot(first.q,local)),rot(q,offset)),from=structuredClone(hand.wrist);
      for(let j=1;j<=count;j++){wrist={p:lerp3(from.p,p,j/count),q:qSlerp(from.q,q,j/count)};step();}
      step(4);
    };
    reach(.08,90);expect(keyUnder(w,"right")).toBeNull();
    reach(0,40);expect(keyUnder(w,"right")).toEqual({thing:A,key:"play"});
    step(30);reach(.08,40);expect(keyUnder(w,"right")).toBeNull();
    expect(snap("finger A")).toMatchObject({focus:A,A:true,B:false,duck:true});
  }
  function scripted(kind:"play"|"stop"|"eject"){
    const pos=w.sound.events.length;
    queue.push(usePress({item:"boombox",kind}));step();
    const first=snap(kind);step();const next=snap(kind+" +1");
    step(58);const settled=snap(kind+" +59");
    const sound=w.sound.events.slice(pos).filter(s=>s.id.startsWith("tape."));
    return {first,next,settled,sound};
  }
  try{
    const ids=pair?[A,B]:[A];
    while(w.tick<4800 && !(w.shop.bought.length===ids.length && ids.every(id=>thing(id)?.asleep && thing(id)?.where==="floor")))step();
    step(60);
    expect(cost).toEqual(ids.map(()=>50));
    for(const id of ids)expect(thing(id)).toMatchObject({kind:"boombox",owner:"You",where:"floor",data:{bought:id,item:"boombox"}});
    snap("served");
    if(pair){phase="pickup";pickB();phase="first-play";fingerA();}
    else{
      phase="single";
      expect(scripted("play").settled).toMatchObject({A:true,duck:true});
      expect(scripted("stop").settled).toMatchObject({playing:false,duck:false});
      expect(scripted("eject").settled).toMatchObject({playing:false,openA:true});
      expect(scripted("play").settled).toMatchObject({A:true,duck:true,openA:false});
    }
    phase="eviction";
    turn=w.tick;step(70);
    for(let j=0;j<3;j++){queue.push("shop.buy:darts");step(10);}
    for(let i=0;i<5300 && (gone<0 || cost.length<ids.length+3);i++)step();
    step(120);
    expect(gone).toBeGreaterThan(0);
    expect(cost).toEqual([...ids.map(()=>50),20,20,20]);
    expect(snap("before replay")).toMatchObject({a:"away",playing:false,duck:false});
    expect(w.game.view!.seats.You.dollars).toBeGreaterThan(0);
    expect(shop.refusedPresses()).toEqual([]);
    expect(shop.engine().buying.looseItems.filter(l=>l.itemId==="boombox").map(l=>l.uid)).toEqual(pair?[B]:[]);
    phase="after";
    if(!pair){
      const refused=scripted("play");
      expect(refused.sound).toEqual([]);
      expect(refused.settled.playing).toBe(false);
      expect(shop.refusedPresses().map(r=>r.why)).toEqual(["not served tonight"]);
    } else if(route==="physical"){
      const pos=w.sound.events.length;
      key("tip",true);step(20);key("tip",false);step(60);
      expect(snap("held T play")).toMatchObject({focus:B,A:false,B:true,duck:true,radio:null});
      key("tip",true);step(20);key("tip",false);step(60);
      expect(snap("held T stop")).toMatchObject({focus:B,playing:false,duck:false});
      expect(w.sound.events.slice(pos).filter(s=>s.id===config.music.tape.id).map(s=>[s.action,s.source]))
        .toEqual([["play","thing:"+B],["stop","thing:"+B]]);
    } else {
      const again=scripted("play"),stop=scripted("stop"),eject=scripted("eject");
      expect(shop.refusedPresses()).toEqual([]);
      expect.soft(again.first).toMatchObject({focus:B,A:false,B:true,duck:true});
      expect.soft(again.next).toMatchObject({focus:B,A:false,B:true,radio:null,duck:true});
      expect.soft(again.settled).toMatchObject({focus:B,B:true,radio:null,duck:true});
      expect.soft(again.sound.filter(s=>s.id===config.music.tape.id).map(s=>[s.action,s.source])).toEqual([["play","thing:"+B]]);
      expect.soft(stop.settled).toMatchObject({focus:B,playing:false,duck:false});
      expect.soft(eject.settled).toMatchObject({focus:B,openB:true,openA:false});
      for(const c of [again,stop,eject])expect.soft(c.sound.filter(s=>s.id==="tape.buttons").map(s=>s.source)).toEqual(["thing:"+B]);
    }
    phase="observed";
  }finally{
    console.log("DECK "+JSON.stringify({route,phase,cost,inputs,gone,caps,states,
      history:shop.engine().buying.purchaseHistory.map(r=>[r.uid,r.itemId,r.tick]),
      refused:shop.refusedPresses(),heard:shop.heardByHands().filter(x=>x.what.startsWith("boombox")).map(x=>[x.tick,x.what]),
      dispatch:shop.dispatchedEvents().filter(x=>x.event.startsWith("use.boombox")).map(x=>[x.event,x.dispatchedTick]),
      audio:w.sound.events.filter(e=>e.id.startsWith("tape.")||e.key==="radio").map(e=>[e.tick,e.id,e.action,e.key,e.source]),
      tick:w.tick,stage:w.game.view?.stage,cash:w.game.view?.seats.You.dollars}));
  }
});
