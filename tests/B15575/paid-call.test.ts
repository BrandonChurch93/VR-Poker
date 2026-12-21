// B15575. One paid, live, simulated-controller throw during a one-stack
// call. No stage selection, report injection, scripted grip, replay or
// direct velocity writes. Input and balance helpers adapted from B15109.
import { expect, it } from "vitest";
import { seatMen } from "../men.reach.helpers";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { gestureFree } from "../../src/scenes/men/gesture";
import { namedTouchOf } from "../../src/scenes/table/handsteps";
import { stepsOnMove, drawnOnMove } from "../../src/scenes/table/onmove";
import { SEATS } from "../../src/scenes/table/layout";
import { radiusOf } from "../../src/scenes/table/things";
import { kindOf } from "../../src/scenes/table/kinds";
import { linePoseAt } from "../../src/scenes/men/lineplay";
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
const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const item = "darts", event = "use.darts.hit.vince", man = "Vince";
const member = "bought.1.2", hz = config.clock.tickHz;
const hold = Math.max(1, Math.round(CATCH.holdSeconds * hz));
const stride = hz / config.clock.puppetStepHz;

it("Vince cannot return a controller-thrown dart while paying his call with the same hand", async () => {
  await readTheList();
  const seated = await seatMen("rough");
  try { trial(); } finally { seated.leave(); }
}, 160_000);

