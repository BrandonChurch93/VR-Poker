// kit/09 #5, kit/02: shows a bluff after everyone has folded.
// No stacked decks, autoplay, named moves, line requests, or activity injection.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);

// Seed 268: all four seats get high cards. Donnie checks. One uncalled
// stack wins even though Donnie has an ace and the player only a king.
function play(source:"mouse"|"scripted", reveal:boolean) {
  const n = startNight({preset:"night.later",seed:268,mode:"live",byHands:true,autoplay:false});
  const e = n.engine, w = e.world, m = mouseHands(config,tablePort);
  const h = scriptedHands(config,tablePort,e.ctx.random);
  n.setSource(source==="mouse" ? m : h);
  const events:GameEvent[] = [], lines:SpokenLine[] = [], reads:string[] = [];
  const pushes:number[] = [], held:number[] = [], shows:number[] = [];
  let ended=-1, pushed=-1, won=-1, start=-1, facing=-1, contact=0;
  const send = (event:MouseEvent) => m.push(w.tick,event);
  const step = (ticks:number, done=()=>false) => {
    for (let j=0;j<ticks && !done();j++) {
      const tick = w.tick;
      e.step(1);
      if (w.hands.autoplay) throw new Error("Autoplay at "+tick);
      for (const move of w.hands.moves) {
        if (move.do==="push_stacks") {
          expect(move.stacks).toBe(1);
          pushes.push(tick);
        }
        if (move.do==="show") shows.push(tick);
        if (move.do!=="thing") reads.push(tick+" "+move.do);
      }
      if (w.hands.right.holds==="fan.You") {
        held.push(tick);
        if (tablePort.playerCards(w).filter(c=>c.heldBy==="right").length===5) contact++;
      }
      const since=w.hands.more.reader.showSince;
      if (since>=0 && facing<0) facing=since;
      for (const a of w.game.happenings) {
        events.push(a);
        if (a.kind==="pot_ended") won=tick;
        if (a.kind==="pot_pushed") pushed=tick;
        if (a.kind==="hand_ended") ended=tick;
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("B13.")) {
        expect(l.startTick).toBe(tick);
        lines.push({...l});
      }
    }
  };
  const aim = (p:Vec3,ticks:number) => {
    const [x,y]=m.screenOf(p)!;
    expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThanOrEqual(1);
    send({type:"move",x,y}); step(ticks);
  };
  const key = (code:string) => {
    send({type:"key",code,down:true}); step(2);
    send({type:"key",code,down:false}); step(2);
  };
  const stack = () => {
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack" && t.where==="table" && !t.data.path)
      .sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
    const count=pushes.length;
    if (source==="mouse") {
      aim(t.p,16); send({type:"down"}); step(90,()=>!!t.heldBy);
      expect(t.heldBy).toBeTruthy();
      step(12); aim([-.065,config.seat.tableHeightM,.074],55); send({type:"up"});
    } else {
      h.add([{do:"take",hand:"left",thing:t.id},{do:"put",hand:"left",at:[-.065,.074]},
        {do:"rest",hand:"left"}]);
      step(160,()=>!!t.heldBy);
      expect(t.heldBy).toBe("left");
    }
    step(450,()=>pushes.length>count);
    expect(pushes).toHaveLength(count+1);
  };
  step(4000,()=>w.game.pending?.actor==="You");
  expect(w.game.pending).toEqual({actor:"You",what:"ante"});
  step(30); stack();
  step(5000,()=>w.game.pending?.actor==="You");
  expect(w.game.pending).toEqual({actor:"You",what:"turn"});
  const deal=w.game.view!;
  console.log("deal",source,w.tick,deal.seats.You.cards,deal.toCallStacks);
  expect(deal.handNumber).toBe(1);
  expect(deal.toCallStacks).toBe(0);
  expect(deal.seats.You.handKind).toBe("high_card");
  expect(deal.seats.You.cards.map(c=>c.rank)).toEqual([6,10,8,13,12]);
  expect(deal.seats.Donnie.cards.map(c=>c.rank)).toContain(14);
  stack();
  expect(w.game.view!.seats.You.dollars).toBe(180);
  if (source==="mouse") {
    if (m.active()!=="right") { key("Tab"); step(10); }
    const cards=cardsAt(w.things,"row","You");
    expect(cards).toHaveLength(5);
    aim(cards[2].p,20); send({type:"down"}); step(60);
    expect(w.hands.right.holds).toBe("fan.You");
    key("KeyF"); // read privately
  } else {
    h.add([{do:"take",hand:"right",thing:"fan.You"},{do:"look",hand:"right"}]);
    step(260,()=>h.idle());
    expect(w.hands.right.holds).toBe("fan.You");
  }
  step(3000,()=>won>=0);
  const pot=events.find(a=>a.kind==="pot_ended");
  console.log("pot",source,w.tick,pot,w.game.pending,reads);
  expect(pot).toMatchObject({endedBy:"everyone_folded",winners:["You"],lastBetOrRaiseBy:"You",
    lastBetOrRaiseCalled:false,winnerKind:"high_card",winnerStrength:"weak",winnerWasBluffing:true,
    potStacks:5,shares:{You:5}});
  expect(w.game.view!.stage).toBe("pot");
  expect(w.hands.right.holds).toBe("fan.You");
  expect(shows).toEqual([]);
  start=w.tick;
  if (reveal) {
    if (source==="mouse") key("KeyF"); // turn the fan toward the men
    else h.add([{do:"show",hand:"right",seconds:2.4},{do:"look",hand:"right"}]);
  }
  step(3000,()=>ended>=0);
  step(600);
  const plays=w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && a.id.startsWith("B13."));
  console.log(JSON.stringify({source,reveal,pushes,held:[held[0],held.at(-1),contact],won,start,facing,shows,
    pushed,ended,reads,lines,plays:plays.map(a=>[a.id,a.tick,a.silent]),
    hand:events.filter(a=>a.kind==="hand_ended" || a.kind==="player_showed_after_win" || a.kind==="move_refused")}));
  expect(h.skipped).toEqual([]);
  expect(events.filter(a=>a.kind==="move_refused" || a.kind==="hand_shown")).toEqual([]);
  expect(events.filter(a=>a.kind==="move").map(a=>[a.seat,a.move])).toEqual([
    ["Donnie","check"],["You","bet"],["Vince","fold"],["Sal","fold"],["Donnie","fold"]]);
  expect(pushes).toHaveLength(2);
  expect(held[0]).toBeLessThan(won);
  expect(contact).toBeGreaterThan(commit);
  expect(pushed).toBeGreaterThan(won);
  expect(ended).toBeGreaterThan(pushed);
  expect(events.filter(a=>a.kind==="pot_pushed")).toMatchObject([{to:["You"]}]);
  expect(events.filter(a=>a.kind==="hand_ended")).toMatchObject([{dollarsAfter:{You:230}}]);
  const after=events.filter(a=>a.kind==="player_showed_after_win");
  if (reveal) {
    expect(facing).toBeGreaterThan(won);
    expect(shows).toEqual([facing+commit]);
    expect(shows[0]).toBeLessThan(ended);
    expect(after).toMatchObject([{tick:shows[0],handKind:"high_card",lessThanAPair:true}]);
    expect(lines.map(l=>[l.momentId,l.lineId,l.speaker,l.setOffTick])).toEqual([
      ["B13.m01","B13.01","Sal",shows[0]],["B13.m01","B13.02","Donnie",shows[0]]]);
    expect(lines[0].startTick).toBeGreaterThanOrEqual(shows[0]);
    expect(lines[1].startTick).toBeGreaterThan(lines[0].startTick);
    for (const line of lines) {
      expect(line.notLoaded).not.toBe(true);
      expect(plays.filter(a=>a.id===line.lineId && a.tick===line.startTick && !a.silent)).toHaveLength(1);
    }
  } else {
    expect(shows).toEqual([]);
    expect(after).toEqual([]);
    expect(lines).toEqual([]);
    expect(plays).toEqual([]);
  }
}

for (const source of ["scripted","mouse"] as const) for (const reveal of [true,false])
  it(source+(reveal?" reveals the winning bluff after all folds":" keeps the same bluff private"),()=>play(source,reveal),90000);
