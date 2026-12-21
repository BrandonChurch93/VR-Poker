// B15110: controller purchase and mid-air pull adapted from loose-cracker/flight.
// B15066 ballistic stroke and card/cash observer, B15082 actor observation.
// Supply only headset/controller poses and poker shortcuts. Never light the string.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";


import { cardOf } from "../../src/game/cards";
import type { GameEvent, HandStage } from "../../src/game/events";
import { paceSeconds } from "../../src/game/gaps";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { MEN_SOLIDS } from "../../src/scenes/table/things";


import { HAND as LIMIT } from "../../src/scenes/table/queries";
import { smooth } from "../../src/hands/math";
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

  return {closed,follow};
}

const seats = ["You","Sal","Vince","Donnie"] as const;
const deck = Array.from({length:52}, (_,i) => cardOf(i));
const choices: Record<string,string> = { ante:"a", turn:"ab", draw:"d", show:"s" };
const phases: HandStage[] = ["ante","deal","before_draw","draw","after_draw","showdown","pot"];
const hz = config.clock.tickHz, game = config.game;

beforeAll(async () => { await readTheList(); });
for (const phase of phases) for (const target of MEN_SOLIDS) it(phase+" single "+target.name, () => {
  const man = target.name, cue = "use.firecrackers.single."+man.toLowerCase();
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);

  const shop = night.set.shop, keys = pokerKeys();
  const events: GameEvent[] = [], presses: [number,string][] = [], stages: [number,HandStage][] = [];
  const made: string[] = [], gone: string[] = [];
  let action: {event:string;name:string;since:number}|undefined;
  let play=false, asked=-1, dealPrompt=-1, spent=0, ticks=0, swingStart=-1;
  let fixed=0, bent=0, swingReach=0, peakSpeed=0, maxLean=0, heldTicks=0;
  night.setSource({name:xr.name,at(tick,world) {
    const input = xr.at(tick,world);
    if (input.presses.length || input.hands.right.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("non-controller input "+tick);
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
      maxLean=Math.max(maxLean,dist(lean,[0,0,0]));
      for (const hand of ["left","right"] as const) {
        const p=w.hands[hand].wrist.p, seat=shoulderOf(hand,config);
        fixed=Math.max(fixed,dist(p,seat));
        bent=Math.max(bent,dist(p,add(seat,lean)));
        if (hand==="left" && swingStart>=0) swingReach=Math.max(swingReach,dist(p,add(seat,lean)));
      }
      if(!w.hands.left.tracked || w.shop.lighterLit) throw Error("tracking or lighter "+tick);
      for(const m of w.shop.made) made.push(m.id);
      gone.push(...w.shop.gone);
      if(made.length && w.hands.left.holds===made[0]) heldTicks++;
      const actor=w.men[man], gesture=actor.gesture;
      if(actor.args.includes(cue)) action??={event:cue,name:actor.action,since:actor.actionSince};
      if(gesture?.event===cue && gesture.since!=null) action??={event:cue,name:gesture.id,since:gesture.since};
      if (w.hands.autoplay || !w.hands.right.tracked) throw Error("lost input "+tick);
      events.push(...w.game.happenings);
      for (const e of w.game.happenings) if (e.kind === "money_spent") spent += e.dollars;

      const v = w.game.view!, money = seats.map(s=>v.seats[s].dollars);
      if (money.reduce((a,b)=>a+b,0)+v.potDollars+spent !== v.totalDollars ||
          v.totalDollars !== game.startMoney+3*game.menStartMoney || Math.min(...money,v.potDollars)<0)
        throw Error("ledger "+JSON.stringify({tick,money,pot:v.potDollars,spent,total:v.totalDollars}));
      const cards = cardsOf(w.things);
      if (cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
        const index = Number(c.data.index), face = deck[index];
        return !face || c.id!=="card."+index || face.rank!==c.data.rank || face.suit!==c.data.suit;
      })) throw Error("deck identity "+tick);
      ticks++;
    }
  }

  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      peakSpeed=Math.max(peakSpeed,dist(wrist[s].p,w.hands[s].wrist.p)*hz);
      step(1);
    }
  };

  while (w.game.pending?.what!=="ante" || w.game.pending.actor!=="You") step();
  const opening = w.game.view!, buy = w.tick;

  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Bad ideas", "firecrackers", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
    move(side, at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching).toBe(true);
    move(side, at(0.055), 8);
  }
  const delivery = () => w.things.list.find(t => t.kind === "firecrackers" && t.id.startsWith("bought"));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) step();
  expect(w.shop.bought.map(b => b.item)).toEqual(["firecrackers"]);
  expect(delivery()?.asleep).toBe(true);

  const string = delivery()!, served=w.tick-1;
  expect(spent).toBe(20);
  const pose = (s: HandSide, id: string) => graspPose(s, config, tablePort.shape(w, id)!);
  const g = pose(side, string.id), shoulder = shoulderOf(side, config);
  const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
  move(side, { ...g, p: add(g.p, [0, 0.1, 0]) }, 45, body);
  move(side, g, 12);
  step(5);
  squeeze.right = 1;
  step(24);
  move(side, { ...g, p: [0.12, 1.17, 0.4] }, 35, [0, 0, -0.22]);
  step(8);
  const pull = () => {
    expect(w.hands.right.holds).toBe(string.id);
    expect(w.hands.right.gripBlend).toBe(1);
    expect(w.shop.lighterLit).not.toBe(true);
    const count = made.length;
    trigger.right = 1;
    step(2);
    trigger.right = 0;
    expect(made).toHaveLength(count + 1);
    const t = w.things.list.find(t => t.id === made[count])!;
    expect(t).toMatchObject({ kind: "firecracker", where: "air", data: { made: t.id, from: string.id } });
    return t;
  };
  const pullTick=w.tick, a = pull(), catchPose = pose("left", a.id);
  move("left", { ...catchPose, p: add(catchPose.p, [0, -0.11, 0]) }, 8);
  expect(a.where).toBe("air");
  expect(a.v[1]).toBeLessThan(0);
  trigger.left = 1;
  step(2);
  expect(w.hands.left.holds).toBe(a.id);
  step(16);

  const id=a.id, grabbed=w.hands.more.left.grabbedAt;
  move("right", { ...g, p: [0.39, 1.08, 0.44] }, 18);
  move("left", { ...catchPose, p: [-0.08, 1.03, 0.62] }, 24);
  step(6);
  const lead=75;
  play = true;
  while (phase==="deal" ? dealPrompt<0 || w.tick-dealPrompt < Math.round(paceSeconds.shuffle*hz)-lead :
    w.game.view!.stage!==phase) step();
  play = false;

  expect(w.hands.left.holds).toBe(id);
  swingStart=w.tick;
  const swing=stroke("left",w.hands.left.wrist,a.p,target);
  for(const p of swing.closed) move("left",{p,q:catchPose.q},1);
  expect([w.hands.left.holds,a.heldBy]).toEqual([id,"left"]);
  const held:Vec3=[...a.p], release=w.tick, fromStage=w.game.view!.stage;
  trigger.left=0;
  const trace: unknown[] = [];
  let impact, releasePose: Vec3 | undefined;
  for (let i=0;i<hz;i++) {
    const {stage,handNumber} = w.game.view!, tick = w.tick;
    move("left",{p:swing.follow[Math.min(i,swing.follow.length-1)],q:catchPose.q},1);
    if (!i) {
      releasePose = [...w.hands.left.wrist.p];
      const more = w.hands.more.left;
      expect([w.hands.left.holds,more.lastHeld,more.letGoAt]).toEqual([null,id,release]);
    }
    const row = w.things.happened.find(r=>r.id===id && (r.what==="hit" || r.what==="landed"));
    if (row) { impact={...row,tick,stage,handNumber}; break; }
    if (byId(id)!==a || a.heldBy || a.where!=="air" || a.asleep || a.data.path ||
        a.p[1]<=config.seat.tableHeightM || w.hands.left.holds)
      throw Error("not in free flight "+JSON.stringify({tick,id,held,trace,p:a.p,where:a.where}));
    trace.push([tick,...a.p,...a.v]);
  }
  play = true;
  while (!ended()) step();
  const paid = events.filter(e=>e.kind==="money_spent");
  const pot = events.find(e=>e.kind==="pot_ended")!, push = events.find(e=>e.kind==="pot_pushed")!;
  const end = events.find(e=>e.kind==="hand_ended")!;
  const v = w.game.view!;
  const ledger = seats.every(s=>end.dollarsAfter[s] === opening.seats[s].dollars-(s==="You"?20:0)+
    (opening.seats[s].putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*game.stackValue);
  const cash = worthOf(potOf(w.things))===v.potStacks && seats.every(s=>worthOf(moneyOf(w.things,s))===v.seats[s].stacks);

  // SoundSlice.events is the whole night's log, not a per-tick batch.
  const bangs=w.sound.events.filter(e=>e.id==="crackers.single");
  const heard=shop.heardByHands().filter(e=>e.by==="throw");
  const sent=shop.dispatchedEvents().filter(e=>e.event.startsWith("use.firecrackers."));
  const told=events.filter(e=>e.kind==="thing_done" && e.name.startsWith("use.firecrackers."));
  console.log("B15110",JSON.stringify({phase,man,buy,served,paid,pack:string.id,pullTick,made,grabbed,id,
    heldTicks,swingStart,release,held,releasePose,peakSpeed,fixed,bent,swingReach,maxLean,fromStage,trace,impact,
    lead:impact && impact.tick-swingStart,heard,sent,told,action,gone,bangs,stages,dealPrompt,presses,pot,push,end,ledger,cash,ticks}));
  expect(peakSpeed).toBeLessThan(LIMIT.jumpSpeed);
  expect(swingReach).toBeLessThan(config.seat.reachM);
  expect(made).toEqual([id]);
  expect(gone).toEqual([id]);
  expect(a.where).toBe("away");
  expect(w.hands.right.holds).toBe(string.id);
  expect(bangs).toMatchObject([{tick:impact?.tick,source:man,action:"play"}]);
  expect(heldTicks).toBeGreaterThan(60);
  expect(trace.length).toBeGreaterThanOrEqual(6);
  expect(impact).toMatchObject({what:"hit",on:man,stage:phase,handNumber:1,tick:release+trace.length});
  const hit = impact!.tick;
  expect(dist(held,impact!.at)).toBeGreaterThan(.45);
  expect(heard).toEqual([{tick:hit,by:"throw",what:"firecrackers.throw_single"}]);
  expect(sent).toMatchObject([{event:cue,man,raisedTick:hit,dispatchedTick:hit,givenTick:hit+1}]);
  expect(told).toMatchObject([{name:cue,man,happenedTick:hit,tick:hit+1,hand:1}]);
  expect(paid).toMatchObject([{what:"firecrackers",dollars:20,to:"house",hand:1}]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e=>e.kind==="move_refused")).toEqual([]);
  expect([opening.handNumber,pot.hand,push.hand,end.hand]).toEqual([1,1,1,1]);
  expect(push.to).toEqual(pot.winners);
  expect([ledger,cash,end.tick>hit+1]).toEqual([true,true,true]);

  expect(action).toMatchObject({event:cue});
  expect(action!.since).toBeGreaterThanOrEqual(hit);
},90000);
