// THE PLATE OF AN ORDER PAID FOR AND NOT YET REACHED FOR (the lead's B9321), AND NO SERVE BEFORE THE MONEY IS AWAY
// (B9325). The shop's builder, Dec 16, 2026.
//
// BEFORE (592361c30b): with the price taken by his hand before the reach (B9264) the paid order was in `held` and in
// neither `world.shop.orders` nor `world.shop.serve`, so the plate a drawing reads from the world (plate.ts,
// plateFromWorld) said BUY while the engine's own said ORDERED; and on the one tick the price was asked of the game
// the world said a serve in phase "taking_payment", which his body (stepped every 4th tick) could begin and leave.
// NOW such an order is an order still: in `orders` from the press to its reach, named in `world.shop.priceDue`
// while its price lies for his hand; `world.shop.serve` is the reach and the slide alone.
//
// Asserted by state and ticks of the game, never by wall seconds. Three nights: the thing handed over; the leave
// before his touch; the leave after his touch (the joiner's give-back, B9280). And the night of five things (B9287).
// What is NOT here: the drawn plate (a picture), a headset (UNKNOWN: nothing here is called MET).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { plateFromWorld } from "../src/shop/plate";
import type { ShopItemId } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

const LEAVE = 'move:{"do":"leave"}';

type Seen = {
  /** Ticks on which the world's plate and the engine's own differ, as "tick item: world / engine". */
  apart: string[];
  /** Ticks from the press to the thing lying (or the night's end) on which the world's plate is not ORDERED with 1 order. */
  notOrdered: string[];
  /** Ticks on which the world says a serve in phase "taking_payment". */
  payServe: number[];
  /** Ticks on which Sal's body is in "serve" for an order whose price has stacks still lying for his hand, or none yet taken. */
  serveBeforeMoney: string[];
  /** Ticks after the night's end on which a plate is ORDERED or a list holds an order. */
  afterEnd: string[];
  debits: { what: string; tick: number; dollars: number }[];
  bought: string[];
  over: number | null;
  givenBack: number[];
  first: Map<string, number>;
  lies: Map<string, number>;
  pressed: number | null;
  touch: number | null;
};

/** One night stepped tick by tick; `leave` says when the leave is pressed, by state. */
const watch = (
  night: ReturnType<typeof startNight>,
  items: string[],
  bound: number,
  press: (w: World, touch: number | null) => string[],
): Seen => {
  const w = night.engine.world as World;
  const shop = night.set.shop.engine();
  const s: Seen = { apart: [], notOrdered: [], payServe: [], serveBeforeMoney: [], afterEnd: [], debits: [], bought: [], over: null, givenBack: [], first: new Map(), lies: new Map(), pressed: null, touch: null };
  /** uid of each order by its item, from the debit (world.shop.held). */
  const priceAway = new Map<string, boolean>();
  while (w.tick < bound && !(s.over !== null && w.tick > s.over + 600) && !(s.over === null && items.every((i) => s.lies.has(i)) && !w.shop.serve)) {
    const add = press(w, s.touch);
    if (add.includes(LEAVE)) s.pressed = w.tick;
    night.engine.step(1);
    const t = w.tick;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; dollars?: number; givenBack?: number }[]) {
      if (h.kind === "money_spent" && h.to === "house") s.debits.push({ what: String(h.what), tick: t, dollars: Number(h.dollars) });
      if ((h.kind === "player_left" || h.kind === "night_ended") && typeof h.givenBack === "number") s.givenBack.push(h.givenBack);
    }
    const taken = w.things.owedTaken;
    if (taken && taken.tick === t - 1 && taken.kind === "purchase" && s.touch === null) s.touch = taken.tick;
    if (w.game.view?.nightOver && s.over === null) s.over = t;
    for (const b of w.shop.bought ?? []) if (!s.lies.has(b.item)) s.lies.set(b.item, t);
    // The money of an order is away when it is held and no purchase stack lies or travels for his hand.
    const lying = w.things.list.some((x) => x.kind === "stack" && x.data.owedKind === "purchase" && x.where !== "away");
    const owed = (w.things.owed ?? []).some((r) => r.stacks > 0);
    for (const h of w.shop.held ?? []) priceAway.set(h.uid, !lying && !owed && (w.shop as { priceDue?: string }).priceDue !== h.uid);
    if (w.shop.serve?.phase === "taking_payment") s.payServe.push(t);
    const sal = w.men.Sal;
    if (sal.action === "serve") {
      const uid = String(sal.args[0]);
      const inServe = w.shop.serve?.uid === uid && w.shop.serve.phase !== "taking_payment";
      if (!inServe && priceAway.get(uid) !== true && !(w.shop.bought ?? []).some((b) => b.uid === uid)) s.serveBeforeMoney.push(`${t}: serve ${JSON.stringify(sal.args)}`);
    }
    for (const item of items) {
      const world = plateFromWorld(w.shop, item);
      const own = shop.plate(item as ShopItemId);
      if (world.word !== own.word || world.orders !== own.orders) s.apart.push(`${t} ${item}: world ${world.word} ${world.orders} / engine ${own.word} ${own.orders}`);
      if (world.word === "ORDERED" && !s.first.has(item)) s.first.set(item, t);
      const from = s.first.get(item);
      if (s.over === null && from !== undefined && !s.lies.has(item) && (world.word !== "ORDERED" || world.orders !== 1)) s.notOrdered.push(`${t} ${item}: ${world.word} ${world.orders}`);
      if (s.over !== null && t > s.over && (world.word === "ORDERED" || world.orders !== 0)) s.afterEnd.push(`${t} ${item}: ${world.word} ${world.orders}`);
    }
    if (s.over !== null && t > s.over && ((w.shop.orders ?? []).length > 0 || (w.shop.held ?? []).length > 0 || w.shop.serve || (w.shop as { priceDue?: string }).priceDue !== undefined)) s.afterEnd.push(`${t}: orders ${w.shop.orders.length}, held ${w.shop.held.length}, serve ${w.shop.serve?.phase ?? "none"}`);
  }
  s.bought = (w.shop.bought ?? []).map((b) => b.item);
  return s;
};

