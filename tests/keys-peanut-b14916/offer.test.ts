import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, ThingHappening, Vec3 } from "../../src/core/world";
import { add, dist, lerp3, scale, sub } from "../../src/hands/math";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { peanutsLeft } from "../../src/scenes/table/peanut";
import { gripPointOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { MEN_NAMES } from "../../src/shop/catalog";
import type { GameEvent } from "../../src/game/events";

// B14895 physical withdrawal and pitch; B14867 key controls and ledger.
// Supply neither shopping commands nor a poker move nor a contact.
it("one paid peanut during the keys decision, one return and one settled ring", () => {
  const n = startNight({ seed: 1, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const planner = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keyboard = pokerKeys(), played: [string,number][] = [];
  const rules = config.game, seats = [...MEN_NAMES, "You"] as const;
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const events: GameEvent[] = [], balances = () => [w.game.view!.potStacks,...seats.map(s=>w.game.view!.seats[s].stacks)];
  let spent = 0, offer = -1, keysEnabled = false, staked = false, middle = false, before = "";
  let wrist: Pose | undefined, closed = false;
  n.setSource({ name: planner.name, at(t, world) {
    const input = planner.at(t, world);
    if (input.presses.length || input.hands.right.holds !== undefined || input.hands.left.holds !== undefined)
      throw Error("not fingers alone");
    if (wrist) {
      const h = input.hands.right;
      h.wrist = wrist;
      h.pinch = closed ? 1 : 0;
      h.curl = closed ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
      h.joints = jointsOf("right", wrist, h.pinch, h.curl);
    }
    const p = world.game.pending;
    if (keysEnabled && p?.actor === "You") {
      const key = p.what === "stake_keys" ? "y" : p.what === "draw" ? "d" : p.what === "show" ? "s" : null;
      if (key && !played.some(([k]) => k === key)) {
        const action = keyboard.press(world, key);
        if (action) { input.presses.push(action); played.push([key,t]); }
      }
    }
    return input;
  } });
  const sale: unknown[] = [], shifts: unknown[] = [], flight: unknown[] = [], game: unknown[] = [];
  const rows: (ThingHappening & { tick: number })[] = [], replies: unknown[] = [], lines: unknown[] = [];
  const acts = new Set<string>();
  const byId = (id: string) => w.things.list.find(t => t.id === id)!;
  const held = () => w.hands.right.holds, more = () => w.hands.more.right;
  let id = "", last: string | null = null, launch = -1, hit = -1, returned = -1, nearest = Infinity;
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      engine.step(1);
      if (!w.hands.right.tracked || w.hands.autoplay) throw Error("lost player input");
      if (held() !== last) {
        last = held();
        shifts.push([tick, last, more().lastHeld, more().letGoAt, more().grabbedAt]);
      }
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "money_spent") { sale.push([e.what, e.dollars, e.to]); spent += e.dollars; }
        if (e.kind === "keys_offered") { offer = w.tick; before = JSON.stringify(balances()); }
        if (e.kind === "keys_staked") staked = true;
        if (e.kind === "keys_lost") staked = false;
        if (e.kind === "thing_done" && e.name === "hands.peanut.donnie") game.push([e.tick, e.happenedTick]);
      }
      if (w.game.view) {
        const sums = balances(), total = rules.startMoney + MEN_NAMES.length * rules.menStartMoney;
        if (sums.some(s => !Number.isInteger(s) || s < 0) || w.game.view.totalDollars !== total ||
            sums.reduce((a,b)=>a+b) * rules.stackValue + spent !== total)
          throw Error(JSON.stringify({ tick, sums, spent, total }));
        if (offer >= 0 && played.length === 0 && (w.game.view.stage !== "keys_offer" ||
            w.game.pending?.what !== "stake_keys" || w.game.pending.actor !== "You" ||
            w.game.view.seats.You.stacks || before !== JSON.stringify(sums))) throw Error("offer changed at " + tick);
        const cards = cardsOf(w.things), rings = w.things.list.filter(t => t.kind === "keys");
        if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 ||
            new Set(cards.map(c => c.data.rank + ":" + c.data.suit)).size !== 52) throw Error("deck at " + tick);
        if (rings.length !== 1 || rings[0] !== ring) throw Error("ring at " + tick);
        if (staked && ring.data.spot === "pot" && !ring.data.path) middle = true;
        if (staked && middle && (ring.data.spot !== "pot" || ring.owner !== null || ring.heldBy !== null))
          throw Error("ring left pot at " + tick);
      }
      if (launch < 0) continue;
      const nut = byId(id);
      if (!nut) continue;
      if (hit < 0 && tick - launch < 50) flight.push([tick, ...nut.p, ...nut.v]);
      for (const row of w.things.happened) if (row.id === id) {
        rows.push({ ...row, tick });
        if (row.what === "hit" && row.on === "Donnie" && hit < 0) hit = tick;
      }
      for (const r of w.shop.peanutReplies ?? []) replies.push({ ...r });
      for (const a of w.things.peanutActs ?? []) if (a.man === "Donnie") {
        acts.add(a.id + ":" + a.since);
        if (a.released && returned < 0) returned = tick;
      }
      if (returned >= 0 && nut.where === "air") nearest = Math.min(nearest, dist(nut.p, w.hands.head.p));
      for (const l of w.talk.started) if (l.momentId === "C6.m04") lines.push([l.lineId, l.setOffTick]);
    }
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  function until(done:()=>boolean, limit=4000) {
    for (let i=0; i<limit && !done(); i++) step();
    expect(done(), JSON.stringify({tick:w.tick, paid:sale, card:w.shop.card, pending:w.game.pending,
      orders:w.shop.orders, skipped:planner.skipped, offer})).toBe(true);
  }
  function act(...steps:ScriptStep[]) {
    planner.add(steps);
    until(()=>planner.idle());
    expect(planner.skipped).toEqual([]);
  }
  until(()=>w.game.pending?.what==="ante" && w.game.pending.actor==="You");
  // Three floor orders first. Leave felt space for the bowl, and don't
  // wait out the decision while Sal serves the final purchase.
  const box = ["boombox","Fun and games",50] as const;
  const basket = [box,box,box,["peanuts","Buy it again",10],["extinguisher","Bad ideas",40]] as const;
  act(tap("open"));
  for (const [i,[item,category]] of basket.entries()) {
    if (w.shop.card.category !== category) act(tap({category}));
    act(tap({item}),tap("buy"),tap("back"));
    if (i === basket.length-1) break;
    until(()=>w.shop.bought.length === i+1 && !w.shop.serve && !w.shop.held.length);
    console.log("served",w.tick,item,w.shop.bought.at(-1),offer);
  }
  until(()=>offer>=0);
  console.log("decision",JSON.stringify({offer,tick:w.tick,sale,items:w.things.list.filter(t=>t.data.bought).map(t=>[t.id,t.kind,t.where,t.p])}));
  expect(sale).toEqual(basket.map(([item,,price])=>[item,price,"house"]));
  expect(spent).toBe(rules.startMoney);
  const bowl = byId(w.shop.bought.find(b=>b.item==="peanuts")!.uid);
  expect(bowl).toMatchObject({ kind: "peanut_bowl", where: "table", data: { bought: bowl.id } });
  const full = config.shop.peanutsPerBowl;
  expect(peanutsLeft(bowl)).toBe(full);
  wrist = structuredClone(w.hands.right.wrist);
  const move = (to: Vec3, count: number) => {
    const { p, q } = wrist!;
    for (let i = 1; i <= count; i++) {
      wrist = { p: lerp3(p, to, i / count), q };
      step();
    }
  };
  const pick = add(sub(wrist.p, gripPointOf(wrist)), add(bowl.p, [0,.02,0]));
  move(add(pick, [0,.15,0]), 40);
  move(pick, 15);
  closed = true;
  step(22);
  console.log("purchase", JSON.stringify({ offer, sale, bowl: [bowl.id, bowl.p, peanutsLeft(bowl)], shifts,
    grip: gripPointOf(w.hands.right.wrist), nuts: w.things.list.filter(t => t.kind === "peanut").map(t => [t.id,t.p,t.data]) }));
  expect(peanutsLeft(bowl)).toBe(full - 1);
  id = held()!;
  const nut = byId(id);
  expect(nut).toMatchObject({ kind: "peanut", heldBy: "right", owner: "You", data: { from: bowl.id } });
  const made = nut.data.madeAt;
  expect(made).toBeLessThanOrEqual(more().grabbedAt);
  move(add(pick, [0,.16,0]), 15);
  // Four ticks of continuous wrist movement; the hand opens on the last.
  const end: Vec3 = [.08, 1.13, .46], duration = .54;
  const aim: Vec3 = w.men.Donnie.headDrawn!.p;
  const velocity = add(scale(sub(aim, end), 1 / duration), [0, 9.81 * duration / 2, 0]);
  const delta = scale(velocity, 1 / config.clock.tickHz);
  const start = add(wrist.p, sub(sub(end, scale(delta, 3)), nut.p));
  move(start, 32);
  step(8);
  expect(held()).toBe(id);
  expect(w.shop.temper.Donnie).toBe(0);
  move(add(start, scale(delta, 3)), 3);
  launch = w.tick;
  closed = false;
  move(add(start, scale(delta, 4)), 1);
  expect([held(), more().lastHeld, more().letGoAt, nut.where]).toEqual([null, id, launch, "air"]);
  move(add(pick,[0,.2,0]),30);
  step(460);
  const heard = n.set.shop.heardByHands().filter(e=>e.by==="throw");
  const dispatch = n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.peanut."));
  const sounds = w.sound.events.filter(e=>e.id.startsWith("peanut.") && e.action==="play" && e.tick>=launch);
  console.log("contact",JSON.stringify({offer,before,launch,id,hit,returned,nearest,heard,dispatch,shifts,flight,
    rows,replies,acts:[...acts],game,lines,temper:w.shop.temper.Donnie,sounds:sounds.map(s=>[s.tick,s.id,s.at])}));
  expect(launch).toBeGreaterThan(offer);
  expect(peanutsLeft(bowl)).toBe(full-1);
  expect(hit).toBeGreaterThan(launch);
  expect(rows.filter(r=>r.what==="hit" && r.on==="Donnie")).toHaveLength(1);
  expect(heard).toEqual([{tick:hit,by:"throw",what:"throw_peanut.Donnie"}]);
  expect(dispatch).toMatchObject([{event:"hands.peanut.donnie",raisedTick:hit}]);
  expect(game).toEqual([[hit+1,hit]]);
  expect(w.shop.temper.Donnie).toBe(1);
  expect(replies).toEqual([{man:"Donnie",thing:id,tick:hit}]);
  expect(acts).toEqual(new Set([id+":"+(hit+2)]));
  expect(returned).toBeGreaterThan(hit);
  expect(Number.isFinite(nearest) && nearest>.3).toBe(true);
  const land = rows.find(r=>r.tick>returned && r.what==="landed" && r.on==="felt")!;
  expect(land).toBeDefined();
  expect(sounds.filter(e=>e.tick>=returned && e.id==="peanut.land").map(e=>[e.tick,e.at])).toEqual([[land.tick,land.at]]);
  expect(lines.filter(l=>Array.isArray(l) && l[0]==="C6.11")).toEqual([["C6.11",hit]]);
  expect(w.game.pending).toMatchObject({actor:"You",what:"stake_keys"});
  until(()=>w.tick>=offer+16*config.clock.tickHz);
  keysEnabled = true;
  until(()=>w.game.over,16000);
  const path = ["out_of_money","keys_offered","keys_staked",...MEN_NAMES.map(()=>"keys_matched"),
    "deal_done","showdown_started","pot_ended","pot_pushed","keys_lost","hand_ended","night_ended"];
  const route = events.filter(e=>path.includes(e.kind));
  console.log("settlement",JSON.stringify({sale,played,middle,route,ring:[ring.id,ring.where,ring.owner],sums:balances(),end:w.tick}));
  expect(played.map(([key])=>key)).toEqual(["y","d","s"]);
  expect(played[0][1]).toBeGreaterThan(land.tick);
  expect(events.filter(e=>e.kind==="move_refused" || e.kind==="player_left" || e.kind==="keys_kept")).toEqual([]);
  expect(route.map(e=>e.kind)).toEqual(path);
  expect(middle).toBe(true);
  expect(ring).toMatchObject({where:"table",owner:"Sal",heldBy:null,asleep:true});
  expect(route.at(-1)).toMatchObject({reason:"lost_keys_hand",playerDollars:0});
  const pot = events.find(e=>e.kind==="pot_ended")!;
  expect(pot).toMatchObject({keysHand:true,endedBy:"showdown",potStacks:MEN_NAMES.length*rules.keysMatchStacks});
  expect(events.find(e=>e.kind==="pot_pushed")!.to).toEqual(pot.winners);
  expect(n.set.shop.engine().givenBack).toEqual([]);
  expect(w.shop.bought.map(b=>b.item)).toEqual(basket.map(b=>b[0]));
  expect(worthOf(potOf(w.things))).toBe(0);
  for (const seat of seats) {
    const initial = seat==="You" ? 0 : rules.menStartMoney/rules.stackValue;
    const stake = seat==="You" ? 0 : rules.keysMatchStacks;
    expect(pot.putInStacks[seat]).toBe(stake);
    expect(w.game.view!.seats[seat].stacks).toBe(initial-stake+(pot.shares[seat]??0));
    expect(worthOf(moneyOf(w.things, seat))).toBe(w.game.view!.seats[seat].stacks);
  }
  expect(game).toEqual([[hit+1,hit]]);
  expect(replies).toHaveLength(1);
}, 180_000);
