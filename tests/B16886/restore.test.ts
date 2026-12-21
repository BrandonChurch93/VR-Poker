// Continuous night. All game actions come from the stock desktop source.
// Head geometry is measured on two detached Tripo meshes after each real mask change.
import assert from "node:assert/strict";
import { it } from "vitest";
import { Mesh } from "three";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { applyHair, hairShown, shopHairOf } from "../../src/faces/hair";
import { parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { dist, sub, add, rot, qMul, qConj } from "../../src/hands/math";
import { depthInHeld } from "../../src/hands/grips";
import { shownCurls } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { CLIPPERS_FACE_M, manAt } from "../../src/shop/hears";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";


it("seated Donnie: two orders, one cut, restoration, resume poker",async()=>{
  const route="restore";
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});

  let x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("NIGHT "+JSON.stringify({route,phase,t:w.tick-1,...data}));
  const routeInputs:[number,MouseEvent][]=[];
  const push=(event:MouseEvent)=>{routeInputs.push([w.tick,event]);m.push(w.tick,event);};
  night.setSource(m);
  const presses:string[]=[],spent:number[]=[];

  const heads=await Promise.all((["rough","film"] as const).map(async tier=>{
    const head=headOf("Donnie",tier,(await parseGlb(repoPath("public","assets","men","donnie-head."+tier+".glb"))).scene);
    const a=(head.root.getObjectByName(tier==="film"?"hair":"head") as Mesh).geometry.getAttribute("position");
    const base=Array.from(a.array);
    return ()=>{
      applyHair(head,shopHairOf(w));
      const shown=hairShown(head);
      let changed=0;
      for(let i=0;i<base.length;i+=3)if(base[i]!==a.array[i]||base[i+1]!==a.array[i+1]||base[i+2]!==a.array[i+2])changed++;
      return {tier,key:shown.key,unlaid:shown.unlaid,changed};
    };
  }));
  const events=()=>set.shop.dispatchedEvents().filter(e=>/^use\.(clippers|tonic)/.test(e.event));
  const sounds:{tick:number;id:string;source:string;action:string}[]=[];
  const poses=new Map<string,number>(),lines=new Set<string>(),hair:number[]=[];
  let sound=0,stage="start",payment=0,fold=0,prior="",oldHand=0;
  const alarms:number[]=[],phaseBounds:Record<string,{arm:number;at:number;shift:number;depth:number;over:number}>={};
  let previousNudge=-1;
  const metrics={clippers:{shift:0,depth:0,arm:0,held:0},tonic:{shift:0,depth:0,arm:0,held:0}};
  const view=()=>({screen:w.ui.screen,hand:w.game.view?.handNumber,pending:w.game.pending,step:w.game.stepNumber,
    waitingSince:w.game.waitingSince,nudge:w.game.nextNudgeTick,over:w.game.over,active:m.active(),stage,x,y,
    eye:w.hands.head,face:m.screenOf(w.men.Donnie.headDrawn!.p),...reading()});
  const stageAt=(s:string)=>{stage=s;log("stage",view());};
  const observe=()=>{
    const d=w.men.Donnie,t=w.tick-1;
    const sal=w.men.Sal;
    if(sal.action==="nudge"&&sal.actionSince!==previousNudge){
      previousNudge=sal.actionSince;
      log("timerPose",{since:sal.actionSince,until:sal.actionUntil,variant:sal.variant});
    }
    for(const e of w.game.happenings){
      if(e.kind==="nudge_due"&&e.about==="ante")alarms.push(e.tick-w.game.waitingSince);
      if(e.kind==="ante_paid" && e.seat==="You")payment++;
      if(e.kind==="move" && e.seat==="You"&&e.move==="fold")fold++;
      if(["nudge_due","ante_paid","move","move_refused","hand_started","deal_started","hand_ended","thing"].includes(e.kind))log("game",{e});
    }
    if(!d.headDrawn||!w.game.view)return;
    const hand=w.game.view.handNumber;
    if(hand!==oldHand){oldHand=hand;log("hand",view());}
    const mask=w.shop.hair.donnieMulletMask??0;
    if(mask!==hair.at(-1)){
      const draw=heads.map(f=>f());
      hair.push(mask);
      log("hair",{draw,events:events(),...view()});
      assert.equal(w.shop.hair.donnieMulletCut,mask!==0);
      assert(w.shop.hair.donnieMustacheWhole);
      for(const h of draw){assert.equal(h.changed>0,mask!==0);assert.equal(h.unlaid.length,0);}
    }
    if(d.lineId?.startsWith("G5.")&&!lines.has(d.lineId)){lines.add(d.lineId);log("line",{id:d.lineId,since:d.lineSince,action:d.action});}
    if(d.gesture||d.lineId?.startsWith("G5.")||d.action==="answer"){
      const p=linePoseAt(w,"Donnie",t,config.clock.tickHz/config.clock.puppetStepHz);
      if(p && (p.id==="G5.03"||p.id==="G5.11") && p.L){
        const share=Math.min(p.L.share,p.R.share);
        if(share>(poses.get(p.id)??0)){
          if(!poses.has(p.id)||share>=.999)log("pose",{p,head:d.headDrawn.p,gesture:d.gesture,action:d.action,args:d.args,
            replies:d.replies,xy:[m.screenOf(p.L.at),m.screenOf(p.R.at)]});
          poses.set(p.id,share);
        }
      }
    }
    for(const side of ["left","right"] as const){
      const h=w.hands[side],a=w.hands.more[side];
      if(!h.holds||!a.thing||h.gripBlend!==1)continue;
      const obj=w.things.list.find(v=>v.id===h.holds);
      if(!obj || (obj.kind!=="tonic" && obj.kind!=="clippers"))continue;
      const local={p:rot(qConj(h.wrist.q),sub(obj.p,h.wrist.p)),q:qMul(qConj(h.wrist.q),obj.q)};
      const depth=depthInHeld(side,shownCurls(h.pinch,h.curl),local,tablePort.shape(w,obj.id)!,false,a.around??0);
      const shift=dist(obj.p,a.thing.p),arm=dist(h.wrist.p,add(shoulderOf(side),sub(w.hands.head.p,[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3])));
      const r=metrics[obj.kind];r.held++;r.shift=Math.max(r.shift,shift);r.arm=Math.max(r.arm,arm);r.depth=Math.max(r.depth,depth);
      const phase=phaseBounds[stage+":"+side]??={arm:0,at:0,shift:0,depth:0,over:0};
      if(arm>phase.arm){phase.arm=arm;phase.at=t;}
      phase.shift=Math.max(phase.shift,shift);phase.depth=Math.max(phase.depth,depth);
      if(arm>.560003||depth>.004||shift>1e-5){
        if(!phase.over)log("excursion",{stage,kind:obj.kind,arm,shift,depth,side,mask,wrist:h.wrist,source:engine.lastInputs!.hands[side].wrist,eye:w.hands.head});
        phase.over++;
      }
      const man=manAt(w,a.thing.p),key=[obj.id,side,stage,man,mask].join(":");
      if(key!==prior||events().some(e=>e.raisedTick===t)){
        prior=key;log("hold",{stage,side,man,mask,kind:obj.kind,id:obj.id,p:obj.p,q:obj.q,wrist:h.wrist,arm,shift,depth,
          gap:dist(obj.p,d.headDrawn.p),xy:m.screenOf(obj.p),face:m.screenOf(d.headDrawn.p),eye:w.hands.head});
      }
    }
  };
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1);observe();
      while(sound<w.sound.events.length){
        const o=w.sound.events[sound++];
        if(/^(clip\.|tonic\.|G5\.|timer\.|A1\.1[01]$|table\.knock$)/.test(o.id)){
          if(o.action!=="set")sounds.push({id:o.id,tick:o.tick,action:o.action,source:o.source??""});
          log("sound",{o});
        }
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

  const once=(id:string,action="play")=>{
    const a=sounds.filter(o=>o.id===id&&o.action===action);
    assert.equal(a.length,1,id+" "+action);
    return a[0];
  };
  const lookDown=()=>{move(-.72,.95,20);button("down",2);move(-.96,.45,20);button("up",12);};
  const lookUp=()=>{
    move(.47,-.51,24);swap();button("up",9);
    move(-.96,.45,20);button("down",2);move(-.72,.95,20);button("up",8);
    swap();button("down",4);
  };
  const resetMenu=()=>{
    log("menu",{card:cardStateOfWorld(w),pose:cardPoseOfWorld(w),...view()});
    if(!cardStateOfWorld(w).open)tap(tab,"shop.card.pick");
    if(cardStateOfWorld(w).category!=="Bad ideas")tap(tab);
  };
  try{
    buy("clippers");
    const c=ready(0);
    const yaw=()=>{const z=rot(c.q,[0,0,1]);return Math.atan2(z[0],z[2])*180/Math.PI;};
    const pose=()=>{
      const a=w.hands.more[m.active()].thingInHand;
      const tip=a&&add(a.p,rot(a.q,CLIPPERS_FACE_M));
      return {actor:m.active(),yaw:yaw(),p:c.p,q:c.q,where:c.where,xy:m.screenOf(c.p),
        local:a,tip,lever:tip&&Math.hypot(...tip)};
    };
    log("asServed",pose());
    // One shift-wheel notch from palm down to palm up, followed by a
    // still release. Rest flat on the felt. Change hands between takes.
    for(const [i,place] of ([ [.035,.344],[-.046,.347],[.037,.35] ] as const).entries()){
      stageAt("turn"+i);
      swap();grip(c);
      log("take",{i,...pose()});
      point([place[0],config.seat.tableHeightM,place[1]],40);
      push({type:"wheel",shift:true,dy:100});step(75);
      log("turn",{i,...pose()});
      button("up",180);
      log("laid",{i,...pose()});
      assert.equal(c.where,"table");
      assert(c.asleep);
    }
    stageAt("finalPickup");swap(); grip(c);
    log("finalTake",pose());
    assert.equal(m.active(),"right");
    assert.deepEqual(spent,[30]);

    lookUp();
    stageAt("off");
    move(.54,.57,30);keyDown("KeyE",true,105);
    move(.54,.652,42);move(.49,.621,52);
    assert.equal(events().length,0);
    stageAt("cut");
    keyDown("KeyT",true,10);keyDown("KeyT",false,12);
    move(.53,.638,52);move(.58,.65,47);
    move(.67,.532,95);move(.675,.41,56);
    move(.6,.60,80);move(.48,.63,86);
    keyDown("KeyE",false,100);
    keyDown("KeyT",true,7);keyDown("KeyT",false,12);
    button("up",210);
    stageAt("switch");
    assert.deepEqual(hair,[0,1]);
    assert.equal(c.where,"table");
    assert(!w.hands.left.holds&&!w.hands.right.holds);
    lookDown();
    resetMenu();
    buy("tonic");
    const b=ready(1);
    stageAt("tonic");
    assert.deepEqual(spent,[30,30]);
    grip(b);
    keyDown("KeyT",true,8);keyDown("KeyT",false,18);
    once("tonic.open");
    lookUp();
    stageAt("apply");
    // Half a second leaned in; let the hand come home while he reacts.
    // No feedback from the mask, contact, gesture or sound drives either key edge.
    move(.54,.57,30);keyDown("KeyE",true,30);
    keyDown("KeyE",false,255);
    button("up",210);
    stageAt("restored");
    assert.deepEqual(hair,[0,1,0]);
    assert(!w.hands.left.holds&&!w.hands.right.holds);
    lookDown();
    stageAt("poker");
    const stacks=tablePort.all(w,"aim").filter(t=>t.kind==="stack"&&t.owner==="You"&&!t.reserved&&t.where==="table")
      .sort((a,b)=>b.p[1]-a.p[1]||b.p[2]-a.p[2]);
    log("money",{stacks:stacks.map(t=>[t.id,t.p,m.screenOf(t.p)])});
    assert(stacks.length);
    const play=(id:string,x:number)=>{
      const piece=tablePort.shape(w,id)!;
      point(piece.p,28);button("down",115);
      log("takeGame",{id,p:piece.p,...view()});
      if(w.hands.left.holds||w.hands.right.holds)point([x,config.seat.tableHeightM,.05],62);
      button("up",200);
      log("layGame",{id,now:tablePort.shape(w,id)?.p,...view()});
    };
    play(stacks[0].id,-.055);
    wait(()=>payment>0,600);
    wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="turn"&&!!tablePort.shape(w,"fan.You"),12000);
    step(70);
    play("fan.You",.06);
    wait(()=>fold>0,600);
    wait(()=>w.game.view!.handNumber>1&&w.game.pending?.actor==="You"&&w.game.pending.what==="ante",25000);
    stageAt("next");
    log("nextMeshes",{draw:heads.map(f=>f())});
    assert.deepEqual(hair,[0,1,0]);
    assert.equal(w.ui.screen,"seated");
    assert(!w.game.over);
    assert.deepEqual(events().map(e=>e.event),["use.clippers.mullet.donnie","use.tonic.grow.donnie"]);
    for(const e of events())assert.equal(e.givenTick,e.raisedTick+1);
    for(const id of ["clip.on","clip.buzz","clip.cut","clip.off","tonic.open","tonic.splash","tonic.grow","G5.01","G5.02","G5.03","G5.04","G5.10","G5.11"])once(id);
    once("clip.buzz","stop");once("clip.cut","stop");
    for(const id of ["G5.03","G5.11"]){
      assert.equal(once(id).source,"Donnie.mouth");assert(lines.has(id));assert((poses.get(id)??0)>.9);
    }
    for(const id of ["G5.04","G5.10"])assert.equal(once(id).source,"Sal.mouth");
    assert.equal(once("clip.cut").tick,events()[0].raisedTick);
    assert.equal(once("G5.03").tick,events()[0].givenTick);
    assert.equal(once("tonic.splash").tick,events()[1].raisedTick);
    assert.equal(once("tonic.grow").tick,events()[1].raisedTick);
    assert.equal(once("G5.11").tick,events()[1].givenTick);
    assert.deepEqual(alarms,config.game.anteNudgeSeconds.map(s=>s*config.clock.tickHz));
    assert.equal(payment,1);assert.equal(fold,1);
    assert(metrics.clippers.shift<=1e-5&&metrics.clippers.depth<=.004);
    assert(metrics.tonic.shift<=1e-5&&metrics.tonic.depth<=.004);
    for(const id of ["A1.10","A1.11"])assert.equal(once(id).source,"Sal.mouth");
  }finally{
    log("summary",{...view(),payment,fold,hair,spent,lines:[...lines],poses:[...poses],sounds,events:events(),metrics,alarms,phaseBounds});
    log("input",{aspect,from,aim,fov:eyesFovDegrees(config,aspect),routeInputs});
  }
},160000);
