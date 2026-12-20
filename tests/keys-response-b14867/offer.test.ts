// §7. Semantic shop buys and uses; live pokerKeys shortcuts. No hand pose,
// mounted prop, target geometry, throw, collision, or speech is supplied.
// Use names (including the man) ARE supplied. This does not prove aim.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { alreadyAnswered, directionFor } from "../../src/scenes/men/physicals";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { MEN_NAMES } from "../../src/shop/catalog";
import { useOfPress, usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENT } from "../../src/talk/data";
import { basket, cases, hz, plan, price, type Scenario } from "./plan";

beforeAll(async () => { console.log((await readTheList()).said); });
const seats = [...MEN_NAMES, "You"] as const;
const rules = config.game;
const total = rules.startMoney + MEN_NAMES.length * rules.menStartMoney;
const path = ["out_of_money", "keys_offered", "keys_staked", ...MEN_NAMES.map(() => "keys_matched"),
  "deal_done", "showdown_started", "pot_ended", "pot_pushed", "keys_lost", "hand_ended", "night_ended"];

function play(row: Scenario) {
  const { item, steps } = plan(row);
  const { orders, last } = basket(item);
  const n = startNight({ mode: "live", seed: 1, byHands: true, autoplay: false });
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys();
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const events: GameEvent[] = [], lines: SpokenLine[] = [];
  const sent: { tick: number; press: string }[] = [], played: [string, number][] = [];
  const marks: string[] = [];
  let spent = 0, offer = -1, finalBuy = -1, middle = false, staked = false;
  let balances: number[] = [];
  const money = () => [w.game.view!.potStacks, ...seats.map(s => w.game.view!.seats[s].stacks)];
  n.setSource({ name: "scripted", at(tick, world) {
    const input = stillInputs(tick, config);
    const { pending, view } = world.game;
    const order = orders[tick - 200];
    if (order) input.presses.push("shop.buy:" + order);
    if (pending?.actor !== "You" || !view) return input;
    if (pending.what === "ante" && finalBuy < 0 && world.shop.bought.length === orders.length &&
        !world.shop.serve && !world.shop.held.length) {
      expect(view.seats.You.dollars).toBe(price(last));
      finalBuy = tick;
      input.presses.push("shop.buy:" + last);
    }
    if (offer < 0) return input;
    if (pending.what === "stake_keys") {
      const step = steps[sent.length];
      if (step && tick === offer + step.offset) {
        expect(view.stage).toBe("keys_offer");
        const press = usePress(step.action);
        expect(useOfPress(press)).toEqual(step.action);
        sent.push({ tick, press });
        input.presses.push(press);
      }
      // Give each of the three answers room, still four seconds inside
      // the original offer. No timer or pending turn is changed by the test.
      if (tick < offer + (rules.keysHoldSeconds - 4) * hz) return input;
    }
    const key = pending.what === "stake_keys" ? "y" : pending.what === "draw" ? "d" : pending.what === "show" ? "s" : null;
    if (key && !played.some(([k]) => k === key)) {
      const press = keys.press(world, key);
      if (press) { played.push([key, tick]); input.presses.push(press); }
    }
    return input;
  } });

  while (!w.game.over && w.tick < 20_000) {
    const tick = w.tick;
    n.engine.step(1);
    lines.push(...w.talk.started);
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "money_spent") spent += e.dollars;
      if (e.kind === "keys_offered") { offer = w.tick; balances = money(); }
      if (e.kind === "keys_staked") staked = true;
      if (e.kind === "keys_lost") staked = false;
    }
    const v = w.game.view;
    if (!v) continue;
    const sums = money();
    if (sums.some(s => s < 0 || !Number.isInteger(s)) || v.totalDollars !== total ||
        sums.reduce((a, b) => a + b) * rules.stackValue + spent !== total ||
        seats.some(s => v.seats[s].dollars !== v.seats[s].stacks * rules.stackValue))
      throw Error(JSON.stringify({ tick, sums, spent, total, game: v.totalDollars }));
    if (offer >= 0 && !played.length && (v.stage !== "keys_offer" || w.game.pending?.what !== "stake_keys" ||
        w.game.pending.actor !== "You" || v.seats.You.stacks || sums.some((s, i) => balances[i] !== s)))
      throw Error("offer changed before Y: " + JSON.stringify({ tick, sums, balances, pending: w.game.pending }));
    const deck = cardsOf(w.things);
    if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
        new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52) throw Error("deck at " + tick);
    const rings = w.things.list.filter(t => t.kind === "keys");
    if (rings.length !== 1 || rings[0] !== ring) throw Error("ring at " + tick);
    if (staked && ring.data.spot === "pot" && !ring.data.path) middle = true;
    if (staked && middle && (ring.data.spot !== "pot" || ring.owner !== null || ring.heldBy !== null))
      throw Error("ring left pot at " + tick);
    if (sent.at(-1)?.tick === tick) {
      const { event, man } = steps[sent.length - 1];
      const r = shop.engine().recovery;
      if (man && event) {
        const m = r.men[man];
        if (m.wetUntilTick !== null) marks.push("wet:" + man);
        if (m.sootyUntilTick !== null) marks.push("soot:" + man);
        if (m.frostedUntilTick !== null) marks.push("frost:" + man);
      }
      if (r.room.boomboxPlaying && r.room.radioDucked) marks.push("playing");
      if (r.room.flareLitUntilTick !== null) marks.push("burning");
      if (r.room.rocketLaunchedAtTick === tick) marks.push("launched");
    }
  }

  const hits = steps.flatMap(({ event, man, offset }) => {
    if (!event) return [];
    const tick = offer + offset, moment = SHOP_EVENT.get(event)!.moment ?? null;
    const id = event === "use.lighter.flame.sal" ? "C9.03" : directionFor(event);
    const answer = id && man ? alreadyAnswered(w.men[man], id, tick) : null;
    const words = moment ? lines.filter(l => l.momentId === moment && l.setOffTick === tick)
      .map(l => [l.lineId, l.startTick, l.cutTick ?? l.endTick]) : [];
    const dispatch = shop.dispatchedEvents().filter(e => e.event === event);
    const receipts = events.filter(e => e.kind === "thing_done" && e.name === event);
    return [{ event, tick, man, moment, answer, words, dispatch, receipts }];
  });
  const payment = events.filter(e => e.kind === "money_spent");
  const route = events.filter(e => path.includes(e.kind));
  console.log("B14867", JSON.stringify({ row, offer, balances, finalBuy, payment, orders: w.shop.bought, sent,
    hits, marks, played, middle, refused: shop.refusedPresses(), route, end: w.tick, pending: w.game.pending }));
  return { n, w, shop, orders, last, offer, finalBuy, item, steps, sent, hits, marks, played, middle,
    ring, route, payment, events };
}

