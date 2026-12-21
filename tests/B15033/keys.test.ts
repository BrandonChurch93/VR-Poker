// §7 keys_offer. Scripted shop and keyboard inputs, not tracked hand contact.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { alreadyAnswered, directionFor } from "../../src/scenes/men/physicals";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { MEN_NAMES, SHOP_ITEMS, type ShopItemId } from "../../src/shop/catalog";
import { usePress } from "../../src/shop/gags";
import type { ItemUseAction } from "../../src/shop/items";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENTS } from "../../src/talk/data";
import { replyWaits } from "../shop-replies/waits";

beforeAll(async () => { await readTheList(); });

const groups = [
  ["camera", "glass", "quarters"],
  ["extinguisher", "beer", "ball"],
  ["tonic", "darts", "lighter"],
  ["clippers", "hairspray", "peanuts"],
  ["whiskey_bottle", "dice", "firecrackers"],
] as const;
const seats = [...MEN_NAMES, "You"] as const;
const rules = config.game, hz = config.clock.tickHz;
type Man = typeof MEN_NAMES[number];
const price = (id: ShopItemId) => SHOP_ITEMS.find(i => i.id === id)!.price;

it("partitions the aimed catalog; no invented room targets", () => {
  expect(groups.flat().slice().sort()).toEqual(SHOP_ITEMS.map(i => i.id)
    .filter(i => !["boombox", "flare", "bottle_rocket"].includes(i)).sort());
  expect(new Set(MEN_NAMES).size).toBe(3);
});

// Match shop.joined-comeback's action/event pairs, one man per slot this time.
function plan(items: readonly ShopItemId[], rotation: number) {
  const steps: { at: number; action: ItemUseAction; event?: string; man: Man }[] = [];
  items.forEach((item, i) => {
    const man = MEN_NAMES[(i + rotation) % 3], m = man.toLowerCase(), t = 2 + i * 4;
    const add = (seconds: number, action: ItemUseAction, event?: string) =>
      steps.push({ at: seconds * hz, action, man, event });
    if (item === "tonic") add(t - 1, { item, kind: "open" });
    if (item === "clippers") add(t - 1, { item, kind: "switch_on" });
    if (item === "quarters") add(t - 1, { item, kind: "crack_roll" });
    if (item === "extinguisher") add(t - 1, { item, kind: "pull_pin" });
    switch (item) {
      case "lighter": add(t, { item, kind: "flame_at_man", man }, `use.lighter.flame.${m}`); break;
      case "whiskey_bottle": case "beer": add(t, { item, kind: "pour_on_man", man }, `hands.drink.${m}`); break;
      case "glass": add(t, { item, kind: "throw_drink_at_man", man }, `hands.drink.${m}`); break;
      case "dice": add(t, { item, kind: "throw_at_man", man }, `hands.throw.${m}`); break;
      case "peanuts": add(t, { item, kind: "throw_at_man", man }, `hands.peanut.${m}`); break;
      case "darts": case "ball": case "quarters": add(t, { item, kind: "throw_at_man", man }, `use.${item}.hit.${m}`); break;
      case "camera": add(t, { item, kind: "snap", centerMan: man }, `use.camera.shot.${m}`); break;
      case "hairspray": add(t, { item, kind: "spray", men: [man] }, `use.hairspray.spray.${m}`); break;
      case "firecrackers": add(t, { item, kind: "throw_single", man }, `use.firecrackers.single.${m}`); break;
      case "extinguisher":
        add(t, { item, kind: "blast", men: [man] }, `use.extinguisher.blast.${m}`);
        add(t + 1, { item, kind: "release" });
        break;
      case "clippers": {
        const zone = man === "Sal" ? "sides" : man === "Donnie" ? "mullet" : "hair";
        add(t, { item, kind: "cut", man, zone }, `use.clippers.${zone}.${m}`);
        break;
      }
      case "tonic": add(t, { item, kind: "shake_on_man", man }, `use.tonic.${man === "Sal" ? "grow" : "nothing"}.${m}`); break;
    }
    if (item === "clippers") add(t + 1, { item, kind: "switch_off" });
  });
  return steps;
}

