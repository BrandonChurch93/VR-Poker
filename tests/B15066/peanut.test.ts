// Paid service and extraction as in B14895; wrist stroke from B15065
// (e67b954). Only the input poses know the intended target.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { cardOf } from "../../src/game/cards";
import type { GameEvent, HandStage } from "../../src/game/events";
import { paceSeconds } from "../../src/game/gaps";
import { dist } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { peanutsLeft } from "../../src/scenes/table/peanut";
import { gripPointOf, HAND } from "../../src/scenes/table/queries";
import { MEN_SOLIDS } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

// Input only. Begin from a settled grip. No world mutations; the table
// computes velocity from wrist history and reacts to finger opening.
import { config } from "../../src/core/config";
import type { HandInput, HandSide, Pose, Vec3 } from "../../src/core/world";
import { add, lerp3, scale, smooth, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { SIM } from "../../src/scenes/table/things";

function stroke(side: HandSide, wrist: Pose, heldCentre: Vec3,
    target: { x: number; z: number; r: number }) {
  const hz = config.clock.tickHz;
  const start: Vec3 = [side === "left" ? -.16 : .16, 1.05, .46];
  const t = .25, dx = target.x - start[0], dz = target.z - start[2];
  const fraction = 1 - (target.r - .02) / Math.hypot(dx,dz);
  const perTick: Vec3 = [dx*fraction/(t*hz), ((.90-start[1])/t + SIM.gravity*t/2)/hz, dz*fraction/(t*hz)];
  const zero = sub(start, sub(heldCentre, wrist.p));
  const swing = (u: number) => add(zero, scale(perTick, u));
  const closed: Vec3[] = [];
  for (let i = 1; i <= 54; i++) {
    const p = lerp3(wrist.p, swing(-4.5), smooth(i / 54));
    p[1] += .08 * Math.sin(Math.PI * i / 54);
    closed.push(p);
  }
  for (const u of [-4.5,-4.25,-3.75,-3,-2,-1,0]) closed.push(swing(u));
  const follow = [1,1.75,2.25,2.5].map(swing);
  // Feed with zero-based elapsed ticks, including after follow-through.
  // The closed samples retain the existing source grip, not a named hold.
  function feed(h: HandInput, elapsed: number) {
    const open = elapsed >= closed.length;
    const p = open ? follow[Math.min(elapsed-closed.length,follow.length-1)] : closed[elapsed];
    h.wrist = { p, q: wrist.q };
    if (open) { h.pinch = 0; h.curl = [0,0,0,0,0]; }
    h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
  }
  return { closed, follow, feed };
}

const seats = ["You","Sal","Vince","Donnie"] as const;
const deck = Array.from({length:52}, (_,i) => cardOf(i));
const choices: Record<string,string> = { ante:"a", turn:"ab", draw:"d", show:"s" };
const phases: HandStage[] = ["ante","deal","before_draw","draw","after_draw","showdown","pot"];
const hz = config.clock.tickHz, g = config.game;
const tap = (target: Extract<ScriptStep, {do:"tap_card"}>["target"]): ScriptStep =>
  ({do:"tap_card", hand:"right", target});
beforeAll(async () => { await readTheList(); });

for (const phase of phases) for (const target of MEN_SOLIDS) it(phase+" paid peanut to "+target.name, () => {
  const man = target.name, cue = "hands.peanut."+man.toLowerCase();
  const n = startNight({preset:"night.later",seed:1060,mode:"live",byHands:true,autoplay:false});
  const {engine} = n, w = engine.world, shop = n.set.shop, keys = pokerKeys();
  const planner = scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  const events: GameEvent[] = [], presses: [number,string][] = [];
  const stages: [number,HandStage][] = [];
  const replies: unknown[] = [];
  let pose: Pose | undefined, pinch = 0, play = false, asked = -1;
  let swing: ReturnType<typeof stroke> | undefined, swingStart = -1;
  let peakSpeed = 0, reach = 0, pickupReach = 0, dealPrompt = -1, spent = 0, ticks = 0;
  n.setSource({name:planner.name, at(tick, world) {
    const input = planner.at(tick,world), h = input.hands.right;
    if (input.presses.length || h.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("non-finger input at "+tick);
    if (pose) {
      h.wrist = pose;
      h.pinch = pinch;
      h.curl = [pinch,pinch,pinch,pinch,pinch];
      h.joints = jointsOf("right",pose,pinch,h.curl);
      if (swing) swing.feed(h,tick-swingStart);
      peakSpeed = Math.max(peakSpeed,dist(h.wrist.p,world.hands.right.wrist.p)*hz);
      if (swing) reach = Math.max(reach,dist(h.wrist.p,shoulderOf("right",config)));
      else pickupReach = Math.max(pickupReach,dist(h.wrist.p,shoulderOf("right",config)));
    }
    const {pending,stepNumber} = world.game;
    if (play && pending?.actor === "You" && asked !== stepNumber) {
      const press = [...(choices[pending.what] ?? "")].map(k => keys.press(world,k)).find(Boolean);
      if (press) { input.presses.push(press); asked = stepNumber; presses.push([tick,press]); }
    }
    return input;
  }});
  const byId = (id:string) => w.things.list.find(t => t.id === id)!;
  const ended = () => events.at(-1)?.kind === "hand_ended" || w.game.happenings.some(e=>e.kind==="hand_ended");
  function step(count=1) {
    for (let i=0; i<count; i++) {
      const tick = w.tick, pre = w.game.view;
      if (ended() || w.game.over || tick >= 16000) throw Error("hand boundary "+JSON.stringify({tick,stages,presses}));
      if (pre && stages.at(-1)?.[1] !== pre.stage) stages.push([tick,pre.stage]);
      if (w.game.pending?.what === "deal" && dealPrompt < 0) dealPrompt = tick;
      engine.step(1);
      if (w.hands.autoplay || !w.hands.right.tracked) throw Error("lost input "+tick);
      events.push(...w.game.happenings);
      for (const e of w.game.happenings) if (e.kind === "money_spent") spent += e.dollars;
      for (const r of w.shop.peanutReplies ?? []) replies.push({...r});
      const v = w.game.view!, money = seats.map(s=>v.seats[s].dollars);
      if (money.reduce((a,b)=>a+b,0)+v.potDollars+spent !== v.totalDollars ||
          v.totalDollars !== g.startMoney+3*g.menStartMoney || Math.min(...money,v.potDollars)<0)
        throw Error("ledger "+JSON.stringify({tick,money,pot:v.potDollars,spent,total:v.totalDollars}));
      const cards = cardsOf(w.things);
      if (cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
        const index = Number(c.data.index), face = deck[index];
        return !face || c.id!=="card."+index || face.rank!==c.data.rank || face.suit!==c.data.suit;
      })) throw Error("deck identity "+tick);
      ticks++;
    }
  }
  while (w.game.pending?.what!=="ante" || w.game.pending.actor!=="You") step();
  const opening = w.game.view!, buy = w.tick;
  planner.add([tap("open"),tap({category:"Buy it again"}),tap({item:"peanuts"}),tap("buy"),tap("back")]);
  while (!planner.idle() || !w.shop.bought.length || !byId(w.shop.bought[0].uid)?.asleep) step();
  expect(planner.skipped).toEqual([]);
  expect(w.shop.bought).toMatchObject([{item:"peanuts"}]);
  const bowl = byId(w.shop.bought[0].uid), served = w.tick-1;
  expect(bowl).toMatchObject({kind:"peanut_bowl",where:"table",data:{bought:bowl.id}});
  const full = config.shop.peanutsPerBowl;
  expect(peanutsLeft(bowl)).toBe(full);
  expect(spent).toBe(10);
  step(120);
  // Deal lasts only one input tick. Time the reach during the shuffle
  // using the ante take-to-impact interval, not a change to the game clock.
  const lead = 167; // 92 pickup + 61 stroke + 14 free flight for each man
  play = true;
  while (phase==="deal" ? dealPrompt<0 || w.tick-dealPrompt < Math.round(paceSeconds.shuffle*hz)-lead :
    w.game.view!.stage!==phase) step();
  play = false;
  const take = w.tick;
  pose = structuredClone(w.hands.right.wrist);
  const move = (to: Vec3,count:number) => {
    const {p,q} = pose!;
    for (let i=1;i<=count;i++) { pose={p:lerp3(p,to,i/count),q}; step(); }
  };
  const pick = add(sub(pose.p,gripPointOf(pose)),add(bowl.p,[0,.02,0]));
  move(add(pick,[0,.15,0]),40);
  move(pick,15);
  pinch = 1;
  step(22);
  expect(peanutsLeft(bowl)).toBe(full-1);
  const id = w.hands.right.holds!, nut = byId(id), grabbed = w.hands.more.right.grabbedAt;
  expect(nut).toMatchObject({kind:"peanut",owner:"You",heldBy:"right",data:{from:bowl.id}});
  const made = nut.data.madeAt;
  expect(made).toBeLessThanOrEqual(grabbed);
  expect(made).toBeGreaterThanOrEqual(take);
  // Lift clear, then draw the nut back to the player before the swing.
  // The bowl itself is farther away: report that reach separately.
  move(add(pick,[0,.09,0]),5);
  move([.20,1.015,.51],10);
  swingStart = w.tick;
  swing = stroke("right",w.hands.right.wrist,nut.p,target);
  step(swing.closed.length);
  expect([w.hands.right.holds,nut.heldBy]).toEqual([id,"right"]);
  const held:Vec3 = [...nut.p], release = w.tick, fromStage = w.game.view!.stage;
  const trace: unknown[] = [];
  let impact, wrist: Vec3 | undefined;
  for (let i=0;i<hz;i++) {
    const {stage,handNumber} = w.game.view!, tick = w.tick;
    step();
    if (!i) {
      wrist = [...w.hands.right.wrist.p];
      const more = w.hands.more.right;
      expect([w.hands.right.holds,more.lastHeld,more.letGoAt]).toEqual([null,id,release]);
    }
    const row = w.things.happened.find(r=>r.id===id && (r.what==="hit" || r.what==="landed"));
    if (row) { impact={...row,tick,stage,handNumber}; break; }
    if (byId(id)!==nut || nut.heldBy || nut.where!=="air" || nut.asleep || nut.data.path ||
        nut.p[1]<=config.seat.tableHeightM || w.hands.right.holds)
      throw Error("not in free flight "+JSON.stringify({tick,id,held,trace,p:nut.p,where:nut.where}));
    trace.push([tick,...nut.p,...nut.v]);
  }
  play = true;
  while (!ended()) step();
  const paid = events.filter(e=>e.kind==="money_spent");
  const pot = events.find(e=>e.kind==="pot_ended")!, push = events.find(e=>e.kind==="pot_pushed")!;
  const end = events.find(e=>e.kind==="hand_ended")!;
  const v = w.game.view!;
  const ledger = seats.every(s=>end.dollarsAfter[s] === opening.seats[s].dollars-(s==="You"?10:0)+
    (opening.seats[s].putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*g.stackValue);
  const cash = worthOf(potOf(w.things))===v.potStacks && seats.every(s=>worthOf(moneyOf(w.things,s))===v.seats[s].stacks);
  const heard = shop.heardByHands().filter(e=>e.by==="throw");
  const sent = shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.peanut."));
  const told = events.filter(e=>e.kind==="thing_done" && e.name.startsWith("hands.peanut."));
  console.log("B15066",JSON.stringify({phase,man,buy,served,paid,bowl:bowl.id,take,made,grabbed,id,release,
    pick,pickupReach,held,wrist,peakSpeed,reach,fromStage,trace,impact,lead:impact && impact.tick-take,heard,sent,told,replies,
    stages,dealPrompt,presses,pot,push,end,ledger,cash,ticks}));
  expect(held[2]).toBeGreaterThan(.35);
  expect(wrist![2]).toBeGreaterThan(.3);
  expect(peakSpeed).toBeLessThan(HAND.jumpSpeed);
  expect(reach).toBeLessThan(config.seat.reachM);
  expect(trace.length).toBeGreaterThanOrEqual(6);
  expect(impact).toMatchObject({what:"hit",on:man,stage:phase,handNumber:1,tick:release+trace.length});
  const hit = impact!.tick;
  expect(dist(held,impact!.at)).toBeGreaterThan(.45);
  expect(heard).toEqual([{tick:hit,by:"throw",what:"throw_peanut."+man}]);
  expect(sent).toMatchObject([{event:cue,man,raisedTick:hit,dispatchedTick:hit,givenTick:hit+1}]);
  expect(told).toMatchObject([{name:cue,man,happenedTick:hit,tick:hit+1,hand:1}]);
  expect(paid).toMatchObject([{what:"peanuts",dollars:10,to:"house",hand:1}]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e=>e.kind==="move_refused")).toEqual([]);
  expect([opening.handNumber,pot.hand,push.hand,end.hand]).toEqual([1,1,1,1]);
  expect(push.to).toEqual(pot.winners);
  expect([ledger,cash,end.tick>hit+1]).toEqual([true,true,true]);
},90000);
