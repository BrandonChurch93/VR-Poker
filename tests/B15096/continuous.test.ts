// §7. Acceptance for the remaining single facing run only. The controller
// motion comes from B15093; the prior reproduction is not invoked.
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
import { CRATE, SIDE_TABLE, SEATS, TABLE, insideReach } from "../../src/scenes/table/layout";
import { FLOOR } from "../../src/scenes/table/landing";
import { FAN_ID } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

const angle = (head: Pose, p: Vec3) => Math.acos(Math.max(-1,Math.min(1,
  dot(norm(sub(p,head.p)),rot(head.q,[0,0,-1]))))) * 180 / Math.PI;

it("a low rear slip returns from the boards while the player keeps looking at the row", async () => {
  const mode = "facing";
  await readTheList();
  const night = startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
  const {engine} = night, w = engine.world;
  const plan = scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  const lean = leaningHead(), base = stillInputs(0,config);
  let offset: Vec3 = [0,0,0], turn = 0, opened = false, measuring = false;
  let arm = 0, reach = 0, speed = 0, prior: Vec3 | undefined;
  const towards = qMul(qAxis([0,1,0],-0.5),qAxis([1,0,0],-0.31));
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
  let start = -1, jump = 0, margin = -Infinity, rowAngle = 0, peakTurn = 0;
  let firstStep = Infinity, managed = 0, eyeGap = Infinity, oldTarget = 0;
  let priorQ = card.q.slice();
  const samples: unknown[] = [];
  const radius = Math.hypot(...kindOf("card").size)/2;
  const summary = () => JSON.stringify({mode,slot,id:card.id,initial,exit,release,floor,start,home,jump,peakTurn,managed,firstStep,eyeGap,oldTarget,samples,
    margin,rowAngle,arm,reach,speed,states,events,breaches,current:ledger()});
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
        all.find(c=>c.id === card.id) !== card || card.owner !== "You" || card.data.slot !== slot ||
        new Set(all.map(c=>c.data.rank+":"+c.data.suit)).size !== 52 ||
        card.where === "man" || Object.values(w.men).some(m=>m.handback?.id === card.id) ||
        w.things.happened.some(e=>e.id === card.id && e.what === "came_back") ||
        w.hands.left.holds !== FAN_ID || mine.some(o=>o!==card && o.heldBy !== "left") ||
        w.things.cardThrows?.some(o=>o.id === card.id) ||
        w.hands.moves.some(m=>m.do !== "thing") || w.hands.reading.length ||
        w.game.happenings.some(e=>["move","move_refused","money_spent","cards_swapped"].includes(e.kind)))
      if (!breaches.length) breaches.push([t,ledger(),w.hands.moves,w.things.cardThrows,w.game.happenings]);
    for (const e of w.things.happened) if (e.id === card.id) events.push([t,e.what,e.on]);
    if (floor >= 0 && card.data.path && start < 0) {
      start = t;
      firstStep = dist(previous,p);
      const excess = (["Vince","Sal","Donnie"] as const).map(m => {
        const [x,z] = SEATS[m].at;
        return Math.hypot(previous[0]-x,previous[2]-z)-radius-config.seat.vinceStandingM*config.seat.heightsRelativeToVince[m];
      });
      margin = Math.min(...excess);
      events.push({start,previous,excess,way:card.data.goPts,n:card.data.goN});
    }
    if (floor >= 0) {
      jump = Math.max(jump,dist(previous,p));
      const d = Math.abs(priorQ.reduce((s,v,i)=>s+v*card.q[i],0));
      const degrees = 2*Math.acos(Math.min(1,d))*180/Math.PI;
      if (t===start) {
        events.push({settleDegrees:degrees});
        const settled = [card.data.goQx,card.data.goQy,card.data.goQz,card.data.goQw];
        assert(card.q.every((v,i)=>Math.abs(v-Number(settled[i]))<1e-12));
      }
      if (start>=0 && t>start) peakTurn = Math.max(peakTurn,degrees);
      if (p[1] < TABLE.feltY + radius && p[2] > TABLE.radius)
        for (const box of [CRATE,SIDE_TABLE,FLOOR.chairBuilt])
          assert(Math.hypot(Math.max(0,p[0]-box.x1,box.x0-p[0]),Math.max(0,p[2]-box.z1,box.z0-p[2]))>radius);
      if (card.data.path) managed++;
      for (const h of [engine.lastInputs!.head,w.hands.head]) {
        rowAngle = Math.max(rowAngle,angle(h,row));
        eyeGap = Math.min(eyeGap,dist(h.p,p));
        oldTarget = Math.max(oldTarget,angle(h,[0.497,0.94,0]));
      }
      if (t%4===0 || t===start || t===home) samples.push([t,...p]);
    }
    previous = [...p];
    priorQ = card.q.slice();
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
  assert(exit>0 && release>=exit && floor>=release && start>floor && home>start && margin>0,summary());
  assert(home-exit <= config.clock.tickHz * config.shop.returnSeconds,summary());
  assert(firstStep<0.000001 && jump<=0.050001 && managed===home-start && peakTurn<=25.001,summary());
  assert(eyeGap>0.18 && oldTarget<10 && rowAngle<35,summary());
  assert(card.asleep && card.data.spot==="row" && !card.heldBy && !card.data.path &&
    card.data.faceUp===false && card.data.goN===undefined && dist(card.p,row)<0.000001,summary());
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
  assert.equal(w.game.pending?.actor,"Vince");
  assert.equal(w.game.view!.potDollars,40);
  assert.equal(w.game.view!.seats.You.dollars,190);
},40000);
