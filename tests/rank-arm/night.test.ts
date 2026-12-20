// B14807, derived from B14804 (b5525acc5). Monitor the same live visit through an ante, including the ticks
// when neither hand holds anything. No injected holds, poses or moves.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { genericGripFor, gripFor } from "../../src/hands/grips";
import { add, dist, dot, norm, qAngle, rot, sub } from "../../src/hands/math";
import { lookPose } from "../../src/hands/poses";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { footprintOf, gapBetween } from "../../src/scenes/table/landing";
import { REST_CLEAR_M } from "../../src/scenes/table/layout";
import { freePlaceNear, gripPointOf, homeOf, RANKING_PLACE_NEAR_M, reachOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { cardStateOfWorld } from "../../src/shop/touch";

beforeAll(async () => { await readTheList(); });
const mm = (m:number) => Math.round(m*1e6)/1000;
for (const side of HAND_SIDES) for (const lean of [false,true]) {
it(`${side} ranking: ${lean?"E held":"from seated"}, F, reverse, drag, HOME, deliberate ante`, () => {
  const other=side==="right"?"left":"right";
  const seed = 1987, checks = config.hands.checks, hz = config.clock.tickHz;
  const n = startNight({preset:"night.later",mode:"live",seed,byHands:true,autoplay:false});
  const w = n.engine.world, aspect = 16/9, {aim,from} = gameViews["room.v1"];
  const mouse = mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),ahead:sub(aim,from)});
  n.setSource(mouse);
  const table = handsBench({real:true,seed}).table;
  const rank = "ranking_card", money = "stack.You.14";
  const card = () => w.things.list.find(t => t.id===rank)!;
  const house = () => w.things.list.find(t => t.id==="house_card")!;
  const start: Vec3 = [...card().p], seat: Vec3 = [...w.hands.head.p];
  const home = structuredClone(homeOf(w.things,card())!);
  const outline = footprintOf(card()), goal: Vec3 = [start[0]+.08,start[1],start[2]+.05];
  const homeGap = () => w.things.list.filter(o=>o.where==="table" && o.id!==rank)
    .map(o=>({id:o.id,gap:gapBetween(outline,footprintOf(o))})).sort((a,b)=>a.gap-b.gap)[0]!;
  const trace: unknown[] = [], moves: unknown[] = [], payments: number[] = [];
  const errors: Record<string,number> = {}, history: unknown[] = [];
  let phase="wait", x=0,y=-.2, down=-1, up=-1, grab=-1, release=-1, rest=-1, paid=-1;
  let held=0, full=0, blend=0, depth=-Infinity, thumb=0, handGap=Infinity, headGap=Infinity;
  let under=-Infinity, pushed=0, high=0, arm=0, speed=0, minOther=Infinity, maxRest=0, closest="";
  let read=0, closestRead=Infinity, face=-1, releaseOffset=-1, atUp=-1, carried=0, beforeCarry: Vec3|undefined;
  let first: number|undefined, previous = HAND_SIDES.map(s=>w.hands[s].wrist.p.slice() as Vec3);
  let before = "", paying=false;
  let drawn=0, far:unknown, farAt=-1, firstMenu=-1;
  const contacts:unknown[]=[];
  const maxima:Record<string,number>={},probes:Record<string,number>={};
  let worstHead=0, lastHead=seat;
  const recent:unknown[]=[];
  let lastRank:Vec3|undefined;
  const offset = () => Math.hypot(card().p[0]-home.at[0],card().p[2]-home.at[1]);
  const snap = () => {
    const t=card();
    return {tick:w.tick,phase,where:t.where,held:t.heldBy,p:t.p.slice(),q:t.q.slice(),asleep:t.asleep,
      by:[t.data.byX,t.data.byZ],homeMm:mm(offset()),house:house().p.slice(),head:w.hands.head.p.slice(),
      gap:clearances(w),hands:HAND_SIDES.map(s=>{
        const h=w.hands[s]; return {s,id:h.holds,blend:h.gripBlend,wrist:h.wrist.p.slice(),grip:gripPointOf(h.wrist)};
      })};
  };
  const bad = (key:string, detail?:unknown) => {
    if (errors[key]!==undefined) return;
    errors[key]=w.tick;
    if (first===undefined) { first=w.tick; trace.push(...history); }
    trace.push({key,detail,...snap()});
  };
  function step(count:number) {
    for(let i=0;i<count;i++){
      n.engine.step(1);
      const h=w.hands, l=h[side], t=card(), more=moreOf(w), gaps=clearances(w);
      if(h.autoplay || h.presses.length || w.shop.serve) bad("not manual");
      // The rank pickup itself is required (core/activity.ts), not a bet.
      for(const m of h.moves) if(!paying && !(m.do==="thing" && (m.name==="ranking_card.pickup" || m.name==="buy.card")))
        bad("unexpected move",m);
      moves.push(...h.moves);
      for(const e of w.game.happenings) {
        if(e.kind==="move_refused") bad("refused");
        if(e.kind==="ante_paid" && e.seat==="You") { paid=w.tick; payments.push(e.dollars); trace.push(snap()); }
      }
      const ids=[l.holds,h.right.holds].join("/");
      const menu=cardStateOfWorld(w,config), touch=n.set.shop.cardTouch();
      if(phase==="release" || touch.presses.length || menu.open){
        if(touch.presses.length || (menu.open && firstMenu<0)){
          contacts.push(...recent,{...snap(),touch,menu:structuredClone(menu),lastRank,
            input:{presses:n.engine.lastInputs?.presses,moves:h.moves},orders:w.shop.orders.length,bought:w.shop.bought.length});
        }
        if(menu.open && firstMenu<0) {firstMenu=w.tick; /* tracked separately by B14806 */}
        if(firstMenu>=0 && (w.tick-firstMenu===1 || w.tick-firstMenu===10 || paid===w.tick))
          contacts.push({...snap(),touch,menu:structuredClone(menu)});
        if(w.shop.orders.length || w.shop.bought.length) bad("order");
      }
      recent.push({tick:w.tick,holds:l.holds,rank:t.p.slice(),fingers:touch.fingers,presses:touch.presses});
      if(recent.length>3) recent.shift();
      lastRank=[...t.p];
      if(ids!==before) { before=ids; trace.push(snap()); }
      handGap=Math.min(handGap,gaps.hands); headGap=Math.min(headGap,gaps.head);
      under=Math.max(under,underFelt(w,table));
      if(!(gaps.hands>0)) bad("hands");
      if(!(gaps.head>0)) bad("head");
      if(!(under*1000<=.001)) bad("felt");
      if(phase==="ante" ? h.right.holds!==null || (h.left.holds!==null && h.left.holds!==money) : h[other].holds!==null || (l.holds!==null && l.holds!==rank)) bad("wrong hold");
      for(const [j,s] of HAND_SIDES.entries()){
        const a=h[s];
        if(!a.tracked) bad("untracked");
        if(j===0){worstHead=Math.max(worstHead,dist(h.head.p,lastHead)*hz);lastHead=[...h.head.p];}
        const at=add(shoulderOf(s,config),sub(h.head.p,seat)), lean=headLean(w);
        const drawnAt=shoulderFor(s,lean?{...a.wrist,lean,withHead:true}:a.wrist);
        drawn=Math.max(drawn,dist(a.wrist.p,drawnAt));
        const k=s+":"+phase;
        maxima[k]=Math.max(maxima[k]??0,mm(dist(a.wrist.p,at)));
        if(drawn>SLEEVE.upperArmM+SLEEVE.forearmM+1e-6) bad("drawn",drawn);
        if(dist(a.wrist.p,at)>arm){
          arm=dist(a.wrist.p,at); farAt=w.tick;
          far={...snap(),s,at,drawnAt,input:n.engine.lastInputs?.hands[s].wrist.p.slice()};
        }
        speed=Math.max(speed,dist(a.wrist.p,previous[j]!)*hz);
        if(arm>SLEEVE.upperArmM+SLEEVE.forearmM+1e-6) bad("arm",arm);
        if(speed>2.2+1e-5) bad("speed",speed);
        previous[j]=[...a.wrist.p];
        const pts=handPoints(s,a.wrist,a.pinch,a.curl,more[s].around??0);
        // Additional conservative diagnostic, not an exact hand/mesh test.
        for(const o of w.things.list){
          if(o.where!=="table" || (s===side && o.id===(phase==="ante"?money:rank))) continue;
          const measure=(p:Vec3,r:number,name:string)=>{
            const gap=reachOf(o,p)-r;
            if(gap<minOther) { minOther=gap; closest=s+":"+name+":"+o.id+"@"+w.tick; }
            if(gap<0) probes[s+":"+o.id]??=w.tick;
          };
          measure(pts.wrist,HAND.wristRadius,"wrist");
          pts.tips.forEach((p,k)=>measure(p,HAND.tipRadius,"tip"+k));
          pts.knuckles.forEach((p,k)=>measure(p,HAND.knuckleRadius,"knuckle"+k));
        }
      }
      if(l.holds===rank){
        if(grab<0) grab=w.tick;
        if(release>=0 || down<0 || t.heldBy!==side) bad("ownership");
        const shape=tablePort.shape(w,rank)!;
        const g=gripFor(side,shape), used=g.core && g.around && !more[side].wrapped ? genericGripFor(side,shape) : g;
        if(used.core!=="ranking card") bad("fallback");
        held++; high=Math.max(high,t.p[1]-start[1]);
        if(l.gripBlend<1) blend=w.tick-grab+1;
        if(blend>Math.round(checks.blendInSeconds*hz)) bad("blend");
        depth=Math.max(depth,skinDepth(w,side,table));
        const d=thumbFromSeat(w,side,table);
        if(d!==null){full++; thumb=Math.max(thumb,d);}
        if(!(depth*1000<=checks.skinDeepMm)) bad("skin",depth);
        if(!(thumb*1000<=checks.thumbSeatMm)) bad("thumb",thumb);
        if(phase==="read"){
          const pose=lookPose(side,config,g,h.head.p,rank);
          const err=dist(l.wrist.p,pose.p), facing=dot(rot(t.q,[0,1,0]),norm(sub(h.head.p,t.p)));
          closestRead=Math.min(closestRead,err); face=Math.max(face,facing);
          if(err*1000<=checks.returnToleranceMm && facing>0 && l.gripBlend===1) read++;
        }
        if(beforeCarry && phase==="carry") carried=Math.max(carried,dist(t.p,beforeCarry));
      } else if(grab<0){
        pushed=Math.max(pushed,dist(t.p,start));
        if(pushed>.001) bad("before pickup");
      } else {
        if(release<0){
          release=w.tick; releaseOffset=offset();
          trace.push({releaseOffset,nearest:homeGap(),...snap()});
          if(up<0) bad("lost");
          if(releaseOffset>=RANKING_PLACE_NEAR_M || homeGap().gap<REST_CLEAR_M) bad("home not applicable");
        }
        if(rest<0 && t.asleep && t.where==="table" && !t.heldBy){rest=w.tick; trace.push(snap());}
        if(rest>=0){
          maxRest=Math.max(maxRest,offset());
          if(maxRest*1000>checks.returnToleranceMm) bad("home shift");
          if(t.heldBy || t.where!=="table" || !t.asleep) bad("disturbed");
        }
      }
      if(first===undefined){ history.push(snap()); if(history.length>3) history.shift(); }
      else if(w.tick>first && w.tick<=first+3) trace.push(snap());
    }
  }
  const point=(p:Vec3,ticks:number)=>{
    const a=x,b=y,q=mouse.screenOf(p);
    trace.push({tick:w.tick,phase,point:p.slice(),q});
    if(!q || q.some(u=>Math.abs(u)>1)) throw Error("off screen");
    for(let i=1;i<=ticks;i++){
      x=a+(q[0]-a)*i/ticks; y=b+(q[1]-b)*i/ticks;
      mouse.push(w.tick,{type:"move",x,y}); step(1);
    }
  };
  const tap=(code:string)=>{ for(const value of [true,false]){mouse.push(w.tick,{type:"key",code,down:value});step(1);} };
  try {
    while(w.tick<4800 && w.game.pending?.actor!=="You") step(1);
    if(w.game.pending?.what!=="ante") throw Error("no ante");
    phase="approach"; trace.push({nearest:homeGap(),...snap()});
    point(start,20); step(20); if(side==="left") tap("Tab"); else step(2); step(6);
    if(lean){
      mouse.push(w.tick,{type:"key",code:"KeyE",down:true}); step(60);
      if(dist(w.hands.head.p,seat)<.01) bad("no manual lean");
      point(start,20); step(10);
    }
    down=w.tick; mouse.push(w.tick,{type:"down"}); step(60);
    if(w.hands[side].holds!==rank) throw Error("not taken");
    phase="read"; tap("KeyF"); step(90); trace.push(snap());
    if(!read) bad("not read",{closestRead,face});
    // F cycles down -> you -> men -> up. One reverse notch goes back to down.
    phase="back"; mouse.push(w.tick,{type:"wheel",dy:mouseKeys.numbers.wheelUnitsPerNotch,shift:true});
    step(60); trace.push(snap());
    phase="carry"; beforeCarry=[...card().p]; point(goal,40); step(20);
    atUp=offset(); up=w.tick;
    trace.push({nearest:homeGap(),requested:freePlaceNear(w.things,rank,[goal[0],goal[2]]),...snap()});
    if(carried<.001 || !full || high<=0) bad("no carry");
    phase="release"; mouse.push(w.tick,{type:"up"}); step(180);
    trace.push(snap());
    if(rest<0 || offset()*1000>checks.returnToleranceMm || qAngle(card().q,home.q)>.001) bad("not home");
    if(moreOf(w)[side].lag*1000>checks.returnToleranceMm) bad("lag");
    if(lean){mouse.push(w.tick,{type:"key",code:"KeyE",down:false});step(90);}
    if(dist(w.hands.head.p,seat)>1e-6) bad("not seated again");
    phase="ante"; const felt=tablePort.layout(w).feltY;
    if(side==="right"){tap("Tab");step(8);}
    point([...tablePort.shape(w,money)!.p],28); step(18); mouse.push(w.tick,{type:"down"}); step(90);
    if(w.hands.left.holds!==money as string) bad("stack");
    point([.115,felt,.19],28); step(18); point([-.04,felt,.09],28); step(18);
    paying=true; mouse.push(w.tick,{type:"up"}); step(360); trace.push(snap());
    if(w.hands.left.holds || w.hands.right.holds || !card().asleep || paid<up) bad("end");
  } catch(e) {bad(String(e));}
  console.log("RANK",JSON.stringify({side,lean,maxima,probes,worstHead,seed,home,start,goal,down,grab,held,blend,full,depth:mm(depth),thumb:mm(thumb),
    pushed:mm(pushed),high:mm(high),read,closestRead:mm(closestRead),face,carried:mm(carried),up,
    upMm:mm(atUp),release,releaseMm:mm(releaseOffset),rest,maxRest:mm(maxRest),final:mm(offset()),
    handGap:mm(handGap),headGap:mm(headGap),under:mm(under),arm:mm(arm),speed,minOther:mm(minOther),closest,
    farAt,far,drawn:mm(drawn),firstMenu,contacts,menuEnd:cardStateOfWorld(w,config),
    orders:w.shop.orders.length,bought:w.shop.bought.length,moves,payments,paid,stop:w.tick,errors,trace}));
  expect(errors).toEqual({});
  // The house-card tap remains visible in the log, not attributed to an ante or a purchase.
  expect(moves.filter(m=>(m as {name?:string}).name!=="buy.card")).toEqual([{do:"thing",name:"ranking_card.pickup",man:null,happenedTick:grab-1},{do:"push_stacks",stacks:1}]);
  expect(payments).toEqual([10]);
  expect(w.shop.orders).toHaveLength(0);
  expect(w.shop.bought).toHaveLength(0);
  expect(worstHead).toBeLessThanOrEqual(.70001);
},60_000);
}
