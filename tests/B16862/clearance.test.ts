// Engine-level desktop events, not a browser. Nothing supplied to the shop,
// the deck, the hand reader, or the table. Use the controls where drawn.
import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";


import { startNight } from "../../src/capture/worldtake";
import { bodied } from "../../src/hands/reach";
import { handsSystem } from "../../src/hands/system";
import type { Inputs, Ctx } from "../../src/core/world";
import { clockNumbers, config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { depthInHeld, fistOn } from "../../src/hands/grips";
import { shownCurls } from "../../src/hands/skeleton";
import { kindOf } from "../../src/scenes/table/kinds";
import { buildShopKindMesh, disposeObject3D } from "../../src/shop/props3d";
import { Box3, Mesh, Vector3 } from "three";
import { add, rot, dist, sub, qConj, dot, norm, qMul, qAxis } from "../../src/hands/math";
import donnieHead from "../../src/scenes/donnie/built/head.json";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { newWorkMemory, worksHeard, CLIPPERS_BLADE_M, CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M,
  DONNIE_HEAD_NODE_Z_M, DONNIE_MULLET_BOX_M } from "../../src/shop/hears";
import { hairAt } from "../../src/shop/clipzone";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// Natural fingertip purchases, mirrored paid collections and control.
for(const route of ["right","left"] as const)it.runIf(process.env.B16862_RECORD==="1")("Clearance: "+route,async()=>{
  // Same length and base registration as shop/draw3d.buildThingModel.
  const edge=(rough:boolean):Vec3=>{
    const row=kindOf("clippers"),g=buildShopKindMesh("clippers","clippers",row,rough);
    g.updateMatrixWorld(true);
    const box=new Box3().setFromObject(g),mid=box.getCenter(new Vector3());
    const s=row.size[2]/(box.max.z-box.min.z),face=new Box3();
    g.traverse(o=>{
      if(!(o instanceof Mesh))return;
      const p=o.geometry.getAttribute("position");
      for(let i=0;i<p.count;i++){
        const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
        if(v.z>=box.max.z-1e-6)face.expandByPoint(v);
      }
    });
    assert(!face.isEmpty());
    const v=face.getCenter(new Vector3());
    disposeObject3D(g);
    return [(v.x-mid.x)*s,(v.y-box.min.y)*s-row.size[1]/2,(v.z-mid.z)*s];
  };
  const blade=edge(false),rough=edge(true);
  assert(dist(blade,rough)<1e-6 && dist(blade,CLIPPERS_FACE_M)<1e-6);
  const list=await readTheList();
  const night=startNight({preset:"night.first",mode:"live",byHands:true,autoplay:false,seed:877});
  const {engine,set}=night, w=engine.world;
  const {from,aim}=gameViews["room.v1"], aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});

  let x=0,y=-.2;
  const log=(phase:string,data:object={})=>console.log("CLEAR "+JSON.stringify({route,phase,t:w.tick-1,...data}));
  const push=(event:MouseEvent)=>m.push(w.tick,event);
  night.setSource(m);
  const presses:string[]=[],spent:number[]=[];
  log("mesh",{blade,rough,shop:CLIPPERS_FACE_M});
  for(const kind of ["camera","hairspray","tonic"]){
    const row=kindOf(kind),[a,b,c]=row.size;
    const shape={kind,radius:Math.min(a,c)/2,halfHeight:b/2,flat:false,
      boxHalf:row.shape==="box"?[a/2,b/2,c/2] as Vec3:undefined};
    const q=qAxis([1,0,0],-.15);
    assert.deepEqual(fistOn(route,shape,q,true),fistOn(route,shape,q));
    log("other",{kind,unchanged:true});
  }
  let sound=0,skin=0,minForward=1,minOut=1,maxPoseError=0,settled=0,clipStarted=false;
  let maxTransform=0,translated=0,free=0,maxFree=0,maxFinalDepth=0,tonicTicks=0;
  let checked=false,falseEvents=0,centerOnly=0, maxStep=0,negative=0;
  let worstShift:object={},worstDepth:object={};
  const contacts:string[]=[];
  const step=(count=1)=>{
    for(let n=0;n<count;n++){
      engine.step(1);
      for(const h of ["left","right"] as const){
        const hand=w.hands[h],more=w.hands.more[h];
        if(!hand.holds || !more.thingInHand){
          assert(!more.thingFrom?.clipperHandle);continue;
        }
        const held=tablePort.shape(w,hand.holds);
        if(held?.kind==="tonic"){
          assert(!more.thingFrom?.clipperHandle);
          tonicTicks++;
        }
        if(held?.kind!=="clippers")continue;
        if(!checked && hand.gripBlend===1){
          // Isolated source-transition probes on copies; never write the paid run.
          for(const state of ["xr","lost"]){
            const copy=structuredClone(w), sys=handsSystem(tablePort);
            const input=(s:typeof h)=>{
              const a=copy.hands[s];
              const raw={tracked:state==="xr",joints:null,wrist:a.wrist,pinch:1,curl:a.curl,holds:a.holds};
              return state==="xr"?bodied(raw):raw;
            };
            const inputs={tick:w.tick,head:w.hands.head,presses:[],hands:{left:input("left"),right:input("right")}} as Inputs;
            sys.step(copy,inputs,w.tick,{config,clock:clockNumbers()} as Ctx);
            assert(!copy.hands.more[h].thingFrom?.clipperHandle);
            sys.dispose();log("scope",{state,cleared:true});
          }
          checked=true;
        }
        const solid=w.things.list.find(t=>t.id===hand.holds)!;
        const depth=depthInHeld(h,shownCurls(hand.pinch,hand.curl),more.thingInHand,held,false,more.around??0);
        skin=Math.max(skin,depth);
        const p=add(solid.p,rot(solid.q,blade)),axis=norm(sub(p,solid.p)),v=sub(solid.p,hand.wrist.p);
        const forward=dot(axis,rot(hand.wrist.q,[0,0,-1])),out=dot(axis,norm(v));
        const wristEdge=add(hand.wrist.p,rot(hand.wrist.q,add(more.thingInHand.p,rot(more.thingInHand.q,blade))));
        const delta=dist(p,wristEdge);
        const grip=more.thing!;
        const shift=sub(solid.p,grip.p);
        const finalLocal={p:rot(qConj(hand.wrist.q),sub(solid.p,hand.wrist.p)),q:qMul(qConj(hand.wrist.q),solid.q)};
        const finalDepth=depthInHeld(h,shownCurls(hand.pinch,hand.curl),finalLocal,held,false,more.around??0);
        if(finalDepth>maxFinalDepth){
          worstDepth={tick:w.tick-1,shift,finalDepth,depth,p,finalLocal};maxFinalDepth=finalDepth;
        }
        if(hand.gripBlend===1){
          assert(more.thingFrom?.clipperHandle);
          if(delta>maxPoseError)worstShift={tick:w.tick-1,shift,delta,depth,finalDepth,p,wristEdge};
          // queries.ts translates through keepOut and heldRound, without changing rotation.
          maxTransform=Math.max(maxTransform,dist(p,add(wristEdge,shift)));
          if(Math.hypot(...shift)>1e-6)translated++;
          else {free++;maxFree=Math.max(maxFree,delta);}
          minForward=Math.min(minForward,forward);minOut=Math.min(minOut,out);
          maxPoseError=Math.max(maxPoseError,delta);settled++;
        }
        for(const e of set.shop.dispatchedEvents()){
          if(e.raisedTick!==w.tick-1 || !e.event.startsWith("use.clippers."))continue;
          const man=e.event.endsWith(".sal")?"Sal":"Donnie";
          const head=w.men[man].headDrawn!;
          const local=(a:Vec3)=>rot(qConj(head.q),sub(a,head.p));
          const ratio=(a:Vec3,r=0)=>Math.hypot(...a.map((n,j)=>n/(head.halfM[j]+r)));
          const hair=man==="Sal"?"grey":"hair";
          const stats=(body:typeof grip)=>{
            const center=local(body.p),end=local(add(body.p,rot(body.q,blade)));
            let inside=0,paint=0,box=0,minRatio=10,minBox=10;
            for(let i=-6;i<=6;i++)for(let j=-1;j<=1;j++){
              const a=local(add(body.p,rot(body.q,add(blade,[i/6*CLIPPERS_HALF_EDGE_M,j*CLIPPERS_HALF_THICKNESS_M,0]))));
              const r=ratio(a);
              minRatio=Math.min(minRatio,r);
              if(r<=1){inside++;if(hairAt(man,hair,a,head.halfM))paint++;}
              if(man==="Donnie"){
                const node=add(a,[donnieHead.middleOwn[0],donnieHead.middleOwn[1],donnieHead.middleOwn[2]-DONNIE_HEAD_NODE_Z_M]);
                const gap=Math.hypot(...node.map((v,k)=>Math.max(0,DONNIE_MULLET_BOX_M.min[k]-v,v-DONNIE_MULLET_BOX_M.max[k])));
                minBox=Math.min(minBox,gap);if(gap===0)box++;
              }
            }
            return {center,end,gate:ratio(center,CLIPPERS_BLADE_M),centerHair:hairAt(man,hair,center,head.halfM),
              tipRatio:ratio(end),minRatio,inside,paint,...(man==="Donnie"?{box,minBox}:{})};
          };
          const read=stats(solid);
          if(e.event.includes(".mullet.")?!(read.paint || read.box):!read.inside)falseEvents++;
          // Unit-level counterfactual on a copy of a genuine contact tick.
          // Preserve the centre held by hands but move the table row away.
          // The marker must veto what the legacy centre test alone accepts.
          const copy=structuredClone(w);
          const moved=copy.things.list.find(t=>t.id===solid.id)!;
          moved.p=add(moved.p,[0,1,0]);
          const hears=()=>{
            const mem=newWorkMemory();mem.on.add(solid.id);
            return worksHeard(copy,undefined,mem,config).some(a=>a.item==="clippers" && a.kind==="cut");
          };
          const guarded=hears();
          delete copy.hands.more[h].thingFrom!.clipperHandle;
          const legacy=hears();
          log("negative",{guarded,legacy});
          assert(!guarded && legacy);negative++;
          contacts.push(e.event);
          log("contact",{e,shift,delta,p,wristEdge,depth,finalDepth,grip:stats(grip),drawn:stats(solid),hair:w.shop.hair});
        }
        if(!settled||settled===1&&hand.gripBlend===1)log("close",{h,blend:hand.gripBlend,depth,forward,out,delta,wrist:hand.wrist,tool:solid.p,q:solid.q,p,local:more.thingInHand,curl:hand.curl});
      }
      while(sound<w.sound.events.length){
        const o=w.sound.events[sound++];
        if(o.id==="clip.on" && o.action==="play")clipStarted=true;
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

  const side=route==="left"?"left":"right",sign=side==="right"?1:-1;
  const hand=(to:"left"|"right")=>{if(m.active()!==to)swap();};
  const zero:Vec3=[0,0,0];
  const home:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
  const arm=SLEEVE.upperArmM+SLEEVE.forearmM;
  const run=(tool:Tool,next:string,man:"Donnie"|"Sal"="Sal")=>{
    const h=m.active(),clip=tool.kind==="clippers";
    if(next){
      move(h==="right"?.46:-.46,-.52,30);
      if(!clip && !w.sound.events.some(e=>e.id==="tonic.open")){keyDown("KeyT",true,12);keyDown("KeyT",false,50);}
      swap();button("up",20);
      buy(next,true);
      swap();button("down",3);
    }
    assert.equal(tool.heldBy,h);
    const track=(i:number)=>{
      const head=w.men[man].headDrawn!,u=Math.max(0,Math.min(1,(i-70)/65));
      const f=man==="Donnie"?(clip?[.08,1.03-.56*Math.max(0,Math.min(1,(i-121)/48)),0]:[0,1,0]):!clip?[0,.63,.05]:[sign*(.85+.10*u),-.35+.43*u,.08];
      const p=add(head.p,rot(head.q,head.halfM.map((r,j)=>r*f[j]) as Vec3));
      const xy=m.screenOf(p)!;
      x=Math.min(.995,Math.max(-.995,xy[0]));y=Math.min(.995,Math.max(-.995,xy[1]));
      push({type:"move",x,y});
    };
    track(0);keyDown("KeyE",true,1);
    let prev=w.hands[h].wrist.p;
    let minTip=10,minGate=10,minPlane=10,minOwn=10,maxArm=0,maxLean=0,lost=0,faces=0;
    const mode=man==="Donnie"?"mullet":!clip?"grow":w.shop.hair.salBald?"grey":"grown";
    for(let i=0;i<(man==="Donnie"?185:850);i++){
      track(i);
      if(clip && man==="Sal" && (i===60||i===136)){
        const dy=i===60?-100:100;push({type:"wheel",dy});log("wheel",{dy,input:w.tick});
      }
      if(i===74 && man==="Sal" && clip){
        log("off",{clipStarted,events:events(),...reading()});
        assert(!clipStarted && events().every(e=>!e.event.startsWith("use.clippers.")));
      }
      if(i===(man==="Donnie"?120:clip?75:11))keyDown("KeyT",true,1);else step();
      if(tool.heldBy!==h)lost++;
      const head=w.men[man].headDrawn!,wrist=w.hands[h].wrist;
      if(clip){maxStep=Math.max(maxStep,dist(prev,wrist.p));prev=wrist.p;}
      const lean=sub(w.hands.head.p,home),S=add(shoulderOf(h),lean);
      const reach=dist(S,wrist.p),L=dist(lean,zero);
      maxArm=Math.max(maxArm,reach);maxLean=Math.max(maxLean,L);
      const local=(p:Vec3)=>rot(qConj(head.q),sub(p,head.p));
      const tooth=add(tool.p,rot(tool.q,blade)),own=local(tool.p),end=local(tooth);
      const ratio=(v:Vec3,r=0)=>Math.hypot(...v.map((n,j)=>n/(head.halfM[j]+r)));
      const gate=ratio(own,CLIPPERS_BLADE_M),tip=ratio(end),len=dist(wrist.p,tooth);
      const plane=local(S)[2]-arm-len;
      const hair=man==="Donnie"?"hair":w.shop.hair.salBald?"grey":"grown";
      const painted=hairAt(man,hair,end,head.halfM),middle=hairAt(man,hair,own,head.halfM);
      if(clip && gate<=1 && middle && tip>1 && man==="Donnie" && i>=120){
        let min=10;
        for(let a=-6;a<=6;a++)for(let b=-1;b<=1;b++){
          const q=local(add(tool.p,rot(tool.q,add(blade,[a/6*CLIPPERS_HALF_EDGE_M,b*CLIPPERS_HALF_THICKNESS_M,0]))));
          min=Math.min(min,ratio(q));
        }
        if(min>1)centerOnly++;
      }
      if(clip && painted && tip<=1 && gate<=1)faces++;
      if((clip && (i%40===0||man==="Donnie" && i>=116 && i%3===0||tip<minTip-.002)) || (!clip && i%100===0))
        log("read",{mode,i,action:w.men[man].action,xy:[x,y],S,reach,L,head,tool:tool.p,q:tool.q,
          wrist:wrist.p,wq:wrist.q,own,end,gate,tip,len,plane,painted,middle,hair:w.shop.hair});
      minGate=Math.min(minGate,gate);minTip=Math.min(minTip,tip);minPlane=Math.min(minPlane,plane);minOwn=Math.min(minOwn,end[2]);
      if(man==="Sal" && i>660 && w.shop.bought.some(o=>o.item===next))break;
    }
    log("pass",{mode,next,lost,minGate,minTip,minPlane,minOwn,maxArm,maxLean,faces,...reading(),events:events()});
    keyDown("KeyT",false,8);keyDown("KeyE",false,90);
    assert.equal(lost,0);
    assert(maxArm<=arm+.000003 && maxLean<=MOUSE_LEAN.mostM+.000003);
  };
  const drop=(tool:Tool)=>{
    const dx=m.active()==="right"?.47:-.47;
    move(dx,-.57,30);step(45);button("up",190);
    log("rest",{item:tool.kind,p:tool.p,q:tool.q,where:tool.where,xy:m.screenOf(tool.p),...reading()});
  };
  try{
    buy("clippers");const c=ready(0);hand(side);grip(c);
    push({type:"cancel"});step(3);
    assert(w.hands.more[side].thingFrom?.clipperHandle && w.hands[side].holds===c.id);
    log("blur",{latched:true});button("down",4);
    run(c,"tonic");
    assert(clipStarted && settled>200 && checked);
    assert(!falseEvents);
    assert(maxPoseError<.00001);
    assert(maxFinalDepth<=config.hands.checks.skinDeepMm/1000);
    assert(!w.shop.hair.salSidesCut && contacts.includes("use.clippers.skin.sal"));
    assert.deepEqual(spent,[30,30]);
    if(w.shop.hair.salSidesCut){
      drop(c);const bottle=ready(1);hand("right");grip(bottle);run(bottle,"hairspray");
      assert(!w.shop.hair.salSidesCut && !w.shop.hair.salBald);
      assert(events().some(e=>e.event==="use.tonic.grow.sal"));
    }else if(side==="right"){
      keyDown("KeyT",true,10);keyDown("KeyT",false,30);
      swap();button("up",10);
      move(-.96,.45,20);button("down",2);move(-.72,.95,20);button("up",8);
      swap();button("down",3);run(c,"","Donnie");
      assert(w.shop.hair.donnieMulletCut && negative>0 && falseEvents===0);
      drop(c);
      const bottle=ready(1);grip(bottle);
      keyDown("KeyT",true,12);keyDown("KeyT",false,50);
      run(bottle,"","Donnie");
      assert(events().some(e=>e.event==="use.tonic.grow.donnie"));
      assert(tonicTicks>100 && contacts.includes("use.clippers.mullet.donnie") && !w.shop.hair.donnieMulletCut);
    }
    assert(minForward>.94 && minOut>.4 && maxTransform<.00001);
    assert(negative>0 && !falseEvents && maxPoseError<.00001 && maxStep<.05);
    assert(free>100 && maxFree<.00001);
    assert(skin<=config.hands.checks.skinDeepMm/1000);
    assert(maxFinalDepth<=config.hands.checks.skinDeepMm/1000);
  }finally{log("end",{negative,maxStep,checked,falseEvents,centerOnly,spent,settled,minForward,minOut,maxPoseError,skin,maxTransform,translated,free,maxFree,
    maxFinalDepth,worstShift,worstDepth,contacts,tonicTicks,limit:config.hands.checks.skinDeepMm,...reading(),events:events()});}
},125000);
