import { expect, it } from "vitest";
import { tableLine } from "../src/capture/pagewords";
import { config } from "../src/core/config";
import { cardsOf, handOf, placeOf } from "../src/scenes/table";
import { rot } from "../src/hands/math";
import { dealCounts, DEAL_ID } from "../src/sound/deal";
import { swapExitControllers } from "./swap-exit-controllers";

const [x,z] = placeOf("deck").at;
const ids = ["card.33","card.34","card.47"];
// The SECOND sound is due first. Count alone cannot detect retaining the wrong card.
const cues = [[3531,-.148],[3522,-.074],[3543,.074]];
it.each([[3505,1],[3511,2],[3516,3]])("three-card draw, watch exit %i: retain %i flights and only their sounds", (exit, keep) => {
  const moved = [0,0,0], settled = [0,0,0], badDeck = [0,0,0], sounds: unknown[] = [];
  const swap: number[] = [], refund: number[] = [];
  let queue = 0, pending = 0, left = 0, firstBadSound = 0, atExit = 0, final = 0;
  const replay = swapExitControllers(true, w => {
    const t = w.tick, all = cardsOf(w.things);
    if (all.length !== 52 || new Set(all.map(c=>c.id)).size !== 52) throw Error("deck at "+t);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error("refusal at "+t);
      if (e.kind === "cards_swapped" && e.seat === "You") swap.push(t,e.count);
      if (e.kind === "player_left") { left=t; refund.push(e.givenBack??0,e.dollars); }
    }
    if (t < 3489) return;
    const waiting = dealCounts(w).waiting;
    if (t === 3489) expect(waiting).toBe(3);
    if (t === exit) { expect(w.hands.presses).toContain("watch.leave"); atExit = waiting; }
    if (left) {
      if (w.things.waitingSwap) queue ||= t;
      pending += waiting;
      if (waiting !== cues.slice(0,keep).filter(([due])=>t<due).length) firstBadSound ||= t;
    }
    ids.forEach((id,i)=>{
      const c = all.find(c=>c.id===id)!;
      const away = c.p[0] !== x || c.p[2] !== z;
      if (away) moved[i] ||= t;
      if (away && c.asleep && !c.data.path && c.where === "table") settled[i] ||= t;
      if (left && i >= keep && (away || c.data.path || c.data.spot !== "deck" || c.data.seat || c.owner ||
          c.heldBy || !c.asleep || c.where !== "table" || c.data.faceUp !== false || rot(c.q,[0,1,0])[1] > -.999999))
        badDeck[i] ||= t;
    });
    // Do not let either the draw or the farewell name the replacements
    // prematurely. With three flights the last card settles at 3554.
    if (t === 3489 || t === exit || t === 3553 || t === 3554 || t === 4450) {
      const note = tableLine(w, config.game.stackValue);
      expect(note).toContain(t < exit ? ", draw | " : ", over | ");
      const names = note.match(/\b(?:10|[2-9JQKA])[cdhs]\b/g) ?? [];
      expect(names, note).toHaveLength(keep === 3 && t >= 3554 ? 5 : 0);
    }
    if (t === 4450) {
      final = t;
      for (const s of w.sound.events) if (s.id === DEAL_ID && s.action === "play" && s.tick >= 3488)
        sounds.push([s.tick+1,s.source,s.at]);
    }
  }, { multi:true, dwell:exit-3495, stop:4450 });
  const result = {queue, badDeck, moved, settled, sounds, firstBadSound, atExit, pending};
  console.log("MULTI_EXIT",JSON.stringify({exit,left,refund,swap,...result,replay}));
  expect(replay.prefix).toBe("c946ce91b35202b650be06dd745284b4cb155fbfd50746dc90aa932c349fdf0e");
  expect([final,left,swap,refund,replay.skipped,replay.held,replay.bought]).toEqual([4450,exit,[3272,3],[10,190],[],0,[]]);
  const due = cues.slice(0,keep).sort((a,b)=>a[0]-b[0]);
  expect(result).toEqual({
    queue:0, badDeck:[0,0,0], moved:ids.map((_,i)=>i<keep?3502+i*6:0), settled:ids.map((_,i)=>i<keep?3542+i*6:0),
    sounds:due.map(([t,x])=>[t,"seat:You",[x,.74015,.418]]),
    firstBadSound:0, atExit:keep, pending:due.reduce((n,[t])=>n+t-exit,0),
  });
},90_000);

it("immediate live reseat after a mid-draw exit: memory only, then fresh ante and twenty cards", () => {
  let left=0;
  const run = swapExitControllers(true,w=>{
    if (w.game.happenings.some(e=>e.kind==="player_left")) left=w.tick;
  }, {multi:true,dwell:10,stop:4450});
  expect(left).toBe(3505);
  let paid=0, done=0, tick=0, count=0, played=0, cash=0, pot=0;
  const visit = run.again(w=>{
    tick = w.tick;
    const a = cardsOf(w.things), d = dealCounts(w);
    if (a.length!==52 || new Set(a.map(c=>c.id)).size!==52 || w.things.waitingSwap || w.shop.orders.length ||
        w.shop.held.length || w.shop.bought.length || w.shop.serve || w.hands.presses.length || w.ui.helpOpen)
      throw Error("carryover at "+tick);
    for (const e of w.game.happenings) {
      if (e.kind==="player_left" || e.kind==="move_refused" || e.kind==="cards_swapped" || e.kind==="money_spent") throw Error(e.kind);
      if (e.kind==="ante_paid" && e.seat==="You") paid+=e.dollars;
      if (e.kind==="deal_done") done=tick;
    }
    if (!done && (w.things.waitingDeal || d.waiting || d.cards || d.sounds || a.some(c=>c.data.path || c.data.spot!=="deck")))
      throw Error("stale flight or cue at "+tick);
    count=handOf(w.things,"You").length;
    played=d.sounds;
    cash=w.game.view?.seats.You.dollars??0; pot=w.game.view?.potDollars??0;
  });
  console.log("RESEAT", JSON.stringify({visit,paid,done,tick,count,played,cash,pot}));
  expect(visit).toEqual({carried:4,kept:"page",skipped:[]});
  expect([paid,count,played,cash,pot]).toEqual([10,5,20,190,40]);
},90_000);
