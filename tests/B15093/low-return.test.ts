// §7. A single card slips backward out of a low right pinch. Same grip motion
// in both samples, with only the head rotation changed. No world writes.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, dot, lerp3, norm, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf, handOf, rowCardPose } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { SEATS, TABLE, insideReach } from "../../src/scenes/table/layout";
import { FAN_ID } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

const angle = (head: Pose, p: Vec3) => Math.acos(Math.max(-1,Math.min(1,
  dot(norm(sub(p,head.p)),rot(head.q,[0,0,-1]))))) * 180 / Math.PI;

for (const mode of ["facing","away"] as const) it("low right slip: "+mode, async () => {
  await readTheList();
  const night = startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
  const {engine} = night, w = engine.world;
  const plan = scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  const lean = leaningHead(), base = stillInputs(0,config);
  let offset: Vec3 = [0,0,0], turn = 0, opened = false, measuring = false;
  let arm = 0, reach = 0, speed = 0, prior: Vec3 | undefined;
  const towards = qMul(qAxis([0,1,0],mode === "facing" ? -0.5 : 1.53),qAxis([1,0,0],-0.31));
  const source = headsetSource((tick,world) => {
    const a = plan.at(tick,world), right = a.hands.right;
    right.wrist.p = add(right.wrist.p,offset);
    const head = lean(a);
    head.q = qSlerp(head.q,towards,turn);
    if (measuring) {
      const shift = sub(head.p,base.head.p);
      reach = Math.max(reach,dist(head.p,base.head.p));
      for (const side of ["left","right"] as const)
        arm = Math.max(arm,dist(a.hands[side].wrist.p,add(shoulderOf(side),shift)));
      if (prior) speed = Math.max(speed,dist(prior,right.wrist.p)*config.clock.tickHz);
      prior = [...right.wrist.p];
    }
    const l = emulatedController(a.hands.left), r = emulatedController(right);
    if (opened) r.trigger = r.squeeze = 0;
    return {head,left:{...l,joints:null},right:{...r,joints:null}};
  },base);
  night.setSource(source);
  let observe: (()=>void) | undefined;
  const step = () => {
    engine.step(1);
    assert(!w.hands.autoplay && !w.hands.presses.length && !engine.lastInputs!.presses.length);
    assert.deepEqual(source.kinds(),{left:"controller",right:"controller"});
    observe?.();
  };
  const wait = (done:()=>boolean,n=4800) => {
    while (!done() && n-- > 0) step();
    assert(done(),JSON.stringify([w.tick,w.game.pending,plan.skipped,w.hands.left.holds,w.hands.right.holds]));
  };
  const play = (...steps: ScriptStep[]) => {
    plan.add(steps); step(); wait(()=>plan.idle()); assert.deepEqual(plan.skipped,[]);
  };
  const prompt = (what:string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  wait(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  wait(()=>prompt("turn"));
  play({do:"take",hand:"left",thing:FAN_ID},{do:"look",hand:"left"});
  const slot = 3, mine = handOf(w.things,"You"), card = mine[slot], row = rowCardPose("You",slot,false).p;
  play({do:"pull",hand:"right",card:slot});
  assert(card.heldBy === "right" && w.hands.right.holds === card.id);
  const ledger = () => JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view!.stage,
    w.game.view!.totalDollars,w.game.view!.potDollars,Object.values(w.game.view!.seats).map(s=>s.dollars),
    w.game.view!.seats.You.cards,handOf(w.things,"You").map(t=>t.id)]);
  const initial = ledger();
  const states: unknown[] = [], events: unknown[] = [], breaches: unknown[] = [];
  let phase = "", previous: Vec3 = [...card.p], exit = -1, release = -1, floor = -1, home = -1;
  let transfer = -1, jump = 0, margin = -Infinity, appear = 180, rowAngle = 180;
  const radius = Math.hypot(...kindOf("card").size)/2;
  const summary = () => JSON.stringify({mode,slot,id:card.id,initial,exit,release,floor,transfer,home,jump,
    margin,appear,rowAngle,arm,reach,speed,states,events,breaches,current:ledger()});
  observe = () => {
    const t = w.tick-1, p = card.p;
    if (exit < 0 && (Math.hypot(p[0],p[2]) > TABLE.radius || !insideReach([p[0],p[2]]))) exit = t;
    if (release < 0 && !card.heldBy) release = t;
    if (floor < 0 && card.where === "floor") floor = t;
    const next = [card.where,card.data.path,card.heldBy,card.asleep].join(":");
    if (next !== phase) {
      states.push([t,next,p.slice(),card.v.slice(),w.hands.right.wrist.p.slice()]);
      phase = next;
    }
    if (home < 0 && release >= 0 && card.where === "table" && !card.data.path && card.asleep && dist(row,p) < 0.001) home=t;
    const all = cardsOf(w.things);
    if (ledger() !== initial || all.length !== 52 || new Set(all.map(c=>c.id)).size !== 52 ||
        all.find(c=>c.id === card.id) !== card || card.owner !== "You" ||
        w.hands.left.holds !== FAN_ID || mine.some(o=>o!==card && o.heldBy !== "left") ||
        w.things.cardThrows?.some(o=>o.id === card.id) ||
        w.hands.moves.some(m=>m.do !== "thing") || w.hands.reading.length ||
        w.game.happenings.some(e=>["move","move_refused","money_spent","cards_swapped"].includes(e.kind)))
      if (!breaches.length) breaches.push([t,ledger(),w.hands.moves,w.things.cardThrows,w.game.happenings]);
    for (const e of w.things.happened) if (e.id === card.id) {
      if (e.what !== "came_back") { events.push([t,e.what,e.on]); continue; }
      transfer=t;
      const excess = (["Vince","Sal","Donnie"] as const).map(m => {
        const [x,z] = SEATS[m].at;
        return Math.hypot(e.at[0]-x,e.at[2]-z) - radius - config.seat.vinceStandingM*config.seat.heightsRelativeToVince[m];
      });
      margin = Math.min(...excess);
      jump = dist(previous,p);
      const views = [engine.lastInputs!.head,w.hands.head].map(h => [angle(h,e.at),angle(h,p),angle(h,row)]);
      appear = Math.max(...views.map(v=>v[1]));
      rowAngle = Math.max(...views.map(v=>v[2]));
      events.push({t,on:e.on,previous,at:e.at,assigned:p.slice(),excess,views});
    }
    previous = [...p];
  };
  const move = (to:Vec3,n:number) => {
    const start = offset;
    for(let i=1;i<=n;i++){offset=lerp3(start,to,i/n);step();}
  };
  const carry = (to:Vec3,n:number) => move(add(offset,sub(to,card.p)),n);
  measuring=true;
  for(let i=1;i<=42;i++){turn=i/42;step();}
  carry([0.26,0.955,0.76],25);
  carry([0.26,0.815,0.915],12);
  carry([0.26,0.815,1.215],8);
  console.log("opening",w.tick,card.p,w.hands.right.wrist.p);
  assert.equal(card.heldBy,"right");
  opened=true;
  move(add(offset,[0,0,0.0375]),1);
  move(add(offset,[0,0.19,-0.14]),16);
  move([0,0,0],32);
  for (let i=0;i<240 && home<0;i++) step();
  console.log("trace",summary());
  assert(release>0 && floor>=release && transfer>floor && home>transfer && margin>0,summary());
  assert.equal(breaches.length,0,summary());
  assert(arm<=REACH.stretchM+1e-6 && reach<=REACH.leanMostM+1e-6 && speed<3.3);
  observe=undefined;
  measuring=false;
  for(let i=41;i>=0;i--){turn=i/42;step();}
  play({do:"drop",hand:"right"},{do:"rest",hand:"right"});
  opened=false;
  play({do:"knock",hand:"right"},{do:"rest",hand:"right"});
  wait(()=> !prompt("turn"),900);
  console.log("advanced",w.tick,w.game.pending,w.game.view!.potDollars,w.game.view!.seats.You.dollars);
  // A seat farther than a whole standing body cannot honestly take the card.
  assert(!(margin>0 && jump>0.06 && appear<30),"visible unreachable assignment: "+summary());
},40000);