for (const group of groups) for (const r of [0, 1, 2]) {
  it(group.join("/") + " rotation " + r, () => {
    const n = startNight({ mode: "live", seed: 1, byHands: true, autoplay: false });
    const w = n.engine.world, shop = n.set.shop, keys = pokerKeys();
    const waits = replyWaits(n);
    const ring = w.things.list.find(t => t.kind === "keys")!;
    const steps = plan(group, r), events: GameEvent[] = [], queue: string[] = [];
    const played: [string, number][] = [], hits: unknown[] = [];
    const balances = () => [w.game.view!.potStacks, ...seats.map(s => w.game.view!.seats[s].stacks)];
    let offer = -1, spent = 0, frozen = "", play = false, staked = false, middle = -1;
    const state = () => JSON.stringify({ group, r, tick: w.tick, offer, frozen, spent, pending: w.game.pending,
      served: w.shop.bought.map(b => [b.item,b.tick]), hits, played, middle, refused: shop.refusedPresses() });
    n.setSource({ name: "scripted", at(tick, world) {
      const input = stillInputs(tick, config);
      if (queue.length) input.presses.push(queue.shift()!);
      const p = world.game.pending;
      if (play && p?.actor === "You") {
        const key = p.what === "stake_keys" ? "y" : p.what === "draw" ? "d" : p.what === "show" ? "s" : null;
        const press = key && keys.press(world, key);
        if (key && press && !played.some(([k]) => k === key)) {
          played.push([key, tick]);
          input.presses.push(press);
        }
      }
      return input;
    } });
    const step = () => {
      n.engine.step(1);
      waits.sample();
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "money_spent") spent += e.dollars;
        if (e.kind === "keys_offered") { offer = w.tick; frozen = JSON.stringify(balances()); }
        if (e.kind === "keys_staked") staked = true;
        if (e.kind === "keys_lost") staked = false;
        if (e.kind === "move_refused" || e.kind === "player_left") throw Error(JSON.stringify(e) + state());
      }
      const view = w.game.view;
      if (!view) return;
      const deck = cardsOf(w.things), rings = w.things.list.filter(t => t.kind === "keys");
      if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
          new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52) throw Error("deck " + state());
      if (rings.length !== 1 || rings[0] !== ring) throw Error("ring " + state());
      if (staked && middle < 0 && ring.data.spot === "pot" && !ring.data.path) middle = w.tick;
      if (staked && middle >= 0 && (ring.data.spot !== "pot" || ring.owner !== null || ring.heldBy !== null))
        throw Error("ring left pot " + state());
      const sums = balances();
      if (sums.some(s => !Number.isInteger(s) || s < 0) || view.totalDollars !== rules.startMoney + 3 * rules.menStartMoney ||
          sums.reduce((a,b) => a+b) * rules.stackValue + spent !== view.totalDollars) throw Error("ledger " + state());
      if (offer >= 0 && !played.length && (view.stage !== "keys_offer" || w.game.pending?.what !== "stake_keys" ||
          w.game.pending.actor !== "You" || view.seats.You.dollars || view.potStacks !== 3 * rules.anteStacks ||
          spent !== rules.startMoney ||
          JSON.stringify(sums) !== frozen)) throw Error("decision changed " + state());
    };
    const until = (done: () => boolean) => {
      for (let i = 0; i < 16000 && !done() && !w.game.over; i++) step();
      expect(done(), state()).toBe(true);
    };
    until(() => w.tick >= 200);
    // $50 or $60 in targets, two floor orders, then one final debit.
    const last = group[0] === "camera" ? "extinguisher" : group[0] === "whiskey_bottle" ? "boombox" : "camera";
    const basket: ShopItemId[] = ["boombox", "boombox", ...group, last];
    expect(basket.reduce((a,b) => a + price(b), 0)).toBe(rules.startMoney);
    queue.push(...basket.slice(0,-1).map(i => "shop.buy:" + i));
    until(() => w.shop.bought.length === basket.length - 1 && !w.shop.held.length && !w.shop.serve &&
      w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    expect(w.game.view!.seats.You.dollars).toBe(price(last));
    queue.push("shop.buy:" + last);
    until(() => offer >= 0);
    for (const man of MEN_NAMES) {
      expect(events.filter(e => e.kind === "ante_paid" && e.seat === man))
        .toMatchObject([{ stacks: rules.anteStacks }]);
    }
    for (const { at, action, event, man } of steps) {
      until(() => w.tick >= offer + at);
      const order = w.shop.bought.find(b => b.item === action.item)!;
      expect(order.tick).toBeLessThan(offer);
      const loose = shop.engine().buying.looseItems.find(l => l.uid === order.uid);
      // crack_roll consumes this night's only roll. Check both sides of
      // the conversion, not possession of an intact roll at throw time.
      if (action.item === "quarters" && action.kind === "throw_at_man") {
        expect(loose).toBeUndefined();
        expect(shop.engine().looseQuartersMade).toBeGreaterThan(0);
      } else {
        if (action.item === "quarters") expect(shop.engine().looseQuartersMade).toBe(0);
        expect(loose, state()).toMatchObject({ itemId: action.item, confiscatedByVince: false, broken: false });
      }
      queue.push(usePress(action));
      step();
      if (!event) continue;
      const tick = offer + at;
      const { room, men, hair } = shop.engine().recovery;
      switch (action.item) {
        case "camera": expect(room.prints.some(p => p.subject === man)).toBe(true); break;
        case "lighter": expect(room.lighterLit).toBe(true); break;
        case "firecrackers": expect(room.startledAtTick).not.toBeNull(); break;
        case "glass": case "beer": case "whiskey_bottle": case "hairspray":
          expect(men[man].wetUntilTick).toBeGreaterThan(tick); break;
        case "extinguisher": expect(men[man].frostedUntilTick).toBeGreaterThan(tick); break;
        case "clippers":
          expect(man === "Sal" ? hair.salSidesCut : man === "Vince" ? hair.vinceHairCut : hair.donnieMulletCut).toBe(true);
          break;
        case "tonic": expect(hair.salBald).toBe(man !== "Sal"); break;
      }
      step();
      const row = SHOP_EVENTS.find(e => e.event === event)!;
      const replies = shop.dispatchedEvents().filter(e => e.event === event && e.dispatchedTick === tick);
      expect(replies, state() + event).toHaveLength(1);
      expect(replies[0]).toMatchObject({ man: row.man, moment: row.moment ?? null, givenTick: tick + 1 });
      const done = events.filter(e => e.kind === "thing_done" && e.name === event);
      expect(done, state()).toHaveLength(1);
      expect(done[0]).toMatchObject({ tick: tick + 1, happenedTick: tick });
      hits.push([action.item, man, order.uid, order.tick, event, tick, replies[0].givenTick]);
    }
    until(() => w.tick >= offer + 15 * hz);
    expect(hits).toHaveLength(3);
    for (const { event, at } of steps) if (event) {
      const id = event === "use.lighter.flame.sal" ? "C9.03" : directionFor(event);
      const target = SHOP_EVENTS.find(e => e.event === event)!.man;
      if (id && (target === "Sal" || target === "Vince" || target === "Donnie"))
        expect(alreadyAnswered(w.men[target], id, offer + at), event + state()).toBe(true);
    }
    play = true;
    until(() => w.game.over);
    expect(played.map(([k]) => k)).toEqual(["y", "d", "s"]);
    expect(played[0][1]).toBe(offer + 15 * hz);
    expect(shop.refusedPresses()).toEqual([]);
    expect(n.notes).toEqual([]);
    const charges = events.filter(e => e.kind === "money_spent");
    expect(charges.map(e => [e.to, e.what, e.dollars, e.tick < offer])).toEqual(basket.map(i => ["house", i, price(i), true]));
    const path = ["out_of_money","keys_offered","keys_staked",...MEN_NAMES.map(() => "keys_matched"),
      "deal_done","showdown_started","pot_ended","pot_pushed","keys_lost","hand_ended","night_ended"];
    const route = events.filter(e => path.includes(e.kind));
    expect(route.map(e => e.kind)).toEqual(path);
    for (const man of MEN_NAMES) {
      expect(events.filter(e => e.kind === "keys_matched" && e.man === man))
        .toMatchObject([{ stacks: rules.keysMatchStacks - rules.anteStacks }]);
    }
    expect(middle).toBeGreaterThan(offer);
    expect(route.at(-1)).toMatchObject({ reason: "lost_keys_hand", playerDollars: 0 });
    const pot = events.find(e => e.kind === "pot_ended")!;
    expect(pot).toMatchObject({ keysHand: true, endedBy: "showdown", potStacks: 3 * rules.keysMatchStacks });
    expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
    expect(ring).toMatchObject({ where: "table", owner: pot.winners[0], heldBy: null, asleep: true });
    expect(worthOf(potOf(w.things))).toBe(0);
    for (const s of seats) {
      const paid = s === "You" ? 0 : rules.keysMatchStacks;
      const initial = s === "You" ? 0 : rules.menStartMoney / rules.stackValue;
      expect(pot.putInStacks[s]).toBe(paid);
      expect(w.game.view!.seats[s].stacks).toBe(initial - paid + (pot.shares[s] ?? 0));
      expect(worthOf(moneyOf(w.things, s))).toBe(w.game.view!.seats[s].stacks);
    }
    waits.report("B15033/" + group[0] + "/" + r);
    console.log("KEYS33", JSON.stringify({ ...JSON.parse(state()), charges: charges.map(e => [e.what,e.tick,e.dollars]),
      route: route.map(e => [e.kind,e.tick]), balances: balances(), owner: ring.owner }));
  }, 90000);
}
