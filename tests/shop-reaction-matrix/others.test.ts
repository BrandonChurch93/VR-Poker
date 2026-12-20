// §7, the short stages not exercised by shop.joined-comeback. Production
// scripted shop presses, NOT physical targeting. Poker is played with the
// desktop keys. boundaries.test.ts covers the extinguisher with fingers.
import { beforeAll, expect, it } from "vitest";
import { replyWaits } from "../shop-replies/waits";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent, ManName } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { alreadyAnswered, directionFor } from "../../src/scenes/men/physicals";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack } from "../../src/scenes/table/queries";
import { MEN_NAMES, SHOP_ITEMS, type ShopItemId } from "../../src/shop/catalog";
import { usePress } from "../../src/shop/gags";
import type { ItemUseAction } from "../../src/shop/items";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENTS } from "../../src/talk/data";

beforeAll(async () => { await readTheList(); });

const stages = ["deal", "showdown", "pot"] as const;
type Stage = typeof stages[number];
type Aimed = Exclude<ShopItemId, "extinguisher" | "boombox" | "flare" | "bottle_rocket">;
type Shot = { stage: Stage | "ante"; action: ItemUseAction; event: string; man: ManName | null; afterPush?: boolean };
const seats = [...MEN_NAMES, "You"] as const;
const faces = Array.from({ length: 52 }, (_, i) => ({ id: "card." + i, ...cardOf(i) }));

function aim(item: Aimed, stage: Stage, man: ManName): Shot {
  const at = (action: ItemUseAction, event: string): Shot => ({ stage, action, event, man });
  const m = man.toLowerCase();
  switch (item) {
    case "lighter": return at({ item, kind: "flame_at_man", man }, "use.lighter.flame." + m);
    case "beer": case "whiskey_bottle": return at({ item, kind: "pour_on_man", man }, "hands.drink." + m);
    case "glass": return at({ item, kind: "throw_drink_at_man", man }, "hands.drink." + m);
    case "dice": return at({ item, kind: "throw_at_man", man }, "hands.throw." + m);
    case "peanuts": return at({ item, kind: "throw_at_man", man }, "hands.peanut." + m);
    case "ball": case "darts": case "quarters": return at({ item, kind: "throw_at_man", man }, `use.${item}.hit.${m}`);
    case "camera": return at({ item, kind: "snap", centerMan: man }, "use.camera.shot." + m);
    case "hairspray": return at({ item, kind: "spray", men: [man] }, "use.hairspray.spray." + m);
    case "firecrackers": return at({ item, kind: "throw_single", man }, "use.firecrackers.single." + m);
    case "clippers": {
      const zone = man === "Sal" ? "sides" : man === "Donnie" ? "mullet" : "hair";
      return at({ item, kind: "cut", man, zone }, `use.clippers.${zone}.${m}`);
    }
    case "tonic": return at({ item, kind: "shake_on_man", man }, `use.tonic.${man === "Sal" ? "grow" : "nothing"}.${m}`);
  }
}

