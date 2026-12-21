// One paid pink ball from the player's side, NOT the point-blank scripted toss.
// The source changes wrist and finger inputs only. The table alone computes
// release velocity, flight, contacts and throw stamps.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { dist, toLocal } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf } from "../../src/hands/sleeve";
import { stroke } from "./stroke";
import { paceSeconds } from "../../src/game/gaps";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { KINDS } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { HAND } from "../../src/scenes/table/queries";
import { MEN_SOLIDS, SIM } from "../../src/scenes/table/things";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { BALL_ON_HEAD_M } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const hz = config.clock.tickHz, price = SHOP_ITEMS.find(i => i.id === "ball")!.price;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const round = (n: number) => +n.toFixed(5);
beforeAll(async () => { await readTheList(); });

for (const phase of ["ante","deal","before_draw","draw","after_draw","showdown","pot"] as const)
for (const target of MEN_SOLIDS) it("airborne ball " + phase + " " + target.name, () => {
  const man = target.name, side = man === "Donnie" ? "right" : "left";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  let swing: ReturnType<typeof stroke> | undefined, started = -1, play = false, asked = -1, checks = 0;
  let buy = false;
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (buy) { input.presses.push("shop.buy:ball"); buy = false; }
    swing?.feed(input.hands[side],tick-started);
    const { pending, stepNumber } = world.game;
    if (play && pending?.actor === "You" && stepNumber !== asked) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });

  const order = () => w.shop.bought.find(b => b.item === "ball");
  const balls = () => w.things.list.filter(d => d.kind === "ball" && order() && d.data.bought === order()!.uid);
  const own = (s: string | number): s is string =>
    typeof s === "string" && s.startsWith("use.ball.") && s.endsWith("." + man.toLowerCase());
  let caught: { tick: number; man: string; since: number; id: string; at: Vec3 } | undefined;
  let returned: { tick: number; where: string; p: Vec3; v: Vec3 } | undefined;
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
    if (!taken) return;
    const h = w.hands[side], m = w.hands.more[side], uid = order()!.uid;
    if (h.holds === uid && balls().every(d => d.heldBy === side)) held++;
    if (m.letGoAt === tick && m.lastHeld === uid) release = tick;
    for (const row of w.things.happened) if ((row.what === "hit" || row.what === "landed") && balls().some(d => d.id === row.id))
      hits.push({ tick, stage, hand, what: row.what, id: row.id, on: row.on, at: row.at.map(round), speed: round(row.speed) });
    const body = w.men[man], g = body.gesture;
    const cue = body.args.find(own);
    if (cue) action ??= { event: cue, name: body.action, since: body.actionSince };
    if (g?.event && own(g.event) && g.since != null) action ??= { event: g.event, name: g.id, since: g.since };
    const accepted = w.shop.ballHeld?.find(b => b.id === uid);
    if (accepted) caught ??= { tick, man: accepted.man, since: accepted.since, id: accepted.id, at: [...accepted.p] };
    const back = balls()[0];
    if (caught && tick > caught.tick && (back?.where === "air" || back?.where === "table") && !back.heldBy)
      returned ??= { tick, where: back.where, p: [...back.p], v: [...back.v] };
  };
  const wait = (until: () => boolean) => {
    for (let i = 0; i < 12000 && !until() && !w.game.over; i++) step();
    expect(until(), "timeout at " + w.tick).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!, buyTick = w.tick;
  buy = true;
  wait(() => balls().length === 1 && balls().every(d => d.asleep && d.where === "table"));
  const uid = order()!.uid, paidBalls = balls(), served = w.tick - 1;
  expect(paidBalls.map(d => d.id)).toEqual([uid]);
  for (let i = 0; i < 120; i++) step();
  play = true;
  // The deal input lasts one tick. Use the B15070 ante measured interval
  // from initiating pickup to first impact, not to wrist release.
  if (phase === "deal") {
    wait(() => w.game.pending?.what === "deal");
    const lead = ({ Sal: 205, Vince: 204, Donnie: 197 })[man];
    const begin = w.tick + Math.round(paceSeconds.shuffle * hz) - lead;
    wait(() => w.tick === begin);
  } else wait(() => w.game.view?.stage === phase);
  const take = w.tick;
  play = false;
  taken = true;
  hands.add([{ do: "take", hand: side, thing: uid }, { do: "wait", seconds: 0.4 }]);
  wait(() => hands.idle());
  expect(hands.skipped).toEqual([]);
  expect([w.hands[side].holds, w.hands[side].gripBlend]).toEqual([uid,1]);
  const wrist = w.hands[side].wrist;
  started = w.tick;
  swing = stroke(side,wrist,paidBalls[0].p,target);
  const path = [wrist.p, ...swing.closed, ...swing.follow];
  const maxSpeed = Math.max(...path.slice(1).map((p,i) => dist(p,path[i])*hz));
  const maxReach = Math.max(...swing.follow.map(p => dist(p,shoulderOf(side,config))));
  for (let i = 0; i < swing.closed.length; i++) step();
  expect(paidBalls.map(d => d.heldBy)).toEqual([side]);
  const lastHeld = paidBalls.map(d => [...d.p] as Vec3);
  // Lower bound: enclose the ball and each rotated head in spheres,
  // and extend the collision post vertically without limit.
  const radius = KINDS.ball.size[0] / 2;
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
    expect(balls()).toHaveLength(1);
    expect(balls().every((d,j) => d === paidBalls[j] && d.data.bought === uid && !d.heldBy)).toBe(true);
    if (hits.length) break;
    trace.push({ tick: w.tick-1, p: paidBalls.map(d => d.p.map(round)), v: paidBalls.map(d => d.v.map(round)),
      free: w.hands[side].holds === null && paidBalls.every(d => !d.heldBy && d.where === "air" &&
        !d.data.path && !d.asleep && w.hands[side].tracked),
      minGapM: Math.min(...gaps(paidBalls.map(d => d.p)).map(m => m.minM)) });
  }
  const contactWrist = [...w.hands[side].wrist.p] as Vec3;
  const openHand = w.hands[side].tracked && w.hands[side].holds === null;
  const landing = paidBalls.map(d => d.p.map(round));
  const impactStage = hits[0]?.stage;
  // Independently transform the contact point into the impact pose.
  // Head classification includes the shop allowance, not just the mesh.
  const head = w.men[man].headDrawn!;
  const local = hits[0] && toLocal(head,hits[0].at as Vec3);
  const headLevel = (padding: number) =>
    local && Math.hypot(...local.map((n,i) => n/(head.halfM[i]+radius+padding)));
  const geometry = { local, centre: head.p, rotation: head.q, halfM: head.halfM,
    ballOnly: headLevel(0), padded: headLevel(BALL_ON_HEAD_M) };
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
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("use.ball."));
  const told = events.filter(e => e.kind === "thing_done" && e.name.startsWith("use.ball."));
  const cue = sent[0]?.event, dispatch = sent[0]?.dispatchedTick;
  const bodyHits = hits.filter(h => MEN_SOLIDS.some(m => m.name === h.on));
  console.log("B15070", JSON.stringify({ item: "ball", phase, man, side, take, started, buyTick, served, uid, held, release, at, lastHeld, initial,
    maxReach, maxSpeed, releaseWrist, contactWrist, openHand, caught, returned, geometry, releaseStage, impactStage, trace, landing, first: hits[0], bodyHits, heard, sent, told, action, temper, changes,
    paid, ledger, money, pot, winners: pot.winners, pushed: push.tick, end: end.tick, dollars: end.dollarsAfter, checks }));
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
  const back = (v: number,k: number) => k === 1 ? v+SIM.gravity*dt : v/(1-KINDS.ball.air*dt);
  for (const [i,s] of trace.entries()) for (const [j,p] of s.p.entries()) {
    const prev = i ? trace[i-1].p[j] : lastHeld[j];
    for (const m of MEN_SOLIDS) expect(Math.hypot(p[0]-m.x,p[2]-m.z)).toBeGreaterThan(m.r+KINDS.ball.size[0]/2);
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
  const index = paidBalls.findIndex(d => d.id === impact.id);
  expect(dist(lastHeld[index], impact.at as Vec3)).toBeGreaterThan(.45);
  expect(heard).toMatchObject([{ tick: impact.tick, what: "ball.throw_at_man" }]);
  const headHit = man === "Sal" && geometry.padded <= 1;
  expect(headHit).toBe(man === "Sal" && (phase === "deal" || phase === "before_draw"));
  const desired = headHit ? "head" : caught ? "catch" : "hit";
  expect(cue).toBe("use.ball." + desired + "." + man.toLowerCase());
  expect(sent).toMatchObject([{ event: cue, man, dispatchedTick: dispatch, givenTick: dispatch+1 }]);
  expect(told).toMatchObject([{ name: cue, man, happenedTick: dispatch, tick: dispatch+1 }]);
  if (caught) {
    expect(man).not.toBe("Sal");
    expect(caught).toMatchObject({ tick: impact.tick+1, since: impact.tick+1, man, id: uid });
    expect(dispatch).toBe(caught.tick);
  } else expect(dispatch).toBe(impact.tick);
  expect(action).toMatchObject({ event: cue });
  expect(action?.since).toBeGreaterThanOrEqual(impact.tick);
  expect(changes.filter(c => c.tick < end.tick)).toEqual(caught ? [] :
    [{ tick: dispatch, levels: { ...temper, [man]: temper[man]+1 } }]);
  expect(paid).toMatchObject([{ what: "ball", dollars: price, to: "house" }]);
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
