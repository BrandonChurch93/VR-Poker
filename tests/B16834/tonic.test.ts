// Engine-level desktop events, not a browser. Nothing supplied to the shop,
// the deck, the hand reader, or the table. Use the controls where drawn.
import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

import { startNight, TAKE_SLICES } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, rot, dist, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// Two independent nights, the same seed. A hand holds the tool while the
// other pays for a second order so that Sal can approach the player.
for(const route of ["plain","clip"])it.runIf(process.env.B16834_RECORD==="1")("Sal: "+route,async()=>{
  mkdirSync("out/B16834",{recursive:true});
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  const keys=pokerKeys();
  let key="",x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("SEAT "+JSON.stringify({route,phase,t:w.tick-1,...data}));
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

  const past:{tick:number;parts:string[];sounds:number}[]=[];
  let filming=false;
  const record=()=>{
    if(!filming)return;
    past.push({tick:w.tick,parts:TAKE_SLICES.map(s=>JSON.stringify(w[s])),sounds:w.sound.events.length});
    if(past.length>9)past.shift();
  };
  const saved=new Set<string>();
  const still=(name:string)=>{
    if(past.length!==9 || past[8].tick!==w.tick || past[0].tick!==w.tick-8 || saved.has(name))return;
    saved.add(name);
    const label=route+"-"+name;
    const take={format:"vr-poker-world-take",version:1,preset:w.preset,seed:w.seed,mode:"capture",
      startTick:past[0].tick,ticks:8,clock:clockNumbers(config),autoplay:w.hands.autoplay,cards:null,line:null,
      captions:w.ui.captionsOn,script:[],standIns:set.standIns,disturbances:[],
      slices:Object.fromEntries(TAKE_SLICES.map((key,i)=>[key,past.map((r,k)=>[k,JSON.parse(r.parts[i])])])),
      sound:w.sound.events,soundCount:past.map((r,k)=>[k,r.sounds])};
    const data=JSON.stringify(take);
    writeFileSync("out/B16834/"+label+".json",data,{flag:"wx"});

    log("frame",{label,worldTick:w.tick,sha256:createHash("sha256").update(data).digest("hex"),
      hair:w.shop.hair,eye:w.hands.head,action:w.men.Sal.action,args:w.men.Sal.args,
      holds:[w.hands.left.holds,w.hands.right.holds],pending:w.game.pending});
  };
  let sound=0,moveSal="",wasHair="",grew=-1,cut=-1;
  const reading=()=>({hair:w.shop.hair,bald:set.shop.engine().salBald(),orders:w.shop.bought,
    pending:w.game.pending,holds:[w.hands.left.holds,w.hands.right.holds]});
  const observe=()=>{
    const t=w.tick-1;
    while(sound<w.sound.events.length){
      const o=w.sound.events[sound++];
      if(/^(tonic\.|clip\.|G5\.)/.test(o.id))log("sound",{o});
    }
    for(const l of w.talk.started)if(/^G5\./.test(l.lineId))log("line",{l});
    const action=w.men.Sal.action;
    if(moveSal!==action){moveSal=action; if(t>3800)log("sal",{action,args:w.men.Sal.args});}
    if(t>3800 && wasHair!==JSON.stringify(w.shop.hair)){
      wasHair=JSON.stringify(w.shop.hair);
      log("hair",reading());
      if(w.shop.hair.salSidesCut || w.shop.hair.salNewHairCut){cut=t;still("cut");}
      if(!w.shop.hair.salBald && grew<0){grew=t;still("grow");}
    }
    if(grew>0 && t===grew+120)still("reply");
    if(antes.length===1 && t===antes[0]+300)still("cards");
    if(ended>0 && t===ended+90)still("next");
    for(const h of w.game.happenings)if(h.kind==="shuffle_started")log("shuffle",reading());
  };
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1);
      record();observe();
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
  const tap=(control:string,result=control,rest=120)=>{
    const area=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===control);
    assert(area,control);
    const [u,v,U,V]=area.uv;
    const seen=presses.length;
    point(cardPointOfUv(cardPoseOfWorld(w)!,(u+U)/2,(v+V)/2));
    button("down",8);button("up",rest);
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

  tap(tab);
  const keyDown=(code:string,down:boolean,n:number)=>{
    log("key",{input:w.tick,code,down});push({type:"key",code,down});step(n);
  };
  const swap=()=>{keyDown("Tab",true,1);keyDown("Tab",false,3);};
  const buy=(item:string,quick=false)=>{
    if(cardStateOfWorld(w).view==="detail")tap("shop.back");
    tap("shop.tile:"+item);
    tap("shop.buy","shop.buy",quick?55:120);
  };
  const order=(index:number)=>w.things.list.find(t=>t.id===w.shop.bought[index]?.uid);
  const ready=(index:number)=>{
    wait(()=>!!order(index)?.asleep && order(index)?.where==="table" && !order(index)?.data.path,7000);
    step(60);
    const item=order(index)!;
    log("served",{kind:item.kind,id:item.id,p:item.p,xy:m.screenOf(item.p),...reading()});
    return item;
  };
  type Tool=ReturnType<typeof ready>;
  const grip=(tool:Tool)=>{
    point(tool.p,24);
    keyDown("KeyE",true,60);
    point(tool.p,18);point(tool.p,6);
    filming=true;
    button("down",120);
    still(tool.kind+"-grip");
    keyDown("KeyE",false,90);
    still(tool.kind+"-held");
    filming=false;
    log("held",{kind:tool.kind,id:tool.id,p:tool.p,active:m.active(),...reading()});
    assert.equal(w.hands[m.active()].holds,tool.id);
    assert.equal(w.hands[m.active()].gripBlend,1);
  };
  const use=(tool:Tool,next:string)=>{
    const side=m.active(),clip=tool.kind==="clippers";
    // Keep it to the outside while the other index touches Back and Buy.
    move(side==="right"?.46:-.46,-.52,30);
    if(!clip){keyDown("KeyT",true,12);keyDown("KeyT",false,50);}
    swap();button("up",20);
    assert.equal(w.hands[side].holds,tool.id);
    buy(next,true);
    swap();assert.equal(m.active(),side);
    button("down",3);
    const aim=()=>{
      const head=w.men.Sal.headDrawn!;
      const p=add(head.p,rot(head.q,[clip?.62*head.halfM[0]:0,clip?.32*head.halfM[1]:.75*head.halfM[1],0]));
      const xy=m.screenOf(p)!;
      return xy.map(c=>Math.min(.99,Math.max(-.99,c)));
    };
    const a=aim();move(a[0],a[1],12);
    filming=true;
    keyDown("KeyE",true,12);keyDown("KeyT",true,1);
    let closest=Infinity,near:object={},lost=0;
    const start=w.tick;
    for(let i=0;i<1150;i++){
      const xy=aim();
      x=xy[0];y=xy[1];push({type:"move",x,y});step();
      const h=w.men.Sal.headDrawn!,d=dist(h.p,tool.p);
      if(tool.heldBy!==side)lost++;
      const pose={input:w.tick-1,tool:tool.id,kind:tool.kind,xy,held:tool.heldBy,p:tool.p,
        head:h.p,eye:w.hands.head.p,action:w.men.Sal.action,d};
      if(i%60===0)log("track",pose);
      if(d<closest){closest=d;near=pose;}
      if(i===90)still(tool.kind+"-reach");
      if(d<.4)still(tool.kind+"-near");
      if(i===420)still(tool.kind+"-late");
      if(i>650 && w.tick>grew+140 && w.shop.bought.length>=(clip||route==="plain"?2:3))break;
    }
    log("approach",{start,near,lost,...reading()});
    keyDown("KeyT",false,8);keyDown("KeyE",false,100);
    still(tool.kind+"-sat");
    filming=false;
    assert.equal(lost,0);
  };
  const events=()=>set.shop.dispatchedEvents().filter(e=>/^use\.(tonic|clippers)\./.test(e.event));
  const first=route==="clip"?"clippers":"tonic";
  try{
    filming=true;
    buy(first);
    still("paid");filming=false;
    const initial=ready(0);
    assert(w.shop.hair.salBald);
    filming=true;step(10);still("before");filming=false;
    grip(initial);
    use(initial,route==="clip"?"tonic":"hairspray");
    if(route==="clip"){
      // Stow the clippers in the other hand; the second hand takes the tonic.
      move(.50,-.55,25);swap();button("up",30);
      const bottle=ready(1);
      assert.equal(bottle.kind,"tonic");
      // Free the clippers hand before ordering with that index finger.
      swap();button("down",20);move(.47,-.57,20);step(40);button("up",200);
      log("putDown",reading());
      swap();
      grip(bottle);
      use(bottle,"hairspray");
    }
    const useEnd=w.tick;
    for(let i=0;i<15000 && !w.game.over && antes.length<2;i++){
      if(w.game.pending?.actor==="You" && w.tick%30===0){
        const what=w.game.pending.what;
        key=what==="ante"?"a":what==="turn"?"x":what==="draw"?"d":what==="show"?"s":"";
      }
      filming=(antes.length===1 && w.tick>=antes[0]+289 && w.tick<=antes[0]+300) ||
        (ended>0 && w.tick>=ended+79 && w.tick<=ended+90);
      step();
    }
    filming=true;step(40);still("ante");
    log("continued",{useEnd,spent,antes,ended,grew,cut,...reading()});
    assert(antes.length===2 && antes[0]>useEnd && ended>antes[0] && antes[1]>ended && !w.game.over);
    assert.deepEqual(spent,route==="clip"?[30,30,20]:[30,20]);
    assert(grew>0 && !w.shop.hair.salBald && !w.shop.hair.salSidesCut && !w.shop.hair.salNewHairCut);
    assert(events().some(e=>e.event==="use.tonic.grow.sal" && e.moment==="G5.m11"));
    assert(events().filter(e=>e.event==="use.tonic.shuffle").length===1);
    for(const id of ["tonic.splash","tonic.grow"])assert(w.sound.events.some(o=>o.tick===grew && o.id===id && o.action==="play" && o.source==="Sal"));
    if(route==="clip")assert(cut>0 && cut<grew,"a prior pass is not proof of a cut");
  }finally{log("summary",{events:events(),spent,antes,ended,grew,cut,...reading()});}
},125000);