function play(item: ShopItemId, shots: Shot[]) {
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop, keys = pokerKeys();
  const replies = replyWaits(n);
  const price = SHOP_ITEMS.find(x => x.id === item)!.price;
  const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
  const events: GameEvent[] = [];
  const sent: { tick: number; hand: number; stage: string; press: string }[] = [];
  const lines = new Map<string, number>();
  const opening = new Map<string, number>();
  let buy = -1, served = -1, asked = -1, prepared = false, switchedOff = false;
  n.setSource({ name: "scripted", at(tick, world) {
    const input = stillInputs(tick, config);
    const { pending, view: v, stepNumber } = world.game;
    if (!v || !pending) return input;
    if (buy < 0 && pending.what === "ante" && pending.actor === "You") {
      buy = tick;
      for (const s of seats) opening.set(s, v.seats[s].dollars + v.seats[s].putInThisHandStacks * config.game.stackValue);
      input.presses.push("shop.buy:" + item);
      return input;
    }
    // Let Sal serve in full before responding to the ante. No change to
    // the clock, pending turn, service gate, money or game autoplay.
    if (served < 0) return input;
    if (!prepared) {
      prepared = true;
      if (item === "clippers") input.presses.push(usePress({ item, kind: "switch_on" }));
      if (item === "tonic") input.presses.push(usePress({ item, kind: "open" }));
      if (item === "quarters") input.presses.push(usePress({ item, kind: "crack_roll" }));
      if (input.presses.length) return input;
    }
    const shot = shots[sent.length];
    if (shot && v.handNumber === 1 && v.stage === shot.stage && (!shot.afterPush || pending.what === "end_hand")) {
      const press = usePress(shot.action);
      sent.push({ tick, stage: v.stage, hand: v.handNumber, press });
      input.presses.push(press);
      return input;
    }
    if (item === "clippers" && sent.length === shots.length && !switchedOff) {
      switchedOff = true;
      input.presses.push(usePress({ item, kind: "switch_off" }));
    }
    if (pending.actor === "You" && stepNumber !== asked && (v.handNumber === 1 || pending.what === "ante")) {
      const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (key) { asked = stepNumber; input.presses.push(key); }
    }
    return input;
  } });
  const view = () => w.game.view!;
  const turn = () => w.game.pending?.actor === "You" && w.game.pending.what === "turn";
  const pieces = () => {
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s)), s).toBe(view().seats[s].stacks);
  };
  const deals: number[] = [];
  for (let i = 0; i < 20000 && !w.game.over; i++) {
    const tick = w.tick;
    engine.step(1);
    replies.sample();
    if (served < 0 && w.shop.bought.some(b => b.item === item)) served = w.tick;
    if (sent.at(-1)?.tick === tick && item === "boombox") {
      const playing = shots[sent.length - 1].action.kind === "play";
      expect(shop.engine().recovery.room).toMatchObject({ boomboxPlaying: playing, radioDucked: playing });
    }
    for (const h of w.game.happenings) {
      if (h.kind === "move_refused") throw Error(JSON.stringify(h));
      if (h.kind === "hand_ended") pieces();
      events.push(h);
    }
    for (const l of w.talk.speaking) if (l.momentId && l.setOffTick != null)
      lines.set(l.momentId + ":" + l.setOffTick, l.endTick);
    const deck = cardsOf(w.things);
    if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 || deck.some(c => {
      const f = faces[Number(c.data.index)];
      return !f || f.id !== c.id || f.rank !== c.data.rank || f.suit !== c.data.suit;
    })) throw Error("deck changed on " + tick);
    if (!turn() || view().stage !== "before_draw" || deals.includes(view().handNumber)) continue;
    if (deck.filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length !== 5) continue;
    for (const s of seats) {
      const ids = deck.filter(c => c.owner === s).map(c => c.id);
      expect(ids, s).toHaveLength(5);
      expect(ids.sort()).toEqual(view().seats[s].cards.map(cardIdOf).sort());
    }
    deals.push(view().handNumber);
    if (view().handNumber === 2) break;
  }
  const pot = events.find(h => h.kind === "pot_ended");
  const end = events.find(h => h.kind === "hand_ended");
  const milestones = ["deal_started", "deal_done", "showdown_started", "pot_ended", "pot_pushed", "hand_ended"];
  const path = events.filter(h => milestones.includes(h.kind));
  console.log("short", JSON.stringify({ item, price, buy, served, sent: sent.map((s, i) => [shots[i].event, s.stage, s.tick]),
    path: path.map(e => e.tick), winner: pot?.winners, amount: pot?.potDollars, next: w.tick, refused: shop.refusedPresses() }));
  expect(shop.refusedPresses()).toEqual([]);
  expect(buy).toBeGreaterThanOrEqual(0);
  expect(served).toBeGreaterThan(buy);
  expect(events.filter(e => e.kind === "money_spent")).toEqual([expect.objectContaining({ to: "house", dollars: price, what: item })]);
  expect(path.map(e => e.kind)).toEqual([...milestones, "deal_started", "deal_done"]);
  expect(deals).toEqual([1, 2]);
  expect(pot!.endedBy).toBe("showdown");
  expect(events.find(h => h.kind === "pot_pushed")!.to).toEqual(pot!.winners);
  for (const s of seats) expect(end!.dollarsAfter[s], s).toBe(opening.get(s)! - (s === "You" ? price : 0) +
    ((pot!.shares[s] ?? 0) - pot!.putInStacks[s]) * config.game.stackValue);
  pieces();
  expect(sent).toHaveLength(shots.length);
  for (const [i, { stage, action, event, man, afterPush }] of shots.entries()) {
    const { tick } = sent[i];
    expect(sent[i]).toMatchObject({ stage, hand: 1, press: usePress(action) });
    expect(tick).toBeGreaterThanOrEqual(served);
    // Stage is sampled by input before game.step. In particular, deal is
    // just one tick; the shop reads that input on the deal_done tick.
    if (stage === "deal") {
      expect(tick).toBeGreaterThan(path[0].tick);
      expect(tick).toBeLessThanOrEqual(path[1].tick);
    } else if (stage === "showdown") {
      expect(tick).toBeGreaterThan(path[2].tick);
      expect(tick).toBeLessThanOrEqual(path[3].tick);
    } else if (stage === "pot") {
      expect(tick).toBeGreaterThan(path[afterPush ? 4 : 3].tick);
      expect(tick).toBeLessThanOrEqual(path[afterPush ? 5 : 4].tick);
    }
    const row = SHOP_EVENTS.find(e => e.event === event)!;
    expect(shop.dispatchedEvents().filter(e => e.event === event), event).toEqual([expect.objectContaining({
      man, raisedTick: tick, dispatchedTick: tick, givenTick: tick + 1, moment: row.moment ?? null,
    })]);
    expect(events.filter(e => e.kind === "thing_done" && e.name === event), event)
      .toEqual([expect.objectContaining({ man, happenedTick: tick, tick: tick + 1 })]);
    if (row.moment) {
      const finish = lines.get(row.moment + ":" + tick);
      expect(finish, event + " " + row.moment).toBeDefined();
      expect(finish!, event).toBeLessThanOrEqual(w.tick);
    }
    const direction = event === "use.lighter.flame.sal" ? "C9.03" : directionFor(event);
    if (man && direction) expect(alreadyAnswered(w.men[man], direction, tick), event).toBe(true);
  }
  for (const m of MEN_NAMES) {
    const state = w.men[m];
    expect(state.replies?.waiting.filter(r => shots.some(s => s.event === r.event)) ?? []).toEqual([]);
    if (shots.some(s => s.event === state.gesture?.event)) expect(state.gesture?.done).toBe(true);
  }
  expect(shop.engine().recovery.displaced).toEqual([]);
  expect(w.things.list.filter(t => alwaysComesBack(t) && t.data.spot !== "gone" &&
    ["away", "floor", "hand"].includes(t.where)).map(t => t.id)).toEqual([]);
  replies.report("short/" + item + "/" + shots.map(s => s.stage + (s.man ?? "")).join("-"));
}