for (const row of cases) describe(row + " at keys_offer", () => {
  let p: ReturnType<typeof play>;
  beforeAll(() => { p = play(row); });
  it("serves before zero and accepts every named action at the same offer", () => {
    const { w, shop, orders, last, offer, finalBuy, item, steps, sent, payment, hits } = p;
    expect(finalBuy).toBeGreaterThan(0);
    expect(offer).toBeGreaterThan(finalBuy);
    expect(payment.map(e => [e.to, e.what, e.dollars])).toEqual([...orders, last].map(id => ["house", id, price(id)]));
    expect(payment.every(e => e.tick < offer)).toBe(true);
    expect(w.shop.bought.map(b => b.item)).toEqual([...orders, last]);
    expect(w.shop.bought.find(b => b.item === item)!.tick).toBeLessThan(finalBuy);
    expect(shop.refusedPresses()).toEqual([]);
    expect(sent).toEqual(steps.map(s => ({ tick: offer + s.offset, press: usePress(s.action) })));
    if (!["boombox", "flare", "bottle_rocket"].includes(row)) expect(hits.map(h => h.man)).toEqual(MEN_NAMES);
    for (const { event, tick, man, moment, dispatch, receipts, answer } of hits) {
      expect.soft(dispatch, event).toMatchObject([{ man, moment, raisedTick: tick, dispatchedTick: tick, givenTick: tick + 1 }]);
      expect.soft(receipts, event).toMatchObject([{ man, happenedTick: tick, tick: tick + 1 }]);
      expect.soft(answer, event).not.toBe(false);
    }
  });
  it("stakes the same ring, settles the key hand, and accounts for every stack", () => {
    const { w, played, middle, ring, route, events, shop } = p;
    expect(played.map(([k]) => k)).toEqual(["y", "d", "s"]);
    expect(events.filter(e => e.kind === "move_refused" || e.kind === "player_left" || e.kind === "keys_kept")).toEqual([]);
    expect(route.map(e => e.kind)).toEqual(path);
    expect(middle).toBe(true);
    expect(ring).toMatchObject({ where: "table", owner: "Sal", heldBy: null, asleep: true });
    expect(w.game.over).toBe(true);
    expect(route.at(-1)).toMatchObject({ reason: "lost_keys_hand", playerDollars: 0 });
    const pot = events.find(e => e.kind === "pot_ended")!;
    expect(pot).toMatchObject({ keysHand: true, endedBy: "showdown", potStacks: MEN_NAMES.length * rules.keysMatchStacks });
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(shop.engine().givenBack).toEqual([]);
    expect(worthOf(potOf(w.things))).toBe(0);
    for (const s of seats) {
      const initial = s === "You" ? 0 : rules.menStartMoney / rules.stackValue;
      const stake = s === "You" ? 0 : rules.keysMatchStacks;
      expect(pot.putInStacks[s], s).toBe(stake);
      expect(w.game.view!.seats[s].stacks, s).toBe(initial - stake + (pot.shares[s] ?? 0));
      expect(worthOf(moneyOf(w.things, s)), s).toBe(w.game.view!.seats[s].stacks);
    }
  });
  it("recovers temporary effects and leaves no protected piece or response stranded", () => {
    const { w, shop, hits, marks } = p, r = shop.engine().recovery;
    const mark = row === "extinguisher" ? "frost" : row === "fire" ? "soot" :
      ["beer", "whiskey_bottle", "glass", "hairspray"].includes(row) ? "wet" : null;
    if (mark) expect(marks).toEqual(MEN_NAMES.map(m => mark + ":" + m));
    if (row === "tonic") expect(r.hair.salBald).toBe(false);
    if (row === "camera") expect(r.room.prints.map(p => p.subject)).toEqual(MEN_NAMES);
    if (row === "boombox") expect(marks).toContain("playing");
    if (row === "flare") expect(marks).toContain("burning");
    if (row === "bottle_rocket") expect(marks).toContain("launched");
    expect(r.room).toMatchObject({ extinguisherBlasting: false, flareLitUntilTick: null, boomboxPlaying: false, radioDucked: false });
    for (const m of MEN_NAMES) {
      expect(r.men[m]).toEqual({ wetUntilTick: null, sootyUntilTick: null, frostedUntilTick: null, injured: false });
      const state = w.men[m];
      expect(state.replies?.waiting.filter(q => hits.some(h => h.event === q.event)) ?? []).toEqual([]);
      if (hits.some(h => h.event === state.gesture?.event)) expect(state.gesture?.done).toBe(true);
    }
    expect(r.displaced).toEqual([]);
    expect(w.things.list.filter(t => alwaysComesBack(t) && t.data.spot !== "gone" &&
      ["away", "floor", "hand"].includes(t.where)).map(t => t.id)).toEqual([]);
  });
  it("strict speech: each named moment starts from its own cause", () => {
    for (const h of p.hits) if (h.moment) expect.soft(h.words.length, h.event + " " + h.moment).toBeGreaterThan(0);
  });
});