function trial() {
  const price = SHOP_ITEMS.find(i => i.id === item)!.price;
  expect(price).toBe(20);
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

  const money = () => [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks];
  const balance = () => {
    expect([...seats.map(s => worthOf(moneyOf(w.things,s))), worthOf(potOf(w.things))]).toEqual(money());
  };
  const vince = w.men.Vince, seat = SEATS.Vince;
  const replies: number[] = [], requests: number[] = [], holds: number[] = [], away: number[] = [];
  const board: number[] = [], poses: number[] = [], rides: number[] = [];
  const stackPath: Vec3[] = [];
  const flight: {tick:number; where:string; p:Vec3; speed:number}[] = [];
  let launch = -1, hit = -1, jacketCeiling = -Infinity, hitStage = "", change = 0, beforeTemper = 0;
  let watchRide: ((t:number) => void) | undefined;
  let call: { tick:number; before:number[]; after:number[] } | undefined;
  const shoulder = shoulderOf("left", config);
  const starts:typeof w.talk.started=[], phases:[number,string][]=[];
  const arms={card:0,pick:0,throw:0};
  let zone:keyof typeof arms="card",maxLean=0;
  const contacts: (ThingHappening & { tick: number })[] = [];
  const receipts: unknown[] = [], changes: unknown[] = [];
  let last: string | null = null, peakStep = 0, extent = 0, peakHead = 0, tracking = true, measure = false;

  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick, pre = w.game.view;
      const head = launch >= 0 && hit < 0 ? vince.headDrawn : undefined;
      const before = pre && !call && pre.stage === "before_draw" ? money() : null;
      engine.step(1);
      for (const l of w.talk.started) if (l.setOffTick != null) starts.push({...l});
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "hand_ended") balance();
        if (before && e.kind === "move" && e.seat === man && e.hand === 1 && e.round === "before_draw" &&
            e.move === "call" && e.stacks === 1 && !call)
          call = { tick:e.tick, before, after:money() };
        events.push(e);
      }
      if (launch >= 0) {
        const dart = w.things.list.find(t => t.id === member)!;
        if (hit < 0) {
          flight.push({tick, where:dart.where, p:[...dart.p], speed:Math.hypot(...dart.v)});
          for (const h of w.things.happened) if (h.id === member && (h.what === "hit" || h.what === "landed")) {
            contacts.push({...h, tick});
            if (hit < 0) {
              hit = tick;
              hitStage = pre?.stage ?? "-";
              // Any orientation: even the largest head half-axis cannot
              // reach this low. This is the post, not a head ellipsoid.
              if (head) jacketCeiling = head.p[1] - Math.max(...head.halfM);
            }
          }
        }
        if (w.shop.usedUp?.includes(member)) requests.push(tick);
        if (dartsHeldOf(w).some(d => d.id === member)) holds.push(tick);
        if (dart.where === "away") away.push(tick);
        if (stuckDartsOf(w).some(d => d.id === member)) board.push(tick);
        if (hit >= 0 && tick === hit + 1) change = w.shop.temper.Vince - beforeTemper;
        if (hit >= 0 && tick <= hit + 1 + hold) {
          watchRide?.(tick);
          if (tick % stride === 0 && linePoseAt(w, man, tick, stride)?.id === "G3.05") poses.push(tick);
        }
        if (hit >= 0 && tick <= hit + 2 && vince.startledAt === hit) replies.push(tick);
      }
      const phase=w.game.view?.stage;
      if(phase && phases.at(-1)?.[1]!==phase) phases.push([w.tick,phase]);
      const s=zone==="card"?"right":"left";
      arms[zone]=Math.max(arms[zone],dist(wrist[s].p,add(lean,shoulderOf(s,config))));
      maxLean=Math.max(maxLean,Math.hypot(...lean));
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

  expect(id).toBe(member);
  const store = shop.engine(), use = store.useItem.bind(store);
  const siblings = () => store.buying.looseItems.filter(l => l.itemId === item && l.uid !== id);
  const beforeSiblings = structuredClone(siblings());
  expect(beforeSiblings.map(l => l.uid)).toEqual(["bought.1","bought.1.3"]);
  const identities: {named:string|null; held:string|null}[] = [];
  // Observe the real call; forward the very same arguments and return value.
  store.useItem = (action, held, named, mounted) => {
    if (action.item === item && action.kind === "throw_at_man" && action.man === man)
      identities.push({named: named ?? null, held: held?.uid ?? null});
    return use(action, held, named, mounted);
  };
  const ready = w.tick;
  advancing = true;
  // Wait for actual poker, not the historical time of any release. One
  // first-round call only; finish without throwing if its schedule fails.
  for (let n = 0; n < 6000 && !call && !w.game.over && w.game.view?.handNumber === 1; n++) {
    if (w.game.view?.stage === "draw") break;
    step(1);
  }
  console.log("B15575 poker", JSON.stringify({served, ready, changes, receipts, call,
    moves:events.filter(e => e.kind === "move"), phases}));
  if (!call) throw Error("No first-round one-stack call; no throw");
  const paid = call as {tick:number; before:number[]; after:number[]};
  expect(paid.after).toEqual(paid.before.map((v,i) => v + (i === 2 ? -1 : i === 4 ? 1 : 0)));
  expect(events.some(e => e.kind === "move" && e.seat === "You" && e.move === "call" && e.tick < paid.tick)).toBe(true);
  const cue = () => {
    for (let i = 0; i < 160 && w.game.view?.stage === "before_draw"; i++) {
      if (vince.action === "call") for (const stack of w.things.list) {
        const d = stack.data;
        if (stack.kind !== "stack" || d.spot !== "pot" || stack.owner !== null || d.mvSeat !== man ||
            d.mvKind !== "call" || d.mvOf !== 1 || d.mvAction !== "call" || d.mvSince !== vince.actionSince ||
            typeof d.mvFirst !== "number" || d.mvFirst < paid.tick || d.mvAlone === true) continue;
        const on = stepsOnMove(w.things.list, stack);
        if (!on || on.alone || on.move.cutAt !== null) continue;
        const {touch, letGo} = on.steps;
        const named = namedTouchOf(on.move, w.tick, w);
        const drawnTouch = typeof named === "number" ? named : named?.touch ?? touch;
        const drawnRelease = typeof named === "object" && named ? named.letGo ?? letGo : letGo;
        const since = vince.actionSince, stroke = Math.max(w.tick, Math.max(touch, drawnTouch) - 11);
        const expectedHit = stroke + 13;
        const through = expectedHit + 1 + hold;
        console.log("B15575 cue", JSON.stringify({tick:w.tick, stack:stack.id, since, touch, letGo,
          drawnTouch, drawnRelease, stroke, expectedHit, through, until:vince.actionUntil,
          fromHand:d.mvFromHand, lying:d.mvOwnLying}));
        if (named && typeof named === "object") expect(named.cutAt ?? null).toBeNull();
        expect(Number.isFinite(stroke)).toBe(true);
        expect(through).toBeLessThanOrEqual(Math.min(letGo, drawnRelease));
        expect(vince.actionUntil).toBeGreaterThan(through);
        return {stack, since, touch, letGo, stroke};
      }
      step(1);
    }
    throw Error("No paid, uncut right-hand schedule; no throw");
  };
  const x = cue();
  step(x.stroke - w.tick);
  expect(w.game.view?.stage).toBe("before_draw");
  expect(w.hands.left).toMatchObject({holds:id, tracked:true, gripBlend:1});
  expect(vince.actionSince).toBe(x.since);
  balance();
  watchRide = t => {
    const on = stepsOnMove(w.things.list, x.stack);
    const drawn = drawnOnMove(w, x.stack, t);
    if (vince.action === "call" && vince.actionSince === x.since && on && !on.alone && on.move.cutAt === null &&
        on.steps.touch <= t && t <= on.steps.letGo && x.stack.owner === null && x.stack.data.spot === "pot" &&
        !gestureFree(vince,t) && drawn?.part === "rides" && !drawn.hidden) {
      balance();
      rides.push(t);
      stackPath.push([...drawn.p]);
    }
  };
  // One straight four-sample stroke. Aim at the seated torso, below the
  // head. Only grip poses and trigger change; the table owns the release.
  zone = "throw"; measure = true;
  const initial: Vec3 = [...a!.p];
  const aim: Vec3 = [seat.at[0],initial[1],seat.at[1]];
  const velocity = add(scale(norm(sub(aim,initial)),3.45),[0,0.84,0]);
  const delta = scale(velocity,1/hz);
  const stroke: Vec3[] = [];
  for (let n = 1; n <= 4; n++) {
    expect(w.hands.left.holds).toBe(id);
    if (n === 4) {
      expect(w.game.view?.stage).toBe("before_draw");
      expect(vince.action).toBe("call");
      expect(vince.actionSince).toBe(x.since);
      expect(w.hands.left).toMatchObject({tracked:true, gripBlend:1});
      launch = w.tick;
      beforeTemper = w.shop.temper.Vince;
      trigger.left = 0;
    }
    move("left",{...start,p:add(start.p,scale(delta,n))},1);
    stroke.push([...wrist.left.p]);
  }
  expect(launch).toBe(x.stroke+3);
  expect(w.hands.more.left).toMatchObject({lastHeld:id,letGoAt:launch});
  expect(a!.where).toBe("air");
  expect(a!.heldBy).toBeNull();
  const released = { launch, predictedContact:launch+10, initial, aim, stroke, from:[...a!.p], v:[...a!.v], peakStep };
  console.log("B15575 release", JSON.stringify(released));
  move("left",start,16);
  measure = false;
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
  const first = contacts[0];
  const travel = stackPath.length ? Math.max(...stackPath.map(p => dist(p,stackPath[0]!))) : 0;
  const heard = shop.heardByHands().filter(e => e.by === "throw" && e.tick >= launch);
  const dispatch = shop.dispatchedEvents().filter(e => e.event.startsWith("use.darts."));
  const game = events.filter(e => e.kind === "thing_done" && e.name.startsWith("use.darts."));
  const lines = starts.filter(l => l.lineId === "G3.05").map(l => [l.setOffTick,l.startTick,l.notLoaded]);
  const sounds = shop.engine().sounds.filter(e => e.tick >= launch &&
    (e.id === "catch.palm" || e.id === "darts.board" || e.id === "darts.bounce"));
  const radius = first && Math.hypot(first.at[0]-seat.at[0],first.at[2]-seat.at[1]);
  const top = first && first.at[1] + kindOf("dart").size[1]/2;
  console.log("B15575 settled", JSON.stringify({tracking, peakStep, peakHead, extent, arms, maxLean, changes,
    hit, hitStage, flight, contacts, radius, top, jacketCeiling, rides, travel, requests, holds, away, board, poses,
    replies, identities, siblings:siblings().map(l => l.uid), sounds, heard, dispatch, game, lines, change, where:a!.where,
    pot:pot.potDollars, winner:pot.winners, end:end.tick, next:w.tick, money:money()}));
  expect(tracking).toBe(true);
  expect(Math.max(extent,...Object.values(arms))).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + .000002);
  expect(peakStep).toBeLessThanOrEqual(.08);
  expect(peakHead).toBe(0);
  expect(changes).toEqual([[expect.any(Number),id],[launch,null]]);
  expect(hitStage).toBe("before_draw");
  expect(hit).toBeGreaterThan(launch);
  expect(hit-launch).toBeLessThanOrEqual(FLIGHT_SECONDS*hz);
  expect(flight).toHaveLength(hit-launch+1);
  expect(flight.slice(0,-1).every(f => f.where === "air" && f.speed > 0)).toBe(true);
  expect(first).toMatchObject({what:"hit", on:man, id});
  expect(first!.speed).toBeGreaterThan(0);
  expect(radius).toBeCloseTo(seat.solidRadius + radiusOf(a!),3);
  expect(top).toBeLessThan(jacketCeiling);
  expect(hit + 1).toBeGreaterThanOrEqual(x.touch);
  expect(hit + 1 + hold).toBeLessThanOrEqual(x.letGo);
  expect(rides).toEqual(Array.from({length:hold+2},(_,i)=>hit+i));
  expect(travel).toBeGreaterThan(.001);
  expect([requests,holds,away,board,poses]).toEqual([[],[],[],[],[]]);
  expect(replies).toContain(hit);
  expect(identities).toEqual([{named:id, held:id}]);
  expect(siblings()).toEqual(beforeSiblings);
  expect(heard).toEqual([{tick:hit,by:"throw",what:"darts.throw_at_man"}]);
  expect(dispatch).toMatchObject([{event, man, moment:"G3.m04", raisedTick:hit+1, dispatchedTick:hit+1, givenTick:hit+2}]);
  expect(game).toMatchObject([{name:event,man,happenedTick:hit+1,tick:hit+2}]);
  expect(change).toBe(1);
  expect(sounds.filter(s => s.source !== "floor")).toMatchObject([{id:"darts.bounce",source:man,tick:hit+1}]);
  expect(["table","floor"]).toContain(a!.where);
  expect(a!.heldBy).toBeNull();
  expect(events.find(e => e.kind === "pot_pushed")!.tick).toBeGreaterThan(x.letGo);
  expect(pot.potDollars).toBe(160);
  expect(pot.winners).toEqual(["You"]);
}
