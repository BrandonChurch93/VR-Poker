import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;
const ordinary = Math.round(config.game.stareSeconds * hz);
const long = Math.round(config.game.stareDuringHandSeconds * hz);

// The only inputs are fingers (including paying the ante and betting)
// and a desktop press/drag on empty space. No dialogue or deck overrides.
function table(seed: number) {
  const night = startNight({seed, preset:"night.later", mode:"live", byHands:true, autoplay:false});
  const {engine} = night, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random);
  night.setSource(h);
  const timeline: string[] = [], starts: number[] = [], ends: number[] = [];
  const answers: [string, number, number][] = [], played: [string, number][] = [];
  const empty: number[] = [];
  let moves = 0;
  let call = -1;
  function step() {
    const t = w.tick, offset = w.sound.events.length;
    engine.step(1);
    if (w.hands.autoplay) throw Error("autoplay");
    moves += w.hands.moves.filter(m=>m.do!=="thing").length;
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error("refused at " + t);
      if (e.kind === "ante_called") call = t;
      if (e.kind === "ante_called" || e.kind === "deal_done") timeline.push(t+" "+e.kind);
      if (e.kind === "ante_paid" || e.kind === "move") timeline.push(t+" "+e.seat+" "+(e.kind==="move"?e.move:e.kind));
      if (e.kind === "thing_done" && e.man === "Donnie" && e.name.startsWith("stare.")) {
        expect(e.happenedTick).toBe(t);
        timeline.push(t+" "+e.name);
        (e.name==="stare.start"?starts:ends).push(t);
      }
    }
    for (const l of w.talk.started) if (l.momentId?.startsWith("C11.")) {
      expect(l.momentId).toBe(l.lineId==="C11.10"?"C11.m03":"C11.m04");
      expect(l.speaker).toBe(l.lineId==="C11.15"?"Sal":"Donnie");
      expect(l.startTick).toBe(t);
      expect(l.notLoaded).not.toBe(true);
      if (l.setOffTick===undefined) throw Error("No selection tick: "+l.lineId);
      answers.push([l.lineId, l.setOffTick, t]);
    }
    for (const a of w.sound.events.slice(offset)) if (a.kind==="line" && a.action==="play" && a.id.startsWith("C11.")) {
      expect(a.silent).toBeFalsy();
      expect(a.tick).toBe(t);
      played.push([a.id,t]);
    }
    for (const n of night.set.talk.talk()!.takeNotes()) if (n.moment==="C11.m04") {
      timeline.push(n.tick+" "+n.note);
      empty.push(n.tick);
    }
  }
  function until(what: string, settle = 45) {
    const end = w.tick + 6000;
    while (w.game.pending?.actor!=="You" || w.game.pending.what!==what) {
      if (w.tick>=end) throw Error(JSON.stringify({timeline,p:w.game.pending}));
      step();
    }
    for(let i=0;i<settle;i++) step();
  }
  function stake() {
    const chip = moneyOf(w.things,"You").filter(t=>t.kind==="stack" && t.where==="table" && !t.data.path)
      .sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
    h.add([{do:"take",hand:"left",thing:chip.id},{do:"put",hand:"left",at:[-.065,.074]},{do:"rest",hand:"left"}]);
  }
  function look(source: "fingers"|"mouse", seconds: number) {
    moves = 0;
    if(source==="fingers") {
      h.add([{do:"gaze",yawDegrees:44,pitchDegrees:30,seconds}]);
      return;
    }
    const {aim,from}=gameViews["room.v1"], aspect=16/9;
    const m=mouseHands(config,tablePort,{ahead:sub(aim,from),aspect,fovDegrees:eyesFovDegrees(config,aspect)});
    night.setSource(m);
    const t=w.tick;
    m.push(t,{type:"move",x:.1,y:.35});
    m.push(t+1,{type:"down"});
    for(let i=1;i<=20;i++) m.push(t+1+i,{type:"move",x:.1+44/60*i/20,y:.35+.62*i/20});
    if(seconds<config.game.stareDuringHandSeconds) m.push(t+Math.round(seconds*hz),{type:"move",x:.1,y:.35});
    m.push(t+Math.round(seconds*hz)+1,{type:"up"});
  }
  function report() {
    console.log(JSON.stringify({seed,timeline,selectedStarted:answers,nonSilentPlay:played,empty,playerMovesDuringGaze:moves}));
    expect(moves).toBe(0);
  }
  return {w,h,step,until,stake,look,starts,ends,answers,played,empty,report,call:()=>call};
}

for(const source of ["mouse","fingers"] as const) for(const kind of ["strong","bluff","fold","break"]) {
  it(source+" / "+kind,()=>{
    const p=table(kind==="fold"?17:kind==="bluff"?19:3), {w}=p;
    p.until("ante"); p.stake(); p.until("turn");
    if(kind==="fold") { p.stake(); p.until("draw"); }
    const d=w.game.view!.seats.Donnie;
    expect(d.inHand).toBe(kind!=="fold");
    expect(d.folded).toBe(kind==="fold");
    expect(d.bluffing).toBe(kind==="bluff");
    if(kind==="strong" || kind==="break") expect(d.strength).toBe("strong");
    const poker=()=>structuredClone({pending:w.game.pending,step:w.game.stepNumber,seats:w.game.view!.seats,pot:w.game.view!.potStacks});
    const before=poker();
    p.look(source, config.game.stareDuringHandSeconds+(kind==="break"?-1:4));
    const follow = Math.ceil(hz * Math.max(sound.lineSeconds("C11.13")!,sound.lineSeconds("C11.14")!));
    for(let i=0;i<long+follow+hz;i++) {
      p.step();
      if(w.game.stepNumber!==before.step) throw Error("move at "+w.tick);
    }
    p.report();
    expect(poker()).toEqual(before);
    expect(p.h.skipped).toEqual([]);
    expect(p.starts).toHaveLength(1);
    const start=p.starts[0];
    if(kind==="break") expect(p.ends[0]-start).toBeLessThan(long);
    else expect(p.ends.filter(t=>t<=start+long)).toEqual([]);
    const ids: [string,number][]=[["C11.10",start+ordinary]];
    if(kind==="strong" || kind==="bluff") ids.push([kind==="strong"?"C11.14":"C11.13",start+long],["C11.15",start+long]);
    expect(p.answers.map(([id,set])=>[id,set])).toEqual(ids);
    expect(p.played).toEqual(p.answers.map(([id,,t])=>[id,t]));
    expect(p.empty).toEqual([]);
  });
}
