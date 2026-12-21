// Engine-level desktop events, not a browser. Nothing supplied to the shop,
// the deck, the hand reader, or the table. Use the controls where drawn.
import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";


import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, rot, dist, sub, dot, norm, scale, qConj } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { AIM, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { CLIPPERS_BLADE_M, CLIPPERS_FACE_M, HEAD_REACH_M } from "../../src/shop/hears";
import { hairAt, salsPartAt } from "../../src/shop/clipzone";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// Natural fingertip purchases, mirrored paid collections and control.
for(const route of ["right","left"] as const)it.runIf(process.env.B16842_RECORD==="1")("Temple: "+route,async()=>{
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});

  let x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("CLIP "+JSON.stringify({route,phase,t:w.tick-1,...data}));
  const push=(event:MouseEvent)=>m.push(w.tick,event);
  night.setSource(m);
  const presses:string[]=[],spent:number[]=[];
  let sound=0;
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1);
      while(sound<w.sound.events.length){
        const o=w.sound.events[sound++];
        if(/^(clip\.|tonic\.|G5\.)/.test(o.id))log("sound",{o});
      }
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
    tap("shop.buy","shop.buy",quick?29:120);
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
    button("down",120);
    keyDown("KeyE",false,90);
    log("held",{kind:tool.kind,id:tool.id,p:tool.p,active:m.active(),...reading()});
    assert.equal(w.hands[m.active()].holds,tool.id);
    assert.equal(w.hands[m.active()].gripBlend,1);
  };

  function reading(){
    return {hair:w.shop.hair,holds:[w.hands.left.holds,w.hands.right.holds],orders:w.shop.bought};
  }
  const events=()=>set.shop.dispatchedEvents().filter(e=>/^use\.(clippers|tonic)/.test(e.event));
  buy("clippers");
  const tool=ready(0);
  if(route==="left")swap();
  grip(tool);
  const sign=route==="right"?1:-1;
  move(sign*.46,-.52,25);
  swap();button("up",15);
  buy("tonic",true);
  swap();button("down",2);
  assert.equal(m.active(),route);
  assert.equal(tool.heldBy,route);
  const arm=SLEEVE.upperArmM+SLEEVE.forearmM;
  const home:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
  const track=(man:"Sal"|"Donnie",count:number)=>{
    const layout=tablePort.layout(w).menEyes![man]!;
    const pick=()=>{
      const h=w.men[man].headDrawn!;
      // Deliberate pass over the side visible in a three-quarter view.
      const f=man==="Sal"?[sign*.95,.30,-.02]:[0,1,0];
      const p=add(h.p,rot(h.q,h.halfM.map((r,i)=>r*f[i]) as Vec3));
      const a=m.screenOf(p)!;
      return {p,x:a[0],y:a[1]};
    };
    const a=pick();
    push({type:"move",x:a.x,y:a.y});
    keyDown("KeyE",true,1);
    const rows:Record<string,{n:number;miss:number;minToolY:number;maxArm:number;maxLean:number;maxOffset:number;maxRay:number;minRatio:number;minGap:number;minDist:number;grey:number;skin:number;inside:number;offscreen:number}>={};
    let lost=0,raised=0;
    for(let i=0;i<count;i++){
      const h=w.men[man].headDrawn!,at=pick(),eye=w.hands.head.p;
      const d=norm(sub(at.p,eye)),v=sub(layout,eye);
      const ray=dist(v,scale(d,dot(d,v)));
      x=Math.min(.995,Math.max(-.995,at.x));y=Math.min(.995,Math.max(-.995,at.y));
      push({type:"move",x,y});
      if(i===(man==="Sal"?8:120))keyDown("KeyT",true,1);else step();
      const head=w.men[man].headDrawn!,wrist=w.hands[route].wrist;
      const offset=dist(tool.p,wrist.p),lean=sub(w.hands.head.p,home),S=shoulderOf(route);
      const reach=dist(wrist.p,add(S,lean)),L=dist(lean,[0,0,0]);
      const own=rot(qConj(head.q),sub(tool.p,head.p));
      const ratio=Math.hypot(...own.map((p,j)=>p/(head.halfM[j]+CLIPPERS_BLADE_M)));
      const grey=man==="Sal" && hairAt("Sal","grey",own,head.halfM) && salsPartAt(own,head.halfM)==="sides";
      // Every # cell of the grey mask has local z <= 0. Even allow
      // 450 mm in ANY direction, a straight arm, and the full tooth offset.
      const gap=rot(qConj(head.q),sub(S,head.p))[2]-MOUSE_LEAN.mostM-arm-offset-Math.hypot(...CLIPPERS_FACE_M);
      const action=w.men[man].action;
      const r=rows[action]??={n:0,miss:0,minToolY:10,maxArm:0,maxLean:0,maxOffset:0,maxRay:0,minRatio:10,minGap:10,minDist:10,grey:0,skin:0,inside:0,offscreen:0};
      const dd=dist(tool.p,head.p);
      const off=x!==at.x||y!==at.y;
      if(action==="take the money" && !off && ray>AIM.nearM && tool.p[1]>1.10)raised++;
      if(dd<r.minDist || ratio<r.minRatio)
        log("nearest",{man,i,action,xy:[x,y],head:head.p,tool:tool.p,wrist:wrist.p,own,reach,L,offset,dd,ratio,grey,gap});
      if((i%16===0 || (gap<r.minGap && man==="Sal" && action==="take the money") || (ratio<=1 && r.minRatio>1)))
        log("position",{man,i,action,xy:[x,y],off,ray,eye:w.hands.head.p,head:head.p,q:head.q,target:at.p,wrist:wrist.p,tool:tool.p,reach,L,offset,dd,ratio,grey,gap});
      r.n++;if(off)r.offscreen++;if(!off && ray>AIM.nearM)r.miss++;
      if(tool.heldBy!==route)lost++;
      if(dd<=HEAD_REACH_M)r.inside++;
      if(ratio<=1){if(grey)r.grey++;else r.skin++;}
      r.minToolY=Math.min(r.minToolY,tool.p[1]);r.minDist=Math.min(r.minDist,dd);
      r.maxArm=Math.max(r.maxArm,reach);r.maxLean=Math.max(r.maxLean,L);r.maxOffset=Math.max(r.maxOffset,offset);
      r.maxRay=Math.max(r.maxRay,ray);r.minRatio=Math.min(r.minRatio,ratio);r.minGap=Math.min(r.minGap,gap);
    }
    log("result",{man,lost,raised,rows,...reading(),events:events()});
    keyDown("KeyT",false,8);keyDown("KeyE",false,90);
    assert.equal(lost,0);
    for(const r of Object.values(rows)){
      assert(r.maxLean<=MOUSE_LEAN.mostM+.000002);
      assert(r.maxArm<=arm+.000002);
    }
    if(man==="Sal"){
      const pay=rows["take the money"];
      assert(pay.miss>80 && raised>.8*pay.miss);
      assert(rows.serve.minRatio>1 && rows.serve.grey===0);
      assert(!w.shop.hair.donnieMulletCut);
    }
  };
  track("Sal",700);
  assert.deepEqual(spent,[30,30]);
  if(route==="right"){
    keyDown("KeyT",true,10);keyDown("KeyT",false,30);
    swap();button("up",10);
    move(-.96,.45,20);button("down",2);move(-.72,.95,20);button("up",8);
    swap();button("down",3);
    track("Donnie",180);
    assert(w.shop.hair.donnieMulletCut);
  }
},90000);
