// QA5 B5.m03. The same capped $20 call twice, not a synthetic short stack.
// Use the normal desktop shortcut route from hands.mouse-keys-offered for
// the other prompts. Only hand motion can answer the two measured prompts.
import { beforeAll, expect,it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { mouseHands } from "../src/hands/sources/mouse";
import { pokerKeys } from "../src/hands/shortcuts";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { cardsOf } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async()=>{console.log((await readTheList()).said);});

for (const driver of ["scripted","mouse"] as const) it(driver+" calls twice: only the last two tens are all in",()=>{
  const n=startNight({preset:"night.first",mode:"live",seed:5,byHands:true,autoplay:false});
  const e=n.engine,w=e.world,keys=pokerKeys(),pressed:string[]=[];
  const h=scriptedHands(config,tablePort,e.ctx.random), m=mouseHands(config,tablePort);
  const input=driver==="mouse"?m:h;
  n.setSource({name:driver,at(tick,world){
    const a=input.at(tick,world);
    return pressed.length ? {...a,presses:[...a.presses,...pressed.splice(0)]} : a;
  }});
  const events:GameEvent[]=[], lines:SpokenLine[]=[], readings:number[]=[];
  const seats=["You","Donnie","Vince","Sal"] as const;
  const cash=()=>[...seats.map(s=>worthOf(moneyOf(w.things,s))),worthOf(potOf(w.things))];
  let checked=0, physical=false;
  function step(ticks:number, done=()=>false) {
    for(let i=0;i<ticks && !done();i++) {
      const tick=w.tick;
      if(physical && pressed.length) throw new Error("Shortcut in physical wager");
      e.step(1);
      if(w.hands.autoplay) throw new Error("Autoplay");
      const v=w.game.view!;
      const game=[...seats.map(s=>v.seats[s].stacks),v.potStacks], table=cash();
      if(game.some((s,j)=>s!==table[j]) || game.reduce((a,b)=>a+b,0)!==80)
        throw new Error("Cash at "+tick+" game "+game+" table "+table);
      const cards=cardsOf(w.things);
      if(cards.length!==52 || new Set(cards.map(t=>t.id)).size!==52 ||
          cards.some(t=>!Number.isInteger(t.data.index) || Number(t.data.index)<0 ||
            Number(t.data.index)>=52 || t.id!=="card."+t.data.index)) throw new Error("Bad deck at "+tick);
      checked++;
      if(physical) for(const a of w.hands.moves) if(a.do!=="thing") {
        expect(a).toEqual({do:"push_stacks",stacks:1});
        readings.push(tick);
      }
      events.push(...w.game.happenings);
      for(const l of w.talk.started) if(/^B[15]\./.test(l.lineId)) {
        expect(l.startTick).toBe(tick);
        lines.push({...l});
      }
    }
  }
  function prompt(what:string) {
    step(5000,()=>w.game.pending?.actor==="You");
    expect(w.game.pending).toEqual({actor:"You",what});
  }
  function key(k:string) {
    prompt(k==="a"?"ante":k==="b"?"turn":k==="d"?"draw":"show");
    const action=keys.press(w,k);
    expect(action).toBeTruthy();
    pressed.push(action!);
    step(1);
  }
  function aim(p:Vec3,ticks:number) {
    const [x,y]=m.screenOf(p)!;
    expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick,{type:"move",x,y}); step(ticks);
  }
  function lay(at:[number,number]) {
    const count=readings.length;
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack" && t.where==="table" &&
      !t.data.path && !isPastLineOf("You",[t.p[0],t.p[2]]))
      .sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
    expect(t).toBeDefined();
    if(driver==="scripted") {
      h.add([{do:"take",hand:"left",thing:t.id},{do:"put",hand:"left",at},{do:"rest",hand:"left"}]);
      step(150,()=>!!t.heldBy);
      expect(t.heldBy).toBe("left");
    } else {
      aim(t.p,16);
      m.push(w.tick,{type:"down"}); step(90,()=>!!t.heldBy);
      expect(t.heldBy).toBeTruthy();
      step(12);
      aim([at[0],config.seat.tableHeightM,at[1]],55);
      m.push(w.tick,{type:"up"});
    }
    step(500,()=>readings.length>count);
    console.log("lay",driver,w.tick-1,t.id,t.p,readings.length,cash(),w.game.pending);
    expect(readings).toHaveLength(count+1);
    return t;
  }
  for(const hand of [1,2]) {
    // Pay ante, raise then call before the draw, stand pat, raise after.
    for(const k of "abbdb") key(k);
    prompt("turn");
    const all=hand===2, before=cash(), promptStep=w.game.stepNumber;
    expect(w.game.view).toMatchObject({handNumber:hand,stage:"after_draw",toCallStacks:2,raisesLeftThisRound:0});
    expect(before[0]).toBe(all?2:12);
    physical=true;
    const a=lay([-.25,-.12]);
    const short=readings.at(-1)!;
    expect(w.game.happenings).toContainEqual(expect.objectContaining({kind:"move_refused",reason:"too_few",tick:short}));
    expect(w.game.stepNumber).toBe(promptStep);
    expect(w.game.pending).toEqual({actor:"You",what:"turn"});
    expect(w.game.view!.player.stacksPastTheLine).toBe(1);
    expect(cash()).toEqual(before);
    const b=lay([.065,.074]);
    const call=readings.at(-1)!;
    physical=false;
    const after=cash();
    expect(after).toEqual([before[0]-2,...before.slice(1,4),before[4]+2]);
    expect(a.id).not.toBe(b.id);
    expect(potOf(w.things)).toEqual(expect.arrayContaining([a,b]));
    expect(w.game.stepNumber).toBeGreaterThan(promptStep);
    expect(w.game.happenings).toContainEqual(expect.objectContaining({
      kind:"move",seat:"You",move:"call",allIn:all,stacks:2,stacksSlidBack:0,tick:call}));
    expect(w.game.view!.player.allIn).toBe(all);
    key("s");
    step(4500,()=>events.some(a=>a.kind==="hand_ended" && a.hand===hand));
    const settled=events.filter(a=>a.kind==="hand_ended").find(a=>a.hand===hand);
    const replies=lines.filter(l=>l.setOffTick===call);
    console.log(JSON.stringify({driver,hand,before,short,call,after,settled,checked,
      replies:replies.map(l=>[l.lineId,l.speaker,l.setOffTick,l.startTick,l.endTick])}));
    expect(settled).toBeDefined();
    expect(settled!.dollarsAfter.You).toBe(all?0:100);
    expect(cash()).toEqual(all?[0,31,49,0,0]:[10,41,19,10,0]);
    expect(lines.filter(l=>l.setOffTick===short)).toEqual([]);
    expect(replies.map(l=>l.momentId)).toEqual(all?["B1.m03","B5.m03"]:["B1.m03"]);
    expect(replies[0]).toMatchObject({speaker:"Sal",what:"line",lineId:all?"B1.07":"B1.09"});
    if(all) expect(replies[1]).toMatchObject({speaker:"Donnie",what:"line",lineId:"B5.07",
      setOffTick:call,startTick:replies[0].endTick});
    for(const l of replies) {
      expect(l.startTick).toBeGreaterThanOrEqual(call);
      expect(l.notLoaded).not.toBe(true);
      expect(w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && a.id===l.lineId &&
        a.tick===l.startTick && !a.silent)).toHaveLength(1);
    }
  }
  expect(h.skipped).toEqual([]);
  expect(events.filter(a=>a.kind==="player_all_in")).toMatchObject([
    {hand:2,by:"call",amountStacks:6,firstTonight:true,tick:readings[3]}]);
  expect(lines.filter(l=>l.lineId==="B5.07")).toHaveLength(1);
  expect(w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && a.id==="B5.07")).toHaveLength(1);
  expect(events.filter(a=>a.kind==="move_refused")).toHaveLength(2);
},90000);
