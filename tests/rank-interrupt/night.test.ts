// B14820: public mouse inputs only. No hand, clock, shop, or world edits.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Quat, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { gripFor } from "../../src/hands/grips";
import { add, dist, dot, norm, qAngle, rot, sub } from "../../src/hands/math";
import { lookPose } from "../../src/hands/poses";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const mm=(m:number)=>Math.round(m*1e6)/1000;
const routes=["tab","blur","E-tab","E-blur","E-blur-rising","blur-empty","blur-opening"] as const;
for(const side of HAND_SIDES) for(const route of routes) it(side+" "+route,()=>{
  const seed=1987, hz=config.clock.tickHz, checks=config.hands.checks;
  const n=startNight({preset:"night.later",mode:"live",seed,byHands:true,autoplay:false});
  const w=n.engine.world, aspect=16/9, {aim,from}=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),ahead:sub(aim,from)});
  n.setSource(mouse);
  const table=handsBench({real:true,seed}).table;
  const rank="ranking_card", stack="stack.You.14", tag=side+"/"+route;
  const card=()=>w.things.list.find(o=>o.id===rank)!;
  const start:Vec3=[...card().p], original:Quat=[...card().q];
  const seat:Vec3=[...w.hands.head.p], other=side==="left"?"right":"left";
  const lean=route.startsWith("E-"), tab=route.endsWith("tab"), empty=route==="blur-empty", opening=route==="blur-opening";
  const first:Record<string,number>={}, moves:unknown[]=[], ante:unknown[]=[], shop:unknown[]=[], events:unknown[]=[];
  const spans:Record<string,{start:number,end:number,arm:number,eye:number,head:number,hands:number}>={};
  const trace:unknown[]=[], marks:unknown[]=[];
  let phase="wait", x=0,y=-.2, grasp=-1, release=-1, home=-1, disarm=-1, interrupted=-1, resume=-1, up=-1, wager=-1;
  let reading=0,full=0,depth=0,thumb=0,maxArm=0,drawnArm=0,eyeSpeed=0,speed=0,peak=-1,tip=-1;
  let minHead=Infinity,minHands=Infinity,maxTravel=0,pushed=0,latchDrift=0,eyeDrift=0,eyeAt=-1,turn=0;
  let lastEye:Vec3=[...seat],last=HAND_SIDES.map(k=>[...w.hands[k].wrist.p] as Vec3);
  let ref:Vec3|undefined, eye:Vec3|undefined;
  const fail=(key:string)=>{first[key]??=w.tick;};
  type State={s:{rankReach?:{side:string},button:boolean,lean:Vec3,leanTo:Vec3|null,
    left:{mode:string,turn:number,line:unknown[]},right:{mode:string,turn:number,line:unknown[]}}};
  const state=()=>(mouse.save() as State).s;
  const mark=(name:string)=>{
    const s=state(),h=w.hands, t=card();
    marks.push({name,t:w.tick,phase,active:mouse.active(),hold:h[side].holds,mode:s[side].mode,turn:s[side].turn,
      button:s.button,rankReach:s.rankReach,leanTo:s.leanTo,eye:[...h.head.p],wrist:[...h[side].wrist.p],
      card:[...t.p],face:dot(rot(t.q,[0,1,0]),norm(sub(h.head.p,t.p))),gaps:clearances(w)});
  };
  function step(count:number){
    for(let j=0;j<count;j++){
      n.engine.step(1);
      const h=w.hands,a=h[side],t=card(),s=state(),g=clearances(w), touch=n.set.shop.cardTouch();
      const span=spans[phase]??={start:w.tick,end:w.tick,arm:0,eye:0,head:Infinity,hands:Infinity};
      span.end=w.tick; span.head=Math.min(span.head,mm(g.head)); span.hands=Math.min(span.hands,mm(g.hands));
      if(g.head<minHead){minHead=g.head;tip=w.tick;}
      minHands=Math.min(minHands,g.hands);
      if(g.head<=0) fail("head"); if(g.hands<=0) fail("hands");
      if(underFelt(w,table)>1e-6) fail("felt");
      const delta=sub(h.head.p,seat),leanNow=headLean(w);
      eyeSpeed=Math.max(eyeSpeed,dist(lastEye,h.head.p)*hz);lastEye=[...h.head.p];
      maxTravel=Math.max(maxTravel,dist(h.head.p,seat));span.eye=Math.max(span.eye,mm(dist(h.head.p,seat)));
      if(eyeSpeed>.70001 || maxTravel>.450001) fail("body motion");
      const reach=HAND_SIDES.map((k,i)=>{
        const hand=h[k],p=hand.wrist.p,arm=dist(p,add(shoulderOf(k,config),delta));
        const drawn=dist(p,shoulderFor(k,leanNow?{...hand.wrist,lean:leanNow,withHead:true}:hand.wrist));
        if(arm>maxArm){maxArm=arm;peak=w.tick;}
        drawnArm=Math.max(drawnArm,drawn);span.arm=Math.max(span.arm,mm(arm));
        speed=Math.max(speed,dist(p,last[i]!)*hz);last[i]=[...p];
        if(!hand.tracked)fail("tracking");
        if(Math.max(arm,drawn)>SLEEVE.upperArmM+SLEEVE.forearmM+1e-6)fail("arm:"+k);
        if(speed>2.20001)fail("wrist step");
        return [mm(arm),mm(drawn)];
      });
      if(h.autoplay || h.presses.length || n.engine.lastInputs?.presses.length) fail("not manual");
      if(touch.presses.length || w.shop.cardOpen || w.shop.orders.length || w.shop.held.length || w.shop.serve || w.shop.bought.length){
        if(shop.length<10 || touch.presses.length)shop.push([w.tick,touch.presses,w.shop.cardOpen,w.shop.orders.length,w.shop.bought.length]);
        fail("grid or shop");
      }
      for(const m of h.moves){
        moves.push([w.tick,m]);
        if(!(m.do==="thing" && m.name==="ranking_card.pickup" && !empty) && !(m.do==="push_stacks" && m.stacks===1 && wager>=0)) fail("action");
      }
      for(const e of w.game.happenings){
        if(e.kind==="ante_paid" && e.seat==="You"){ante.push([w.tick,e.dollars]);if(wager<0 || e.dollars!==10)fail("payment");}
        if(e.kind==="move_refused" || e.kind==="money_spent" || (e.kind==="thing_done" && e.name.startsWith("buy."))){
          events.push([w.tick,e]);fail("game event");
        }
      }
      if(phase==="ante"){
        if(h.right.holds || (h.left.holds && h.left.holds!==stack))fail("ante grip");
      } else if(h[other].holds || (a.holds && a.holds!==rank)) fail("wrong hand");
      if(a.holds===rank){
        if(grasp<0)grasp=w.tick;
        if(t.heldBy!==side || release>=0 || empty)fail("grip");
        const d=thumbFromSeat(w,side,table);if(d!==null){full++;thumb=Math.max(thumb,d);}
        depth=Math.max(depth,skinDepth(w,side,table));
        if(depth*1000>checks.skinDeepMm || thumb*1000>checks.thumbSeatMm)fail("skin or thumb");
        if(phase==="read"||phase==="resume"){
          const pose=lookPose(side,config,gripFor(side,tablePort.shape(w,rank)!),h.head.p,rank);
          if(dist(a.wrist.p,pose.p)*1000<=checks.returnToleranceMm && a.gripBlend===1 &&
              dot(rot(t.q,[0,1,0]),norm(sub(h.head.p,t.p)))>0)reading++;
        }
      }else if(grasp<0){
        pushed=Math.max(pushed,dist(t.p,start));if(pushed>.001)fail("pre-grip displacement");
      }else{
        if(release<0)release=w.tick;
        if(up<0)fail("uncommanded release");
        if(home<0 && t.asleep && t.where==="table" && !t.heldBy)home=w.tick;
        if(home>=0 && (dist(t.p,start)*1000>checks.returnToleranceMm || !t.asleep || qAngle(t.q,original)>.001))fail("HOME");
      }
      if(interrupted>=0 && !s.rankReach && disarm<0)disarm=w.tick;
      if(phase==="latched" && ref && eye){
        if(a.holds!==rank || s[side].mode!=="latched" || s[side].turn!==turn)fail("lost latch");
        latchDrift=Math.max(latchDrift,dist(a.wrist.p,ref));
        if(dist(eye,h.head.p)>eyeDrift){eyeDrift=dist(eye,h.head.p);eyeAt=w.tick;}
      }
      trace.push([w.tick,phase,mouse.active(),s.button,s[side].mode,s[side].turn,!!s.rankReach,!!s.leanTo,
        [...h.head.p],[...h.head.q],[...s.lean],[...h.left.wrist.p],[...h.right.wrist.p],...reach,
        mm(g.hands),mm(g.head),h.left.holds,h.right.holds,[...t.p],w.shop.cardOpen]);
    }
  }
  function push(event:MouseEvent){mouse.push(w.tick,event);}
  function point(p:Vec3,ticks:number){
    const a=x,b=y,q=mouse.screenOf(p);if(!q || q.some(v=>Math.abs(v)>1))throw Error("offscreen");
    for(let i=1;i<=ticks;i++){x=a+(q[0]-a)*i/ticks;y=b+(q[1]-b)*i/ticks;push({type:"move",x,y});step(1);}
  }
  function tap(code:string){for(const down of [true,false]){push({type:"key",code,down});step(1);}}
  function blur(){if(lean)push({type:"key",code:"KeyE",down:false});push({type:"cancel"});}
  try {
    while(w.tick<4800 && w.game.pending?.actor!=="You")step(1);
    if(w.game.pending?.what!=="ante")throw Error("no ante");
    phase="aim";point(start,20);step(20);if(side==="left")tap("Tab");else step(2);step(6);
    if(lean){push({type:"key",code:"KeyE",down:true});step(60);point(start,20);step(10);}
    phase="approach";mark("down");push({type:"down"});step(empty?7:60);
    if(empty){
      interrupted=w.tick;mark("blur empty");phase="cancel";blur();step(150);
      if(grasp>=0 || !card().asleep)fail("late pickup");
    }else{
      if(w.hands[side].holds!==rank)throw Error("not held");
      phase="read";tap("KeyF");step(route==="E-blur-rising"?7:90);
      if(!opening){
        interrupted=w.tick;mark("before interruption");
        ref=[...w.hands[side].wrist.p];eye=[...w.hands.head.p];turn=state()[side].turn;
        phase="latched";
        if(tab){tap("Tab");push({type:"up"});step(60);if(mouse.active()!==other)fail("switch");mark("other active");tap("Tab");}
        else {blur();step(60);}
        if(mouse.active()!==side)fail("return selection");
        mark("before latched F");tap("KeyF");step(30);mark("after latched F");
        if(tab && lean){push({type:"key",code:"KeyE",down:false});step(45);}
        phase="resume";resume=w.tick;mark("fresh down");push({type:"down"});step(90);mark("read resumed");
        if(state()[side].mode!=="carry" || w.hands[side].holds!==rank)fail("resume");
      }
      if(!reading || !full)fail("no read");
      phase="reverse";push({type:"wheel",dy:mouseKeys.numbers.wheelUnitsPerNotch,shift:true});step(60);
      phase="drag";point([start[0]+.08,start[1],start[2]+.05],40);step(20);
      phase="release";up=w.tick;mark("up");push({type:"up"});
      if(opening){step(5);interrupted=w.tick;mark("blur during release");blur();}
      step(180);if(release<0 || home<0)fail("no return");
    }
    mark("before second gesture");
    if(state().rankReach || dist(w.hands.head.p,seat)>1e-6 || w.hands[side].holds)fail("did not unwind");
    phase="ante";if(mouse.active()!=="left"){tap("Tab");step(8);}
    const felt=tablePort.layout(w).feltY;
    point([...tablePort.shape(w,stack)!.p],28);step(18);mark("ante down");push({type:"down"});step(90);
    if(w.hands.left.holds!==stack as string)fail("stack not taken");
    point([.115,felt,.19],28);step(18);point([-.04,felt,.09],28);step(18);
    wager=w.tick;mark("ante up");push({type:"up"});step(360);mark("end");
    if(!card().asleep || w.hands.left.holds || w.hands.right.holds || state().rankReach ||
        dist(w.hands.head.p,seat)>1e-6 || ante.length!==1 || moves.length!==(empty?1:2))fail("end");
  }catch(e){fail(String(e));}
  for(let i=0;i<trace.length;i+=40)console.log("ROWS",JSON.stringify([tag,trace.slice(i,i+40)]));
  console.log("RESULT",JSON.stringify({tag,seed,grasp,interrupted,resume,up,release,home,disarm,wager,stop:w.tick,
    maxArm:mm(maxArm),drawnArm:mm(drawnArm),peak,maxTravel:mm(maxTravel),eyeSpeed,speed,minHead:mm(minHead),tip,
    minHands:mm(minHands),pushed:mm(pushed),reading,full,depth:mm(depth),thumb:mm(thumb),latchDrift:mm(latchDrift),
    eyeDrift:mm(eyeDrift),eyeAt,moves,ante,shop,events,first,spans,marks}));
  expect(first).toEqual({});
},60_000);
