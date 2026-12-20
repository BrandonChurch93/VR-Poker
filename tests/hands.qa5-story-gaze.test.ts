// kit/09 #5, kit/02: "Looks away while a man is telling a story".
// Shared physical lead-in. The only inputs during the story are ScriptStep
// gaze, or a single press/drag/release over empty space in the room.v1 view.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine } from "../src/core/world";
import { sub, toLocal } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, deckCards } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;
const threshold = Math.round(config.game.stareSeconds * hz);

function story() {
  const night = startNight({preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false});
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  night.setSource(hands);
  let step = -1, first = 0, antes = 0, folds = 0;
  while (w.tick < 33000) {
    const tick = w.tick;
    engine.step(1);
    const g = w.game, view = g.view!, p = g.pending;
    if (w.hands.autoplay) throw new Error("Autoplay at " + tick);
    for (const e of g.happenings) {
      if (e.kind === "move_refused") throw new Error("Refused at " + tick);
      if (e.kind === "ante_paid" && e.seat === "You") antes++;
      if (e.kind === "move" && e.seat === "You" && e.move === "fold") folds++;
    }
    if (!p || p.actor !== "You") continue;
    if (step !== g.stepNumber) { step = g.stepNumber; first = tick; }
    if (view.handNumber === 7 && p.what === "turn") {
      const opening = w.talk.started.find(l => l.lineId === "D2.29");
      if (!opening) continue;
      expect(opening).toMatchObject({speaker:"Donnie", momentId:"D2.m02", startTick:tick, what:"line"});
      expect(night.set.talk.talk()?.talk.activeTeller()).toBe("Donnie");
      expect([antes, folds, hands.idle(), hands.skipped]).toEqual([7,6,true,[]]);
      expect([w.hands.left.holds,w.hands.right.holds]).toEqual([null,null]);
      return { night, hands, opening };
    }
    if (tick !== first + (p.what === "ante" ? 30 : 520)) continue;
    if (p.what === "ante") {
      const chip = moneyOf(w.things,"You").filter(t => t.kind==="stack" && t.where==="table" && !t.data.path)
        .sort((a,b) => b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
      hands.add([{do:"take",hand:"left",thing:chip.id},{do:"put",hand:"left",at:[-.065,.074]},
        {do:"rest",hand:"left"}]);
    } else {
      expect(p.what).toBe("turn");
      hands.add([{do:"take",hand:"right",thing:"fan.You"},{do:"look",hand:"right"},
        {do:"put",hand:"right",at:[0,.06]},{do:"rest",hand:"right"}]);
    }
  }
  throw new Error("No live Donnie story on the seventh betting turn");
}

for (const source of ["scripted","mouse"] as const) for (const away of [true,false]) {
  it(source + (away ? " turns away; Donnie asks if you are listening" : " stays on Donnie; no D3 interruption"), () => {
    const { night, hands, opening } = story();
    const e = night.engine, w = e.world, start = w.tick;
    const aspect = config.formats.preview.width / config.formats.preview.height;
    if (source === "scripted") {
      hands.add([{do:"gaze",yawDegrees:44,pitchDegrees:30,seconds:away ? .25 : 13}]);
      if (away) hands.add([{do:"gaze",yawDegrees:-60,pitchDegrees:-20,seconds:7}]);
    } else {
      const { aim, from } = gameViews["room.v1"];
      const m = mouseHands(config,tablePort,{ahead:sub(aim,from),aspect,fovDegrees:eyesFovDegrees(config,aspect)});
      night.setSource(m);
      const send = (offset:number, event:MouseEvent) => m.push(start + offset,event);
      send(0,{type:"move",x:.1,y:.35});
      send(1,{type:"down"});
      for (let i=1;i<=20;i++) send(1+i,{type:"move",x:.1+44/60*i/20,y:.35+.62*i/20});
      if (away) for (let i=1;i<=40;i++)
        send(45+i,{type:"move",x:.1+44/60-104/60*i/40,y:.97-1.65*i/40});
      send(86,{type:"up"});
    }
    const poker = () => {
      const { handNumber, stage, seats, turn, turnStartedTick, potStacks, toCallStacks } = w.game.view!;
      return structuredClone({handNumber,stage,seats,turn,turnStartedTick,potStacks,toCallStacks,
        step:w.game.stepNumber,pending:w.game.pending,
        deck:deckCards(w.things).map(t=>[t.id,t.data.slot]),cards:cardsOf(w.things).map(t=>[t.id,t.data.index])});
    };
    const before = poker();
    expect(before.cards).toHaveLength(52);
    expect(before.seats.You.cards).toHaveLength(5);
    expect(before.pending).toEqual({actor:"You",what:"turn"});
    const lines:SpokenLine[] = [opening], out:number[] = [], back:number[] = [], on:number[] = [];
    const tangent = Math.tan(config.formats.seatFovDegrees*Math.PI/360);
    let beyond = 0, longest = 0, inCone = 0;
    // Holding eye contact gets C11.10 plus a D3.01 resumption. Follow
    // both branches past D2.31, not just to the first interruption.
    for (let i=0;i<825;i++) {
      const tick = w.tick;
      // Activity runs before the puppets this tick. Use the teller head
      // already visible to the reader, with the newly sampled player pose.
      const man = w.men.Donnie;
      const at = [...(man.headDrawn?.next?.p ?? man.headDrawn?.p ?? man.head)!] as [number,number,number];
      const active = night.set.talk.talk()?.talk.activeTeller();
      e.step(1);
      if (w.game.stepNumber!==before.step || w.game.pending?.actor!=="You" || w.game.pending.what!=="turn" ||
          w.hands.autoplay || w.hands.left.holds || w.hands.right.holds || w.hands.moves.some(a=>a.do!=="thing"))
        throw new Error("Not a free-handed unchanged turn at " + tick);
      const [x,y,z] = toLocal(w.hands.head,at);
      const hidden = z>=0 || Math.abs(y)>-z*tangent || Math.abs(x)>-z*tangent*aspect;
      if (active==="Donnie" && Math.hypot(x,y) < -z*Math.tan(7*Math.PI/180)) inCone++;
      beyond = active==="Donnie" && hidden ? beyond+1 : 0;
      longest = Math.max(longest,beyond);
      for (const a of w.game.happenings) if (a.kind==="thing_done" && a.man==="Donnie") {
        expect([a.happenedTick,a.tick]).toEqual([tick,tick]);
        expect(w.hands.moves).toContainEqual({do:"thing",name:a.name,man:"Donnie",happenedTick:tick});
        if (a.name==="stare.start") on.push(tick);
        if (a.name==="teller.out_of_view") { expect(hidden).toBe(true); out.push(tick); }
        if (a.name==="teller.in_view") back.push(tick);
      }
      for (const l of w.talk.started) {
        expect(l.startTick).toBe(tick);
        lines.push({...l});
      }
    }
    const replies = lines.filter(l=>l.momentId==="D3.m05");
    const plays = w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && !a.silent &&
      a.tick>=opening.startTick).map(a=>[a.id,a.tick]);
    console.log(JSON.stringify({source,away,start,end:w.tick,step:before.step,turn:before.turnStartedTick,
      hand:before.handNumber,actor:before.turn,pot:before.potStacks,own:before.seats.You.dollars,
      on,out,back,inCone,longest,lines:lines.map(l=>[l.momentId,l.lineId,l.setOffTick,l.startTick,l.endTick]),plays}));
    expect(hands.skipped).toEqual([]);
    expect(poker()).toEqual(before);
    expect(on.length).toBeGreaterThan(0);
    expect(inCone).toBeGreaterThan(5);
    const sal = lines.find(l=>l.lineId==="D2.30")!;
    expect(sal).toMatchObject({speaker:"Sal",momentId:"D2.m02"});
    const next = lines.find(l=>l.lineId==="D2.31")!;
    expect(next).toMatchObject({speaker:"Donnie",momentId:"D2.m02"});
    for (const l of lines) {
      expect(l.notLoaded).not.toBe(true);
      expect(plays.filter(([id,tick])=>id===l.lineId && tick===l.startTick)).toHaveLength(1);
    }
    expect(lines.map(l=>l.lineId)).toEqual(away ?
      ["D2.29","D2.30","D3.23","D2.31"] : ["D2.29","D2.30","C11.10","D3.01","D2.31"]);
    if (away) {
      expect(out).toHaveLength(1);
      expect(on[0]).toBeLessThan(out[0]);
      expect(longest).toBeGreaterThanOrEqual(threshold);
      expect(replies).toHaveLength(1);
      const reply = replies[0];
      expect(reply).toMatchObject({what:"line",lineId:"D3.23",speaker:"Donnie",setOffTick:out[0]+threshold});
      expect(reply.notLoaded).not.toBe(true);
      expect(reply.startTick).toBeGreaterThanOrEqual(reply.setOffTick!);
      expect(reply.setOffTick).toBeLessThan(sal.endTick);
      expect(reply.startTick).toBe(sal.endTick);
      expect(reply.endTick).toBe(next.startTick);
      expect(w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && a.id==="D3.23" &&
        a.tick===reply.startTick && !a.silent)).toHaveLength(1);
    } else {
      expect(out).toEqual([]);
      expect(longest).toBe(0);
      expect(inCone).toBeGreaterThanOrEqual(threshold);
      expect(lines[2]).toMatchObject({speaker:"Donnie",momentId:"C11.m03",
        setOffTick:on[0]+threshold,startTick:sal.endTick});
      expect(lines[3]).toMatchObject({speaker:"Donnie",momentId:"D3.m01",startTick:lines[2].endTick});
      expect(replies).toEqual([]);
      expect(w.sound.events.filter(a=>a.kind==="line" && a.action==="play" && a.id==="D3.23")).toEqual([]);
    }
  }, 170000);
}
