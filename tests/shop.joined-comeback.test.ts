// Section 7 across the four stages promised by shop.comeback. One paid order per first hand:
// no extra money, direct engine calls to buy/use, made-up protected ids or edits to the game clock.
// These are scripted shop presses, NOT measured controller input. shop.by-hands covers contacts;
// shop.section7-joined covers actual throws of keys, both cards, pile and pot and the firecracker jolt.
import { beforeAll, describe, expect, it } from "vitest";
import { replyWaits } from "./shop-replies/waits";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { alreadyAnswered, directionFor } from "../src/scenes/men/physicals";
import { alwaysComesBack } from "../src/scenes/table/queries";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { usePress } from "../src/shop/gags";
import type { ItemUseAction } from "../src/shop/items";
import { readTheList } from "../src/sound/testing/listread";
import { SHOP_EVENTS } from "../src/talk/data";

const men = ["Sal", "Vince", "Donnie"] as const;
const stages = ["ante", "before_draw", "draw", "after_draw"] as const;
type Stage = typeof stages[number];
type Man = typeof men[number];
type Use = { at: number; action: ItemUseAction; event?: string };
const hz = config.clock.tickHz;

// Separate aimed presses, allowing the camera its full recharge. The boombox, flare and rocket have
// room-wide, not aimed, uses. No synthetic launch target or fictitious answer from a man.
function uses(item: ShopItemId): Use[] {
  const steps: Use[] = [];
  const add = (seconds: number, action: ItemUseAction, event?: string) => {
    steps.push({ at: Math.round(seconds * hz), action, event });
  };
  if (item === "flare") add(0, { item, kind: "strike" }, "use.flare.strike");
  if (item === "boombox") {
    add(0, { item, kind: "play" }, "use.boombox.play");
    add(8, { item, kind: "stop" }, "use.boombox.stop");
  }
  if (item === "bottle_rocket") add(0, { item, kind: "launch" }, "use.bottle_rocket.launch");
  if (item === "tonic") add(0, { item, kind: "open" });
  if (item === "clippers") add(0, { item, kind: "switch_on" });
  if (item === "quarters") add(0, { item, kind: "crack_roll" });
  if (item === "extinguisher") add(0, { item, kind: "pull_pin" });
  men.forEach((man: Man, i) => {
    const m = man.toLowerCase();
    const t = 1 + i * Math.max(3.1, config.shop.cameraRechargeSeconds + 0.1);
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
  });
  if (item === "clippers") add(9, { item, kind: "switch_off" });
  return steps;
}

beforeAll(async () => { console.log((await readTheList()).said); });

