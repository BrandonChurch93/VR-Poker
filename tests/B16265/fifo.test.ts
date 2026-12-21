// B16265. Controller path primitives from B16259. No annotated holds, keyboard,
// buy shortcut, step replacement, artificial queue or writes to the world.
import type { PendingServe, ServeGate, ServeStepOutput } from "../../src/shop/buying";
import { SHOP_WAIT_LIMIT_SECONDS } from "../../src/shop/cap";
import { secondsToTicks } from "../../src/shop/catalog";
import assert from "node:assert/strict";
import { it, expect, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { restPose } from "../../src/hands/poses";
import { scriptFor } from "../../src/hands/player-script";

import { HAND } from "../../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";

import { cardsOf } from "../../src/scenes/table/cards";

import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";

import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";

import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

const items = ["lighter","whiskey_bottle","glass","beer","dice","peanuts","ball"];
const dollars = [10,20,10,10,10,10,10];
type Order = {uid:string; id:string; item:string; price:number; tap:number; request:number[];
  debit:number[]; reach:number[]; slide:number[]; delivery:number[]; behind:number;
  counts:Record<string,number>; actual:string[]};
function blocked(g:ServeGate, o:PendingServe, t:number, takeOff:boolean){
  if(g.nightOver)return "end";
  if(g.level1TalkActive)return "talk";
  if(g.salDealing)return "deal";
  if(o.phase==="taking_payment"){
    const since=o.priceDueSince ?? t, h=g.handTakes;
    if(t<=since)return "confirmation";
    if(h?.priceOwed)return "price owed";
    if(o.changeDue)return "change";
    if(h?.owed && t-since<secondsToTicks(SHOP_WAIT_LIMIT_SECONDS,config))return "other debt";
    if(h?.busy)return "body busy";
    if(g.tableWaitsOnSal && !(g.paidTakeSince!==undefined && g.paidTakeSince>=since && g.paidTakeSince<t))return "table";
    return null;
  }
  if(takeOff)return "takeoff";
  if(typeof g.salServes==="string")return "serve return";
  if(g.salTakesMoney)return "collecting";
  if(g.tableWaitsOnSal)return "table";
  // Conservatively withhold credit for opportunities requiring an early-price exception.
  if(!o.paid && g.holdNewPrice)return "price pose";
  return null;
}

it("seven physical menu orders through one pending ante, service eligibility and showdown",async()=>{
  console.log((await readTheList()).said);

  const n = startNight({ preset:"night.later", seed:1060, mode:"live", byHands:true, autoplay:false });
  const w = n.engine.world, shop = n.set.shop, first = stillInputs(0, config);
  const motion = scriptedHands(config, tablePort, n.engine.ctx.random, [], {fingersOnly:true});
  const men = ["Sal","Vince","Donnie"] as const, seats = [...men,"You"] as const;

  const view = () => w.game.view!;

  const log = (what:string, row:unknown) => console.log(what, w.tick, JSON.stringify(row));
  const wrist:Record<HandSide,Pose> = {left:restPose("left",config),right:restPose("right",config)};
  let lean:Vec3 = [0,0,0], shopMode = true;
  const controller = (side:HandSide) => {
    const {p,q} = wrist[side];
    return {grip:{p:sub(p,rot(q,GRIP_TO_WRIST)),q},trigger:0,squeeze:0};
  };
  n.setSource(controllerHands((tick,world) => {
    const a = motion.at(tick,world);
    return {
      head: shopMode ? {p:add(first.head.p,lean),q:a.head.q} : a.head,
      left: shopMode ? controller("left") : emulatedController(a.hands.left),
      right: shopMode ? controller("right") : emulatedController(a.hands.right),
    };
  },first));

  const game:GameEvent[]=[], contacts:string[]=[], orders=new Map<string,Order>();
  const faults=new Set<string>(), engine=shop.engine(), queue=()=>engine.buying.queue;
  // Default passthrough: read the real gate and result AFTER each sole native call.
  const watch=vi.spyOn(engine,"step");
  let locked=-1, maxDepth=0, last="", seen=0, unused=0;
  const ledger = () => ({hand:view().handNumber,step:w.game.stepNumber,stage:view().stage,
    pending:w.game.pending?.what, pot:view().potDollars, cash:seats.map(s=>view().seats[s].dollars),
    buys:w.shop.bought.length, queue:shop.engine().buying.queue.length, card:w.shop.card.dollars});
  function pieces(){
    for(const s of seats) expect(worthOf(moneyOf(w.things,s)),s).toBe(view().seats[s].stacks);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  }

  function observe(pre:PendingServe[], g:ServeGate, result:ServeStepOutput){
    const post=queue(), t=w.tick, sal=w.men.Sal;
    maxDepth=Math.max(maxDepth,post.length);
    for(const o of post){
      if(!orders.has(o.uid)){
        orders.set(o.uid,{uid:o.uid,id:o.orderId,item:o.itemId,price:o.paidDollars,tap:o.orderedAtTick,
          request:[],debit:[],reach:[],slide:[],delivery:[],behind:0,counts:{},actual:[]});
        log("enqueued",o);
      }
      const row=orders.get(o.uid)!;
      row.behind=o.behindTicks;
      if(row.id!==o.orderId || row.item!==o.itemId) faults.add("changed identity "+o.uid);
      const prior=pre.find(q=>q.uid===o.uid);
      if(o.phase!==prior?.phase){
        if(o.phase==="reaching_under")row.reach.push(t);
        if(o.phase==="sliding")row.slide.push(t);
        log("phase",{o,ledger:ledger()});
      }
    }
    const lead=pre[0] ?? post[0];
    if(!lead)return;
    seen++;
    const next=post.find(o=>o.uid===lead.uid), row=orders.get(lead.uid)!;
    for(const sp of result.spends){
      log("request",{sp,uid:lead.uid});
      if(sp.what!==lead.itemId || sp.stacks!==lead.paidStacks)faults.add("request mismatched");
      row.request.push(t);
    }
    for(const e of w.game.happenings)if(e.kind==="money_spent"){
      if(e.what!==lead.itemId || e.dollars!==lead.paidDollars)faults.add("charge mismatched");
      row.debit.push(e.tick);
    }
    for(const d of result.delivered){
      log("delivery",{d,ledger:ledger()});
      if(d.orderId!==lead.orderId || d.itemId!==lead.itemId)faults.add("delivery mismatched");
      row.delivery.push(t);
    }
    if(result.waits || result.short?.length || result.full?.length || result.givenBack?.length)log("exception",result);
    for(const o of pre.slice(1)){
      const r=orders.get(o.uid)!;
      r.counts.fifo=(r.counts.fifo??0)+1;
      if(o.paid || o.phase!=="queued")faults.add("bypassed "+o.uid);
    }
    let why:string;
    if(!pre.length) why="entry";
    else if(!next) why=result.delivered.length?"delivery":"drop";
    else if(next.phase!==lead.phase || next.paid!==lead.paid) why="transition";
    else if(lead.phase==="sliding")why="slide";
    else if(lead.phase==="reaching_under")why=next.stepHeldTicks!==lead.stepHeldTicks?"step hold":
      next.phaseSinceTick!==lead.phaseSinceTick?"regrip":"reach";
    else if(lead.phase==="taking_payment" && !lead.paid)why="pending debit";
    else {
      const reason=blocked(g,lead,t,!!engine.takeOff.field);
      why=reason ?? (result.waits || next.phase==="waiting" ? "room wait" : "unexplained");
      if(why==="unexplained"){
        if(unused++<8)log("inspect",{lead,next,g,result,ledger:ledger()});
      }
    }
    row.counts[why]=(row.counts[why]??0)+1;
    const state=JSON.stringify({uid:lead.uid,why,action:sal.action,since:sal.actionSince,
      owed:g.handTakes?.priceOwed,busy:g.handTakes?.busy,collecting:g.collectingPrice,hold:g.holdNewPrice,
      talk:g.level1TalkActive,deal:g.salDealing,table:g.tableWaitsOnSal,returning:g.salServes,
      takeOff:engine.takeOff.field!=null});
    if(last!==state){console.log("front",t,state,"guardCounter",next?.behindTicks);last=state;}
  }
  function step(count=1){
    for(let i=0;i<count;i++){
      const t=w.tick;
      const pre=queue().map(o=>({...o}));
      n.engine.step(1);
      if(watch.mock.calls.length!==1)throw Error("step count "+watch.mock.calls.length);
      const gate=watch.mock.calls[0]![0]!, result=watch.mock.results[0]!;
      if(result.type!=="return" || !gate)throw Error("gate missing");
      observe(pre,gate,result.value.serve);
      watch.mockClear();
      if(locked>=0 && (w.game.stepNumber!==locked || w.game.pending?.actor!=="You" ||
        w.game.pending.what!=="ante"))throw Error("ante displaced "+w.tick);
      const raw=n.engine.lastInputs!;
      assert(!w.hands.autoplay && !raw.presses.length && !w.hands.presses.length);
      for(const h of [raw.hands.left,raw.hands.right]) assert(h.holds==null && h.sentTo==null);
      for(const p of shop.cardTouch().presses) if(!p.startsWith("shop.hover:")){
        contacts.push(p);log("contact",{t,p});
      }
      for(const e of w.game.happenings){
        game.push(e);
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
        if(["money_spent","roll_broken","ante_paid","move","deal_done","showdown_started","pot_ended","pot_pushed","hand_ended","thing_done"].includes(e.kind))log("game",e);
        if(e.kind==="hand_ended")pieces();
      }
      const deck=cardsOf(w.things);
      if(deck.length!==52 || new Set(deck.map(c=>c.id)).size!==52 ||
         new Set(deck.map(c=>c.data.rank+":"+c.data.suit)).size!==52) faults.add("deck identity");
      if(view() && seats.reduce((sum,s)=>sum+view().seats[s].dollars,view().potDollars)!==
        800-game.reduce((sum,e)=>e.kind==="money_spent"?sum+e.dollars:sum,0))faults.add("ledger at "+t);

    }
  }
  function until(fn:()=>boolean,limit=3600){
    const end=w.tick+limit;
    while(!fn() && w.tick<end && !w.game.over)step();
    assert(fn(),String(fn));
  }
  function move(side:HandSide,to:Pose,ticks:number,body=lean){
    const from=wrist[side], start=lean;
    for(let i=1;i<=ticks;i++){
      lean=lerp3(start,body,i/ticks);
      wrist[side]={p:lerp3(from.p,to.p,i/ticks),q:qSlerp(from.q,to.q,i/ticks)};
      step();
    }
  }
  const laid:string[]=[];
  function poker(){
    const p=w.game.pending!, prev=w.game.stepNumber;
    assert.equal(p.actor,"You");
    // scriptFor only supplies hand paths; emulatedController drops all intent metadata.
    const paths=scriptFor(config,tablePort,w,p.what==="draw" || (p.what==="turn" && !view().toCallStacks)?{do:"knock"}:p.what==="show"?{do:"show"}:
      {do:"push_stacks",stacks:p.what==="ante"?1:view().toCallStacks},w.hands.right.holds==="fan.You",laid);
    assert(paths);
    log("poker",{p,paths});
    motion.add(paths);
    until(()=>motion.idle() && w.game.stepNumber!==prev,1500);
    assert.deepEqual(motion.skipped,[]);
  }
  try{
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante");
    locked=w.game.stepNumber;
    log("locked",{ledger:ledger(),pending:w.game.pending});
    move("right",wrist.right,30,[0,0,-.26]);
    // Physical menu approach from print-rotation/controllers, before any wager.
    for(const key of ["open",...items.slice(0,6).flatMap(id=>[id,"buy","back"]),"Fun and games","ball","buy","back"]){
      const face=cardPoseOfWorld(w)!,state=cardStateOfWorld(w);
      const uv=key==="open"?[.5,.5,.5,.5]:getHouseCardLayout(state).regions.find(r=>r.id===key||r.kind===key)!.uv;
      const point=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
      const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
      const tip=indexTipOf("right",{q,p:[0,0,0]},0,[.3,.25,.3,.3,.3]);
      const at=(y:number)=>({p:sub(add(point,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q});
      move("right",at(.055),Math.max(10,Math.ceil(dist(wrist.right.p,at(.055).p)/.02)));
      move("right",at(.0002),8);
      assert(fingerOnCard(w,"right",face,state).touching,key);
      move("right",at(.055),8);
    }
    move("right",restPose("right",config),40,[0,0,0]);

    const intended=["shop.card.pick",...items.flatMap(id=>[
      ...(id==="ball"?["shop.category:Fun and games"]:[]),"shop.tile:"+id,"shop.buy","shop.back"])];
    log("orders",{contacts,intended,refused:shop.refusedPresses(),maxDepth});
    // Do not inject an ante or accelerate service. A long wait is not itself a failure.
    while(queue().length && !w.game.over)step();
    step(60);
    for(const r of orders.values()){
      const things=w.things.list.filter(t=>t.data?.bought===r.uid && t.where!=="away");
      r.actual=things.map(t=>t.id);
      log("physical",{uid:r.uid,things:things.map(t=>[t.id,t.kind,t.where,t.asleep,t.data.item])});
    }
    log("before ante",{ledger:ledger(),pending:w.game.pending});
    locked=-1;
    shopMode=false;
    poker();
    while(!game.some(e=>e.kind==="hand_ended")){
      until(()=>w.game.pending?.actor==="You" || game.some(e=>e.kind==="hand_ended"),6500);
      if(game.some(e=>e.kind==="hand_ended"))break;
      step(35);
      poker();
    }
    pieces();
    const rows=[...orders.values()];
    expect(contacts).toEqual(intended);
    expect(shop.refusedPresses()).toEqual([]);
    expect(rows.map(r=>r.item)).toEqual(items);
    expect(rows.map(r=>r.price)).toEqual(dollars);
    expect(engine.buying.purchaseHistory.map(h=>h.uid)).toEqual(rows.map(r=>r.uid));
    expect(game.filter(e=>e.kind==="money_spent").map(e=>[e.what,e.dollars,e.to])).toEqual(
      items.map((id,i)=>[id,dollars[i],"house"]));
    for(const r of rows){
      expect([r.request,r.debit,r.reach,r.slide,r.delivery].map(a=>a.length)).toEqual([1,1,1,1,1]);
      expect(r.actual.sort()).toEqual(r.item==="dice"?[r.uid,r.uid+".2"]:[r.uid]);
    }
    expect(engine.givenBack).toEqual([]);
    expect(engine.fullOrders).toEqual([]);
    expect(engine.shortOrders).toEqual([]);
    expect(game.filter(e=>e.kind==="pot_ended")).toMatchObject([{endedBy:"showdown"}]);
    expect([...faults]).toEqual([]);
  }finally{
    watch.mockRestore();
    for(const r of orders.values())log("receipt",r);
    log("stop",{ledger:view()&&ledger(),seen,unused,maxDepth,held:w.shop.held,short:engine.shortOrders,
      full:engine.fullOrders,refund:engine.givenBack,queue:queue(),history:engine.buying.purchaseHistory,
      skipped:motion.skipped,contacts,faults:[...faults].slice(0,10)});
  }
},170_000);
