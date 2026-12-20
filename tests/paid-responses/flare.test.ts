import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { ShopFlare, SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { dist, lerp3, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { gestureAt, gestureFree } from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { captionParts } from "../../src/talk/captions";
import { LINE } from "../../src/talk/data";
import { guardPoseAt } from "../../src/scenes/men/guardplay";
import { cardsAt, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { flareLight, flareSmoke } from "../../src/shop/flare";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

beforeAll(async () => { await readTheList(); });
const ids = ["G1.01","G4.12","G4.13","G4.14","C14.07"];
const sale = ["shop.category:Bad ideas","shop.tile:flare","shop.buy"];
const seats = ["You","Donnie","Vince","Sal"] as const;
const k = config.clock.tickHz / config.clock.puppetStepHz;
for (const timing of ["turn","ante"] as const)
for (const driver of ["mouse","scripted"] as const)
it(driver + " physical flare, jacket guard at " + timing + " and next deal", ({task}) => {
  const n = startNight({ preset:"night.later", mode:"live", seed:1987, byHands:true, autoplay:false });
  const e = n.engine, w = e.world, shop = n.set.shop;
  const desktop = driver === "mouse";
  const { aim,from } = gameViews["room.v1"];
  const m = mouseHands(config,tablePort,{ aspect:16/9, fovDegrees:eyesFovDegrees(config,16/9), ahead:sub(aim,from) });
  const h = scriptedHands(config,tablePort,e.ctx.random,[],{ fingersOnly:true });
  let stroke = -1, lapel:Vec3 = [0,0,0];
  // Independent left-wrist stroke at the currently drawn lapel; no mouse
  // trajectory, hit, object possession or action command in scripted inputs.
  n.setSource(desktop ? m : { name:h.name, at(tick,world) {
    const frame = h.at(tick,world), a = frame.hands.left, i = tick-stroke;
    if (stroke >= 0 && i < 150) {
      const u = Math.min(1,(i+1)/55,(149-i)/55);
      a.wrist = { ...a.wrist,p:lerp3(a.wrist.p,lapel,u*u*(3-2*u)) };
      a.pinch = 0; a.curl = [0,0,0,0,0];
      a.joints = jointsOf("left",a.wrist,a.pinch,a.curl);
    }
    return frame;
  } });
  const events:GameEvent[] = [], lines:SpokenLine[] = [];
  const phases:[number,string,string][] = [], taps:[number,string,string|undefined][] = [];
  const guards:number[] = [], touches:number[] = [], held:number[] = [], steps:[number,string][] = [];
  const started:[number,string,number|undefined,number][] = [];
  const speech = new Map<string,number[]>(), captions = new Map<string,number[]>(), placed = new Map<string,number[]>();
  const words = new Map<string,Set<string>>();
  const reservation:unknown[] = [];
  const trace = { driver,timing,reservation,seed:w.seed,phases,taps,steps,started,through:-1,peakLight:0,peakSmoke:0,
    physicalAtSettlement:[] as number[],guardSince:-1,guardCue:-1,guardExit:-1,stage:"startup" };
  Object.assign(task.meta,{trace});
  let debit = 0, buy = -1, burn:typeof w.shop.flare = null;
  const physical = () => [...seats.map(s=>worthOf(moneyOf(w.things,s))),worthOf(potOf(w.things))].map(v=>v*config.game.stackValue);
  const tick = () => {
    const t = w.tick;
    e.step(1);
    trace.through = t;
    const frame = e.lastInputs!;
    assert.equal(frame.tick,t);
    assert.equal(w.hands.autoplay,false);
    assert.equal(frame.presses.length,0);
    if (!desktop) for (const a of [frame.hands.left,frame.hands.right]) {
      assert.equal(a.holds,undefined); assert.equal(a.joints?.length,175); assert(a.tracked);
    }
    const cards = cardsOf(w.things);
    assert.equal(new Set(cards.map(c=>c.id)).size,52);
    assert.equal(cards.length,52);
    const o = shop.engine().buying.queue[0];
    if (o && phases.at(-1)?.[1] !== o.phase) phases.push([t,o.phase,o.uid]);
    const seen = shop.cardTouch();
    for (const p of seen.presses) if (!p.startsWith("shop.hover:")) {
      const hit = seen.fingers.find(f=>f.touching && f.hit.press === p);
      taps.push([t,p,hit?.side]);
      if (p === "shop.buy") buy = t;
    }
    for (const a of w.hands.moves) if (a.do !== "thing") steps.push([t,a.do]);
    for (const a of w.game.happenings) {
      if (a.kind === "money_spent") debit += a.dollars;
      if (a.kind === "hand_ended") trace.physicalAtSettlement = physical();
      if (["money_spent","thing_done","ante_paid","move","move_refused","pot_ended","pot_pushed","hand_ended","deal_done"].includes(a.kind)) events.push(a);
    }
    const view = w.game.view;
    if (view) {
      assert.equal(view.totalDollars,800);
      assert.equal(seats.reduce((v,s)=>v+view.seats[s].dollars,view.potDollars+debit),800);
    }
    const item = w.things.list.find(a=>a.kind==="flare");
    const side = item?.heldBy;
    if (item && (side==="left" || side==="right") && w.hands[side].holds===item.id && w.hands[side].gripBlend===1) held.push(t);
    if (w.shop.flare) {
      burn ??= {...w.shop.flare};
      trace.peakLight = Math.max(trace.peakLight,flareLight(w.shop.flare,t));
      trace.peakSmoke = Math.max(trace.peakSmoke,flareSmoke(w.shop.flare,t));
    }
    const v = w.men.Vince;
    if (v.own?.jacket && dist(w.hands.more.left.real.p,v.own.jacket) <= .12) touches.push(t);
    // Poses describe the new world tick; frame, game and talk use its predecessor.
    const g = gestureAt(v,w.tick,k);
    if (v.gesture?.id==="C14.07" && w.tick%k===0) {
      const next = knownNextTick(w,"Vince",v,w.tick,config.clock.tickHz,false,true);
      reservation.push([w.tick,v.action,gestureFree(v,w.tick),Number.isFinite(next)?next-w.tick:"open",
        v.gesture.cue,v.gesture.since??null,v.gesture.until]);
    }
    if (g?.id==="C14.07") {
      trace.guardSince = v.gesture!.since!;
      trace.guardCue = v.gesture!.cue;
      const guard = guardPoseAt(w,"Vince",w.tick,k);
      if (guard?.id === g.id && g.share===1 && dist(guard.R.at,v.own!.jacket!) < .03) guards.push(w.tick);
    } else if (trace.guardSince>=0 && trace.guardExit<0) trace.guardExit = w.tick;
    for (const l of w.talk.started) {
      started.push([t,l.lineId,l.setOffTick,l.endTick]);
      if (ids.includes(l.lineId)) {
        lines.push(l); speech.set(l.lineId,[]); captions.set(l.lineId,[]); placed.set(l.lineId,[]); words.set(l.lineId,new Set());
      }
    }
    for (const l of w.talk.speaking) speech.get(l.lineId)?.push(t);
    for (const c of w.ui.captions) if (c.text.trim()) {
      captions.get(c.lineId)?.push(t); words.get(c.lineId)?.add(c.text);
      if (c.place) placed.get(c.lineId)?.push(t);
    }
  };
  function step(count:number, until=()=>false) { for(let i=0;i<count && !until();i++) tick(); }
  function run(...actions:ScriptStep[]) {
    h.add(actions); step(1200,()=>h.idle()); assert(h.idle()); assert.deepEqual(h.skipped,[]);
  }
  function point(p:Vec3,wait=28) {
    const [x,y] = m.screenOf(p)!;
    assert(Math.max(Math.abs(x),Math.abs(y))<=1, "off screen "+p);
    m.push(w.tick,{ type:"move",x,y }); step(wait);
  }
  const key = (code:string,down:boolean) => m.push(w.tick,{ type:"key",code,down });
  const tap = (code:string) => { key(code,true); tick(); key(code,false); tick(); };
  const button = (down:boolean,count:number) => { m.push(w.tick,{ type:down?"down":"up" }); step(count); };
  const use = (side:"left"|"right") => { if (m.active()!==side) tap("Tab"); };
  const prompt = (what:string) => {
    step(6000,()=>w.game.pending?.actor==="You" && w.game.pending.what===what);
    assert.deepEqual(w.game.pending,{ actor:"You",what });
  };
  function ante() {
    prompt("ante"); step(30);
    const cash = moneyOf(w.things,"You").filter(a=>a.kind==="stack" && a.where==="table" && !a.data.path)
      .sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
    if (desktop) {
      // Mouse auto-selects the nearer hand. Prove the real stack, not a preferred side.
      const taken = () => w.hands.left.holds===cash.id || w.hands.right.holds===cash.id;
      use("right"); point(cash.p,20); button(true,1); step(94,taken);
      assert(taken()); assert.equal(cash.heldBy,w.hands.left.holds===cash.id?"left":"right"); step(14);
      point([-.065,config.seat.tableHeightM,.074],55); button(false,1);
    } else run({do:"take",hand:"left",thing:cash.id},{do:"put",hand:"left",at:[-.065,.074]},{do:"rest",hand:"left"});
    prompt("turn"); assert.equal(w.game.view!.seats.You.cards.length,5);
  }
  try {
    prompt("ante"); step(120); trace.stage = "order";
    if (desktop) {
      const card = w.things.list.find(a=>a.kind==="house_card")!;
      point(card.p); button(true,60); tap("KeyF"); step(60);
      assert.equal(w.hands.right.holds,card.id);
      tap("Tab"); button(false,30);
      for (const p of sale) {
        const [a,b,x,y] = getHouseCardLayout(cardStateOfWorld(w),config).regions.find(r=>r.press===p)!.uv;
        point(cardPointOfUv(cardPoseOfWorld(w)!,(a+x)/2,(b+y)/2));
        button(true,8); button(false,90);
      }
      tap("Tab"); button(true,4); button(false,70);
    } else {
      const tapCard = (target:Extract<ScriptStep,{do:"tap_card"}>["target"]):ScriptStep=>({do:"tap_card",hand:"right",target});
      run(tapCard("open"),tapCard({category:"Bad ideas"}),tapCard({item:"flare"}),tapCard("buy"),tapCard("back"));
    }
    assert(buy>=0); trace.stage = "delivery";
    while (!w.shop.bought.length && w.tick-1-buy<SERVED_BY_TICKS) tick();
    assert.equal(w.shop.bought.length,1);
    const {uid} = w.shop.bought[0];
    tick();
    const item = w.things.list.find(a=>a.id===uid)!;
    assert.equal(item.kind,"flare"); assert.equal(item.where,"table"); assert.equal(item.heldBy,null);
    assert.equal(w.game.view!.seats.You.dollars,180);
    const hand = item.p[0]<0?"left":"right", home:Vec3 = [...item.p];
    Object.assign(trace,{uid,home,hand,delivered:w.tick-1});
    trace.stage = "grip";
    if (desktop) {
      use(hand); point(home,34); key("KeyE",true); step(60);
      point(item.p,28); point(item.p,16);
      button(true,1); step(119,()=>w.hands[hand].holds===uid);
      assert.equal(w.hands[hand].holds,uid);
      key("KeyE",false); step(90);
    } else run({do:"take",hand,thing:uid},{do:"wait",seconds:.4});
    assert.equal(w.hands[hand].holds,uid);
    assert.equal(item.heldBy,hand); assert.equal(w.hands[hand].gripBlend,1);
    assert.equal(w.shop.flare,null);
    trace.stage = "strike";
    if (desktop) {
      key("KeyT",true); step(32); key("KeyT",false); step(15);
      assert(w.shop.flare); button(false,90);
    } else {
      run({do:"squeeze",hand,seconds:.25}); assert(w.shop.flare);
      run({do:"put",hand,at:[home[0],home[2]]},{do:"rest",hand});
    }
    assert.equal(item.heldBy,null);
    trace.stage = "ante";
    if (timing==="turn") { ante(); step(60); }
    else step(1200,()=>lines.some(l=>l.lineId==="G4.14" && w.tick>l.endTick));
    trace.stage = "jacket";
    if (desktop) {
      use("left"); point(w.men.Vince.own!.jacket!,1);
      key("KeyE",true); key("KeyT",true); key("KeyT",false); step(110); key("KeyE",false);
    } else { lapel = [...w.men.Vince.own!.jacket!]; stroke = w.tick; step(150); }
    step(1200,()=>trace.guardExit>=0 && lines.some(l=>l.lineId==="C14.07" && w.tick>l.endTick));
    assert.deepEqual(w.game.pending,{actor:"You",what:timing});
    if (timing==="ante") ante();
    trace.stage = "fold";
    if (desktop) {
      use("right"); point(cardsAt(w.things,"row","You")[2].p,20); button(true,60);
      assert([w.hands.left.holds,w.hands.right.holds].includes("fan.You"));
      point([0,config.seat.tableHeightM,.06],90); button(false,1);
    } else run({do:"take",hand:"right",thing:"fan.You"},{do:"put",hand:"right",at:[0,.06]},{do:"rest",hand:"right"});
    step(6000,()=>events.some(a=>a.kind==="hand_ended"));
    assert(events.some(a=>a.kind==="hand_ended"));
    trace.stage = "next hand";
    ante();
    assert.equal(w.game.view!.handNumber,2);
    assert.deepEqual(physical(),[...seats.map(s=>w.game.view!.seats[s].dollars),w.game.view!.potDollars]);
    trace.stage = "checks";
    assert.deepEqual(taps.filter(a=>sale.includes(a[1]) && a[2]).map(a=>a[1]),sale);
    assert.deepEqual(shop.refusedPresses(),[]);
    assert.deepEqual(events.filter(a=>a.kind==="money_spent").map(a=>[a.to,a.what,a.dollars]),[["house","flare",20]]);
    assert(phases.some(a=>a[1]==="reaching_under") && phases.some(a=>a[1]==="sliding"));
    assert(phases.every(a=>a[2]===uid));
    const fired = burn as ShopFlare | null;
    assert(fired && fired.thing===uid && fired.until-fired.since===config.shop.flareBurnSeconds*config.clock.tickHz);
    assert(held.includes(fired.since)); assert(trace.peakLight>0 && trace.peakSmoke>0);
    assert.deepEqual(events.filter(a=>a.kind==="move_refused"),[]);
    assert.deepEqual(events.filter(a=>a.kind==="move" && a.seat==="You").map(a=>a.kind==="move" && a.move),["fold"]);
    assert.deepEqual(steps.map(a=>a[1]),["push_stacks","cards_past_line","push_stacks"]);
    const pot = events.find(a=>a.kind==="pot_ended")!, pushed = events.find(a=>a.kind==="pot_pushed")!;
    assert.deepEqual(pushed.to,pot.winners); assert(!pot.winners.includes("You"));
    const end = events.find(a=>a.kind==="hand_ended")!;
    assert.deepEqual(trace.physicalAtSettlement,[...seats.map(s=>end.dollarsAfter[s]),0]);
    const hits = shop.dispatchedEvents();
    const cause = (event:string) => {
      const same = hits.filter(a=>a.event===event);
      assert.equal(same.length,1,event);
      assert.equal(same[0].givenTick,same[0].dispatchedTick+1);
      return same[0].raisedTick;
    };
    cause("buy.flare");
    assert.equal(hits.find(a=>a.event==="buy.flare")!.moment,null);
    const contact = cause("hands.jacket.vince");
    assert.equal(hits.find(a=>a.event==="hands.jacket.vince")!.moment,"C14.m02");
    assert.equal(events.filter(a=>a.kind==="thing_done" && a.name==="hands.jacket.vince" && a.happenedTick===contact).length,1);
    assert(touches.length);
    assert.deepEqual(lines.map(l=>l.lineId),ids);
    for (const [i,l] of lines.entries()) {
      const id = l.lineId;
      assert.equal(l.momentId,i===0?"G1.m01":i===4?"C14.m02":"G4.m08");
      assert.equal(l.speaker,["Sal","Sal","Donnie","Vince","Vince"][i]);
      assert.equal(l.setOffTick,i===0?cause("buy.card"):i===4?contact:cause("use.flare.strike"));
      assert.equal(l.cutTick,null); assert(!l.notLoaded);
      const all = Array.from({length:l.endTick-l.startTick},(_,j)=>l.startTick+j);
      assert.deepEqual(speech.get(id),all,id+" speech");
      const parts = captionParts(id,l.startTick,l.endTick);
      const timed = parts.flatMap(p=>Array.from({length:p.endTick-p.startTick},(_,j)=>p.startTick+j));
      assert.deepEqual(captions.get(id),timed,id+" captions");
      assert.deepEqual(placed.get(id),timed,id+" placement");
      assert.deepEqual([...words.get(id)!],parts.map(p=>p.rows.map(([a,b])=>LINE.get(id)!.spoken.slice(a,b)).join("\n")));
      assert.deepEqual(w.sound.events.filter(a=>a.kind==="line" && a.id===id).map(a=>[a.tick,a.action,a.source,!!a.silent]),
        [[l.startTick,"play",l.speaker+".mouth",false]]);
    }
    assert.deepEqual(w.sound.events.filter(a=>a.id.startsWith("flare.")).map(a=>[a.id,a.tick,a.action,!!a.silent]),
      [["flare.strike",fired.since,"play",false],["flare.burn",fired.since,"play",false],["flare.burn",fired.until-1,"stop",false]]);
    trace.stage = "guard";
    assert.equal(trace.guardCue,contact,"no physical jacket stroke for hands.jacket.vince "+contact);
    assert.equal(guards.length,9*k);
    assert.equal(trace.guardExit-trace.guardSince,32*k);
    trace.stage = "complete";
  } finally {
    const span = (a:number[]) => [a.length,a[0],a.at(-1)];
    Object.assign(trace,{ events,burn,contacts:shop.dispatchedEvents(),held:span(held),touches:span(touches),guards:span(guards),
      lines:lines.map(l=>({...l,speech:span(speech.get(l.lineId)!),captions:span(captions.get(l.lineId)!),
        placed:span(placed.get(l.lineId)!),words:[...words.get(l.lineId)!]})),
      sounds:w.sound.events.filter(a=>ids.includes(a.id)||a.id.includes("flare")),
      pending:w.game.pending,handNumber:w.game.view?.handNumber,physical:physical(),
      holds:[w.hands.left.holds,w.hands.right.holds],skipped:h.skipped });
  }
},120000);