function play(item: ShopItemId, stage: Stage) {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const w = night.engine.world;
  const replies = replyWaits(night);
  const shop = night.set.shop;
  const steps = uses(item);
  const lastUse = Math.max(...steps.map(s => s.at));
  const due = new Map<number, string>();
  const sent = new Map<string, number>();
  const done: string[] = [];
  const lines = new Map<string, number>();
  const gestures = new Set<string>();
  const shots = new Set<number>();
  // B10231: source.at sees the input tick. After step(1), w.tick is already tick + 1,
  // so shots.has(w.tick) could never check a shot. Record the actual input, including
  // preparation/release presses that have no named event, before any system advances.
  const inputs: { tick: number; press: string; hand: number | undefined; stage: string | undefined }[] = [];
  const seen = new Set<string>();
  let served = -1, start = -1, end = -1, ended = -1, deal = -1;
  let paid = 0;
  const buy = 30;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = stillInputs(tick, config);
      if (tick === buy) input.presses.push(`shop.buy:${item}`);
      if (start < 0 && served >= 0 && tick >= served + 1.5 * hz && world.game.view?.stage === stage) {
        start = tick;
        for (const s of steps) due.set(start + s.at, usePress(s.action));
      }
      const press = due.get(tick);
      if (press) {
        input.presses.push(press);
        const event = steps.find(s => s.at === tick - start)?.event;
        if (event) {
          sent.set(event, tick);
          shots.add(tick);
        }
      }
      for (const press of input.presses) {
        inputs.push({ tick, press, hand: world.game.view?.handNumber, stage: world.game.view?.stage });
      }
      return input;
    },
  });
  // Let the dealer finish. No test-side advances of a queue, line, stage or recovery timer.
  for (let i = 0; i < 40_000; i++) {
    // Use the item before paying. Otherwise the scripted player's short ante wait
    // can put the last presses in before_draw. Only the player's input waits:
    // service, talk, dealer and other seats keep running on every tick.
    if (stage === "ante" && w.game.view?.handNumber === 1 &&
        w.game.pending?.what === "ante" && w.game.pending.actor === "You") {
      w.hands.autoplay = start >= 0 && w.tick > start + lastUse;
    }
    night.engine.step(1);
    replies.sample();
    const view = w.game.view;
    if (served < 0 && w.shop.bought.some(b => b.item === item)) served = w.tick;
    if (view?.handNumber === 1) seen.add(view.stage);
    for (const line of w.talk.speaking) {
      if (line.momentId && line.setOffTick != null && shots.has(line.setOffTick)) {
        lines.set(`${line.momentId}:${line.setOffTick}`, line.endTick);
      }
    }
    for (const man of men) {
      const g = w.men[man].gesture;
      if (g?.event && g.since != null && g.cue === sent.get(g.event)) gestures.add(g.event);
    }
    if (w.game.pending?.what === "end_hand" && end < 0) end = w.tick;
    for (const ev of w.game.happenings) {
      if (ev.kind === "money_spent" && ev.to === "house") paid += ev.dollars;
      if (ev.kind === "thing_done" && sent.has(ev.name)) done.push(ev.name);
      if (ev.kind === "hand_ended") ended = w.tick;
      if (ev.kind === "deal_done" && ended >= 0) deal = w.tick;
    }
    if (deal >= 0 && w.things.list.filter(t => t.kind === "card" && t.owner === "You" && t.asleep && t.data.spot === "row" && !t.data.path).length === 5) break;
  }
  const expected = steps.flatMap(s => s.event ? [s.event] : []);
  const details = { item, stage, paid, served, start, sent: Object.fromEntries(sent), done, lines: Object.fromEntries(lines), gestures: [...gestures], end, ended, deal, tick: w.tick, refused: shop.refusedPresses() };
  console.log("JOINED", JSON.stringify(details));
  expect(night.notes).toEqual([]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(served).toBeGreaterThan(buy);
  expect(paid).toBe(SHOP_ITEMS.find(x => x.id === item)!.price);
  expect(stages.filter(s => !seen.has(s))).toEqual([]);
  expect(expected.length).toBeGreaterThan(0);
  expect([...sent.keys()]).toEqual(expected);
  expect(done).toEqual(expected);
  for (const event of expected) {
    const row = SHOP_EVENTS.find(e => e.event === event)!;
    const tick = sent.get(event)!;
    const reply = shop.dispatchedEvents().find(e => e.event === event && e.dispatchedTick === tick);
    expect(reply, event).toMatchObject({ man: row.man, givenTick: tick + 1, moment: row.moment ?? null });
    if (row.moment) {
      const lineEnd = lines.get(`${row.moment}:${tick}`);
      expect(lineEnd, `${event}: ${row.moment} set off by tick ${tick}`).toBeDefined();
      expect(lineEnd!, event).toBeLessThanOrEqual(w.tick);
    }
    // A receipt and an actual stroke are distinct: a wager can preempt a stroke.
    // Record starts above; assert the receipt and check for stuck replies below.
    const id = event === "use.lighter.flame.sal" ? "C9.03" : directionFor(event);
    if (id && (row.man === "Sal" || row.man === "Vince" || row.man === "Donnie")) {
      expect(alreadyAnswered(w.men[row.man], id, tick), `${row.man}: ${event} receipt for tick ${tick}`).toBe(true);
    }
  }
  expect(end).toBeGreaterThan(Math.max(...sent.values()));
  expect(ended).toBeGreaterThan(end);
  expect(deal).toBeGreaterThan(ended);
  expect(w.game.view?.handNumber).toBe(2);
  expect(shop.engine().recovery.displaced).toEqual([]);
  expect(shop.engine().temper.vinceConfiscatedUids).toEqual([]);
  for (const man of men) {
    const state = w.men[man];
    expect((state.replies?.waiting ?? []).filter(r => sent.has(r.event)), man).toEqual([]);
    if (state.gesture?.event && sent.has(state.gesture.event)) expect(state.gesture.done, man).toBe(true);
  }
  const lost = w.things.list.filter(t => alwaysComesBack(t) && t.data.spot !== "gone" && ["floor", "away", "hand"].includes(t.where));
  expect(lost.map(t => [t.id, t.where])).toEqual([]);
  const view = w.game.view!;
  expect(worthOf(potOf(w.things))).toBe(view.potStacks);
  for (const seat of [...men, "You"] as const) {
    expect(worthOf(moneyOf(w.things, seat)), seat).toBe(view.seats[seat].stacks);
    expect(w.things.list.filter(t => t.kind === "card" && t.owner === seat), seat).toHaveLength(5);
  }
  expect(w.things.list.filter(t => t.kind === "card" && t.owner === "You" && t.asleep && t.data.spot === "row" && !t.data.path)).toHaveLength(5);
  // Compare against the full plan, not the map of due ticks: a collision or missing use
  // must fail. The buy precedes hand one. Every use must be in the requested first-hand
  // stage, not just the first use or the tick when its schedule was set.
  expect(steps.length).toBeGreaterThan(0);
  expect(inputs).toHaveLength(1 + steps.length);
  expect(inputs).toEqual([
    { tick: buy, press: `shop.buy:${item}`, hand: 0, stage: "none" },
    ...steps.map(s => ({ tick: start + s.at, press: usePress(s.action), hand: 1, stage })),
  ]);
  replies.report("joined/" + item + "/" + stage);
}

describe("section 7: a paid use through end_hand and the next deal", () => {
  it("covers the full catalog", () => expect(new Set(SHOP_ITEMS.map(i => i.id)).size).toBe(18));
  for (const { id } of SHOP_ITEMS) for (const stage of stages) {
    it(`${id} during ${stage}`, () => play(id, stage));
  }
});
