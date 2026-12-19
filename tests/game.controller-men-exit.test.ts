import { expect, it } from "vitest";
import { cardsOf, placeOf } from "../src/scenes/table";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { grabbable } from "../src/scenes/table/queries";
import { rot } from "../src/hands/math";
import { dealCounts, DEAL_ID } from "../src/sound/deal";
import { swapExitControllers } from "./swap-exit-controllers";

const [x,z] = placeOf("deck").at;
// Published world ticks, watch open. Sal draws later here than with the watch closed.
// Sound uses bare felt; the actual sheet rests on the cards under its slot.
for (const {seat,swap,ids,launch,sound,at,restY} of [
  {seat:"Vince",swap:3654,ids:[2,17,51],launch:3686,sound:3691,at:[-.26,.74015,-.088],restY:.7404499999999999},
  {seat:"Sal",swap:3877,ids:[5,13,49],launch:3909,sound:3927,at:[-.008,.74015,-.255],restY:.7407499999999999},
]) it.each([swap,swap+1,launch-1,launch])(seat+" draw: physical watch exit %i", exit => {
  const keep = exit === launch, stop = exit+800;
  const trades:number[] = [], moved=[0,0,0], sounds:unknown[] = [];
  let left=0, ended=0, settled=0, bad=0, stale=0;
  const replay=swapExitControllers(true,w=>{
    const t=w.tick;
    if(t<swap) return;
    for(const e of w.game.happenings){
      if(e.kind==="cards_swapped" && e.seat===seat) trades.push(t,e.count);
      if(e.kind==="player_left") left=t;
      if(e.kind==="night_ended" && e.reason==="left") ended=t;
      if(e.kind==="move_refused") throw Error("refused at "+t);
    }
    if(t===exit) expect(w.hands.presses).toContain("watch.leave");
    const cards=cardsOf(w.things);
    if(cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52) throw Error("deck at "+t);
    if(left && (w.game.view?.stage!=="over" || w.things.waitingDeal || w.things.waitingSwap ||
        dealCounts(w).waiting!==Number(keep && t<sound))) stale ||= t;
    ids.forEach((id,i)=>{
      const c=cards.find(c=>c.id==="card."+id)!;
      const away=c.p[0]!==x || c.p[2]!==z;
      if(away) moved[i] ||= t;
      if(!left) return;
      if(i===0 && keep){
        if(!settled && away && !c.data.path && c.asleep && c.where==="table"){
          settled=t;
          expect([c.owner,c.data.seat,c.p]).toEqual([seat,seat,[at[0],restY,at[2]]]);
        }
      } else if(away || c.data.spot!=="deck" || c.data.path || c.data.mvKind || c.data.seat || c.owner || c.heldBy ||
          !c.asleep || c.where!=="table" || c.data.faceUp!==false || rot(c.q,[0,1,0])[1]>-.999999 ||
          drawnOnMove(w,c,t) || grabbable(w.things,c.p).some(g=>g.id===c.id)) bad ||= t;
    });
    if(t===stop) for(const s of w.sound.events) if(s.id===DEAL_ID && s.action==="play" && s.tick>=exit-1)
      sounds.push([s.tick+1,s.source,s.at]);
  },{multi:true,dwell:exit-3495,stop});
  expect(replay.skipped).toEqual([]);
  expect(ended).toBeGreaterThan(exit);
  expect({left,trades,moved,settled,sounds,bad,stale}).toEqual({
    left:exit,trades:exit===swap?[]:[swap,3],moved:[keep?launch:0,0,0],settled:keep?launch+29:0,
    sounds:keep?[[sound,"seat:"+seat,at]]:[],bad:0,stale:0,
  });
},90_000);
