// Same pending draw and second menu visit. Select quarters, then either buy or wait before Back.
// Scripted player hands, not headset evidence. No game moves injected or world/ledger edits.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Inputs } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { playerHands } from "../../src/hands/player-script";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { cardHands, type CardHandStep } from "../../src/shop/cardhands";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const items=["boombox","boombox","boombox","hairspray"];
const deckFaces=Array.from({length:52},(_,i)=>cardOf(i));
function menu(first:boolean,buy:boolean) {
  const steps:CardHandStep[]=[];
  const hand=first?"right":"left";
  const tap=(press:string)=>steps.push({do:"tap",hand,press},{do:"wait",seconds:.35});
  if(first){steps.push({do:"wait",seconds:.5}); tap("shop.card.pick");}
  let category=first?"Buy it again":"Bad ideas";
  for(const id of first?items:["quarters"]) {
    const next=config.shop.items.find(r=>r.id===id)!.category;
    if(category!==next)tap("shop.category:"+next);
    category=next;
    tap("shop.tile:"+id);
    if(buy)tap("shop.buy");
    else steps.push({do:"wait",seconds:77/60}); // 27 + 8 + 6 + 15 + 21
    tap("shop.back");
  }
  steps.push({do:"rest",hand});
  return cardHands(steps,tablePort,config,0);
}

function run(buy:boolean){
  const n=startNight({mode:"live",seed:6,byHands:true,preset:"night.first",autoplay:false});
  const w=n.engine.world, initial=menu(true,true), visit=menu(false,buy);
  const player=playerHands(config,tablePort,n.engine.ctx.random,{override(step,v){
    if(step.what==="turn")return v.toCallStacks>0?
      {do:"push_stacks",stacks:Math.min(v.toCallStacks,v.seats.You.stacks)}:{do:"knock"};
    if(step.what==="draw")return {do:"cards_past_line",cards:[0]};
    if(step.what==="show")return {do:"show"};
    return undefined;
  }});
  let start=-1,spent=0,firstCredit=-1,firstDeck=-1,firstLost=-1,firstExtra=-1,firstEnd=-1;
  let prior:Inputs|undefined;
  const events:GameEvent[]=[], journal:unknown[]=[];
  const hand=()=>w.game.view!.seats.You.cards.map(cardIdOf).sort();
  const held=()=>cardsOf(w.things).filter(c=>c.owner==="You").map(c=>c.id).sort();
  let before:string[]=[],felt:string[]=[],shown:string[]=[],proof:string[]=[];
  let priceTick=-1,visitCash=-1,stepNo=-1,swap=-1;
  n.setSource({name:"scripted",at(t,world){
    if(!initial.idle()||world.shop.bought.length<items.length)return initial.at(t,world);
    const p=world.game.pending;
    if(start<0&&p?.actor==="You"&&p.what==="draw"){
      start=t; before=hand(); felt=held(); stepNo=world.game.stepNumber;
      visitCash=world.game.view!.seats.You.dollars;
    }
    if(start>=0&&t<start+390){
      // Leave the fan hand at exactly its last sample while the free left taps.
      const sample=visit.at(t,world);
      if(prior)sample.hands.right=prior.hands.right;
      return sample;
    }
    prior=player.at(t,world);
    return prior;
  }});
  const pieces=()=> {
    const v=w.game.view!;
    return {pot:worthOf(potOf(w.things)),viewPot:v.potStacks,
      seats:v.order.map(s=>[s,worthOf(moneyOf(w.things,s)),v.seats[s].stacks] as const)};
  };
  while(!w.game.over&&firstEnd<0&&w.tick<19000){
    const t=w.tick;
    n.engine.step(1);
    const v=w.game.view!;
    for(const e of w.game.happenings){
      events.push(e);
      if(e.kind==="money_spent"){
        spent+=e.dollars;
        if(start>=0)priceTick=t;
      }
      if(e.kind==="hand_ended")firstEnd=t;
      if(e.kind==="cards_swapped"&&e.seat==="You")swap=t;
      if(e.kind==="hand_shown"&&e.seat==="You"){shown=hand();proof=held();}
      if(["money_spent","ante_paid","move","move_refused","player_all_in","cards_swapped","betting_round_skipped",
        "keys_offered","pot_ended","pot_pushed","hand_ended","hand_shown"].includes(e.kind))
        journal.push([t,v.stage,w.game.pending?.what,v.seats.You.dollars,v.potDollars,e]);
    }
    const total=v.order.reduce((sum,s)=>sum+v.seats[s].dollars,v.potDollars);
    if(firstCredit<0&&(v.totalDollars!==800||total+spent!==800))firstCredit=t;
    const cards=cardsOf(w.things);
    if(firstDeck<0&&(cards.length!==52||new Set(cards.map(c=>c.id)).size!==52||cards.some(c=>{
      const f=deckFaces[Number(c.data.index)];
      return !f||c.id!=="card."+c.data.index||c.data.rank!==f.rank||c.data.suit!==f.suit;
    }))) firstDeck=t;
    if(start>=0&&swap<0&&firstLost<0&&(w.game.stepNumber!==stepNo||
        w.game.pending?.actor!=="You"||w.game.pending.what!=="draw"))firstLost=t;
    if(start>=0&&t<start+390&&firstExtra<0&&JSON.stringify(before)!==JSON.stringify(hand()))firstExtra=t;
  }
  const report={buy,start,visitCash,stepNo,priceTick,swap,firstEnd,firstCredit,firstDeck,firstLost,firstExtra,
    before,felt,shown,proof,spent,receipts:w.shop.bought.map(b=>[b.uid,b.item]),refunds:n.set.shop.engine().givenBack,
    pieces:pieces(),initial:initial.skipped,visit:visit.skipped,visitIdle:visit.idle(),unplanned:player.notScripted,
    plans:player.plans,held:w.shop.held,pending:w.game.pending,orders:w.shop.orders,serve:w.shop.serve};
  console.log("DRAW91",JSON.stringify(report));
  console.log("EVENT91",JSON.stringify({buy,journal}));
  return {events,report};
}

