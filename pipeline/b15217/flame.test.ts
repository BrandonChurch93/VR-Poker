// First-hand stage cross-product. Buy only: no named use, scripted grip or state edit.
// kit/addenda/001 §4: Donnie has no line. contactbeats gives him heat.donnie.
// B15217: instrumentation only. Original B15090 strict checks remain below.
// Run with the five names in README only, outside the project's green suites.
import { vi, afterEach } from "vitest";
import * as gesture from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { cashPoseAt } from "../../src/scenes/men/cashplay";
afterEach(() => { vi.restoreAllMocks(); });
import { beforeAll, afterAll, expect, it } from "vitest";
import { Vector3 } from "three";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { cardOf } from "../../src/game/cards";
import { startNight } from "../../src/capture/worldtake";
import { add, dist, scale, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { paceSeconds } from "../../src/game/gaps";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { HEAD_REACH_M } from "../../src/shop/hears";
import { flameAtOf } from "../../src/shop/uses";
import { readTheList } from "../../src/sound/testing/listread";

let seated: SeatedMen;
beforeAll(async () => { await readTheList(); seated = await seatThree("rough", false); });
afterAll(() => seated?.leave());
const men = ["Sal", "Vince", "Donnie"] as const;
const ids = { Sal: "C9.03", Vince: "C9.04", Donnie: "heat.donnie" };
const phases = ["ante", "deal", "before_draw", "draw", "after_draw", "showdown", "pot"] as const;
const seats = ["You", ...men] as const;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const price = SHOP_ITEMS.find(i => i.id === "lighter")!.price;
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const hz = config.clock.tickHz, k = hz / config.clock.puppetStepHz;

for (const phase of phases) for (const man of men) it("paid flame " + phase + " " + man, () => {
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys(), events: GameEvent[] = [];
  const side = man === "Vince" ? "left" : "right";
  const cue = "use.lighter.flame." + man.toLowerCase();
  let asked = -1, buy = false, play = false, pinch = false, guide = false, retreat = false;
  let wrist: Pose | undefined, home: Vec3, uid = "", checks = 0, dark = 0, lit = 0, contact = -1;
  let maxSpeed = 0, since = -1, share = 0, motion = 0;
  const presses: {tick:number; value:string}[] = [];
  const lines: {tick:number; id:string}[] = [];
  const touched: unknown[] = [];
  const draws: {tick:number; name?:string; action:string; share:number; pos:number[]}[] = [];
  let first: Vector3 | undefined;
  const stepGesture = gesture.stepGesture;
  const trace: { from:number; to:number; data:string }[] = [];
  vi.spyOn(gesture, "stepGesture").mockImplementation((world, who, T, stride, rate) => {
    if (who !== man || contact < 0 || T > contact + k * 192) return stepGesture(world, who, T, stride, rate);
    const s = world.men[who];
    const flags = Object.entries({
      R: !gesture.handFree(s,"R"), queue: s.queue.length, awaits: s.awaits.length,
      busy: (s.busyUntil ?? 0) > T, peanut: world.things.peanutActs?.some(a => a.man === man),
      counter:s.counter, catch:s.catchMotion, dip:s.dip, homing:s.homing,
      coin: who === "Donnie" && (world.shop.coinReach || gesture.coinStepAt(world.shop, T, stride)),
      darts:world.shop.dartHeld?.some(d => d.man === man),
      held:s.heldBusiness, back:s.handback, lost:s.showdownLoss, carry:s.carried?.length,
      inbox:s.inbox.some(r => r.action), serve:world.shop.serve, cash:cashPoseAt(world,man,T,stride),
      owed:world.things.owed?.some(r => r.hand === man && r.stacks > 0),
      glass:world.things.list.some(t => t.kind === "glass" && t.owner === man && t.data.glassSince != null)
    }).filter(([,v]) => !!v).map(([name]) => name);
    const deadline = knownNextTick(world,who,s,T,rate ?? hz,false,true);
    const before = { action:s.action, until:s.actionUntil, cards:s.cards, free:gesture.gestureFree(s,T), flags,
      deadline:Number.isFinite(deadline) ? deadline : "inf", pending:world.game.pending?.what,
      actor:world.game.pending?.actor, line:s.lineId, wait:s.replies?.waiting.map(r => r.id),
      g:s.gesture?.id, expires:s.gesture?.until };
    stepGesture(world,who,T,stride,rate);
    const data = JSON.stringify({...before, after:s.gesture?.id, start:s.gesture?.since});
    const last = trace.at(-1);
    if (last && last.data === data) last.to = T;
    else trace.push({from:T,to:T,data});
  });
  n.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error("unexpected press");
    if (buy) { input.presses.push("shop.buy:lighter"); buy = false; }
    if (guide) {
      const h = input.hands[side];
      const head = world.men[man].headDrawn!.p;
      const offset: Vec3 = [man === "Sal" ? 0 : man === "Vince" ? .16 : -.16, -.09, .22];
      const hold = world.hands.more[side].thing!.p;
      const delta = retreat ? sub(home, wrist!.p) : sub(add(head, offset), hold);
      const next = add(wrist!.p, scale(delta, Math.min(.45, .024 / Math.max(.001, dist(delta, [0,0,0])))));
      maxSpeed = Math.max(maxSpeed, dist(wrist!.p, next)*hz);
      h.wrist = wrist = { p: next, q: wrist!.q };
      h.pinch = pinch ? 1 : 0;
      h.curl = [.65, pinch ? .9 : .08, .9, .9, .9];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    const { pending, stepNumber } = world.game;
    if (play && pending?.actor === "You" && asked !== stepNumber) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { input.presses.push(key); asked = stepNumber; }
    }
    for (const value of input.presses) presses.push({ tick, value });
    return input;
  } });
  const step = () => {
    const tick = w.tick, stage = w.game.view?.stage;
    engine.step(1);
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || cards.some(c => {
      const j = Number(c.data.index), face = deck[j];
      return !face || c.id !== "card." + j || face.rank !== c.data.rank || face.suit !== c.data.suit;
    })) throw Error("bad deck " + tick);
    checks++;
    events.push(...w.game.happenings);
    for (const l of w.talk.started) if (l.what === "line" && l.speaker === man && l.lineId?.startsWith("C9."))
      lines.push({ tick, id: l.lineId });
    if (!guide) return;
    const s = w.men[man], g = s.gesture, h = w.hands[side];
    const t = w.things.list.find(t => t.id === uid)!;
    const p = w.hands.more[side].thing!.p, head = s.headDrawn!.p, wick = flameAtOf(w);
    const distance = dist(p, head);
    if (!retreat && (h.holds !== uid || !h.tracked || h.gripBlend !== 1 || t.heldBy !== side ||
      t.data.bought !== uid || t.where !== "hand")) throw Error("lost grip " + tick);
    if (distance <= HEAD_REACH_M && !wick && !w.shop.lighterLit) dark++;
    if (wick && w.shop.lighterThing === uid && t.data.open) lit++;
    if (pinch) touched.push({ tick, stage, action: s.action, until: s.actionUntil, held: h.holds, source: w.shop.lighterThing,
      p, head, distance, wick, wickDistance: wick && dist(wick, head), open: t.data.open });
    if (contact < 0 || w.tick % k !== 0) return;
    const pose = linePoseAt(w, man, w.tick, k);
    const amount = pose?.id === ids[man] ? pose.R.share : 0;
    const answer = s.args.includes(cue) || (man === "Sal" && s.action === "lean in" && s.lineId === ids.Sal);
    if (!answer && !amount && !(g?.event === cue && g.since != null && !g.done)) return;
    const model = seated.men[man], now = model.drawAt(w, w.tick).now;
    const point = man === "Sal" ? model.root.getObjectByName("head")! : seated.bones[man].R;
    const pos = point.getWorldPosition(new Vector3());
    if (since < 0) since = g?.event === cue ? g.since ?? w.tick : s.actionSince;
    first ??= pos;
    share = Math.max(share, amount);
    motion = Math.max(motion, pos.distanceTo(first));
    draws.push({ tick: w.tick, name: now?.name, action: s.action, share: amount, pos: pos.toArray() });
  };
  const wait = (until: () => boolean) => {
    for (let i = 0; i < 12000 && !until() && !w.game.over; i++) step();
    expect(until(), "stalled " + w.tick).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!, buyTick = w.tick;
  buy = true;
  wait(() => w.shop.bought.some(b => b.item === "lighter"));
  uid = w.shop.bought.find(b => b.item === "lighter")!.uid;
  wait(() => w.things.list.some(t => t.id === uid && t.kind === "lighter" && t.asleep && t.where === "table"));
  const served = w.tick;
  hands.add([{ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .5 }]);
  wait(() => hands.idle());
  expect(hands.skipped).toEqual([]);
  expect(w.hands[side].holds).toBe(uid);
  guide = true;
  wrist = w.hands[side].wrist;
  home = [...wrist.p];
  for (let i = 0; i < 90; i++) step();
  play = phase !== "ante";
  if (phase === "deal") {
    wait(() => w.game.pending?.what === "deal");
    const lightAt = w.tick + Math.round(paceSeconds.shuffle * hz) - 8;
    wait(() => w.tick === lightAt);
  } else wait(() => w.game.view?.stage === phase);
  const unlit = shop.dispatchedEvents().filter(e => e.event.startsWith("use.lighter."));
  const temper = w.shop.temper[man];
  const flick = w.tick;
  pinch = true; step(); pinch = false;
  if (phase === "deal") wait(() => w.game.view?.stage === "deal");
  else for (let i = 0; i < 4; i++) step();
  const stage = w.game.view!.stage;
  contact = w.tick;
  pinch = true; step(); pinch = false;
  const after = w.shop.temper[man];
  retreat = true; play = true;
  wait(() => w.game.happenings.some(e => e.kind === "hand_ended"));
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("use.lighter."));
  const heard = shop.heardByHands().filter(h => h.what.startsWith("lighter."));
  const told = events.filter(e => e.kind === "thing_done" && e.name.startsWith("use.lighter."));
  const end = events.find(e => e.kind === "hand_ended")!, pot = events.find(e => e.kind === "pot_ended")!;
  const push = events.find(e => e.kind === "pot_pushed")!;
  const paid = events.filter(e => e.kind === "money_spent");
  const ledger = seats.every(s => end.dollarsAfter[s] === opening.seats[s].dollars - (s === "You" ? price : 0) +
    (opening.seats[s].putInThisHandStacks + (pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
  const view = w.game.view!;
  const money = worthOf(potOf(w.things)) === view.potStacks && seats.every(s => worthOf(moneyOf(w.things, s)) === view.seats[s].stacks);
  console.log("B15217",JSON.stringify({man,phase,contact,steps:trace.map(({from,to,data})=>[from,to,JSON.parse(data)])}));
  console.log("B15090", JSON.stringify({ man, phase, stage, side, uid, buyTick, served, dark, lit, maxSpeed, flick, contact,
    touched, unlit, heard, sent, told, temper, after, lines, since, share, motion, samples: draws.length,
    draws: [draws[0], draws[Math.floor(draws.length/2)], draws.at(-1)], paid, presses, checks, ledger, money,
    pot: pot.potDollars, winners: pot.winners, push: push.tick, end: end.tick }));
  expect(phase).toBe(stage);
  expect(unlit).toEqual([]);
  expect(dark).toBeGreaterThan(3);
  expect(lit).toBeGreaterThan(0);
  expect(touched).toMatchObject([{ held: uid }, { source: uid, held: uid, open: true }]);
  expect((touched[1] as {distance:number}).distance).toBeLessThanOrEqual(HEAD_REACH_M);
  expect(heard).toMatchObject([{ tick: flick, by: "work", what: "lighter.flick" }, { tick: contact, by: "work", what: "lighter.flame_at_man" }]);
  expect(sent).toMatchObject([{ man, event: cue, dispatchedTick: contact, givenTick: contact+1,
    moment: man === "Sal" ? "C9.m02" : man === "Vince" ? "C9.m03" : null }]);
  expect(told).toMatchObject([{ man, name: cue, happenedTick: contact, tick: contact + 1 }]);
  expect(after - temper).toBe(man === "Donnie" ? 1 : 0);
  expect(paid).toMatchObject([{ what: "lighter", dollars: price, to: "house" }]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(shop.refusedPresses()).toEqual([]);
  expect([ledger, money, end.tick > contact, push.to]).toEqual([true,true,true,pot.winners]);
  expect(since).toBeGreaterThanOrEqual(contact);
  expect(motion).toBeGreaterThan(.005);
  if (man !== "Sal") expect(share).toBeGreaterThan(.5);
}, 90000);