const say = (name: string, s: Seen): void =>
  console.log(`[paidplate] ${name}: debits ${s.debits.map((d) => `${d.what} ${d.tick} ($${d.dollars})`).join(", ")}; ORDERED from ${[...s.first].map(([i, t]) => `${i} ${t}`).join(", ")}; lies ${[...s.lies].map(([i, t]) => `${i} ${t}`).join(", ") || "none"}; touch ${s.touch}; leave pressed ${s.pressed}; over ${s.over}; given back ${JSON.stringify(s.givenBack)}; ticks apart ${s.apart.length}${s.apart.length ? ` (first ${s.apart[0]})` : ""}; not ORDERED ${s.notOrdered.length}${s.notOrdered.length ? ` (first ${s.notOrdered[0]})` : ""}; serve in taking_payment ${s.payServe.length}${s.payServe.length ? ` (first ${s.payServe[0]})` : ""}; his serve before the money ${s.serveBeforeMoney.length}${s.serveBeforeMoney.length ? ` (first ${s.serveBeforeMoney[0]})` : ""}`);

/** Seed 1987, live, a still player, one hairspray (the press on tick 3,940): the joiner's played night (B9280). */
const PRESS = 3940;
const hairspray = (leave: "never" | "before the touch" | "after the touch") => {
  const night = startNight({ mode: "live", seed: 1987, byHands: true });
  const waiting: string[] = [];
  const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
  night.setSource(source);
  let left = false;
  let dueSince: number | null = null;
  return watch(night, ["hairspray"], 9000, (w, touch) => {
    const add: string[] = [];
    if (w.tick === PRESS) add.push("shop.buy:hairspray");
    // By state: the price paid, held, no reach begun and no stack of it touched for 60 ticks; or 30 ticks after his first touch.
    if (dueSince === null && (w.shop.held ?? []).length > 0 && !w.shop.serve) dueSince = w.tick;
    if (!left && ((leave === "before the touch" && dueSince !== null && touch === null && w.tick >= dueSince + 60) || (leave === "after the touch" && touch !== null && w.tick >= touch + 30))) { add.push(LEAVE); left = true; }
    waiting.push(...add);
    return add;
  });
};