// One opponent per boundary, rotating across three nights. Each paid
// camera gets a real recharge, and the one-tick deal never needs two uses.
for (const { id } of SHOP_ITEMS) {
  if (id === "extinguisher") continue;
  if (id === "flare" || id === "bottle_rocket") {
    // Light/smoke and autonomous flight have no man as a target.
    const action: ItemUseAction = id === "flare" ? { item: id, kind: "strike" } : { item: id, kind: "launch" };
    for (const stage of stages) it(id + " during " + stage, () =>
      play(id, [{ stage, action, event: `use.${id}.${action.kind}`, man: null }]));
  } else if (id === "boombox") {
    // Test both keys at each boundary. Stop always has a running tape,
    // including when stop itself has to fall in the single deal tick.
    for (const [start, stop] of [["ante", "deal"], ["deal", "showdown"], ["showdown", "pot"], ["pot", "pot"]] as const)
      it("tape: play at " + start + ", stop at " + stop, () => play(id, [
        { stage: start, action: { item: id, kind: "play" }, event: "use.boombox.play", man: null },
        { stage: stop, action: { item: id, kind: "stop" }, event: "use.boombox.stop", man: null, afterPush: start === "pot" },
      ]));
  } else {
    for (const offset of MEN_NAMES.keys()) {
      const shots = stages.map((stage, i) => aim(id, stage, MEN_NAMES[(i + offset) % MEN_NAMES.length]));
      it(id + ": " + shots.map(s => s.stage + " " + s.man).join(", "), () => play(id, shots));
    }
  }
}
