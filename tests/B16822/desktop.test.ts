// Engine-level desktop events, not a browser. Nothing supplied to the shop,
// the deck, the hand reader, or the table. Use the controls where drawn.
import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { dist, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

it("order a single can by mouse, release it, take and use it again, pay the next ante",async()=>{
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  const keys=pokerKeys();
  let key="",x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("SEAT "+JSON.stringify({phase,t:w.tick-1,...data}));
  const push=(event:MouseEvent)=>m.push(w.tick,event);
  night.setSource({name:m.name,at(t,world){
    const a=m.at(t,world);
    if(key){
      const stamp=keys.press(world,key);
      if(stamp)a.presses.push(stamp);
      log("poker",{input:t,key,stamp});
      key="";
    }
    return a;
  }});
  const presses:string[]=[],spent:number[]=[],antes:number[]=[];
  let ended=-1;
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1);
      const touch=set.shop.cardTouch();
      for(const p of touch.presses){
        if(p.startsWith("shop.hover:"))continue;
        const contact=touch.fingers.some(f=>f.touching && (p==="shop.card.pick" || f.hit.press===p));
        log("card",{p,contact});
        assert(contact);
        presses.push(p);
      }
      for(const s of w.shop.spends){
        spent.push(s.stacks*config.game.stackValue);
        log("spend",{s});
      }
      for(const h of w.game.happenings){
        if(h.kind==="ante_paid" && h.seat==="You")antes.push(w.tick-1);
        if(h.kind==="hand_ended")ended=w.tick-1;
        if(h.kind==="ante_paid" || h.kind==="hand_ended" || h.kind==="hand_started")log("game",{h});
      }
    }
  };
  const wait=(ok:()=>boolean,limit:number)=>{
    for(let i=0;i<limit && !ok() && !w.game.over;i++)step();
    assert(ok(),"condition missing after "+limit+" ticks at "+w.tick);
  };
  const move=(a:number,b:number,n=20)=>{
    assert(Math.max(Math.abs(a),Math.abs(b))<=1,"outside desktop frame");
    const x0=x,y0=y;
    for(let i=1;i<=n;i++){
      x=x0+(a-x0)*i/n;y=y0+(b-y0)*i/n;
      push({type:"move",x,y});step();
    }
    step(10);
  };
  const button=(type:"down"|"up",n:number)=>{
    log(type,{input:w.tick,x,y,hand:m.active()});
    push({type:"move",x,y});push({type});step(n);
  };
  const point=(p:Vec3,n=20)=>{
    const ndc=m.screenOf(p);
    log("point",{p,ndc});
    assert(ndc);
    move(ndc[0],ndc[1],n);
  };
  const tap=(control:string,result=control)=>{
    const area=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===control);
    assert(area,control);
    const [u,v,U,V]=area.uv;
    const seen=presses.length;
    point(cardPointOfUv(cardPoseOfWorld(w)!,(u+U)/2,(v+V)/2));
    button("down",8);button("up",120);
    log("tap",{control,received:presses.slice(seen),pose:cardPoseOfWorld(w)?.how});
    assert.deepEqual(presses.slice(seen),[result]);
  };
  wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante",12000);
  step(120);
  log("ready",{seed:w.seed,mode:w.mode,screen:w.ui.screen,standIns:set.standIns,lines:list.said,
    count:w.things.list.length,pending:w.game.pending,card:cardPoseOfWorld(w)?.how});
  assert.equal(w.ui.screen,"seated");
  const tab="shop.category:Bad ideas";
  tap(tab,"shop.card.pick");
  tap(tab);tap("shop.tile:hairspray");tap("shop.buy");
  const delivered=()=>w.things.list.find(t=>t.id===w.shop.bought[0]?.uid);
  wait(()=>!!delivered()?.asleep && delivered()?.where==="table" && !delivered()?.data.path,6000);
  step(60);
  const can=delivered()!;
  const id=can.id;
  const info=()=>({id,p:can.p,v:can.v,where:can.where,held:can.heldBy,asleep:can.asleep,
    active:m.active(),left:w.hands.left.holds,right:w.hands.right.holds,
    blend:can.heldBy && w.hands[can.heldBy].gripBlend,orders:w.shop.bought.length});
  const identity=()=>{
    assert.equal(delivered(),can);
    assert.equal(w.shop.bought.length,1);
    assert.equal(w.things.list.filter(t=>t.kind==="hairspray").length,1);
    assert.equal(can.kind,"hairspray");
    assert(can.p.every(Number.isFinite) && can.v.every(Number.isFinite));
  };
  log("served",{...info(),spent,orders:w.shop.bought});
  identity();
  const price=config.shop.items.find(i=>i.id==="hairspray")!.price;
  assert.deepEqual(spent,[price]);
  const keyDown=(code:string,down:boolean,n:number)=>{
    log("key",{input:w.tick,code,down});push({type:"key",code,down});step(n);
  };
  const take=(phase:string)=>{
    const p:Vec3=[...can.p];
    const screen=m.screenOf(p);
    if(!screen || Math.max(...screen.map(Math.abs))>1){
      log("look",{p,screen});
      const side=p[0]<0?-1:1;
      move(-.9*side,.95,5);button("down",2);move(.9*side,-.95);button("up",12);
    }
    point(can.p,24);
    const eye:Vec3=[...w.hands.head.p];
    keyDown("KeyE",true,60);
    point(can.p,18);
    point(can.p,6);
    log("lean",{...info(),lean:dist(w.hands.head.p,eye),eye:w.hands.head.p,position:m.screenOf(can.p)});
    button("down",120);
    log("pressed",{...info(),wrist:w.hands[m.active()].wrist.p});
    keyDown("KeyE",false,90);
    log(phase,{...info(),rise:can.p[1]-p[1]});
    identity();
    assert(can.heldBy && w.hands[can.heldBy].holds===id && w.hands[can.heldBy].gripBlend===1);
    assert(dist(p,can.p)>.01);
  };
  const home:Vec3=[can.p[0],tablePort.layout(w).feltY,can.p[2]];
  take("firstGrip");
  // Slow release over the patch Sal just served to, not a flick or loss of focus.
  point(home,30);step(30);
  button("up",1);
  for(let i=0;i<240;i++){
    step();
    if(!can.heldBy && can.asleep && can.where==="table" && !can.data.path)break;
  }
  step(60);
  log("released",{...info(),home,on:can.data.on});
  identity();
  assert(!can.heldBy && can.asleep && can.where==="table" && !can.data.path);
  const dropped=w.tick-1;
  take("recovered");
  const trigger=w.tick;
  keyDown("KeyT",true,7);keyDown("KeyT",false,30);
  const plays=w.sound.events.filter(o=>o.tick>=trigger && o.action==="play" && o.id.startsWith("spray."))
    .map(({tick,id,source})=>({tick,id,source}));
  log("worked",{...info(),plays});
  assert(plays.some(s=>s.source==="thing:"+id && (s.id==="spray.burst" || s.id==="spray.stream")));
  for(let i=0;i<15000 && !w.game.over && antes.length<2;i++){
    if(w.game.pending?.actor==="You" && w.tick%30===0){
      const what=w.game.pending.what;
      key=what==="ante"?"a":what==="turn"?"x":what==="draw"?"d":what==="show"?"s":"";
    }
    step();
  }
  log("continued",{...info(),spent,antes,ended,over:w.game.over,pending:w.game.pending,orders:w.shop.bought});
  identity();
  assert.deepEqual(spent,[price]);
  assert(antes.length===2 && antes[0]>dropped && ended>antes[0] && antes[1]>ended && !w.game.over);
},140000);