describe("shop.paidplate: an order paid for is ORDERED on the world's plate until it is the player's or given back", () => {
  beforeAll(async () => { await readTheList(); });

  it("no leave: ORDERED on every tick from the press to the thing lying, the world's plate the engine's; no serve said before the money is away", () => {
    const s = hairspray("never");
    say("no leave", s);
    expect(s.debits.map((d) => d.what)).toEqual(["hairspray"]);
    expect(s.bought).toEqual(["hairspray"]);
    expect(s.first.get("hairspray")!, "ORDERED from the press's own step").toBeLessThanOrEqual(PRESS + 2);
    expect(s.touch, "his hand touched the price").not.toBeNull();
    expect(s.touch!).toBeLessThan(s.lies.get("hairspray")!);
    expect(s.apart, "the world's plate is the engine's on every tick").toEqual([]);
    expect(s.notOrdered, "ORDERED, one order, on every tick from the press to the thing lying").toEqual([]);
    expect(s.payServe, "world.shop.serve is never in phase taking_payment").toEqual([]);
    expect(s.serveBeforeMoney, "his body is in no serve of an order whose price is not away").toEqual([]);
    expect(s.givenBack.filter((n) => n > 0)).toEqual([]);
  }, 240_000);

  for (const leave of ["before the touch", "after the touch"] as const) it(`the leave ${leave}: ORDERED up to the night's end, then no order, no price held, nothing served, the price given back once`, () => {
    const s = hairspray(leave);
    say(`leave ${leave}`, s);
    expect(s.debits.map((d) => d.what)).toEqual(["hairspray"]);
    expect(s.pressed, "the leave was pressed").not.toBeNull();
    expect(s.over, "the night ended").not.toBeNull();
    if (leave === "before the touch") expect(s.touch === null || s.touch >= s.pressed!, `the leave ${s.pressed} came before his touch ${s.touch}`).toBe(true);
    else expect(s.touch!).toBeLessThan(s.pressed!);
    expect(s.bought, "nothing is handed over after the leave").toEqual([]);
    expect(s.apart, "the world's plate is the engine's on every tick").toEqual([]);
    expect(s.notOrdered, "ORDERED, one order, on every tick from the press to the night's end").toEqual([]);
    expect(s.afterEnd, "after the night's end: no ORDERED plate, no order, no price held, no serve").toEqual([]);
    expect(s.payServe).toEqual([]);
    expect(s.serveBeforeMoney).toEqual([]);
    expect(s.givenBack.filter((n) => n > 0), "the price is given back once, the dollars of its one debit").toEqual([s.debits[0]!.dollars]);
  }, 240_000);

  it("the night of five things (night.later, seed 2, autoplay; B9287): every plate the engine's, ORDERED from each press to its thing lying", () => {
    const BUYS: [number, string][] = [[104, "ball"], [830, "darts"], [1556, "dice"], [2282, "peanuts"], [3008, "beer"]];
    const night = startNight({ preset: "night.later", seed: 2, mode: "capture", autoplay: true } as Parameters<typeof startNight>[0]);
    night.setSource(scriptedSource(BUYS.map(([tick, id]) => ({ tick, presses: [`shop.buy:${id}`] })) as Parameters<typeof scriptedSource>[0], config));
    // A bound of state: until all five lie, at most 1,800 ticks an order after the last press.
    const s = watch(night, BUYS.map(([, id]) => id), BUYS[BUYS.length - 1]![0] + BUYS.length * 1800, () => []);
    say("five things", s);
    expect(s.debits.map((d) => d.what)).toEqual(BUYS.map(([, id]) => id));
    expect(s.bought).toEqual(BUYS.map(([, id]) => id));
    for (const [tick, id] of BUYS) expect(s.first.get(id)!, `${id}: ORDERED from its press's own step`).toBeLessThanOrEqual(tick + 2);
    expect(s.apart, "the world's plate is the engine's on every tick").toEqual([]);
    expect(s.notOrdered, "ORDERED, one order, on every tick from each press to its thing lying").toEqual([]);
    expect(s.payServe, "world.shop.serve is never in phase taking_payment").toEqual([]);
    expect(s.serveBeforeMoney, "his body is in no serve of an order whose price is not away").toEqual([]);
  }, 240_000);
});
