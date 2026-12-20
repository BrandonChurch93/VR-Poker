// Kit 13 §§5,7. Cross two different paid items over the showdown/pot
// boundary. Shipped usePress semantics, NOT a physical aim or hardware test.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf, cardIdOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { MEN_NAMES, SHOP_ITEMS } from "../../src/shop/catalog";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENT } from "../../src/talk/data";

beforeAll(async () => { await readTheList(); });

const seats = [...MEN_NAMES, "You"] as const;
const choices: Record<string,string> = { ante:"a", turn:"ab", draw:"d", show:"s" };
const hz = config.clock.tickHz;
const faces = Array.from({length:52}, (_,i) => ({id:"card."+i,...cardOf(i)}));
const path = ["deal_started","deal_done","showdown_started","pot_ended","pot_pushed","hand_ended"];

it.each(["flare","hairspray"] as const)("%s at showdown: douse before payout and deal again", item => {
  const flare = item === "flare", man = flare ? "Sal" : "Donnie";
  const n = startNight({preset:"night.later",seed:1060,mode:"live",autoplay:false,byHands:true});
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys();
  const view = () => w.game.view!;
  const state = () => shop.engine().recovery;
  const trace: unknown[] = [], events: GameEvent[] = [];
  const lines = new Map<string, number>();
  const replies = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use."));
  const summary = () => JSON.stringify({item,man,trace,tick:w.tick,stage:w.game.view?.stage,pending:w.game.pending,
    charges:events.filter(e => e.kind==="money_spent"),sales:w.shop.bought.map(b=>[b.item,b.uid,b.tick]),
    path:events.filter(e=>path.includes(e.kind)).map(e=>[e.kind,e.tick]),
    pot:events.find(e=>e.kind==="pot_ended"),end:events.find(e=>e.kind==="hand_ended"),
    uses:replies().map(e=>[e.event,e.raisedTick,e.givenTick,e.moment,lines.get(e.moment+":"+e.raisedTick)]),
    refused:shop.refusedPresses()});
  let input: string | undefined, asked = -1;
  let thaw = -1, fade = -1, blast = -1, fire = -1;
  n.setSource({ name:"scripted", at(tick) {
    const frame=stillInputs(tick,config);
    if (input) frame.presses.push(input);
    return frame;
  }});
  const money = () => {
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things,s)),s).toBe(view().seats[s].stacks);
  };
  const step = (press?:string) => {
    const tick=w.tick;
    input=press;
    if (press) trace.push([tick,view().handNumber,view().stage,w.game.pending?.what,press]);
    n.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind==="move_refused") throw Error(JSON.stringify(h));
      events.push(h);
      if (h.kind==="hand_ended") money();
    }
    for (const l of w.talk.speaking) if (l.momentId && l.setOffTick!=null)
      lines.set(l.momentId+":"+l.setOffTick,l.endTick);
    const deck=cardsOf(w.things);
    if (deck.length!==52 || new Set(deck.map(t=>t.id)).size!==52 || deck.some(t=>{
      const f=faces[Number(t.data.index)];
      return !f || f.id!==t.id || f.rank!==t.data.rank || f.suit!==t.data.suit;
    })) throw Error("deck changed at "+tick);
    // The input stamp belongs to the action. Recovery and the flare mirror
    // publish after engine.step advances (src/shop/system.ts:1208,1250).
    if (w.tick!==tick+1 || w.tick!==shop.engine().tick) throw Error("published tick mismatch at "+tick);
    if (blast>=0 && thaw<0 && state().men[man].frostedUntilTick===null) thaw=w.tick;
    if (!flare && fire>=0 && fade<0 && state().men.Donnie.sootyUntilTick===null) fade=w.tick;
    return tick;
  };
  const until = (done:()=>boolean, play=false) => {
    while (!done() && !w.game.over && w.tick<24000) {
      const {pending,stepNumber}=w.game;
      let key: string | undefined;
      if (play && pending?.actor==="You" && stepNumber!==asked &&
        (view().handNumber===1 || pending.what==="ante")) {
        key=[...(choices[pending.what]??"")].map(k=>keys.press(w,k)).find(Boolean) ?? undefined;
        if (key) asked=stepNumber;
      }
      step(key);
    }
    expect(done(),"unreached game boundary").toBe(true);
  };
  try {
    until(()=>w.game.pending?.what==="ante" && w.game.pending.actor==="You");
    const opening=new Map(seats.map(s=>[s,view().seats[s].dollars+view().seats[s].putInThisHandStacks*config.game.stackValue]));
    const pair=[item,"extinguisher"] as const;
    const charges=pair.map(what=>({what,dollars:SHOP_ITEMS.find(row=>row.id===what)!.price,to:"house"}));
    for (const id of pair) step("shop.buy:"+id);
    until(()=>w.shop.bought.length===2 && !w.shop.serve);
    expect(w.shop.bought.map(b=>b.item)).toEqual(pair);
    for (const b of w.shop.bought)
      expect(w.things.list.some(t=>t.kind===b.item && t.data.bought===b.uid)).toBe(true);
    expect(events.filter(e=>e.kind==="money_spent")).toMatchObject(charges);
    const cost=charges.reduce((sum,c)=>sum+c.dollars,0);
    expect(view().seats.You.dollars).toBe(opening.get("You")!-cost);
    step(usePress({item:"extinguisher",kind:"pull_pin"}));
    until(()=>view().stage==="showdown",true);
    if (!flare) step(usePress({item:"lighter",kind:"flick"}));
    until(()=>view().stage==="showdown" && w.game.pending?.what==="name_pot",true);
    expect(view().handNumber).toBe(1);
    if (!flare) expect(state().room.lighterLit).toBe(true);
    fire=step(usePress(flare ? {item:"flare",kind:"strike"} :
      {item:"hairspray",kind:"spray_through_flame",men:["Donnie"]}));
    if (flare) {
      expect(w.shop.flare).toMatchObject({since:fire,until:fire+config.shop.flareBurnSeconds*hz,thing:w.shop.bought[0].uid});
    } else {
      expect(state().room.betweenHandsMess.scorch).toBe(true);
      expect(state().men.Donnie.sootyUntilTick).toBe(fire+config.shop.sootFadeSeconds*hz);
    }
    until(()=>view().stage==="pot" && w.game.pending?.what==="push_pot",true);
    expect(view().handNumber).toBe(1);
    trace.push(["before blast",w.tick,w.shop.flare,state().room.sootFireActive,state().room.lighterLit]);
    if (flare) expect(state().room.flareLitUntilTick).toBeGreaterThan(w.tick);
    else expect(state().room.sootFireActive).toBe(true);
    blast=step(usePress({item:"extinguisher",kind:"blast",men:[man]}));
    expect(state().room).toMatchObject({extinguisherBlasting:true,flareLitUntilTick:null,sootFireActive:false,lighterLit:false,cigarLit:false});
    if (flare) {
      expect(w.shop.flare?.until).toBe(w.tick);
      expect(w.shop.flare!.until-1).toBe(blast);
      expect(state().room.flareBurnSounding).toBe(false);
    }
    expect(state().men[man].frostedUntilTick).toBe(blast+config.shop.frostThawSeconds*hz);
    expect(w.shop.marks?.[man]?.frostUntil).toBeGreaterThan(blast);
    for (const other of MEN_NAMES) if (other!==man) expect(state().men[other].frostedUntilTick).toBeNull();
    trace.push(["doused",blast,w.shop.flare,state().room.sootFireActive,state().men[man].frostedUntilTick]);
    step(usePress({item:"extinguisher",kind:"release"}));
    expect(state().room.extinguisherBlasting).toBe(false);
    until(()=>view().handNumber===2 && view().stage==="before_draw" && w.game.pending?.what==="turn" &&
      w.game.pending.actor==="You" && cardsOf(w.things).filter(t=>t.owner==="You" && t.asleep && t.data.spot==="row" && !t.data.path).length===5,true);
    trace.push(["recovery",thaw,fade,view().seats.You.dollars,view().potDollars]);
    expect(thaw).toBe(blast+config.shop.frostThawSeconds*hz);
    if (!flare) expect(fade).toBe(fire+config.shop.sootFadeSeconds*hz);
    expect(state().room.betweenHandsMess.scorch).toBe(false);
    expect(state().room.flareBurnSounding).toBe(false);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e=>e.kind==="money_spent")).toMatchObject(charges);
    const milestones=events.filter(e=>path.includes(e.kind));
    expect(milestones.map(e=>e.kind)).toEqual([...path,"deal_started","deal_done"]);
    expect(fire).toBeGreaterThan(milestones[2].tick);
    expect(fire).toBeLessThanOrEqual(milestones[3].tick);
    expect(blast).toBeGreaterThan(milestones[3].tick);
    expect(blast).toBeLessThanOrEqual(milestones[4].tick);
    const pot=events.find(e=>e.kind==="pot_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e=>e.kind==="pot_pushed")!.to).toEqual(pot.winners);
    const end=events.find(e=>e.kind==="hand_ended")!;
    money();
    for (const s of seats) {
      expect(end.dollarsAfter[s]).toBe(opening.get(s)!-(s==="You"?cost:0)+
        ((pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);
      const ids=cardsOf(w.things).filter(t=>t.owner===s).map(t=>t.id);
      expect(ids).toHaveLength(5);
      expect(ids.sort()).toEqual(view().seats[s].cards.map(cardIdOf).sort());
    }
    const names=flare ? ["use.flare.strike"] : ["use.hairspray.fire","use.hairspray.fire.donnie"];
    names.push("use.extinguisher.blast."+man.toLowerCase());
    expect(replies().map(e=>e.event)).toEqual(names);
    for (const event of names) {
      const tick=event.startsWith("use.extinguisher.")?blast:fire, row=SHOP_EVENT.get(event)!;
      expect(replies().find(e=>e.event===event)).toMatchObject({raisedTick:tick,dispatchedTick:tick,givenTick:tick+1,man:row.man,moment:row.moment});
      expect(events.filter(e=>e.kind==="thing_done" && e.name===event)).toMatchObject([{happenedTick:tick,tick:tick+1,man:row.man}]);
      expect(lines.get(row.moment+":"+tick),event).toBeLessThanOrEqual(w.tick);
    }
    expect(state().displaced).toEqual([]);
    expect(w.things.list.filter(t=>alwaysComesBack(t) && t.data.spot!=="gone" &&
      ["away","floor","hand"].includes(t.where)).map(t=>t.id)).toEqual([]);
  } finally { console.log(summary()); }
},120_000);
