// kit/13-SHOP §§5,7. One continuous night, driven only by fingers and wrists.
// Extend the sweep and prop-frost controls to an open betting turn and actual payout.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Quat, Thing, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dot, lerp3, norm, qAxis, qMul, qNorm, qSlerp, rot, sub } from "../../src/hands/math";
import { FAN, scriptFor } from "../../src/hands/player-script";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { dollarsWorth, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { isManFrosted } from "../../src/shop/comeback";
import { MARK_HOLD, MARK_MOMENTS } from "../../src/shop/markhold";
import { firstProp } from "../../src/shop/propfrost";
import { manInStream, nozzleOf, STREAM } from "../../src/shop/stream";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

const men = ["Sal", "Vince", "Donnie"] as const;
const seats = [...men, "You"] as const;
const thaw = config.shop.frostThawSeconds * config.clock.tickHz;

it("paid finger sweep over live cards, cash and pot: thaw, fold, payout and deal again", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop, room = shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let side: HandSide = "right", turn: Quat | undefined, place: Vec3 | undefined;
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (turn && place) {
      const h = input.hands[side];
      h.wrist = { p: place, q: qMul(turn, h.wrist.q) };
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    return input;
  } });
  const events: GameEvent[] = [];
  const order = new Map<string, string>();
  const phases = new Map<string, number>();
  const slide: [number, string, Vec3][] = [];
  const cards = () => w.things.list.filter(t => t.kind === "card" && t.owner !== null);
  const mine = () => cards().filter(t => t.owner === "You");
  const row = () => mine().filter(t => t.where === "table" && t.asleep && t.data.spot === "row" && !t.data.path);
  const turnDue = () => w.game.pending?.actor === "You" && w.game.pending.what === "turn";
  const anteDue = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  const piece = (t: Thing) => [t.id, t.owner, t.data.spot, t.where, ...t.p,
    t.kind === "card" ? String(t.data.rank) + t.data.suit : dollarsWorth(t)];
  const protectedState = () => {
    const v = w.game.view!;
    return JSON.stringify([v.handNumber, v.stage, v.potDollars, potOf(w.things).map(piece),
      seats.map(s => [v.seats[s].dollars, moneyOf(w.things, s).map(piece)]), mine().map(piece), v.seats.You.cards]);
  };
  const agree = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) {
      expect(worthOf(moneyOf(w.things, s)), s).toBe(v.seats[s].stacks);
      expect(cards().filter(t => t.owner === s)).toHaveLength(5);
    }
    expect(new Set(cards().map(t => String(t.data.rank) + t.data.suit)).size).toBe(20);
    expect(mine().map(t => String(t.data.rank) + t.data.suit).sort())
      .toEqual(v.seats.You.cards.map(c => String(c.rank) + c.suit).sort());
  };
  const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher.blast."));
  const mechanical = new Map<string, number>(), visible = new Map<string, number>(), replyEnd = new Map<string, number>();
  let guard = "", lastBottle = -1;
  const bottleUntil = () => w.shop.propFrost?.find(m => m.id === "whiskey_bottle")?.until;
  const step = () => {
    engine.step(1);
    const input = engine.lastInputs!;
    if (input.presses.length || input.hands.left.holds !== undefined || input.hands.right.holds !== undefined)
      throw Error("not finger-only input");
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      events.push(e);
    }
    for (const o of room.buying.queue) {
      order.set(o.orderId, o.uid);
      if (!phases.has(o.phase)) phases.set(o.phase, w.tick);
      if (o.phase === "sliding") {
        const carried = w.things.list.find(t => t.id === o.uid && t.data.bought === o.uid && t.data.path);
        if (carried) slide.push([w.tick, carried.id, [...carried.p]]);
      }
    }
    if (!guard) return;
    if (!turnDue() || protectedState() !== guard)
      throw Error("turn or protected pieces changed at " + w.tick + ": " + protectedState());
    // Use acts on the input tick. Recovery and the published world have advanced one tick.
    for (const m of men) {
      const hit = hits().find(e => e.event === "use.extinguisher.blast." + m.toLowerCase());
      if (!hit) continue;
      const deadline = hit.dispatchedTick + thaw;
      const frozen = w.tick < deadline;
      expect(room.recovery.men[m].frostedUntilTick, m + " tick " + w.tick).toBe(frozen ? deadline : null);
      expect(isManFrosted(room.recovery, m, w.tick)).toBe(frozen);
      if (w.tick === deadline) mechanical.set(m, w.tick);
      // The drawn mark can last through the answer and then fade. It is not the mechanical timer.
      const mark = w.shop.marks[m].frostUntil;
      const line = w.talk.speaking.find(l => l.speaker === m && l.momentId === MARK_MOMENTS.frost[m]);
      if (line) {
        expect(mark).toBeGreaterThan(w.tick);
        replyEnd.set(m, line.cutTick ?? line.endTick);
      }
      if (frozen) expect(mark).toBeGreaterThan(w.tick);
      if (mark === null && !visible.has(m)) visible.set(m, w.tick);
      if (visible.has(m)) expect(mark).toBeNull();
    }
    if (w.shop.blast?.until === null) {
      expect(w.hands[side].holds).toBe(uid);
      const horn = { id: uid, kind: tank.kind, ...w.hands.more[side].thing! };
      if (firstProp(w, horn)?.id === "whiskey_bottle") lastBottle = w.tick;
    }
    if (lastBottle >= 0) expect(bottleUntil()).toBe(w.tick < lastBottle + thaw ? lastBottle + thaw : undefined);
  };
  const wait = (ready: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ready(); i++) step();
    expect(ready(), "tick " + w.tick + " pending " + JSON.stringify(w.game.pending)).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle(), 1500);
    expect(hands.skipped).toEqual([]);
  };
  const ante = () => play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep => ({ do: "tap_card", hand: "right", target });
  wait(anteDue, 1800);
  const bank = w.game.view!.seats.You.dollars;
  expect(config.shop.frostThawSeconds).toBe(5);
  const total = seats.reduce((sum, s) => sum + w.game.view!.seats[s].dollars, w.game.view!.potDollars);
  play(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1, SERVED_BY_TICKS);
  const { uid, tick: delivered } = w.shop.bought[0];
  const spent = events.filter(e => e.kind === "money_spent");
  console.log("serve", JSON.stringify({ order: [...order], phases: [...phases], spent, delivered, uid,
    first: slide[0], last: slide.at(-1), bank, after: w.game.view!.seats.You.dollars }));
  expect([...order]).toEqual([["order_1", uid]]);
  expect(w.game.view!.seats.You.dollars).toBe(bank - 40);
  expect(new Set(slide.map(s => s[1]))).toEqual(new Set([uid]));
  expect(slide.at(-1)![2]).not.toEqual(slide[0][2]);
  expect(spent).toEqual([expect.objectContaining({ to: "house", what: "extinguisher", dollars: 40 })]);
  expect(phases.get("sliding")).toBeGreaterThan(spent[0].tick);
  expect(delivered).toBeGreaterThan(phases.get("sliding")!);
  expect(w.sound.events.filter(e => e.id === "shop.slide")).toHaveLength(1);
  const tank = w.things.list.find(t => t.id === uid)!;
  wait(() => tank.asleep && tank.where === "table", 180);
  expect(tank).toMatchObject({ kind: "extinguisher", data: { bought: uid } });
  ante();
  wait(() => turnDue() && row().length === 5 && potOf(w.things).every(t => t.asleep), 5000);
  expect(w.game.view!.stage).toBe("before_draw");
  expect(w.game.view!.potDollars).toBeGreaterThan(0);
  agree();
  side = tank.p[0] < 0 ? "left" : "right";
  const at: [number, number] = [tank.p[0], tank.p[2]];
  guard = protectedState();
  console.log("protected", w.tick, guard);
  play({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .3 }, { do: "squeeze", hand: side });
  expect(w.hands[side].holds).toBe(uid);
  expect(w.shop.blast).toBeNull();
  const heard = () => shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what);
  expect(heard()).toEqual(["extinguisher.pull_pin"]);

  const tool = () => ({ kind: tank.kind, ...w.hands.more[side].thing! });
  const neutral: Quat = [0, 0, 0, 1], sky = qAxis([1, 0, 0], .7);
  const start = [...w.hands[side].wrist.p] as Vec3, raised: Vec3 = [side === "left" ? -.12 : .16, 1.2, .57];
  const nozzle = nozzleOf(tool())!, offset = sub(nozzle.from, start);
  const toward = (point: Vec3) => {
    let q = neutral;
    for (let i = 0; i < 6; i++) {
      const u = rot(q, nozzle.along), v = norm(sub(point, add(raised, rot(q, offset))));
      q = qMul(qNorm([...cross(u, v), 1 + dot(u, v)]), q);
    }
    return q;
  };
  const move = (to: Quat, ticks: number, live = true, end = raised) => {
    const from = turn ?? neutral, p = place ?? start;
    for (let i = 1; i <= ticks; i++) {
      turn = qSlerp(from, to, i / ticks);
      place = lerp3(p, end, i / ticks);
      step();
      expect(w.hands[side].holds).toBe(uid);
      if (live) {
        expect(w.shop.blast?.until).toBeNull();
        expect(engine.lastInputs!.hands[side].pinch).toBeGreaterThan(.9);
      }
    }
  };
  move(sky, 40, false);
  hands.add([{ do: "squeeze", hand: side, seconds: 7 }]);
  wait(() => w.shop.blast?.until === null, 60);
  const since = w.shop.blast!.since;
  expect(manInStream(w, tool())).toBeNull();
  expect(hits()).toEqual([]);
  for (const m of men) {
    move(toward(w.men[m].headDrawn!.p), 42);
    expect(manInStream(w, tool())).toBe(m);
  }
  const aimed = [];
  for (const t of [potOf(w.things)[0], row()[2], moneyOf(w.things, "You")[0]]) {
    move(toward(t.p), 42);
    const ray = nozzleOf(tool())!, delta = sub(t.p, ray.from);
    const cosine = dot(ray.along, norm(delta));
    console.log("target", w.tick, t.id, cosine, ray.from, t.p);
    expect(cosine).toBeGreaterThan(Math.cos(STREAM.extinguisher.halfDeg * Math.PI / 180));
    expect(Math.hypot(...delta)).toBeLessThan(STREAM.extinguisher.rangeM);
    aimed.push([t.id, w.tick, cosine]);
  }
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  move(toward(bottle.p), 42);
  expect(bottleUntil()).toBe(w.tick + thaw);
  wait(() => hands.idle(), 180);
  const released = w.shop.blast!.until!;
  expect(lastBottle).toBe(released - 1);
  expect(room.recovery.room.extinguisherBlasting).toBe(false);
  expect(hits().map(e => e.event)).toEqual(men.map(m => "use.extinguisher.blast." + m.toLowerCase()));
  expect(heard()).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze",
    "extinguisher.sweep", "extinguisher.sweep", "extinguisher.sweep", "extinguisher.release"]);
  expect(w.sound.events.filter(e => e.id === "ext.blast" && e.action !== "set").map(e => [e.action, e.key]))
    .toEqual([["play", "ext.blast"], ["stop", "ext.blast"]]);
  move(neutral, 40, false, start);
  turn = place = undefined;
  play({ do: "put", hand: side, at }, { do: "rest", hand: side });
  wait(() => w.tick >= released - 1 + thaw && visible.size === 3, MARK_HOLD.waitTicks + MARK_HOLD.maxLineTicks + thaw);
  expect(mechanical.size).toBe(3);
  expect(w.shop.blast).toBeNull();
  expect(w.shop.propFrost).toBeUndefined();
  expect(room.recovery.displaced).toEqual([]);
  console.log("sweep", JSON.stringify({ since, aimed, hits: hits(), released, lastBottle, bottleThaw: lastBottle + thaw,
    mechanical: [...mechanical], replyEnd: [...replyEnd], visible: [...visible], safeThrough: w.tick }));
  for (const m of men) {
    expect(replyEnd.has(m), m).toBe(true);
    expect(visible.get(m), m).toBe(replyEnd.get(m)! + thaw);
  }
  guard = "";
  agree();

  // A physical fold, not an injected move. Wait for the other seats to finish.
  const after = events.length;
  play(...scriptFor(config, tablePort, w, { do: "cards_past_line", cards: [] }, false)!);
  wait(anteDue, 30000);
  expect(events.slice(after).filter(e => e.kind === "move" && e.seat === "You")).toEqual([expect.objectContaining({ move: "fold" })]);
  ante();
  wait(() => w.game.view?.handNumber === 2 && row().length === 5 && turnDue() && potOf(w.things).every(t => t.asleep), 5000);
  const payout = events.slice(after).filter(e => ["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"].includes(e.kind));
  expect(payout.map(e => e.kind)).toEqual(["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"]);
  const ended = events.find(e => e.kind === "hand_ended")!;
  expect(seats.reduce((sum, s) => sum + ended.dollarsAfter[s], 0)).toBe(total - 40);
  expect(events.filter(e => e.kind === "money_spent")).toEqual(spent);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(2);
  expect(order.size).toBe(1);
  expect(hits()).toHaveLength(3);
  expect(room.recovery.room.extinguisherBlasting).toBe(false);
  expect(shop.refusedPresses()).toEqual([]);
  expect(hands.skipped).toEqual([]);
  agree();
  console.log("payout", JSON.stringify({ payout, handTwo: protectedState() }));
}, 120000);
