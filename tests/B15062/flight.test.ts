// Paid dice from the player's side, NOT the point-blank scripted toss.
// The source changes wrist and finger inputs only. The table alone computes
// release velocity, pair separation, flight, contacts and throw stamps.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { add, dist, lerp3, scale, smooth, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { shoulderOf } from "../../src/hands/sleeve";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { KINDS } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { HAND } from "../../src/scenes/table/queries";
import { MEN_SOLIDS, SIM } from "../../src/scenes/table/things";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { readTheList } from "../../src/sound/testing/listread";

const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const hz = config.clock.tickHz, price = SHOP_ITEMS.find(i => i.id === "dice")!.price;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const round = (n: number) => +n.toFixed(5);
beforeAll(async () => { await readTheList(); });

for (const target of MEN_SOLIDS) it("paid dice fly to " + target.name + " before one response and payout", () => {
  const man = target.name, side = man === "Donnie" ? "right" : "left";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  let pose: Pose | undefined, open = false, play = false, asked = -1, checks = 0;
  let buy = false;
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (buy) { input.presses.push("shop.buy:dice"); buy = false; }
    const h = input.hands[side];
    if (pose) {
      h.wrist = pose;
      if (open) { h.pinch = 0; h.curl = [0,0,0,0,0]; }
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber } = world.game;
    if (play && pending?.actor === "You" && stepNumber !== asked) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    return input;
  } });

  const order = () => w.shop.bought.find(b => b.item === "dice");
  const pair = () => w.things.list.filter(d => d.kind === "die" && order() && d.data.bought === order()!.uid);
  const cue = "hands.throw." + man.toLowerCase();
  const hits: { tick: number; id: string; on: string; what: string; at: number[]; speed: number }[] = [];
  const changes: { tick: number; levels: typeof w.shop.temper }[] = [];
  let action: { name: string; since: number } | undefined;
  let previous = JSON.stringify(w.shop.temper), held = 0, release = -1, taken = false;
  const step = () => {
    const tick = w.tick;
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
    if (h.holds === uid && pair().every(d => d.heldBy === side)) held++;
    if (m.letGoAt === tick && m.lastHeld === uid) release = tick;
    for (const row of w.things.happened) if ((row.what === "hit" || row.what === "landed") && pair().some(d => d.id === row.id))
      hits.push({ tick, what: row.what, id: row.id, on: row.on, at: row.at.map(round), speed: round(row.speed) });
    const body = w.men[man], g = body.gesture;
    if (body.args.includes(cue)) action ??= { name: body.action, since: body.actionSince };
    if (g?.event === cue && g.since != null) action ??= { name: g.id, since: g.since };
  };
  const wait = (until: () => boolean) => {
    for (let i = 0; i < 12000 && !until() && !w.game.over; i++) step();
    expect(until(), "timeout at " + w.tick).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!, buyTick = w.tick;
  buy = true;
  wait(() => pair().length === 2 && pair().every(d => d.asleep && d.where === "table"));
  const uid = order()!.uid, dice = pair(), served = w.tick - 1;
  expect(dice.map(d => [d.id, d.data.pair])).toEqual([[uid,uid],[uid+".2",uid]]);
  for (let i = 0; i < 120; i++) step();
  taken = true;
  hands.add([{ do: "take", hand: side, thing: uid }, { do: "wait", seconds: 0.4 }]);
  wait(() => hands.idle());
  expect(hands.skipped).toEqual([]);
  expect([w.hands[side].holds, dice[1].data.with, w.hands[side].gripBlend]).toEqual([uid,uid,1]);
  const wrist = w.hands[side].wrist;
  // The release point is on our half, near the edge of the felt. Aim at
  // the near side of the torso. The hand accelerates into a level wrist
  // stroke; the last four samples have equal displacement, including open.
  const start: Vec3 = [side === "left" ? -.16 : .16, 1.05, .46];
  const t = .25, dx = target.x - start[0], dz = target.z - start[2];
  const fraction = 1 - (target.r - .02) / Math.hypot(dx,dz);
  const perTick: Vec3 = [dx*fraction/(t*hz), ((.90-start[1])/t + SIM.gravity*t/2)/hz, dz*fraction/(t*hz)];
  const zero = sub(start, sub(dice[0].p, wrist.p));
  const swing = (u: number) => add(zero, scale(perTick, u));
  let maxReach = 0, maxSpeed = 0;
  const move = (p: Vec3) => {
    maxSpeed = Math.max(maxSpeed, dist(p, (pose ?? wrist).p) * hz);
    if (open) maxReach = Math.max(maxReach, dist(p, shoulderOf(side, config)));
    pose = { p, q: wrist.q };
    step();
  };
  for (let i = 1; i <= 54; i++) {
    const p = lerp3(wrist.p, swing(-4.5), smooth(i / 54));
    p[1] += .08 * Math.sin(Math.PI * i / 54);
    move(p);
  }
  for (const u of [-4.5,-4.25,-3.75,-3,-2,-1,0]) move(swing(u));
  expect(dice.map(d => d.heldBy)).toEqual([side, side]);
  const lastHeld = dice.map(d => [...d.p] as Vec3);
  // Lower bound: enclose the full cube and each rotated head in spheres,
  // and extend the collision post vertically without limit.
  const radius = Math.hypot(...KINDS.die.size) / 2;
  const gaps = (points: Vec3[]) => MEN_SOLIDS.map(m => {
    const head = w.men[m.name].headDrawn!;
    return { man: m.name, minM: round(Math.min(...points.map(p =>
      Math.min(Math.hypot(p[0]-m.x,p[2]-m.z)-m.r, dist(p,head.p)-Math.max(...head.halfM))-radius))) };
  });
  const initial = gaps(lastHeld), at = w.tick;
  const temper = { ...w.shop.temper };
  const trace: { tick: number; p: number[][]; v: number[][]; free: boolean; minGapM: number }[] = [];
  open = true;
  let releaseWrist: Vec3 | undefined;
  const releaseStage = w.game.view!.stage;
  for (let i = 0; i < hz; i++) {
    if (i < 4) move(swing([1,1.75,2.25,2.5][i]));
    else step();
    if (!i) releaseWrist = [...w.hands[side].wrist.p];
    expect(pair()).toHaveLength(2);
    expect(pair().every((d,j) => d === dice[j] && d.data.pair === uid && !d.heldBy)).toBe(true);
    if (hits.length) break;
    trace.push({ tick: w.tick-1, p: dice.map(d => d.p.map(round)), v: dice.map(d => d.v.map(round)),
      free: w.hands[side].holds === null && dice.every(d => !d.heldBy && d.where === "air" &&
        !d.data.path && d.data.thrown === true && d.data.throwTick === at && !d.asleep),
      minGapM: Math.min(...gaps(dice.map(d => d.p)).map(m => m.minM)) });
  }
  const landing = dice.map(d => d.p.map(round));
  const impactStage = w.game.view!.stage;
  // Let any second impact register, then play the hand using poker keys.
  for (let i = 0; i < 120; i++) step();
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
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("hands.throw."));
  const told = events.filter(e => e.kind === "thing_done" && e.name.startsWith("hands.throw."));
  const bodyHits = hits.filter(h => MEN_SOLIDS.some(m => m.name === h.on));
  console.log("B15062", JSON.stringify({ man, side, buyTick, served, uid, held, release, at, lastHeld, initial,
    maxReach, maxSpeed, releaseWrist, releaseStage, impactStage, trace, landing, first: hits[0], bodyHits, heard, sent, told, action, temper, changes,
    paid, ledger, money, pot: pot.potDollars, winners: pot.winners, pushed: push.tick, end: end.tick, dollars: end.dollarsAfter, checks }));
  expect(release).toBe(at);
  expect(maxSpeed).toBeLessThan(HAND.jumpSpeed);
  expect(maxReach).toBeLessThan(config.seat.reachM);
  expect(releaseWrist![2]).toBeGreaterThan(.3);
  expect([releaseStage, impactStage]).toEqual(["ante","ante"]);
  expect(lastHeld.every(p => p[2] > .35)).toBe(true);
  expect(initial.every(g => g.minM > .3)).toBe(true);
  expect(trace.length).toBeGreaterThanOrEqual(6);
  expect(trace.every(s => s.free)).toBe(true);
  for (const [i,s] of trace.entries()) for (const [j,p] of s.p.entries()) {
    const prev = i ? trace[i-1].p[j] : lastHeld[j];
    expect(dist(prev as Vec3, p as Vec3)*hz).toBeLessThan(HAND.jumpSpeed);
    expect(p[1]).toBeGreaterThan(config.seat.tableHeightM + radius);
  }
  expect(trace[0].minGapM).toBeGreaterThan(.3);
  const impact = hits[0];
  expect(impact).toMatchObject({ on: man, what: "hit", tick: release + trace.length });
  expect(bodyHits.every(h => h.on === man)).toBe(true);
  const index = dice.findIndex(d => d.id === impact.id);
  expect(dist(lastHeld[index], impact.at as Vec3)).toBeGreaterThan(.45);
  expect(heard).toMatchObject([{ tick: impact.tick, what: "dice.throw_at_man" }]);
  expect(sent).toMatchObject([{ event: cue, man, dispatchedTick: impact.tick, givenTick: impact.tick+1 }]);
  expect(told).toMatchObject([{ name: cue, man, happenedTick: impact.tick, tick: impact.tick+1 }]);
  expect(action?.since).toBeGreaterThanOrEqual(impact.tick);
  expect(changes.filter(c => c.tick < end.tick)).toEqual([{ tick: impact.tick, levels: { ...temper, [man]: temper[man]+1 } }]);
  expect(paid).toMatchObject([{ what: "dice", dollars: price, to: "house" }]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(push.to).toEqual(pot.winners);
  expect([ledger, money, end.tick > impact.tick]).toEqual([true,true,true]);
}, 90000);
