// The keys_offer boundary is separate from the seven ordinary stages.
// Scripted production shop actions and desktop poker keys, not hand aim.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { gestureAt, gestureFree } from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { reactionLook } from "../../src/scenes/men/lineacts";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { captionParts } from "../../src/talk/captions";

const cuts = [
  ["Donnie","mullet","G5.m02","G5.03",46],
  ["Vince","hair","G5.m04","G5.06",42],
  ["Sal","sides","G5.m05","G5.07",36],
] as const;
const k = config.clock.tickHz/config.clock.puppetStepHz;
const name = (man:string,zone:string) => "use.clippers."+zone+"."+man.toLowerCase();

for (const route of ["three men","Donnie only"] as const)
it(route+": uses delivered clippers at zero cash and plays the keys hand out", async ({task}) => {
  await readTheList();
  const n = startNight({mode:"live",seed:1,byHands:true,autoplay:false});
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys();
  const ring = w.things.list.find(t=>t.kind==="keys")!;
  const orders = ["boombox","camera","extinguisher","clippers","tonic"];
  const queue:string[] = [], inputs:[number,string,string|undefined][] = [];
  const events:GameEvent[] = [], lines:SpokenLine[] = [], other:[number,string,number|undefined,number][] = [];
  const speech = new Map<string,number[]>(), captions = new Map<string,number[]>(), placed = new Map<string,number[]>();
  const actions = cuts.slice(0,route==="three men"?3:1).map(([man,zone,moment,id,steps])=>({
    man,zone,moment,id,steps,event:name(man,zone),receipt:-1,active:[] as number[],peak:[] as number[],
    poses:[] as number[],both:[] as number[],bookings:[] as unknown[],seenAt:-1,
  }));
  const sal:number[] = [], played:string[] = [], body:[number,string,number,number][] = [];
  const trace = {route,seed:w.seed,inputs,other,played,sal,body,offer:-1,through:-1,ringInPot:-1,stage:"orders"};
  Object.assign(task.meta,{trace});
  let play = false;
  n.setSource({name:"scripted",at(tick,world) {
    const frame = stillInputs(tick,config);
    if (queue.length) frame.presses.push(queue.shift()!);
    const p = world.game.pending;
    if (play && p?.actor==="You") {
      const key = p.what==="stake_keys"?"y":p.what==="draw"?"d":p.what==="show"?"s":null;
      const press = key && keys.press(world,key);
      if (key && press && !played.includes(key)) { frame.presses.push(press); played.push(key); }
    }
    for (const press of frame.presses) inputs.push([tick,press,world.game.view?.stage]);
    return frame;
  }});
  function step() {
    const t = w.tick;
    n.engine.step(1);
    trace.through = t;
    const cards = cardsOf(w.things);
    assert.equal(cards.length,52);
    assert.equal(new Set(cards.map(c=>c.id)).size,52);
    assert.equal(new Set(cards.map(c=>c.data.rank+":"+c.data.suit)).size,52);
    assert.equal(w.things.list.filter(a=>a.kind==="keys").length,1);
    assert(w.things.list.includes(ring));
    if (ring.data.spot==="pot" && !ring.data.path && trace.ringInPot<0) trace.ringInPot=t;
    events.push(...w.game.happenings);
    for (const l of w.talk.started) {
      if (l.momentId && cuts.some(c=>c[2]===l.momentId)) {
        lines.push(l); speech.set(l.lineId,[]); captions.set(l.lineId,[]); placed.set(l.lineId,[]);
      } else other.push([t,l.lineId,l.setOffTick,l.endTick]);
    }
    for (const l of w.talk.speaking) speech.get(l.lineId)?.push(t);
    for (const c of w.ui.captions) if (c.text.trim()) {
      captions.get(c.lineId)?.push(t); if(c.place) placed.get(c.lineId)?.push(t);
    }
    if (trace.offer<0) return;
    const s = w.men.Sal;
    if(body.at(-1)?.[2]!==s.actionSince) body.push([w.tick,s.action,s.actionSince,s.actionUntil]);
    if(s.action==="act G5.04") sal.push(w.tick);
    for (const a of actions) {
      const state = w.men[a.man], g = state.gesture;
      if (state.replies?.seen[a.id]!=null) a.receipt=state.replies.seen[a.id];
      if (g?.id!==a.id) continue;
      if(a.seenAt<0) a.seenAt=w.tick;
      if(w.tick%k===0) {
        const next = knownNextTick(w,a.man,state,w.tick,config.clock.tickHz,false,true);
        a.bookings.push([w.tick,state.action,gestureFree(state,w.tick),Number.isFinite(next)?next-w.tick:"open",
          g.cue,g.since??null,g.until]);
      }
      const act = gestureAt(state,w.tick,k);
      if(!act) continue;
      a.active.push(w.tick);
      if(act.share===1) a.peak.push(w.tick);
      if(a.man==="Vince") {
        if(reactionLook(w,a.man,w.tick,k)==="show-right") a.poses.push(w.tick);
      } else {
        const p = linePoseAt(w,a.man,w.tick,k);
        if(p?.id===a.id && p.R.share>0) {
          a.poses.push(w.tick); if(p.L && p.L.share>0) a.both.push(w.tick);
        }
      }
    }
  }
  const until = (done:()=>boolean) => {
    for(let i=0;i<12000 && !done() && !w.game.over;i++) step();
    assert(done(),trace.stage+" at "+w.tick);
  };
  const span = (x:number[]) => [x.length,x[0],x.at(-1)];
  try {
    // Reuse the paid setup of shop-last-chance/offer. No contact or
    // temper preconditioning. Only the use actions below are exercised.
    until(()=>w.tick>=200);
    queue.push(...orders.map(id=>"shop.buy:"+id));
    until(()=>w.shop.bought.length===orders.length && !w.shop.held.length && !w.shop.serve &&
      w.game.pending?.actor==="You" && w.game.pending.what==="ante");
    assert.equal(w.game.view!.seats.You.dollars,10);
    const tool = w.shop.bought.find(a=>a.item==="clippers")!;
    assert(w.things.list.some(t=>t.id===tool.uid && t.data.bought===tool.uid && t.where!=="away"));
    Object.assign(trace,{tool});
    trace.stage="last ten";
    queue.push("shop.buy:lighter");
    until(()=>w.game.view?.stage==="keys_offer");
    trace.offer=w.tick;
    assert.equal(w.game.view!.seats.You.dollars,0);
    assert.equal(w.game.pending?.what,"stake_keys");
    trace.stage="cut";
    // Public shop.use accepts switch_on, cut and switch_off. Keep the same
    // 240-tick cadence and stake tick, including empty slots in the control.
    for(let slot=0;slot<3;slot++) {
      const a=actions[slot];
      if(!a) { for(let i=0;i<240;i++) step(); continue; }
      queue.push(usePress({item:"clippers",kind:"switch_on"})); step();
      assert.equal(w.game.view!.stage,"keys_offer");
      queue.push(usePress({item:"clippers",kind:"cut",man:a.man,zone:a.zone}));
      step();
      for(let i=0;i<18;i++) step();
      queue.push(usePress({item:"clippers",kind:"switch_off"})); step();
      for(let i=0;i<219;i++) step();
    }
    step(); step();
    Object.assign(trace,{hair:{...shop.engine().recovery.hair},temper:{...w.shop.temper}});
    assert.equal(w.game.view!.stage,"keys_offer");
    trace.stage="play-out";
    play=true;
    until(()=>w.game.over);
    trace.stage="settlement checks";
    assert.deepEqual(played,["y","d","s"]);
    assert.deepEqual(shop.refusedPresses(),[]);
    assert(!events.some(a=>a.kind==="move_refused"));
    assert.deepEqual(events.filter(a=>a.kind==="money_spent").map(a=>[a.what,a.to,a.dollars]),
      [...orders,"lighter"].map((id,i)=>[id,"house",[50,40,40,30,30,10][i]]));
    const expected = ["out_of_money","keys_offered","keys_staked","keys_matched","keys_matched","keys_matched",
      "deal_done","showdown_started","pot_ended","pot_pushed","keys_lost","hand_ended","night_ended"];
    assert.deepEqual(events.filter(a=>expected.includes(a.kind)).map(a=>a.kind),expected);
    assert(trace.ringInPot>trace.offer && ring.owner==="Sal" && ring.where==="table" && !ring.heldBy && ring.asleep);
    assert.equal(worthOf(potOf(w.things)),0);
    assert.equal(moneyOf(w.things,"You").length,0);
    const end = events.find(a=>a.kind==="hand_ended")!;
    for(const seat of ["You","Vince","Sal","Donnie"] as const)
      assert.equal(worthOf(moneyOf(w.things,seat))*config.game.stackValue,end.dollarsAfter[seat]);
    trace.stage="response checks";
    const errors:string[] = [];
    const check = (ok:unknown,msg:string) => { if(!ok) errors.push(msg); };
    const sound = w.sound.events;
    for(const a of actions) {
      const hits = shop.dispatchedEvents().filter(d=>d.event===a.event);
      check(hits.length===1 && hits[0].moment===a.moment && hits[0].man===a.man,a.event+" dispatch");
      const t = hits[0]?.dispatchedTick;
      check(inputs.some(([at,,stage])=>at===t && stage==="keys_offer"),a.event+" input");
      check(events.filter(e=>e.kind==="thing_done" && e.name===a.event && e.happenedTick===t && e.tick===t+1).length===1,a.event+" game");
      check(sound.some(e=>e.id==="clip.cut" && e.tick===t && e.action==="play" && !e.silent),a.event+" clip.cut");
      const wanted = a.man==="Donnie"?["G5.03","G5.r01","G5.04"]:[a.id];
      const reply = lines.filter(l=>l.momentId===a.moment && l.setOffTick===t);
      check(reply.map(l=>l.lineId).join()===wanted.join(),a.event+" sequence");
      for(const l of reply) {
        const id=l.lineId;
        check(!l.notLoaded && l.cutTick===null && speech.get(id)!.length===l.endTick-l.startTick,id+" speech");
        const parts=captionParts(id,l.startTick,l.endTick);
        const expectedTicks=parts.flatMap(p=>Array.from({length:p.endTick-p.startTick},(_,j)=>p.startTick+j));
        check(placed.get(id)!.join()===expectedTicks.join(),id+" placed captions");
        check(sound.some(e=>e.id===id && e.tick===l.startTick && e.action==="play" && !e.silent),id+" play");
      }
      check(a.active.length===a.steps*k && a.peak.length>0,a.id+" full gesture");
      check(a.poses.length>0 && (a.man!=="Donnie" || a.both.length>0),a.id+" actual pose");
    }
    check(sal.length>0,"G5.04 eye wipe");
    const hair=shop.engine().recovery.hair;
    check(hair.donnieMulletCut && hair.vinceHairCut===(route==="three men") &&
      hair.salSidesCut===(route==="three men"),"hair cut");
    Object.assign(trace,{errors});
    assert.deepEqual(errors,[]);
    trace.stage="complete";
  } finally {
    Object.assign(trace,{
      talkNotes:n.set.talk.talk()!.takeNotes().filter(a=>a.moment?.startsWith("G5.")),
      actions:actions.map(a=>({...a,active:span(a.active),peak:span(a.peak),poses:span(a.poses),both:span(a.both)})),
      events:events.filter(a=>a.kind!=="line_said"),dispatched:shop.dispatchedEvents(),refused:shop.refusedPresses(),
      lines:lines.map(l=>({...l,speech:span(speech.get(l.lineId)!),captions:span(captions.get(l.lineId)!),placed:span(placed.get(l.lineId)!)})),
      sounds:w.sound.events.filter(e=>/^(clip\.|G5\.|F1\.)/.test(e.id)),
      ring:{owner:ring.owner,where:ring.where,asleep:ring.asleep},pending:w.game.pending,
    });
  }
},120000);
