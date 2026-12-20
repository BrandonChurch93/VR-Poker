// kit/09 #5, kit/02 B2: first win. Same deal, same free check, but
// fold the fan instead: Sal notices B4.m03, not a win or a showdown loss.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsAt, cardsOf } from "../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

function play(driver:"scripted"|"mouse", bet:boolean) {
  const n = startNight({preset:"night.later",seed:268,byHands:true,autoplay:false,mode:"live"});
  const e=n.engine, w=e.world;
  const m=mouseHands(config,tablePort), h=scriptedHands(config,tablePort,e.ctx.random);
  n.setSource(driver==="mouse" ? m : h);
  const inputs:string[] = [], events:GameEvent[] = [], lines:SpokenLine[] = [];
  let paid=-1, acted=-1, end=-1, checks=0;
  const purse=()=>[worthOf(moneyOf(w.things,"You")),worthOf(potOf(w.things))];
  const seats=["You","Donnie","Vince","Sal"] as const;
  const piles=()=>seats.map(s=>worthOf(moneyOf(w.things,s)));
  const step=(ticks:number, done=()=>false)=>{
    for(let i=0;i<ticks && !done();i++){
      const tick=w.tick;
      e.step(1);
      if(w.hands.autoplay) throw new Error("Autoplay at "+tick);
      const cards=cardsOf(w.things);
      if(cards.length!==52 || new Set(cards.map(t=>t.id)).size!==52 ||
          cards.some(t=>!Number.isInteger(t.data.index) || Number(t.data.index)<0 ||
            Number(t.data.index)>=52 || t.id!=="card."+t.data.index)) throw new Error("Bad deck at "+tick);
      checks++;
      for(const a of w.hands.moves) if(a.do!=="thing")
        inputs.push(tick+" "+a.do+(a.do==="push_stacks"?" "+a.stacks:""));
      for(const a of w.game.happenings){
        events.push(a);
        if(a.kind==="ante_paid" && a.seat==="You") paid=tick;
        if(a.kind==="move" && a.seat==="You") acted=tick;
        if(a.kind==="hand_ended") end=tick;
      }
      for(const l of w.talk.started) if(/^B[1-5]\./.test(l.lineId)){
        expect(l.startTick).toBe(tick);
        lines.push({...l});
      }
    }
  };
  const send=(a:MouseEvent)=>m.push(w.tick,a);
  const aim=(p:Vec3,ticks:number)=>{
    const [x,y]=m.screenOf(p)!;
    expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThanOrEqual(1);
    send({type:"move",x,y}); step(ticks);
  };
  // Physically lay a single ten (ante or opening bet). Fold branch instead
  // lifts the real five-card fan, then places it face down across the line.
  function offer(fold:boolean) {
    const id=fold ? "fan.You" : moneyOf(w.things,"You").filter(t=>t.kind==="stack" &&
      t.where==="table" && !t.data.path).sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0].id;
    const dest:[number,number]=fold?[0,.06]:[-.065,.074];
    if(driver==="scripted"){
      const hand=fold?"right":"left";
      h.add([{do:"take",hand,thing:id},{do:"put",hand,at:dest},{do:"rest",hand}]);
      step(160,()=>w.hands[hand].holds===id);
      expect(w.hands[hand].holds).toBe(id);
    }else{
      if(fold && m.active()!=="right"){
        send({type:"key",code:"Tab",down:true}); step(2);
        send({type:"key",code:"Tab",down:false}); step(10);
      }
      const t=fold?cardsAt(w.things,"row","You")[2]:moneyOf(w.things,"You").find(t=>t.id===id)!;
      aim(t.p,20); send({type:"down"});
      if(fold) step(60); // let the entire fan lift before the crossing drag
      else step(95,()=>[w.hands.right.holds,w.hands.left.holds].includes(id));
      expect([w.hands.right.holds,w.hands.left.holds]).toContain(id);
      if(!fold) step(14);
      aim([dest[0],config.seat.tableHeightM,dest[1]],fold?90:55);
      send({type:"up"});
      if(fold) {
        step(60);
        console.log("fan after release",w.tick,tablePort.playerCards(w).map(c=>
          [c.id,c.heldBy,c.pastLine,c.atRest,tablePort.shape(w,c.id)?.p]));
        expect(tablePort.playerCards(w).filter(c=>!c.heldBy && c.pastLine)).toHaveLength(5);
      }
    }
    return id;
  }
  step(4000,()=>w.game.pending?.actor==="You");
  expect(w.game.pending).toEqual({actor:"You",what:"ante"});
  step(30);
  const ante=offer(false);
  step(4000,()=>paid>=0 && w.game.pending?.actor==="You");
  const turn=w.game.stepNumber, view=w.game.view!;
  expect(w.game.pending).toEqual({actor:"You",what:"turn"});
  expect(view).toMatchObject({stage:"before_draw",handNumber:1,toCallStacks:0,potStacks:4});
  expect(view.seats.You.cards.map(c=>c.rank)).toEqual([6,10,8,13,12]);
  expect(purse()).toEqual([19,4]);
  const id=offer(!bet);
  step(600,()=>acted>=0);
  expect(acted).toBeGreaterThan(paid);
  const after={step:w.game.stepNumber,pending:w.game.pending,purse:purse()};
  const action=events.find(a=>a.kind==="move" && a.seat==="You");
  step(6000,()=>end>=0);
  const final=piles(), middle=worthOf(potOf(w.things));
  const pot=events.find(a=>a.kind==="pot_ended");
  const settled=events.find(a=>a.kind==="hand_ended");
  step(650);
  const plays=w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && /^B[1-5]\./.test(a.id));
  console.log(JSON.stringify({driver,bet,checks,ante,id,inputs,turn,after,action,pot,settled,final,middle,
    lines:lines.map(l=>[l.lineId,l.momentId,l.speaker,l.setOffTick,l.startTick,l.endTick]),
    plays:plays.map(a=>[a.id,a.tick,a.silent])}));
  expect(h.skipped).toEqual([]);
  expect(inputs).toEqual([paid+" push_stacks 1",acted+(bet?" push_stacks 1":" cards_past_line")]);
  expect(events.filter(a=>a.kind==="move_refused" || a.kind==="player_showed_after_win")).toEqual([]);
  expect(action).toMatchObject({move:bet?"bet":"fold",stacks:bet?1:0,foldedWhenCheckWasFree:!bet});
  expect(after.step).toBe(turn+1);
  expect(after.pending).toEqual({actor:"Vince",what:"turn"});
  expect(after.purse).toEqual(bet?[18,5]:[19,4]);
  expect(pot).toBeDefined();
  expect(settled).toBeDefined();
  expect(settled!.tick).toBeGreaterThan(pot!.tick);
  expect(events.filter(a=>a.kind==="pot_pushed")).toMatchObject([{to:pot!.winners}]);
  expect(middle).toBe(0);
  expect(final.reduce((a,b)=>a+b,0)).toBe(80);
  expect(final.map(v=>v*10)).toEqual(seats.map(s=>settled!.dollarsAfter[s]));
  expect(final[0]).toBe(bet?23:19);
  expect(lines[0]).toMatchObject({speaker:"Sal",lineId:bet?"B1.04":"B1.13",
    momentId:bet?"B1.m02":"B1.m05",setOffTick:acted});
  if(bet) {
    expect(pot).toMatchObject({winners:["You"],endedBy:"everyone_folded",lastBetOrRaiseCalled:false,
      lastBetOrRaiseBy:"You",potStacks:5,shares:{You:5}});
    expect(lines.slice(1).map(l=>[l.lineId,l.speaker,l.momentId,l.setOffTick])).toEqual([
      ["B2.01","Sal","B2.m01",pot!.tick],["B2.02","Donnie","B2.m01",pot!.tick],
      ["B2.03","Vince","B2.m01",pot!.tick]]);
    // Donnie cuts in; Vince waits a beat. These are gaps, not seed ticks.
    expect(lines[2].startTick-lines[1].endTick).toBe(Math.round(-.15*config.clock.tickHz));
    expect(lines[3].startTick-lines[2].endTick).toBe(Math.round(.75*config.clock.tickHz));
  } else {
    expect(pot!.winners).not.toContain("You");
    expect(lines.slice(1)).toMatchObject([{lineId:"B4.07",speaker:"Sal",momentId:"B4.m03",setOffTick:acted}]);
  }
  for(const l of lines) {
    expect(l.startTick).toBeGreaterThanOrEqual(l.setOffTick!);
    expect(l.notLoaded).not.toBe(true);
  }
  expect(plays.map(a=>[a.id,a.tick,!!a.silent])).toEqual(lines.map(l=>[l.lineId,l.startTick,false]));
}

for(const driver of ["scripted","mouse"] as const) for(const bet of [true,false])
  it(driver+(bet?" first win on an uncalled ten":" folds for free instead of betting"),()=>play(driver,bet),90000);
