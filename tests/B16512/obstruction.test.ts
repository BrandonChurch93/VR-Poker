// B15962's physical pickup and left sweep. Here the right hand lowers and
// releases the guide into the vacant row before the thrown cards settle.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qSlerp, sub } from "../../src/hands/math";
import { carryPose, graspPose, wristFor } from "../../src/hands/poses";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { footprintOf, gapBetween } from "../../src/scenes/table/landing";
import { TABLE } from "../../src/scenes/table/layout";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("opens both grips: guide on the row while five thrown cards are returning", async () => {
  const list = await readTheList();
  const n = startNight({ preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false });
  const { engine } = n, w = engine.world;
  const plan = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly:true });
  const lean = leaningHead();
  const between = (a:Pose,b:Pose,u:number):Pose => ({p:lerp3(a.p,b.p,u),q:qSlerp(a.q,b.q,u)});
  const limit = config.shop.returnSeconds * config.clock.tickHz;
  let sweep = -1, approach: ((t:number,p:Pose)=>Pose) | undefined, start = -1;
  let place: ((i:number,p:Pose)=>Pose) | undefined;
  const src = headsetSource((t,world) => {
    const a = plan.at(t,world), i = sweep;
    if (approach) a.hands.right.wrist = approach(t,a.hands.right.wrist);
    if (i >= 0) {
      const p = a.hands.left.wrist;
      const wind:Vec3 = [-.18,1.06,.56], out:Vec3 = [-.54,1.11,.56];
      p.p = i < 24 ? lerp3(p.p,wind,i/24) : i <= 32 ? lerp3(wind,out,(i-24)/8)
        : lerp3(out,p.p,Math.min(1,(i-32)/30));
      sweep++;
    }
    if (place) a.hands.right.wrist = place(i,a.hands.right.wrist);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    if (approach) {
      right.squeeze = 0;
      right.trigger = Math.min(1,Math.max(0,(t-start-58)/5));
    }
    if (i >= 31) left.trigger = left.squeeze = 0;
    if (place) { right.squeeze = 0; right.trigger = i >= 77 ? 0 : 1; }
    return { head:lean(a), left:{...left,joints:null}, right:{...right,joints:null} };
  }, stillInputs(0,config));
  n.setSource(src);
  const prompt = (what:string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  let observe: ((t:number)=>void) | undefined;
  const ids = new Map<string,string>();
  const step = () => {
    const t = w.tick;
    engine.step(1);
    const a = engine.lastInputs!;
    assert(!a.presses.length && !w.hands.presses.length && !w.hands.autoplay);
    for (const side of ["left","right"] as const) {
      assert(src.kinds()[side] === "controller" && a.hands[side].tracked);
      assert(a.hands[side].holds === undefined && a.hands[side].sentTo === undefined);
    }
    const deck = cardsOf(w.things);
    assert.equal(deck.length,52);
    assert.equal(new Set(deck.map(c=>c.id)).size,52);
    for (const c of deck) {
      const face = c.data.rank + ":" + c.data.suit;
      if (!ids.has(c.id)) ids.set(c.id,face);
      assert.equal(ids.get(c.id),face);
    }
    assert(ids.size === 52 && new Set(ids.values()).size === 52);
    observe?.(t);
  };
  const until = (ok:()=>boolean,max=5400) => {
    while (!ok() && max-- > 0) step();
    assert(ok(),"timeout at " + w.tick);
  };
  const play = (...steps:ScriptStep[]) => {
    plan.add(steps); step(); until(()=>plan.idle());
    assert.deepEqual(plan.skipped,[]);
  };
  until(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  until(()=>prompt("turn"));
  play({do:"take",hand:"left",thing:FAN_ID},{do:"look",hand:"left"});
  play({do:"knock",hand:"right"},{do:"rest",hand:"right"});
  until(()=>prompt("draw"));
  start = w.tick;
  const guide = w.things.list.find(c=>c.id === "ranking_card")!;
  const shape = tablePort.shape(w,guide.id)!;
  const mine = () => handOf(w.things,"You");
  const five = mine();
  assert.equal(five.length,5);
  const packet = five.map((c,slot) => ({id:c.id,slot,flight:-1,path:-1,rest:-1,home:-1,errorMm:-1}));
  const targets = five.map((c,i)=>footprintOf({...c,...rowCardPose("You",i,false)}));
  const account = () => {
    const v = w.game.view!;
    return [v.handNumber,w.game.stepNumber,v.totalDollars,v.potDollars,v.potStacks,
      ...Object.values(v.seats).flatMap(s=>[s.dollars,s.stacks])];
  };
  const ledger = account(), faces = structuredClone(w.game.view!.seats.You.cards);
  const trace:unknown[] = [], contacts:unknown[] = [];
  let pick=-1, drop=-1, launch=-1, clear=-1, lifted=-1, relift=false;
  const blocked:number[] = [];
  const held = () => w.hands.left.holds === FAN_ID && five.every(c=>c.heldBy==="left" && c.data.spot==="fan");
  observe = t => {
    assert(prompt("draw") && !w.hands.reading.length && !w.hands.moves.some(m=>m.do!=="thing"));
    assert.deepEqual(account(),ledger);
    assert.deepEqual(w.game.view!.seats.You.cards,faces);
    assert(!w.game.happenings.some(e=>["move","cards_swapped","money_spent","move_refused","ante_paid","hand_ended"].includes(e.kind)));
    const now = mine();
    assert.equal(now.length,5);
    if (pick < 0 && w.hands.right.holds===guide.id) pick=t;
    if (pick >= 0 && drop < 0 && guide.heldBy===null && !w.hands.right.holds) drop=t;
    for (const h of w.things.happened) if (h.id===guide.id || five.some(c=>c.id===h.id))
      contacts.push([t,h.id,h.what,h.on]);
    for (const r of packet) {
      const c = now[r.slot];
      assert(c===five[r.slot] && c.id===r.id && c.owner==="You" && c.data.slot===r.slot &&
        c.data.rank===faces[r.slot].rank && c.data.suit===faces[r.slot].suit);
      const flight = w.things.cardThrows?.find(o=>o.id===r.id);
      if (flight && r.flight<0) {
        assert(flight.held===FAN_ID && flight.tick===t && c.where==="air" && isFree(c));
        r.flight=t; if (launch<0) launch=t;
      }
      if (r.flight<0 || relift) continue;
      assert(!c.heldBy);
      if (r.path<0 && c.data.path && c.data.spot==="row") r.path=t;
      const mm = 1000*dist(c.p,rowCardPose("You",r.slot,false).p);
      const down = isFree(c) && c.asleep && c.where==="table" && c.data.spot==="row" && c.data.faceUp===false;
      if (down && r.rest<0) {r.rest=t; r.errorMm=mm;}
      if (down && mm<=config.hands.checks.returnToleranceMm && r.home<0) r.home=t;
    }
    if (relift && lifted<0 && held()) lifted=t;
    if (launch<0 || relift) return;
    const footprint = footprintOf(guide);
    const overlap = packet.filter(r=>gapBetween(footprint,targets[r.slot])===0).map(r=>r.slot);
    const returning = packet.filter(r=>r.flight>=0 && r.rest<0).map(r=>r.slot);
    if (drop>=0 && !w.hands.left.holds && !w.hands.right.holds && !guide.heldBy &&
        guide.where==="table" && overlap.some(i=>returning.includes(i))) blocked.push(t);
    if (blocked.length && clear<0 && !overlap.length && guide.asleep && !guide.data.path) clear=t;
    if (t===launch || t===drop || t===clear || (t>=launch+40 && t<=launch+75))
      trace.push([t,guide.where,guide.heldBy,...guide.p,guide.asleep,!!guide.data.path,overlap,returning]);
  };
  try {
    const from = structuredClone(engine.lastInputs!.hands.right.wrist);
    const q = graspPose("right",config,shape).q;
    const low = {q,p:wristFor(q,pinchPointLocal("right"),add(shape.p,[0,.014,0]))};
    const high = {q,p:add(low.p,[0,.13,0])};
    approach = (t,p) => {
      const i = t-start;
      return i<36 ? between(from,high,i/36) : i<50 ? between(high,low,(i-36)/14) : i<71 ? low :
        i<82 ? between(low,high,(i-71)/11) : between(high,p,Math.min(1,(i-82)/16));
    };
    play({do:"take",hand:"right",thing:guide.id},{do:"look",hand:"right"});
    approach=undefined;
    assert(pick>=start && held() && guide.heldBy==="right");
    const origin = structuredClone(engine.lastInputs!.hands.right.wrist);
    const target:Vec3 = [.12,TABLE.feltY+.043,.418];
    const lowered = carryPose("right",config,tablePort.shape(w,guide.id)!,target);
    // Correct only the controller pose for the observed pinch-to-centre offset.
    place = (i,p) => {
      if (i<45) return between(origin,lowered,i/45);
      if (i<65 && guide.heldBy==="right") {
        const delta = sub(target,guide.p);
        lowered.p = add(lowered.p,delta.map(v=>Math.max(-.003,Math.min(.003,v))) as Vec3);
      }
      return i<81 ? lowered : between(lowered,p,Math.min(1,(i-81)/36));
    };
    sweep=0;
    until(()=>sweep>=31+limit+1,limit+40);
    assert(launch>pick && drop>launch && drop<Math.min(...packet.map(r=>r.rest)),"release ordering");
    assert(blocked.length>0,"no physical guide contact with a returning slot on felt");
    assert(clear>blocked[0] && !guide.heldBy && guide.asleep && !guide.data.path,"guide did not clear");
    assert(!w.things.cardThrows?.length && !w.hands.left.holds && !w.hands.right.holds);
    for (const r of packet) {
      assert(r.flight===launch && r.path>launch && r.home>r.path && r.home-launch<=limit);
      const c=five[r.slot];
      assert(c.asleep && isFree(c) && !c.data.path && c.data.spot==="row" && !c.data.faceUp &&
        dist(c.p,rowCardPose("You",r.slot,false).p)*1000<=config.hands.checks.returnToleranceMm);
    }
    play({do:"drop",hand:"left"},{do:"drop",hand:"right"},{do:"rest",hand:"left"},{do:"rest",hand:"right"});
    sweep=-1; place=undefined; relift=true;
    play({do:"take",hand:"left",thing:FAN_ID},{do:"look",hand:"left"});
    for(let i=0;i<30;i++){step();assert(held());}
    assert(lifted>clear && !w.hands.right.holds && !w.things.cardThrows?.length);
    assert(!n.set.shop.dispatchedEvents().some(d=>/^hands\.(cards|throw|cash)\./.test(d.event)));
  } finally {
    console.log(list.said);
    console.log(JSON.stringify({start,pick,launch,drop,blocked,clear,packet,limit,lifted,ledger,final:account(),
      tick:w.tick,holds:[w.hands.left.holds,w.hands.right.holds],contacts,trace}));
  }
},120000);
