import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Vec3, type Quat } from "../../src/core/world";
import { add, dist, cross, lerp3, qNorm, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { insideReach, TABLE, ROOM, SEATS, CRATE, SIDE_TABLE } from "../../src/scenes/table/layout";
import { FLOOR } from "../../src/scenes/table/landing";
import { kindOf } from "../../src/scenes/table/kinds";
import { insideASolid, isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("a left slip behind the chair is not a trade; the next left pinch trades a different card", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, hz = config.clock.tickHz, limit = hz * config.shop.returnSeconds;
  const plan = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead(), base = stillInputs(0, config);
  let offset:Vec3 = [0,0,0], rotate:Quat = [0,0,0,1], open = false, measuring = false;
  let speed = 0, maxLean = 0, maxArm = 0, prev:Vec3|undefined;
  const source = headsetSource((tick,world)=>{
    const a = plan.at(tick,world), hand = a.hands.left;
    hand.wrist.p = add(hand.wrist.p,offset);
    hand.wrist.q = qMul(rotate,hand.wrist.q);
    const head = lean(a);
    if(measuring){
      const shift = sub(head.p,base.head.p);
      maxLean = Math.max(maxLean,dist(head.p,base.head.p));
      for(const side of ["left","right"] as const)
        maxArm = Math.max(maxArm,dist(a.hands[side].wrist.p,add(shoulderOf(side),shift)));
      if(prev) speed = Math.max(speed,hz*dist(hand.wrist.p,prev));
      prev = [...hand.wrist.p];
    }
    const left = emulatedController(hand), right = emulatedController(a.hands.right);
    if(open) left.squeeze = left.trigger = 0;
    return {head,left:{...left,joints:null},right:{...right,joints:null}};
  },base);
  n.setSource(source);
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const mine = () => handOf(w.things, "You"), view = () => w.game.view!;
  const money = () => [view().totalDollars, view().potDollars, ...Object.values(view().seats).map(s => s.dollars)];
  const crossed: number[][] = [], swaps: number[] = [], cues: unknown[] = [];
  const marks: Record<string, number> = {};
  const log = () => JSON.stringify({ tick: w.tick, marks, pending: w.game.pending, crossed, swaps, cues, speed, maxLean, maxArm,
    hands: [w.hands.left.holds, w.hands.right.holds], mine: mine().map(t => [t.id,t.data.slot,t.where,t.data.spot,t.heldBy,t.p]) });
  let check: (() => void) | undefined;
  const step = () => {
    n.engine.step(1);
    const input = n.engine.lastInputs!;
    assert(!input.presses.length && !w.hands.presses.length && !w.hands.autoplay);
    assert(w.hands.left.tracked && w.hands.right.tracked);
    assert(source.kinds().right === "controller" && source.kinds().left === "controller");
    const deck = cardsOf(w.things);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map(c => c.id)).size, 52);
    assert.equal(new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size, 52);
    for (const m of w.hands.moves) if (m.do === "cards_past_line") crossed.push([...m.cards]);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" || e.kind === "move_refused" || (e.kind === "move" && e.seat === "You" && e.move === "fold"))
        assert.fail(JSON.stringify(e) + log());
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
    }
    check?.();
  };
  const until = (done: () => boolean, count = 90 * hz) => {
    while (!done() && count-- > 0) step();
    if (!done()) assert.fail(log());
  };
  const play = (...rows: ScriptStep[]) => {
    plan.add(rows);
    step();
    until(() => plan.idle());
    assert.deepEqual(plan.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  play({ do: "knock", hand: "left" }, { do: "rest", hand: "left" });
  until(() => prompt("draw"));
  marks.draw = w.tick;
  const original = mine(), ids = original.map(t => t.id), card = original[0], traded = original[1];
  const ledger = money(), faces = JSON.stringify(view().seats.You.cards), number = w.game.stepNumber;
  const match = () => mine().length === 5 && mine().every((c,i) => c.owner === "You" && c.data.slot === i &&
    c.data.rank === view().seats.You.cards[i].rank && c.data.suit === view().seats.You.cards[i].suit);
  const stable = () => {
    if (!prompt("draw") || w.game.stepNumber !== number || !match() || mine().some((t,i) => t.id !== ids[i])
      || JSON.stringify(view().seats.You.cards) !== faces || crossed.length || swaps.length ||
      w.hands.moves.some(m => m.do !== "thing") || w.hands.reading.length) assert.fail(log());
    assert.deepEqual(money(), ledger);
  };
  check = stable;
  play({do:"pull",hand:"left",card:0});
  assert(card.heldBy==="left" && w.hands.left.holds===card.id && w.hands.right.holds===FAN_ID,log());
  const row = rowCardPose("You",0,false).p, size = kindOf("card").size;
  const radius = Math.hypot(...size)/2;
  let prevP: Vec3 = [...card.p], prior = "", jump = 0, managed = 0;
  let nearest = Infinity, chair = Infinity, crate = Infinity, rail = Infinity, wall = Infinity;
  const samples: unknown[] = [];
  // Whole-card projected clearance to the built chair and side solids. The rail
  // is checked against the bounding sphere while crossing, not the row landing.
  const clearance = (p:Vec3, box:typeof FLOOR.chairBuilt|typeof CRATE) =>
    Math.hypot(Math.max(0,p[0]-box.x1,box.x0-p[0]),Math.max(0,p[2]-box.z1,box.z0-p[2]))-radius;
  check = ()=>{
    stable();
    const t = w.tick-1, p = card.p;
    assert.equal(w.hands.right.holds,FAN_ID);
    assert(original.slice(1).every(c=>c.heldBy==="right"),log());
    assert(!w.things.cardThrows?.length && card.where!=="man",log());
    if(!marks.exit && (Math.hypot(p[0],p[2])>TABLE.radius || !insideReach([p[0],p[2]]))) marks.exit=t;
    if(!marks.release && !card.heldBy) marks.release=t;
    if(!marks.floor && card.where==="floor") marks.floor=t;
    if(!marks.back && card.data.path){
      marks.back=t;
      assert(marks.floor && dist(prevP,p)<1e-6 && p[0]<0 && p[2]>FLOOR.chairBuilt.z1,log());
      const margin = (["Vince","Donnie","Sal"] as const).map(m=>
        Math.hypot(p[0]-SEATS[m].at[0],p[2]-SEATS[m].at[1])-radius-config.seat.vinceStandingM*config.seat.heightsRelativeToVince[m]);
      cues.push({t,margin,way:card.data.goPts});
      assert(Math.min(...margin)>0,log());
    }
    if(card.data.path) managed++;
    if(marks.floor) jump=Math.max(jump,dist(p,prevP));
    if(marks.release){
      assert(!card.heldBy && !w.hands.left.holds,log());
      for(const man of Object.values(w.men)){
        assert.notEqual(man.handback?.id,card.id);
        for(const hand of [man.handL,man.handR]) if(hand) nearest=Math.min(nearest,dist(hand,p));
      }
    }
    for(const e of w.things.happened) if(e.id===card.id){
      cues.push([t,e.what,e.on]);
      assert.notEqual(e.what,"came_back");
    }
    const state = [card.where,card.heldBy,card.data.path,card.data.spot].join(":");
    if(prior!==state || t%6===0) samples.push([t,state,...p]);
    prior=state;
    const half = size.reduce((s,v,i)=>s+v*Math.abs(rot(card.q,i===0?[1,0,0]:i===1?[0,1,0]:[0,0,1])[1])/2,0);
    assert.equal(insideASolid(p,half,radius),null,JSON.stringify({t,p,half})+log());
    wall=Math.min(wall,ROOM.z1-p[2]-radius);
    // Subdivide the simulated trajectory as well as checking the actual tick endpoints.
    for(let i=1;i<=8;i++){
      const at=lerp3(prevP,p,i/8), r=Math.hypot(at[0],at[2]);
      if(marks.release || r>=TABLE.radius){
        chair=Math.min(chair,clearance(at,FLOOR.chairBuilt));
        crate=Math.min(crate,clearance(at,CRATE),clearance(at,SIDE_TABLE));
      }
      if(r>=TABLE.feltRadius-radius && r<=TABLE.radius+radius)
        rail=Math.min(rail,at[1]-radius-TABLE.feltY-TABLE.railRise);
    }
    if(marks.back && isFree(card) && card.where==="table" && card.asleep && !card.data.path && dist(p,row)<1e-6)
      marks.home ??= t;
    prevP=[...p];
  };
  measuring=true;
  // Roll the pinch toward face down while still over the felt.
  const normal=rot(card.q,[0,1,0]);
  const flat=qNorm([...cross(normal,[0,-1,0]),1-normal[1]]);
  for(let i=1;i<=28;i++){rotate=qSlerp([0,0,0,1],flat,i/28);step();}
  const move=(to:Vec3,count:number,finish:Quat=rotate)=>{
    const from=offset, start=rotate;
    for(let i=1;i<=count;i++){offset=lerp3(from,to,i/count);rotate=qSlerp(start,finish,i/count);step();}
  };
  const carry=(target:Vec3,count:number)=>move(add(offset,sub(target,card.p)),count);
  // Clear the chair's entire projection even while held above the seat.
  carry([-0.326,0.965,0.55],14);
  carry([-0.326,0.965,0.73],8);
  carry([-0.326,0.84,0.91],12);
  carry([-0.326,0.84,1.162],9);
  assert.equal(card.heldBy,"left");
  console.log("opening",w.tick,card.p,w.hands.left.wrist.p,card.q);
  open=true;
  move(add(offset,[0,0,0.028]),1);
  move(add(offset,[0,0.16,-0.12]),14);
  move([0,0,0],35,[0,0,0,1]);
  until(()=>!!marks.home,limit);
  console.log(JSON.stringify({samples,managed,jump,nearest,chair,crate,rail,wall,limit,ledger,...JSON.parse(log())}));
  assert(marks.exit<marks.release && marks.release<marks.floor && marks.floor<marks.back &&
    marks.home-marks.exit<=limit && marks.home-marks.back===managed && jump<=0.050001,log());
  assert(nearest<Infinity && nearest>radius && Math.min(chair,crate,rail,wall)>0,log());
  assert(card.data.spot==="row" && card.data.faceUp===false && !card.data.path && card.owner==="You");
  assert(speed<3.3 && maxArm<=REACH.stretchM+1e-6 && maxLean<=REACH.leanMostM+1e-6,log());
  measuring=false;
  check=stable;
  play({do:"drop",hand:"left"},{do:"rest",hand:"left"});
  open=false;
  play({do:"pull",hand:"left",card:1});
  assert(w.hands.left.holds===traded.id && traded.heldBy==="left" && card.data.spot==="row",log());
  marks.intent=w.tick;
  // Only a real post-draw opponent action can change the pending accounts.
  // Reconcile every seat and the pot on the very tick of each move.
  const expected = [...ledger], entries: unknown[] = [];
  const seats = Object.keys(view().seats);
  check = () => {
    for (const e of w.game.happenings) if (e.kind === "move") {
      const index = seats.indexOf(e.seat);
      assert(swaps.length === 1 && e.round === "after_draw" && e.seat !== "You" && index >= 0 && e.dollars >= 0, log());
      expected[index + 2] -= e.dollars;
      expected[1] += e.dollars;
      entries.push([w.tick - 1,e.seat,e.move,e.dollars]);
    }
    assert.deepEqual(money(), expected);
    assert.equal(expected.slice(1).reduce((a,b) => a+b), ledger[0]);
  };
  play({ do: "put", hand: "left", at: [-0.07, 0.085] }, { do: "rest", hand: "left" });
  until(() => swaps.length === 1 && prompt("turn") && view().stage === "after_draw" && match() && mine().every(c => !c.data.path));
  marks.turn = w.tick;
  assert.deepEqual(crossed, [[1]]);
  assert.deepEqual(swaps, [1]);
  assert.equal(traded.data.spot, "discards");
  assert(mine().every((c,i) => i === 1 ? !ids.includes(c.id) : c.id === ids[i]));
  assert.equal(mine()[0],card);
  console.log(JSON.stringify({ seats, entries, ledger: money(), ...JSON.parse(log()) }));
}, 90_000);
