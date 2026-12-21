// §7 physical activation, adapted from B15067's paid glass and B15054's paid-camera night.
// Synthetic finger traces, NOT a claim of anatomical reach. No world edits, named
// holds, injected use or man events. F decides wetness by held spill near a head,
// NOT by stream/face collision. The separate outflow and landing are logged.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dist, dot, lerp3, norm, qAxis, qConj, qMul, rot, scale, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { START_FILL } from "../../src/scenes/table/setup";
import { tiltThatHolds } from "../../src/scenes/table/glass";
import { isOpen, litresOf } from "../../src/scenes/table/pour";
import { shoulderOf } from "../../src/hands/sleeve";
import { gripPointOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { directionFor, alreadyAnswered } from "../../src/scenes/men/physicals";

beforeAll(async () => { await readTheList(); });
const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;
const stages = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"];
const item = "glass";
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };

it.each(stages.flatMap(stage => men.map(man => ({ stage, man }))))(
  "paid glass $man $stage", ({ stage, man }) => trial(item, stage, man));

function trial(item: "glass", stage: string, man: typeof men[number]) {
    const price = SHOP_ITEMS.find(i => i.id === item)!.price;
    const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, shop = night.set.shop;
    const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
    const keys = pokerKeys(), events: GameEvent[] = [];
    let side: HandSide = "right", asked = -1, ride = 0, play = false, angle = 0;
    let offset: Vec3 = [0,0,0], peakArm = 0, peakSpeed = 0, peakLean = 0;
    const home: Vec3 = [0,config.seat.eyeHeightM,config.seat.tableDiameterM / 2 + .3];
    let last: Vec3 | null = null;
    night.setSource({ name: hands.name, at(tick, world) {
      const input = hands.at(tick, world);
      if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
        throw Error("unexpected scripted command");
      if (ride) {
        const h = input.hands[side], head = world.men[man].headDrawn!.p;
        const to = norm([head[0]-home[0], 0, head[2]-home[2]]);
        const center = add(add(head,scale(to,-.32)),[0,.04,0]);
        const q = qMul(qAxis(cross([0,1,0],to), angle),h.wrist.q);
        const p = lerp3(h.wrist.p,sub(center,rot(q,offset)),ride);
        const shoulder = shoulderOf(side,config), delta = sub(p,shoulder);
        const lean = scale(norm(delta),Math.min(.45, Math.max(0,dist(p,shoulder)-.55)));
        peakLean = Math.max(peakLean,dist(lean,[0,0,0]));
        peakArm = Math.max(peakArm,dist(p,add(shoulder,lean)));
        if (last) peakSpeed = Math.max(peakSpeed,dist(p,last)*config.clock.tickHz);
        last = p;
        input.head.p = add(home,lean);
        const spare = input.hands[side === "left" ? "right" : "left"];
        spare.wrist.p = add(spare.wrist.p,lean);
        spare.joints = jointsOf(side === "left" ? "right" : "left", spare.wrist, spare.pinch, spare.curl);
        h.wrist = { p, q };
        h.joints = jointsOf(side,h.wrist,h.pinch,h.curl);
      }
      const { pending, stepNumber, view } = world.game;
      if (play && pending?.actor === "You" && asked !== stepNumber &&
          (view?.handNumber === 1 || pending.what === "ante")) {
        const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
        if (key) { input.presses.push(key); asked = stepNumber; }
      }
      return input;
    } });
    const balance = () => {
      const v = w.game.view!;
      expect(worthOf(potOf(w.things))).toBe(v.potStacks);
      for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
    };
    let observe: (() => void) | undefined;
    const starts: typeof w.talk.started = [];
    const marks: {tick:number;wet:(number|null)[]}[]=[];
    let previous = "";
    const step = () => {
      engine.step(1);
      for(const l of w.talk.started) if(l.setOffTick!=null) starts.push({...l});
      const wet = men.map(m=>w.shop.marks[m]?.wetUntil??null);
      if(JSON.stringify(wet)!==previous){marks.push({tick:w.tick-1,wet});previous=JSON.stringify(wet);}
      if (observe) observe();
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "hand_ended") balance();
        events.push(e);
      }
    };
    const wait = (done: () => boolean) => {
      for (let i = 0; i < 20000 && !done() && !w.game.over; i++) step();
      expect(done(), JSON.stringify([w.tick, w.game.pending, w.game.view?.stage])).toBe(true);
    };
    const act = (...inputs: ScriptStep[]) => {
      hands.add(inputs);
      wait(() => hands.idle());
      expect(hands.skipped).toEqual([]);
    };
    const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
      ({ do: "tap_card", hand: "right", target });
    wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    const opening = w.game.view!;
    const original = () => w.things.list.filter(t=>!t.data.bought && (t.kind==="glass" || t.kind==="whiskey_bottle"))
      .map(t=>({id:t.id,fill:t.data.fill,neck:t.data.neck??0}));
    const initial=original();
    act(tap("open"), tap({ category: "Buy it again" }), tap({ item }), tap("buy"), tap("back"));
    wait(() => w.shop.bought.length === 1);
    const { uid } = w.shop.bought[0];
    expect(w.shop.bought[0].item).toBe(item);
    const glass = w.things.list.find(t => t.id === uid)!;
    wait(() => glass.asleep && glass.where === "table");
    const served = w.tick, servedFill=glass.data.fill, servedStock=original();
    console.log("served",JSON.stringify({stage,man,uid,served,servedFill,initial,servedStock}));
    expect(glass).toMatchObject({kind:item, data:{bought:uid,fill:START_FILL.glass}});
    expect(isOpen(glass)).toBe(true);
    side = glass.p[0] < 0 ? "left" : "right";
    let closest = Infinity, pickup = {}, grip = -1;
    observe = () => {
      const h = w.hands[side], at = gripPointOf(h.wrist), d = dist(at,glass.p);
      if (d < closest && !h.holds) {
        closest = d;
        const facing = rot(h.wrist.q,[0,0,-1]);
        const degrees = Math.acos(Math.min(1,Math.max(-1,dot(facing,norm(sub(glass.p,h.wrist.p))))))*180/Math.PI;
        const near = w.things.list.filter(t=>t.where==="table").map(t=>({id:t.id,d:dist(at,t.p)})).sort((a,b)=>a.d-b.d)[0];
        pickup = {tick:w.tick-1,gripToGlassM:d, degrees, near};
      }
      if (h.holds && grip < 0) {
        grip = w.tick-1;
        console.log("grip",JSON.stringify({stage,man,uid,side,served,grip,picked:h.holds,pickup}));
      }
    };
    act({do:"take",hand:side,thing:uid},{do:"wait",seconds:.5});
    console.log("take",JSON.stringify({stage,man,uid,side,served,grip,pickup,holds:w.hands[side].holds,fill:glass.data.fill}));
    expect(w.hands[side].holds).toBe(uid);
    const wrist = w.hands[side].wrist;
    offset = rot(qConj(wrist.q),sub(glass.p,wrist.p));
    const stamp = w.hands.more[side].grabbedAt;
    let firstFlow = -1, firstSpill = -1, flowTicks = 0, minD = Infinity;
    const spills: number[] = [];
    const grounds = new Set<unknown>();
    observe = () => {
      if (w.hands[side].holds!==uid || w.hands.more[side].grabbedAt!==stamp || glass.heldBy!==side)
        throw Error(JSON.stringify({lost:w.tick,uid,held:w.hands[side].holds}));
      if (w.things.happened.some(e=>e.what==="spill" && e.id===uid && e.speed>0)) {
        if(firstSpill<0) firstSpill=w.tick-1;
        spills.push(w.tick-1);
        minD=Math.min(minD,dist(glass.p,w.men[man].headDrawn!.p));
      }
      if (glass.data.pourTick===w.tick-1) { if (firstFlow<0) firstFlow=w.tick-1; flowTicks++; if(glass.data.wetTick===w.tick-1) grounds.add(glass.data.wetOn); }
    };
    for (let i=1;i<=60;i++) { ride=i/60; step(); }
    // A half glass can lean to just below its physical threshold without spilling.
    // Pre-position before advancing the game: deal lasts only one input tick.
    const tip=(i:number)=>{ angle=i*Math.PI/120; step(); };
    const ready=Math.floor(tiltThatHolds(glass,START_FILL.glass)*120/Math.PI);
    for(let i=1;i<=ready;i++) tip(i);
    play=true;
    wait(()=>w.game.view?.stage===stage && w.game.view.handNumber===1);
    expect(w.hands[side]).toMatchObject({holds:uid,tracked:true,gripBlend:1});
    const trigger=w.tick, before=glass.data.fill, d=dist(glass.p,w.men[man].headDrawn!.p);
    const dry = men.map(m=>w.shop.marks[m].wetUntil);
    const triggerStock=original();
    play=false;
    tip(ready+1);
    const hitFill=glass.data.fill,hitWet=glass.data.wetOn,hitLitres=glass.data.wetL;
    const wet = men.map(m=>w.shop.marks[m].wetUntil);
    for(let i=ready+2;i<=60;i++) tip(i);
    for(let i=59;i>=0;i--) tip(i);
    play=true;
    const after=Number(glass.data.fill), lostL=(Number(before)-after)*litresOf(glass.kind)-Number(glass.data.neck??0);
    const receipt={item,stage,man,price,uid,served,side,grip,trigger,d,firstSpill,firstFlow,flowTicks,minD,
      initial,servedStock,servedFill,triggerStock,ready,hitFill,hitWet,hitLitres,grounds:[...grounds],before,after,lostL,wetOn:glass.data.wetOn,dry,wet,peakArm,peakLean,peakSpeed};
    console.log("pour",JSON.stringify(receipt));
    for(let i=59;i>=0;i--){ ride=i/60; step(); }
    observe=undefined;
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: item, to: "house", dollars: price }]);
    const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(end.tick).toBeGreaterThan(trigger);
    expect(events.filter(e => e.kind === "deal_done").map(e => e.tick)).toEqual([expect.any(Number), expect.any(Number)]);
    const cards = cardsOf(w.things);
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map(c => c.id)).size).toBe(52);
    for (const s of seats) {
      const start = opening.seats[s];
      expect(end.dollarsAfter[s]).toBe(start.dollars - (s === "You" ? price : 0) +
        (start.putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
      expect(cards.filter(c => c.owner === s).map(c => c.id).sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
    }
    balance();
    const event="hands.drink."+man.toLowerCase();
    const dispatch=shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.drink."));
    const direction=directionFor(event);
    const answer=direction ? alreadyAnswered(w.men[man],direction,trigger) : null;
    const sounds=w.sound.events.filter(e=>e.id==="liquid.poured").map(e=>[e.tick,e.source]);
    const reply=starts.filter(l=>l.momentId===dispatch[0]?.moment && l.setOffTick===trigger)
      .map(({speaker,lineId,startTick,what,notLoaded})=>({speaker,lineId,startTick,what,notLoaded}));
    console.log("settled",JSON.stringify({...receipt,dispatch,answer,sounds,reply,marks,nextStock:original(),pot:pot.potDollars,winner:pot.winners,end:end.tick,next:w.tick}));
    expect(before).toBe(START_FILL.glass);
    expect(Number(hitFill)).toBeLessThan(Number(before));
    expect(firstSpill).toBe(trigger);
    expect(firstFlow).toBe(trigger);
    expect(lostL).toBeGreaterThan(0);
    expect(spills.length).toBeGreaterThan(0);
    expect(dry).toEqual([null,null,null]);
    expect(wet).toEqual(men.map(m=>m===man ? trigger+Math.round(config.shop.dryOffSeconds*config.clock.tickHz) : null));
    expect(dispatch).toMatchObject([{event,man,raisedTick:trigger,dispatchedTick:trigger,givenTick:trigger+1}]);
    expect(events.filter(e=>e.kind==="thing_done" && e.name===event)).toMatchObject([{man,happenedTick:trigger,tick:trigger+1}]);
    expect(sounds).toEqual([[trigger,man]]);
    if(direction) expect(answer).toBe(true);
    console.log("pass",JSON.stringify({item,stage,man,trigger,end:end.tick,next:w.tick}));
}