it("a fingertip purchase with the last ten during a pending draw preserves the discard and payout",()=>{
  const control=run(false),spend=run(true);
  for(const {events,report:r} of [control,spend]){
    expect(r.start,"reached the player's draw").toBeGreaterThan(0);
    expect(r.visitCash,"ten available").toBe(10);
    expect([r.initial,r.visit,r.unplanned]).toEqual([[],[],[]]);
    expect(r.visitIdle).toBe(true);
    expect([r.firstCredit,r.firstDeck,r.firstLost,r.firstExtra]).toEqual([-1,-1,-1,-1]);
    expect(r.spent).toBe(r.buy?180:170);
    expect(r.receipts.map(b=>b[1])).toEqual(r.buy?[...items,"quarters"]:items);
    expect(new Set(r.receipts.map(b=>b[0])).size).toBe(r.receipts.length);
    expect(r.refunds).toEqual([]);
    expect([r.held,r.orders,r.serve]).toEqual([[],[],null]);
    expect(r.felt).toEqual(r.before);
    expect(r.before).toHaveLength(5);
    expect(r.shown).toHaveLength(5);
    expect(r.proof).toEqual(r.shown);
    expect(r.shown.filter(id=>!r.before.includes(id))).toHaveLength(1);
    expect(events.filter(e=>e.kind==="cards_swapped"&&e.seat==="You")).toMatchObject([{count:1}]);
    expect(events.filter(e=>e.kind==="move_refused"||e.kind==="keys_offered")).toEqual([]);
    expect(events.filter(e=>e.kind==="money_spent").map(e=>e.dollars)).toEqual(r.buy?[50,50,50,20,10]:[50,50,50,20]);
    if(r.buy){
      expect(r.priceTick).toBeGreaterThanOrEqual(r.start);
      expect(r.priceTick).toBeLessThan(r.swap);
      expect(events.filter(e=>e.kind==="player_all_in")).toMatchObject([{by:"spending",tick:r.priceTick}]);
      expect(events.filter(e=>e.kind==="betting_round_skipped")).toMatchObject([{round:"after_draw",why:"player_all_in"}]);
      expect(events.filter(e=>e.kind==="move"&&e.tick>=r.priceTick)).toEqual([]);
    }else expect(events.filter(e=>e.kind==="betting_round_started"&&e.round==="after_draw")).toHaveLength(1);
    const pot=events.find(e=>e.kind==="pot_ended")!,end=events.find(e=>e.kind==="hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.filter(e=>e.kind==="pot_pushed")).toMatchObject([{to:pot.winners}]);
    expect(r.firstEnd).toBeGreaterThan(r.swap);
    expect(r.pieces.pot).toBe(r.pieces.viewPot);
    for(const [s,physical,logical] of r.pieces.seats){
      expect(physical,s).toBe(logical);
      expect(end.dollarsAfter[s],s).toBe(200-(s==="You"?r.spent:0)+((pot.shares[s]??0)-pot.putInStacks[s])*10);
    }
  }
  expect(spend.report.start).toBe(control.report.start);
  expect(spend.report.before).toEqual(control.report.before);
  expect(spend.report.shown).toEqual(control.report.shown);
},220000);
