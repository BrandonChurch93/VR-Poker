// Engine-level desktop events, not a browser. Nothing supplied to the shop,
// the deck, the hand reader, or the table. Use the controls where drawn.
import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";


import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, rot, dist, sub, qConj, qMul } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import don from "../../src/scenes/donnie/built/head.json";
import { isBodied } from "../../src/hands/reach";
import { depthInHeld } from "../../src/hands/grips";
import { shownCurls } from "../../src/hands/skeleton";
import { CLIPPERS_BLADE_M, CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M as edge, CLIPPERS_HALF_THICKNESS_M as thick,
  DONNIE_MULLET_BOX_M as box, DONNIE_HEAD_NODE_Z_M as nodeZ, newWorkMemory, worksHeard, manAt } from "../../src/shop/hears";
import { hairAt } from "../../src/shop/clipzone";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// B16877. Stock mouse, no pose sources. All comparison reads follow a complete engine tick.
it.runIf(process.env.B16877_RECORD==="1")("stock paid clippers: Donnie's temple to crown",async()=>{
  const route="temple";
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});

  let x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("LIVE "+JSON.stringify({route,phase,t:w.tick-1,...data}));
  const push=(event:MouseEvent)=>m.push(w.tick,event);
  night.setSource(m);
  const presses:string[]=[],spent:number[]=[];
  let sound=0;
  let stage="pickup",last="",settled=0,coherent=0,motor=0,near=0,offGate=0,onGate=0,painted=0,real=0;
  let maxLean=0,maxArm=0,minRatio=10,minGap=10,maxShift=0,maxDepth=0,minBox=10;
  let closest:object={},peak:object={};
  const veto:Record<string,number>={};
  const legacy=newWorkMemory(),current=newWorkMemory(),oldEvents:string[]=[],newEvents:string[]=[];
  const home:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
  const observe=()=>{
    const input=engine.lastInputs!;
    // Two isolated contact memories. No write to engine, input, shop, or hand.
    // The old branch reads the same grip point and turn, without a local
    // transform certificate (only used by playerClippers in worksHeard).
    const h=w.hands.right,a=w.hands.more.right;
    const shadow={...w,hands:{...w.hands,more:{...w.hands.more,right:{...a,thingInHand:null}}}};
    const before=worksHeard(shadow,input,legacy,config).filter(v=>v.item==="clippers");
    const after=worksHeard(w,input,current,config).filter(v=>v.item==="clippers");
    for(const [rows,out] of [[before,oldEvents],[after,newEvents]] as const)
      for(const act of rows)if(act.item==="clippers" && act.kind==="cut")out.push([w.tick-1,act.man,act.zone].join(":"));
    if(!h.holds)return;
    const t=w.things.list.find(v=>v.id===h.holds);
    if(t?.kind!=="clippers" || !a.thing || !a.thingInHand)return;
    const inputHand=input.hands.right,grip=a.thing,local=a.thingInHand;
    const shape=tablePort.shape(w,t.id)!;
    const turn=qMul(h.wrist.q,local.q);
    const cosine=(q:typeof turn)=>Math.abs(turn.reduce((sum,n,i)=>sum+n*q[i],0));
    const fit=dist(add(h.wrist.p,rot(h.wrist.q,local.p)),grip.p);
    const joint=inputHand.joints?dist(inputHand.wrist.p,[inputHand.joints[0],inputHand.joints[1],inputHand.joints[2]]):0;
    const invalid=[h.wrist,local,grip,t,inputHand.wrist].some(z=>!z.p.every(Number.isFinite)||!z.q.every(Number.isFinite)||Math.abs(Math.hypot(...z.q)-1)>=1e-5);
    const reason=h.gripBlend<1?"closing":!inputHand.tracked||!h.tracked?"lost":inputHand.holds!==t.id?"source":
      isBodied(inputHand)||w.hands.more.bodyWithHead||input.stereoView!==undefined?"XR":
      t.where!=="hand"||t.heldBy!=="right"?"table":a.recovering||a.recoveryStep||a.awaitingOpen?"transition":
      invalid?"pose":joint>1e-5?"joints":fit>=1e-5?"wrist":Math.min(cosine(grip.q),cosine(t.q))<=1-1e-6?"turn":"ok";
    if(h.gripBlend===1)settled++;
    if(reason==="ok")coherent++;
    const on=current.on.has(t.id);
    if(on)motor++;
    const d=w.men.Donnie.headDrawn!;
    const own=(p:Vec3)=>rot(qConj(d.q),sub(p,d.p));
    const r=(p:Vec3,k=0)=>Math.hypot(...p.map((v,i)=>v/(d.halfM[i]+k)));
    const gap=(p:Vec3)=>Math.hypot(...p.map((v,i)=>{
      const n=v+don.middleOwn[i]-(i===2?nodeZ:0);
      return Math.max(0,box.min[i]-n,n-box.max[i]);
    }));
    const center=own(grip.p),body=own(t.p),gate=r(center,CLIPPERS_BLADE_M);
    const at=manAt(w,grip.p)==="Donnie" && (gate<=1||gap(center)<=CLIPPERS_BLADE_M);
    const oldHair=hairAt("Donnie","hair",center,d.halfM)||gap(center)<=CLIPPERS_BLADE_M;
    let hit=0,skin=0,best=10,boxM=10,nearest:Vec3=[0,0,0],radial=10;
    for(let i=-6;i<=6;i++)for(let j=-1;j<=1;j++){
      const tooth=own(add(t.p,rot(t.q,add(CLIPPERS_FACE_M,[edge*i/6,thick*j,0]))));
      const score=r(tooth),b=gap(tooth);
      if(score<best){best=score;nearest=tooth;}
      radial=Math.min(radial,Math.hypot(...tooth)*(1-1/score));
      boxM=Math.min(boxM,b);
      if(b===0||score<=1&&hairAt("Donnie","hair",tooth,d.halfM))hit++;
      else if(score<=1)skin++;
    }
    const inHand={p:rot(qConj(h.wrist.q),sub(t.p,h.wrist.p)),q:qMul(qConj(h.wrist.q),t.q)};
    const depth=depthInHeld("right",shownCurls(h.pinch,h.curl),inHand,shape,false,a.around??0);
    const lean=sub(w.hands.head.p,home),L=Math.hypot(...lean),arm=dist(h.wrist.p,add(shoulderOf("right"),lean));
    const shift=dist(t.p,grip.p);
    maxShift=Math.max(maxShift,shift);
    if(depth>maxDepth){maxDepth=depth;peak={tick:w.tick-1,stage,depth,shift,grip,tool:t.p};}
    if(stage!=="pickup"){maxLean=Math.max(maxLean,L);maxArm=Math.max(maxArm,arm);}
    const why=reason!=="ok"?reason:!on?"off":!at?"body gate":r(body)<=1?"buried":r(body,CLIPPERS_BLADE_M)>1&&gap(body)>CLIPPERS_BLADE_M?"final gate":
      hit?"paint":skin?"skin only":"teeth outside";
    veto[why]=(veto[why]??0)+1;
    const row={stage,x,y,reason,why,on,at,oldHair,gate,center,body,nearest,best,radial,boxM,skin,hit,shift,depth,L,arm,fit,joint,
      wrist:h.wrist,tool:t.p,q:t.q,head:d.p,hq:d.q,half:d.halfM,grip,local,before,after,hair:w.shop.hair};
    if(at&&reason==="ok"){
      near++;
      if(on){onGate++;if(oldHair)painted++;if(why==="paint")real++;}
      else offGate++;
      if(on && best<minRatio){closest={tick:w.tick-1,...row};minRatio=best;}
      if(on){minGap=Math.min(minGap,radial);minBox=Math.min(minBox,boxM);}
    }
    const code=[stage,why,at,oldHair].join(":");
    if(code!==last||before.length||after.length||at&&w.tick%15===0||hit&&on)log("sample",row);
    last=code;
  };
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1); observe();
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
    tap("shop.buy","shop.buy",quick?36:120);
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
  const summary=()=>({settled,coherent,motor,near,offGate,onGate,painted,real,maxLean,maxArm,maxShift,maxDepth,minRatio,minGap,minBox,
    veto,closest,peak,oldEvents,newEvents,events:events(),spent,...reading()});
  const stageAt=(label:string)=>{stage=label;log("stage",{stage,input:w.tick,x,y,active:m.active(),head:m.screenOf(w.men.Donnie.headDrawn!.p)});};
  try{
    buy("clippers");
    const c=ready(0);grip(c);
    assert.deepEqual(spent,[30]);
    // Latch the paid tool. Drag empty space with the free hand to look
    // up, then resume the same grip. No target coordinates from the head.
    move(.47,-.51,24);swap();button("up",9);
    move(-.96,.45,20);button("down",2);move(-.72,.95,20);button("up",8);
    swap();button("down",4);
    stageAt("off");
    move(.54,.57,30);keyDown("KeyE",true,120);
    move(.43,.58,35);move(.59,.60,50);
    log("negative",summary());
    assert(!current.on.has(c.id)&&!events().length);
    stageAt("on");
    keyDown("KeyT",true,9);keyDown("KeyT",false,16);
    move(.50,.61,55);move(.39,.46,90);
    stageAt("temple");
    move(.45,.28,80);move(.62,.54,130);move(.54,.65,90);
    stageAt("withdraw");
    keyDown("KeyE",false,100);
    const stopped=current.on.has(c.id);
    if(stopped){keyDown("KeyT",true,7);keyDown("KeyT",false,12);}
    assert(!current.on.has(c.id));
    assert(coherent>200 && offGate>0 && onGate>0);
    assert(maxLean<=MOUSE_LEAN.mostM+.000003 && maxArm<=SLEEVE.upperArmM+SLEEVE.forearmM+.000003);
    assert.equal(events().filter(e=>e.event==="use.clippers.mullet.donnie").length>0,w.shop.hair.donnieMulletCut);
    assert(!w.shop.hair.donnieMulletCut || real>0);
    assert(w.shop.hair.donnieMulletCut,"no hair mask change from paid stock grip");
  }finally{log("summary",summary());}
},95000);
