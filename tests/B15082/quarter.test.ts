// One loose quarter after striking the paid roll on the rail from the player's side, NOT the point-blank scripted toss.
// The source changes wrist and finger inputs only. The table alone computes
// release velocity, flight, contacts and throw stamps.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { dist, add, scale, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf } from "../../src/hands/sleeve";
import { stroke } from "./stroke";
import { paceSeconds } from "../../src/game/gaps";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { TABLE } from "../../src/scenes/table/layout";
import { cardsOf } from "../../src/scenes/table/cards";
import { KINDS } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { HAND } from "../../src/scenes/table/queries";
import { MEN_SOLIDS, SIM } from "../../src/scenes/table/things";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";

const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const hz = config.clock.tickHz, price = SHOP_ITEMS.find(i => i.id === "quarters")!.price;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const round = (n: number) => +n.toFixed(5);
beforeAll(async () => { await readTheList(); });

for (const phase of ["ante","deal","before_draw","draw","after_draw","showdown","pot"] as const)
for (const target of MEN_SOLIDS) it("airborne quarter " + phase + " " + target.name, () => {
  const man = target.name, side = "right";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  let pinch = 0, wristP: Vec3 = [.3,1.1,.75];
  const keys = pokerKeys(), events: GameEvent[] = [];
  let swing: ReturnType<typeof stroke> | undefined, started = -1, play = false, asked = -1, checks = 0;
  let buy = false;
  night.setSource({ name: "scripted", at(tick, world) {
    const input = stillInputs(tick, config);
    input.hands.right = { tracked: true, wrist: { p: [...wristP], q: [0,0,0,1] },
      pinch, curl: [pinch,pinch,0,0,0], joints: null };
    if (buy) { input.presses.push("shop.buy:quarters"); buy = false; }
    swing?.feed(input.hands[side],tick-started);
    input.hands.right.joints = null;
    const { pending, stepNumber } = world.game;
    if (play && pending?.actor === "You" && stepNumber !== asked) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });

  const order = () => w.shop.bought.find(b => b.item === "quarters");
  const roll = () => w.things.list.find(d => d.kind === "quarters" && d.id === order()?.uid);
  const coins = () => w.things.list.filter(d => d.kind === "quarter");
  let uid = "", rail = -1, made = -1, rollHeld = 0;
  const chosen = () => coins().filter(d => d.id === uid);
  const own = (s: string | number): s is string => s === "use.quarters.hit." + man.toLowerCase();
  let collected: { tick: number; ids: string[]; at: Vec3 } | undefined;
  const journey: [number,string,number[]][] = [];
  const hits: { tick: number; stage?: string; hand?: number; id: string; on: string; what: string; at: number[]; speed: number }[] = [];
  const changes: { tick: number; levels: typeof w.shop.temper }[] = [];
  let action: { event: string; name: string; since: number } | undefined;
  let previous = JSON.stringify(w.shop.temper), held = 0, release = -1, taken = false;
  const step = () => {
    const tick = w.tick, stage = w.game.view?.stage, hand = w.game.view?.handNumber;
    engine.step(1);
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || cards.some(c => {
      const i = Number(c.data.index), face = deck[i];
      return !face || c.id !== "card." + i || face.rank !== c.data.rank || face.suit !== c.data.suit;
    })) throw Error("deck identity at " + tick);
    checks++;
    events.push(...w.game.happenings);
    const now = JSON.stringify(w.shop.temper);
    if (now !== previous) changes.push({ tick, levels: { ...w.shop.temper } });
    previous = now;
    const h = w.hands[side], m = w.hands.more[side];
    if (roll() && h.holds === roll()!.id) rollHeld++;
    for (const row of w.things.happened) if (row.what === "struck" && row.on === "rail" && row.id === roll()?.id && rail < 0) rail = tick;
    if (coins().length && made < 0) made = tick;
    if (!taken) return;
    const inHand = coins().filter(d => d.heldBy !== null);
    if (inHand.length && (inHand.length !== 1 || inHand[0].id !== uid || h.holds !== uid))
      throw Error("unexpected pickup " + JSON.stringify({tick,uid,holds:h.holds,coins:inHand.map(d=>d.id)}));
    if (h.holds === uid && inHand.length === 1) held++;
    if (m.letGoAt === tick && m.lastHeld === uid) release = tick;
    for (const row of w.things.happened) if ((row.what === "hit" || row.what === "landed") && row.id === uid)
      hits.push({ tick, stage, hand, what: row.what, id: row.id, on: row.on, at: row.at.map(round), speed: round(row.speed) });
    const body = w.men[man], g = body.gesture;
    const cue = body.args.find(own);
    if (cue) action ??= { event: cue, name: body.action, since: body.actionSince };
    if (g?.event && own(g.event) && g.since != null) action ??= { event: g.event, name: g.id, since: g.since };
    const row = w.shop.coinsTaken?.find(c => c.ids.includes(uid));
    if (row) collected ??= { tick: row.tick, ids: [...row.ids], at: [...row.at] };
    const coin = chosen()[0];
    if (coin && coin.where !== journey.at(-1)?.[1]) journey.push([tick, coin.where, coin.p.map(round)]);
  };
  const wait = (until: () => boolean) => {
    for (let i = 0; i < 12000 && !until() && !w.game.over; i++) step();
    expect(until(), "timeout at " + w.tick).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!, buyTick = w.tick;
  buy = true;
  wait(() => !!roll()?.asleep && roll()?.where === "table");
  const orderId = order()!.uid, served = w.tick-1;
  for (let i=0;i<120;i++) step();
  // Rail stroke based on tests/table.quarter-scoop.test.ts; this is a
  // live night with no autoplay and a paid order during our own ante.
  const offset = pinchPointLocal(side);
  const go = (p: Vec3, ticks: number, speed = 1) => {
    for (let i=0;i<ticks;i++) {
      const delta = sub(p,add(wristP,offset));
      wristP = add(wristP,scale(delta,Math.min(1,speed/hz/Math.max(1e-8,Math.hypot(...delta)))));
      step();
    }
  };
  const reach = (p: Vec3) => {
    go([p[0],p[1]+.12,p[2]],90);
    go(p,40,.3);
    for (let i=0;i<6;i++) step();
  };
  reach([...roll()!.p]);
  pinch = 1;
  for (let i=0;i<8 && w.hands.right.holds!==orderId;i++) step();
  expect(w.hands.right.holds).toBe(orderId);
  const z = Math.sqrt(((TABLE.feltRadius+TABLE.radius)/2)**2-.04), y = TABLE.feltY+TABLE.railRise;
  go([.2,y+.2,z],94);
  for (let i=0;i<40 && rail<0;i++) go([.2,y-.02,z],1,1.5);
  expect(rail).toBeGreaterThan(served);
  pinch = 0;
  wait(() => !!coins().length);
  go([.3,1.1,.75],40);
  wait(() => coins().every(d => d.asleep || d.where==="away"));
  const inventory = coins().map(d=>({id:d.id,from:d.data.from,made:d.data.made,p:d.p.map(round),where:d.where}));
  const crack = shop.heardByHands().filter(h=>h.what==="quarters.crack_roll");
  console.log("ROLL",JSON.stringify({orderId,served,rollHeld,rail,crack,made,inventory}));
  expect(roll()?.where).toBe("away");
  expect(w.hands.right.holds).toBeNull();
  expect(crack).toMatchObject([{by:"strike",tick:rail}]);
  expect(w.sound.events.filter(e=>e.id==="coins.break")).toHaveLength(1);
  expect(inventory).toHaveLength(config.shop.maxLooseOfAKind);
  expect(inventory.every(d=>d.from===orderId && typeof d.made==="string")).toBe(true);
  expect(new Set(inventory.map(d=>d.id)).size).toBe(inventory.length);
  play = true;
  if (phase === "deal") {
    wait(() => w.game.pending?.what === "deal");
    const lead = ({ Sal: 0, Vince: 0, Donnie: 227 })[man];
    if (!lead) throw Error("measure ante flight first");
    const begin = w.tick + Math.round(paceSeconds.shuffle * hz) - lead;
    wait(() => w.tick === begin);
  } else wait(() => w.game.view?.stage === phase);
  play = false;
  // Pinch the most isolated reachable disc. A fist would scoop neighbours.
  const take = w.tick;
  const on = coins().filter(d=>d.where==="table" && d.asleep);
  const nearest = (d: typeof on[number]) => Math.min(...on.filter(o=>o!==d).map(o=>dist(o.p,d.p)));
  const selected = on.filter(d=>dist(sub(d.p,offset),shoulderOf(side,config))<config.seat.reachM)
    .sort((a,b)=>nearest(b)-nearest(a))[0]!;
  expect(selected).toBeDefined();
  uid = selected.id;
  taken = true;
  reach([...selected.p]);
  pinch = 1;
  for (let i=0;i<16;i++) step();
  expect(w.hands.right.holds).toBe(uid);
  expect(selected.heldBy).toBe(side);
  const single = [selected];
  const wrist = w.hands[side].wrist;
  started = w.tick;
  swing = stroke(side,wrist,single[0].p,target);
  const path = [wrist.p, ...swing.closed, ...swing.follow];
  const maxSpeed = Math.max(...path.slice(1).map((p,i) => dist(p,path[i])*hz));
  const maxReach = Math.max(...swing.follow.map(p => dist(p,shoulderOf(side,config))));
  for (let i = 0; i < swing.closed.length; i++) step();
  expect(single.map(d => d.heldBy)).toEqual([side]);
  const lastHeld = single.map(d => [...d.p] as Vec3);
  // Lower bound: enclose the quarter and each rotated head in spheres,
  // and extend the collision post vertically without limit.
  const radius = KINDS.quarter.size[0] / 2;
  const gaps = (points: Vec3[]) => MEN_SOLIDS.map(m => {
    const head = w.men[m.name].headDrawn!;
    return { man: m.name, minM: round(Math.min(...points.map(p =>
      Math.min(Math.hypot(p[0]-m.x,p[2]-m.z)-m.r, dist(p,head.p)-Math.max(...head.halfM))-radius))) };
  });
  const initial = gaps(lastHeld), at = w.tick;
  const temper = { ...w.shop.temper };
  const trace: { tick: number; p: number[][]; v: number[][]; free: boolean; minGapM: number }[] = [];
  let releaseWrist: Vec3 | undefined;
  const releaseStage = w.game.view!.stage;
  for (let i = 0; i < hz; i++) {
    step();
    if (!i) releaseWrist = [...w.hands[side].wrist.p];
    expect(chosen()).toHaveLength(1);
    expect(chosen().every((d,j) => d === single[j] && d.data.from === orderId && !d.heldBy)).toBe(true);
    if (hits.length) break;
    trace.push({ tick: w.tick-1, p: single.map(d => d.p.map(round)), v: single.map(d => d.v.map(round)),
      free: w.hands[side].holds === null && single.every(d => !d.heldBy && d.where === "air" &&
        !d.data.path && !d.asleep && d.data.quarterAt === at && w.hands[side].tracked),
      minGapM: Math.min(...gaps(single.map(d => d.p)).map(m => m.minM)) });
  }
  const contactWrist = [...w.hands[side].wrist.p] as Vec3;
  const openHand = w.hands[side].tracked && w.hands[side].holds === null;
  const landing = single.map(d => d.p.map(round));
  const impactStage = hits[0]?.stage;
  const stamp = selected.data.quarterAt;
  play = true;
  wait(() => w.game.happenings.some(e => e.kind === "hand_ended"));
  const end = events.find(e => e.kind === "hand_ended")!, pot = events.find(e => e.kind === "pot_ended")!;
  const push = events.find(e => e.kind === "pot_pushed")!;
  const paid = events.filter(e => e.kind === "money_spent");
  const ledger = seats.every(s => end.dollarsAfter[s] === opening.seats[s].dollars - (s === "You" ? price : 0) +
    (opening.seats[s].putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
  const view = w.game.view!;
  const money = worthOf(potOf(w.things)) === view.potStacks && seats.every(s => worthOf(moneyOf(w.things, s)) === view.seats[s].stacks);
  const heard = shop.heardByHands().filter(e => e.by === "throw");
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("use.quarters."));
  const told = events.filter(e => e.kind === "thing_done" && e.name.startsWith("use.quarters."));
  const cue = sent[0]?.event;
  const bodyHits = hits.filter(h => MEN_SOLIDS.some(m => m.name === h.on));
  console.log("B15082", JSON.stringify({ item: "quarters", phase, man, side, take, started, buyTick, served, uid, held, release, at, lastHeld, initial,
    maxReach, maxSpeed, releaseWrist, contactWrist, openHand, rail, orderId, made, crack, stamp, collected, journey, coinCount: w.shop.coinCount, releaseStage, impactStage, trace, landing, first: hits[0], bodyHits, heard, sent, told, action, temper, changes,
    paid, ledger, money, pot, winners: pot.winners, pushed: push.tick, end: end.tick, dollars: end.dollarsAfter, checks }));
  expect(stamp).toBe(at);
  expect(held).toBeGreaterThan(0);
  expect(w.shop.coinCount?.made).toBe(inventory.length);
  expect(w.shop.coinCount?.gathered).toBe(collected ? 1 : 0);
  if (collected) expect(collected.ids).toEqual([uid]);
  expect(release).toBe(at);
  expect(maxSpeed).toBeLessThan(HAND.jumpSpeed);
  expect(maxReach).toBeLessThan(config.seat.reachM);
  expect(releaseWrist![2]).toBeGreaterThan(.3);
  expect(impactStage).toBe(phase);
  expect(lastHeld.every(p => p[2] > .35)).toBe(true);
  expect(initial.every(g => g.minM > .3)).toBe(true);
  expect(trace.length).toBeGreaterThanOrEqual(6);
  expect(trace.every(s => s.free)).toBe(true);
  for (const [i,s] of trace.entries()) for (const [j,p] of s.p.entries()) {
    const prev = i ? trace[i-1].p[j] : lastHeld[j];
    expect(dist(prev as Vec3, p as Vec3)*hz).toBeLessThan(HAND.jumpSpeed);
    expect(p[1]).toBeGreaterThan(config.seat.tableHeightM + radius);
  }
  // Verify the complete pre-contact interval against the free solver,
  // including the first step from last held. Five decimal log rounding.
  const dt = 1/(hz*config.clock.physicsSubsteps);
  expect(config.clock.physicsSubsteps).toBe(2);
  const back = (v: number,k: number) => k === 1 ? (v<0?v/(1-KINDS.quarter.air*2*dt):v)+SIM.gravity*dt : v/(1-KINDS.quarter.air*dt);
  for (const [i,s] of trace.entries()) for (const [j,p] of s.p.entries()) {
    const prev = i ? trace[i-1].p[j] : lastHeld[j];
    for (const m of MEN_SOLIDS) expect(Math.hypot(p[0]-m.x,p[2]-m.z)).toBeGreaterThan(m.r+KINDS.quarter.size[0]/2);
    for (const [k,v] of s.v[j].entries()) {
      expect(Math.abs(p[k]-prev[k]-(v+back(v,k))*dt)).toBeLessThan(.000011);
      if (i) expect(Math.abs(trace[i-1].v[j][k]-back(back(v,k),k))).toBeLessThan(.000011);
    }
  }
  expect(trace[0].minGapM).toBeGreaterThan(.3);
  const impact = hits[0];
  expect(impact).toMatchObject({ on: man, hand: 1, what: "hit", tick: release + trace.length });
  expect(openHand).toBe(true);
  expect(contactWrist[2]).toBeGreaterThan(releaseWrist![2]);
  expect(dist(contactWrist,impact.at as Vec3)).toBeGreaterThan(.55);
  const index = single.findIndex(d => d.id === impact.id);
  expect(dist(lastHeld[index], impact.at as Vec3)).toBeGreaterThan(.45);
  expect(heard).toMatchObject([{ tick: impact.tick, what: "quarters.throw_at_man" }]);
  expect(cue).toBe("use.quarters.hit."+man.toLowerCase());
  expect(sent).toMatchObject([{event:cue,man,dispatchedTick:impact.tick,givenTick:impact.tick+1}]);
  expect(told).toMatchObject([{name:cue,man,happenedTick:impact.tick,tick:impact.tick+1}]);
  expect(action).toMatchObject({event:cue});
  expect(action?.since).toBeGreaterThanOrEqual(impact.tick);
  expect(changes.filter(c=>c.tick<end.tick)).toEqual(man==="Donnie"?[]:
    [{tick:impact.tick,levels:{...temper,[man]:temper[man]+1}}]);
  expect(paid).toMatchObject([{ what: "quarters", dollars: price, to: "house" }]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(push.tick).toBeLessThanOrEqual(end.tick);
  if (phase === "pot") {
    expect(impact.tick).toBeGreaterThanOrEqual(pot.tick);
    expect(impact.tick).toBeLessThan(push.tick);
  }
  expect(push.to).toEqual(pot.winners);
  expect([ledger, money, end.tick > impact.tick]).toEqual([true,true,true]);
}, 90000);
