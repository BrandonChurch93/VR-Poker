// B15109: right controller purchase, left controller flight, poker keys only.
// Input acquisition adapted from B14857; settlement invariants from B15087.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { FLIGHT_SECONDS } from "../../src/shop/hears";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";


import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
beforeAll(async () => { await readTheList(); });
const men = ["Sal", "Donnie", "Vince"] as const;
const seats = [...men, "You"] as const;
const stages = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"];
const item = "darts";
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };

it.each(stages.flatMap(stage => men.map(man => ({ stage, man }))))(
  "paid darts $man $stage", ({ stage, man }) => trial(item, stage, man));

function trial(item: "darts", stage: string, man: typeof men[number]) {
    const price = SHOP_ITEMS.find(i => i.id === item)!.price;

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

  const shop=night.set.shop, keys=pokerKeys(), events: GameEvent[]=[];
  let asked=-1, advancing=false;
  night.setSource({name:xr.name,at(tick,world){
    const input=xr.at(tick,world);
    const {pending,stepNumber,view}=world.game;
    if(advancing && pending?.actor==="You" && asked!==stepNumber && (view?.handNumber===1||pending.what==="ante")){
      const key=[...(choices[pending.what]??"")].map(k=>keys.press(world,k)).find(Boolean);
      if(key){input.presses.push(key);asked=stepNumber;}
    }
    return input;
  }});
    const balance = () => {
      const v = w.game.view!;
      expect(worthOf(potOf(w.things))).toBe(v.potStacks);
      for (const s of seats) expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
    };

  const starts:typeof w.talk.started=[], phases:[number,string][]=[];
  const catches=new Map<string,unknown>();
  const arms={card:0,pick:0,throw:0};
  let zone:keyof typeof arms="card",maxLean=0;
  const contacts: (ThingHappening & { tick: number })[] = [];
  const receipts: unknown[] = [], changes: unknown[] = [];
  let last: string | null = null, peakStep = 0, extent = 0, peakHead = 0, tracking = true, measure = false;
  const hz = config.clock.tickHz, shoulder = shoulderOf("left", config);
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);

      for(const l of w.talk.started) if(l.setOffTick!=null) starts.push({...l});
      for(const e of w.game.happenings){
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
        if(e.kind==="hand_ended") balance();
        events.push(e);
      }
      const phase=w.game.view?.stage;
      if(phase && phases.at(-1)?.[1]!==phase) phases.push([w.tick,phase]);
      const s=zone==="card"?"right":"left";
      arms[zone]=Math.max(arms[zone],dist(wrist[s].p,add(lean,shoulderOf(s,config))));
      maxLean=Math.max(maxLean,Math.hypot(...lean));
      for(const d of w.shop.dartHeld??[]) if(!catches.has(d.id)) catches.set(d.id,{tick,...d});
      for (const h of w.things.happened) if (h.id.startsWith("bought.") && h.speed > 0) contacts.push({ ...h, tick });
      for (const s of w.shop.spends) receipts.push([s.what, s.stacks, s.to]);
      const h = w.hands.left;
      if (last !== h.holds) { last = h.holds; changes.push([tick, last]); }
      if (measure) {
        tracking &&= h.tracked && !w.hands.more.left.recovering;
        extent = Math.max(extent,dist(add(shoulder, lean),wrist.left.p));
      }
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      const old = wrist.left.p, prev = lean;
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      if (measure) {
        peakStep = Math.max(peakStep,dist(old,wrist.left.p));
        peakHead = Math.max(peakHead,dist(prev,lean));
      }
      step(1);
    }
  };

  const wait=(done:()=>boolean)=>{
    for(let i=0;i<15000&&!done()&&!w.game.over;i++)step(1);
    expect(done(),JSON.stringify([w.tick,w.game.pending,phases])).toBe(true);
  };
  wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
  const opening=w.game.view!;
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Fun and games", "darts", "buy", "back"]) {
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
  const darts = () => w.things.list.filter(t => t.kind === "dart" && t.data.bought === "bought.1");
  for (let i = 0; i < 2400 && !(darts().length === 3 && darts().every(t => t.asleep)); i++) step(1);
  expect(receipts).toEqual([["darts",2,"house"]]);
  expect(darts().map(t => [t.asleep,t.owner])).toEqual(Array(3).fill([true,"You"]));
  move("right",restPose("right",config),40);
  const served=w.tick; zone="pick";
  const pose = (id: string) => graspPose("left", config, tablePort.shape(w,id)!);
  const leanTo = (p: Vec3) => scale(norm(sub(p,shoulder)),Math.max(0,dist(p,shoulder)-0.49));
  const order = darts().sort((a,b) => a.p[0] - b.p[0]);
  const g = pose(order[0]!.id);
  move("left",{ ...g,p:add(g.p,[0,0.08,0]) },48,leanTo(g.p));
  move("left",g,12); step(5);
  trigger.left = 1; step(20);
  const a = darts().find(t => t.id === w.hands.left.holds);
  expect(a, JSON.stringify({changes, order:order.map(t=>[t.id,t.p]), g})).toBeDefined();
  const id = a!.id;
  const start: Pose = { q:g.q,p:[-0.08,1.03,0.62] };
  move("left",start,36,[0,0,-0.22]); step(6);
  expect(w.hands.left.holds).toBe(id);
  expect(w.hands.left.gripBlend).toBe(1);

  const ready=w.tick;
  advancing=true;
  // Deal has a one-step stage. Start winding up three ticks before it.
  // All three before_draw trials entered deal on tick 1650. Verify on release.
  if(stage==="deal") step(1650-ready-3);
  else wait(()=>w.game.view?.stage===stage && w.game.view.handNumber===1);
  zone="throw"; measure=true;
  const aim=w.men[man].headDrawn!.p, initial=[...a!.p];
  const duration=.36;
  const v0=scale(add(sub(aim,a!.p),[0,4.905*duration*duration,0]),1/(duration+3/hz));
  const delta=scale(v0,1/hz);
  move("left",{...start,p:add(start.p,scale(delta,3))},3);
  const launch=w.tick, releaseStage=w.game.view!.stage;
  expect(w.hands.left).toMatchObject({holds:id,tracked:true,gripBlend:1});
  trigger.left=0;
  move("left",{...start,p:add(start.p,scale(delta,4))},1);
  const v=[...a!.v],from=[...a!.p];
  expect(w.hands.more.left).toMatchObject({lastHeld:id,letGoAt:launch});
  expect(a!.where).toBe("air");
  move("left",start,16);
  measure=false;
  const receipt={item,stage,man,price,served,receipts,id,ready,launch,releaseStage,aim,initial,from,v,changes,extent,peakStep,peakHead,tracking,arms,maxLean};
  console.log("launch",JSON.stringify(receipt));
    wait(() => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You" && w.game.pending.what === "turn" &&
      cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
    expect(shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ what: item, to: "house", dollars: price }]);
    const pot = events.find(e => e.kind === "pot_ended")!, end = events.find(e => e.kind === "hand_ended")!;
    expect(pot.endedBy).toBe("showdown");
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(end.tick).toBeGreaterThan(launch);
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

  const flight=contacts.filter(h=>h.id===id && h.tick>=launch).slice(0,6);
  const hit=flight.find(h=>h.what==="hit"&&h.on===man);
  const heard=shop.heardByHands().filter(e=>e.by==="throw"&&e.tick>=launch);
  const dispatch=shop.dispatchedEvents().filter(e=>e.event.startsWith("use.darts.hit."));
  const sound=w.sound.events.filter(e=>e.tick>=launch&&(e.id==="catch.palm"||e.id==="darts.bounce")).map(e=>[e.tick,e.id,e.source]);
  const caughtBy=catches.get(id)??null;
  const game=events.filter(e=>e.kind==="thing_done"&&e.name.startsWith("use.darts.hit."));
  const reply=starts.filter(l=>l.momentId===dispatch[0]?.moment&&l.setOffTick===dispatch[0]?.raisedTick)
    .map(({speaker,lineId,startTick,notLoaded})=>({speaker,lineId,startTick,notLoaded}));
  const hitStage=phases.filter(p=>p[0]<=(hit?.tick??-1)).at(-1)?.[1];
  console.log("settled",JSON.stringify({...receipt,flight,hit,hitStage,heard,dispatch,sound,caughtBy,game,reply,phases,pot:pot.potDollars,winner:pot.winners,end:end.tick,next:w.tick}));
  expect(releaseStage).toBe(stage);
  expect(tracking).toBe(true);
  expect(extent).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+.000002);
  expect(peakStep).toBeLessThanOrEqual(.08);
  expect(hit).toBeDefined();
  expect(hit!.tick-launch).toBeLessThanOrEqual(FLIGHT_SECONDS*hz);
  expect(heard).toContainEqual({tick:hit!.tick,by:"throw",what:"darts.throw_at_man"});
  const event="use.darts.hit."+man.toLowerCase();
  expect(dispatch).toMatchObject([{event,man}]);
  expect(game).toMatchObject([{name:event,man,happenedTick:dispatch[0]!.raisedTick}]);
  if(caughtBy) expect(caughtBy).toMatchObject({id,man});
  expect(sound).toContainEqual([dispatch[0]!.raisedTick,caughtBy?"catch.palm":"darts.bounce",man]);
}
