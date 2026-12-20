// Kit 13 §§5,7. One paid pair, one table. Scripted action presses, NOT controller contact.
// shop.tonic-recut covers Sal's opposite order (tonic first) through the hands.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type ShopHair, type SpokenLine } from "../../src/core/world";
import { hairOf, shopHairOf } from "../../src/faces/hair";
import type { GameEvent } from "../../src/game/events";
import { gameNumbers } from "../../src/game/numbers";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { usePress } from "../../src/shop/gags";
import type { ItemUseAction } from "../../src/shop/items";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const original: ShopHair = {
  salBald: true, salSidesCut: false, salNewHairCut: false, vinceHairCut: false,
  donnieMulletCut: false, donnieMustacheWhole: true,
};
const men = ["Sal", "Vince", "Donnie"] as const;
const seats = [...men, "You"] as const;
const shuffle = "use.tonic.shuffle";

it("one pair clips all four areas, restores each man separately, carries Sal's hair into deal two and resets next night", () => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const w = night.engine.world, shop = night.set.shop;
  const events: GameEvent[] = [], lines: SpokenLine[] = [];
  const starts = new Map<string, number>();
  const salActions = new Set<string>();
  const salGrowth = new Set<number>();
  let input: string | undefined;
  night.setSource({ name: "scripted", at(tick) {
    const frame = stillInputs(tick, config);
    if (input) frame.presses.push(input);
    return frame;
  } });
  let grown = false;
  function step(press?: string) {
    input = press;
    night.engine.step(1);
    events.push(...w.game.happenings);
    lines.push(...w.talk.started);
    const sal = w.men.Sal;
    if (sal.lineId?.startsWith("G5.")) salActions.add([sal.lineId, sal.action, sal.gesture?.id ?? "-"].join(":"));
    if (sal.action === "answer" && sal.args[0] === "use.tonic.grow.sal") salGrowth.add(sal.actionSince);
    for (const man of men) {
      const g = w.men[man].gesture;
      if (g?.event && g.since != null && g.cue != null) starts.set(g.event + "@" + g.cue, g.since);
    }
    if (grown && (w.shop.hair.salBald || w.shop.hair.salNewHairCut || w.shop.hair.salSidesCut || shop.engine().salBald()))
      throw Error("Sal lost his full hair at " + w.tick);
  }
  function until(label: string, ready: () => boolean) {
    for (let i = 0; i < 5000 && !ready() && !w.game.over; i++) step();
    if (!ready()) throw Error(JSON.stringify({ label, tick: w.tick, pending: w.game.pending,
      refused: shop.refusedPresses(), events: shop.dispatchedEvents(), lines: lines.map(l => l.lineId) }));
  }
  const expected = { ...original };
  function checkHair() {
    expect(w.shop.hair).toEqual(expected);
    expect(shop.engine().recovery.hair).toMatchObject(expected);
    expect(shop.engine().salBald()).toBe(expected.salBald);
    expect(shop.engine().donnieMustacheWhole()).toBe(expected.donnieMustacheWhole);
  }
  const changes = () => men.flatMap(man => hairOf(man, shopHairOf(w)));
  const paid = () => events.filter(e => e.kind === "money_spent").map(e => [e.to, e.dollars]);
  const uses = () => shop.dispatchedEvents().filter(e => /^use\.(clippers|tonic)\./.test(e.event));
  until("first ante", () => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  checkHair();
  const initial = w.game.view!.seats.You.dollars;
  const total = w.game.view!.totalDollars;
  const prices: [string, number][] = [];
  for (const item of ["clippers", "tonic"] as const) {
    step("shop.buy:" + item);
    until(item, () => w.shop.bought.some(b => b.item === item) &&
      w.things.list.some(t => t.kind === item && t.where === "table" && t.asleep));
    prices.push(["house", SHOP_ITEMS.find(i => i.id === item)!.price]);
    expect(paid()).toEqual(prices);
    expect(w.game.view!.seats.You.dollars).toBe(initial - prices.reduce((s, [, p]) => s + p, 0));
    expect(worthOf(moneyOf(w.things, "You"))).toBe(w.game.view!.seats.You.stacks);
  }
  const names: string[] = [];
  function act(action: Extract<ItemUseAction, { kind: "cut" | "shake_on_man" }>, name: string, line: string, patch: Partial<ShopHair>) {
    expect(w.game.view).toMatchObject({ handNumber: 1, stage: "ante" });
    const cue = w.tick;
    step(usePress(action));
    Object.assign(expected, patch);
    checkHair();
    grown = !expected.salBald;
    names.push(name);
    expect(uses().map(e => e.event)).toEqual(names);
    const event = uses().at(-1)!;
    expect(event).toMatchObject({ dispatchedTick: cue, man: action.man });
    const response = () => lines.find(l => l.setOffTick === cue && l.lineId === line);
    until(name, () => (response()?.endTick ?? Infinity) <= w.tick);
    expect(response()!.momentId).toBe(event.moment);
    expect(event.givenTick).toBe(cue + 1);
    if (action.man !== "Sal") expect(starts.get(name + "@" + cue), name).toBeGreaterThanOrEqual(cue);
    expect(events.filter(e => e.kind === "thing_done" && e.name === name && e.happenedTick === cue)).toHaveLength(1);
    checkHair();
    console.log("PAIR", JSON.stringify({ name, cue, line, start: response()!.startTick,
      gesture: starts.get(name + "@" + cue) ?? null, changes: changes() }));
  }
  step(usePress({ item: "clippers", kind: "switch_on" }));
  act({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" },
    "use.clippers.sides.sal", "G5.07", { salSidesCut: true });
  act({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" },
    "use.clippers.hair.vince", "G5.06", { vinceHairCut: true });
  act({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" },
    "use.clippers.mullet.donnie", "G5.03", { donnieMulletCut: true });
  act({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" },
    "use.clippers.mustache.donnie", "G5.05", { donnieMustacheWhole: false });
  expect(changes()).toEqual(["sal.sides", "vince.strip", "donnie.mullet", "donnie.mustache"]);
  step(usePress({ item: "clippers", kind: "switch_off" }));
  step(usePress({ item: "tonic", kind: "open" }));
  act({ item: "tonic", kind: "shake_on_man", man: "Donnie" },
    "use.tonic.grow.donnie", "G5.11", { donnieMulletCut: false, donnieMustacheWhole: true });
  expect(changes()).toEqual(["sal.sides", "vince.strip"]);
  act({ item: "tonic", kind: "shake_on_man", man: "Vince" },
    "use.tonic.grow.vince", "G5.12", { vinceHairCut: false });
  expect(changes()).toEqual(["sal.sides"]);
  act({ item: "tonic", kind: "shake_on_man", man: "Sal" },
    "use.tonic.grow.sal", "G5.13", { salBald: false, salSidesCut: false });
  expect(changes()).toEqual(["sal.grown"]);
  expect(shop.engine().recovery.hair.salShufflePending).toBe(true);

  // Play by name, without advancing any game, dealer or shop clock independently.
  let last = -1;
  const settled = () => w.game.view?.handNumber === 2 &&
    w.things.list.filter(t => t.kind === "card" && t.owner === "You" && t.asleep && t.data.spot === "row" && !t.data.path).length === 5;
  for (let i = 0; i < 40000 && !settled() && !w.game.over; i++) {
    const { pending, stepNumber, view } = w.game;
    if (pending?.actor !== "You" || last === stepNumber) { step(); continue; }
    last = stepNumber;
    const stacks = pending.what === "ante" ? gameNumbers().anteStacks : view!.toCallStacks;
    const move = pending.what === "show" ? { do: "show" } :
      (pending.what === "ante" || pending.what === "turn") && stacks > 0
        ? { do: "push_stacks", stacks: Math.min(stacks, view!.seats.You.stacks) } : { do: "knock" };
    step("move:" + JSON.stringify(move));
  }
  expect(settled(), JSON.stringify(w.game.pending)).toBe(true);
  const end = events.find(e => e.kind === "hand_ended")!;
  expect(Object.values(end.dollarsAfter).reduce((a, b) => a + b, 0)).toBe(total - prices.reduce((s, [, p]) => s + p, 0));
  const flow = events.filter(e => (e.hand === 1 && ["pot_ended", "pot_pushed", "hand_ended"].includes(e.kind)) ||
    (e.hand === 2 && ["shuffle_started", "deal_started", "deal_done"].includes(e.kind)));
  expect(flow.map(e => e.kind)).toEqual(["pot_ended", "pot_pushed", "hand_ended", "shuffle_started", "deal_started", "deal_done"]);
  expect(uses().map(e => e.event)).toEqual([...names, shuffle]);
  const callback = uses().at(-1)!;
  // We grew the hair during ante, before the first deal. The first shuffle with
  // hair is hand one's; hand two is a chance to catch a repeated callback.
  const shuffles = events.filter(e => e.kind === "shuffle_started");
  expect(shuffles.map(e => e.hand)).toEqual([1, 2]);
  expect(shuffles[0].tick).toBeGreaterThan(uses().at(-2)!.dispatchedTick);
  expect(callback).toMatchObject({ moment: "G5.m12", raisedTick: shuffles[0].tick });
  expect(shop.engine().recovery.hair.salShufflePending).toBe(false);
  until(shuffle, () => lines.some(l => l.lineId === "G5.15" && l.setOffTick === callback.dispatchedTick));
  expect(lines.filter(l => l.lineId === "G5.15")).toHaveLength(1);
  // Sal's cut is a line gesture, his growth a whole-body answer, neither a
  // shop-cued gesture on the route sampled for the other two men.
  expect([...salActions].some(s => s.startsWith("G5.07:") && s.endsWith(":G5.07"))).toBe(true);
  expect(salGrowth.size).toBe(1);
  expect([...salGrowth][0]).toBeGreaterThanOrEqual(uses().at(-2)!.dispatchedTick);
  console.log("SHUFFLE", JSON.stringify({ shuffles: shuffles.map(e => e.tick), callback,
    salGrowth: [...salGrowth], salActions: [...salActions] }));
  for (const seat of seats) {
    expect(worthOf(moneyOf(w.things, seat))).toBe(w.game.view!.seats[seat].stacks);
    expect(w.things.list.filter(t => t.kind === "card" && t.owner === seat)).toHaveLength(5);
  }
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  checkHair();
  console.log("DEAL", JSON.stringify({ paid: paid(), flow: flow.map(e => [e.kind, e.tick]), tick: w.tick, changes: changes() }));
  step("watch.leave");
  until("leave", () => w.game.over);
  expect(paid()).toEqual(prices);
  expect(shop.refusedPresses()).toEqual([]);
  expect(uses().map(e => e.event)).toEqual([...names, shuffle]);
  expect(night.notes).toEqual([]);
  const fresh = startNight({ preset: "night.later", seed: 1987, memory: w.talk.memory });
  fresh.engine.step(10);
  expect(fresh.engine.world.game.started).toBe(true);
  expect(fresh.engine.world.shop.hair).toEqual(original);
  expect(fresh.set.shop.engine().recovery.hair).toEqual({ ...original, salShufflePending: false });
  expect(men.flatMap(m => hairOf(m, shopHairOf(fresh.engine.world)))).toEqual([]);
  console.log("RESET", JSON.stringify({ left: w.tick, fresh: fresh.engine.world.shop.hair }));
});
