// A LEAVE BETWEEN THE PAYMENT AND THE THING, AND THE NIGHT AFTER IT (the lead's B9820 and B9834, Dec 16, 2026:
// "test the leave-confirm case between payment and receipt, across reload and direct sit. Preserve no double
// charge and account for every $ of the 800"; "receipts, in-flight departure ... and new seat").
//
// The page's live night as tests/shop.nightend.test.ts plays it (mode live, seed 1, by hands, the lighter pressed
// on tick 200), with the leave (the watch's Leave, held to its end: the game's move "leave") pressed at each stage
// between the debit and the thing: the price lying on the felt, the price in his hand, the reach, the carry (the
// thing in the air: an in-flight departure), the coast (let go on the felt), and, the control, after it is his.
// That file holds what the shop says of each (the giving back, the serve's row); this one holds THE MONEY on every
// tick of the night and of the night after:
//   every dollar    the four seats, the pot and the house are the view's total, and the total is what the table
//                   sat down with (800) and what the men topped up since: on every tick, the leave's own among them
//   one charge      one debit of the price; the house holds it from the debit to the night's end and nothing
//                   after (given back once, to the player's seat); with the thing his before the leave it keeps it
//   nothing after   no second giving back, no debit, no thing, no order on any later tick
//   the night after a direct sit ("Sit down" pressed again in the same page: a new night made in the same process
//                   with the talk's memory of the ended one, src/capture/api.ts again and reset) and a reload (the
//                   page's modules made anew, the memory read back from its stored text): the player sits down
//                   with his start money, the table with its 800, the shop with no order, no thing, nothing given
//                   back and no debt; a Buy in it is charged once and its thing comes
// Ticks are asserted; nothing here is a wall second. A headset: UNKNOWN (the leave is the game's move here, not a
// hand on the watch).
import { describe, expect, it, vi } from "vitest";
import { startNight, type StartedNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type World } from "../src/core/world";
import { secondsToTicks } from "../src/shop/catalog";
import { readMemory, writeMemory, type TalkMemory } from "../src/talk";

const LEAVE = 'move:{"do":"leave"}';
const BUY = "shop.buy:lighter";
const PRICE = 10;
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;
const TABLE_DOLLARS = config.game.startMoney + 3 * config.game.menStartMoney;
const SLIDE = secondsToTicks(config.shop.slideAcrossSeconds, config);
const PUSH = secondsToTicks(config.table.serve.pushSeconds, config);
/** The most ticks the lighter pressed on 200 may take to lie (tests/shop.nightend.test.ts, LIES_BY). */
const LIES_BY = 2_600;

type Make = (memory?: TalkMemory) => StartedNight;
const firstNight: Make = (memory) => startNight({ mode: "live", seed: 1, byHands: true, ...(memory ? { memory } : {}) });

interface Walk {
  w: World; night: StartedNight;
  debits: { tick: number; what: string; dollars: number }[];
  left: number[]; ended: number | null;
  /** Ticks on which the money did not add up, in words. */
  money: string[];
  /** The house's dollars by tick it changed on: [tick, dollars]. */
  house: [number, number][];
  touch: number; reach: number; slide: number; lies: number;
  /** The player's dollars on the first tick read and on the tick before the first leave. */
  youFirst: number; youBeforeLeave: number;
  step(to: number): void;
}
/** A night walked on the stepped clock, a press given while the world stands at a tick, as the page's keys give it. */
const walk = (make: Make, presses: Record<number, string>, upTo: number, memory?: TalkMemory): Walk => {
  const night = make(memory);
  const w: World = night.engine.world;
  const waiting: string[] = [];
  night.setSource({ name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) });
  const shop = night.set.shop;
  const out: Walk = { w, night, debits: [], left: [], ended: null, money: [], house: [], touch: -1, reach: -1, slide: -1, lies: -1, youFirst: -1, youBeforeLeave: -1, step: () => {} };
  let toppedUp = 0;
  let first = -1;
  let lastTouch = -1;
  out.step = (to) => {
    while (w.tick < to) {
      if (presses[w.tick]) { waiting.push(presses[w.tick]!); if (presses[w.tick] === LEAVE && out.youBeforeLeave < 0) out.youBeforeLeave = w.game.view!.seats.You.dollars; }
      night.engine.step(1);
      const v = w.game.view!;
      for (const h of w.game.happenings as readonly { kind: string; what?: string; dollars?: number }[]) {
        if (h.kind === "money_spent") out.debits.push({ tick: w.tick, what: String(h.what), dollars: Number(h.dollars) });
        if (h.kind === "player_left") out.left.push(w.tick);
        if (h.kind === "man_tops_up") toppedUp += Number(h.dollars);
      }
      if (out.ended === null && (w.game.over || v.nightOver)) out.ended = w.tick;
      const seats = SEATS.reduce((n, s) => n + v.seats[s].dollars, 0);
      const house = v.totalDollars - seats - v.potDollars;
      if (first < 0) { first = v.totalDollars; out.youFirst = v.seats.You.dollars; }
      if (v.totalDollars !== TABLE_DOLLARS + toppedUp || first !== TABLE_DOLLARS) out.money.push(`${w.tick}: the table's total ${v.totalDollars}, not ${TABLE_DOLLARS} and the ${toppedUp} topped up`);
      if (house < 0 || SEATS.some((s) => v.seats[s].dollars < 0) || v.potDollars < 0) out.money.push(`${w.tick}: less than nothing somewhere (house ${house}, pot ${v.potDollars})`);
      if (out.house.length === 0 || out.house[out.house.length - 1]![1] !== house) out.house.push([w.tick, house]);
      for (const taken of w.things.owedTakes ?? []) if (taken.tick > lastTouch && taken.kind === "purchase" && out.touch < 0) out.touch = taken.tick;
      for (const taken of w.things.owedTakes ?? []) lastTouch = Math.max(lastTouch, taken.tick);
      const serve = w.shop.serve;
      if (out.reach < 0 && serve?.phase === "reaching_under") out.reach = w.tick;
      if (out.slide < 0 && serve?.phase === "sliding") out.slide = w.tick;
      if (out.lies < 0 && w.shop.bought.length > 0) out.lies = w.tick;
    }
  };
  out.step(upTo);
  void shop;
  return out;
};
/** What the shop and the table hold of the order now. */
const shopNow = (n: Walk) => {
  const e = n.night.set.shop.engine();
  return {
    card: n.w.shop.card.dollars,
    you: n.w.game.view!.seats.You.dollars,
    bought: n.w.shop.bought.length,
    orders: n.w.shop.orders.length,
    queue: e.buying.queue.filter((o) => o.phase !== "delivered").length,
    serve: n.w.shop.serve ? n.w.shop.serve.phase : "none",
    givenBack: e.givenBack.map((g) => `${g.uid} ${g.dollars} dollars, ${g.stacks} stacks, in ${g.phase}`),
    owed: (n.w.things.owed ?? []).reduce((s, r) => s + r.stacks, 0),
    things: n.w.things.list.filter((t) => t && (t.id === "bought.1" || t.id.startsWith("bought.1."))).map((t) => t.where),
    stacks: n.w.things.list.filter((t) => t && t.kind === "stack").length,
    // The player's stacks standing on the player's piles, none on a way.
    yours: n.w.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && t.data.path !== true).length,
    // The table's one saying of the stacks come back (owedback.ts), "none" before it.
    saidBack: n.w.things.owedBack ? `${n.w.things.owedBack.stacks} to ${n.w.things.owedBack.to} on ${n.w.things.owedBack.tick}` : "none",
    // The stacks that paid a price, by where each is now: gone to him, or the player's again (the table's owedback.ts).
    priceStacks: n.w.things.list.filter((t) => t && t.kind === "stack" && t.data.owedKind === "purchase").map((t) => (typeof t.data.owedBack === "number" ? "back" : String(t.data.spot))).sort().join(","),
  };
};

let read0: { debit: number; touch: number; reach: number; slide: number; down: number; lies: number } | null = null;
/** The night with the Buy and no leave, read once: the stages a leave is placed by. */
const timeline = () => {
  if (read0) return read0;
  const n = walk(firstNight, { 200: BUY }, 200);
  while (n.w.tick < LIES_BY && n.lies < 0) n.step(n.w.tick + 1);
  read0 = { debit: n.debits[0]?.tick ?? -1, touch: n.touch, reach: n.reach, slide: n.slide, down: n.slide + SLIDE - PUSH, lies: n.lies };
  console.log(`MEASURED, the lighter pressed on 200 and no leave: the debit ${read0.debit}, his touch ${read0.touch}, the reach ${read0.reach}, the slide ${read0.slide}, the come-down ${read0.down}, his on ${read0.lies}; money faults ${n.money.length}; the house ${JSON.stringify(n.house)}.`);
  return read0;
};

/** The next night's first tick and a Buy in it: what the player, the table and the shop begin with, and one charge. */
const nightAfter = (make: Make, memory: TalkMemory, how: string): void => {
  const n = walk(make, { 200: BUY }, 1, memory);
  const at0 = shopNow(n);
  expect(n.youFirst, `${how}: the player sits down with his start money`).toBe(config.game.startMoney);
  expect(n.w.game.view!.totalDollars, `${how}: the table with its dollars`).toBe(TABLE_DOLLARS);
  expect({ ...at0, card: 0, you: 0 }, `${how}: the shop begins with nothing of the night before`).toEqual({ card: 0, you: 0, bought: 0, orders: 0, queue: 0, serve: "none", givenBack: [], owed: 0, things: [], stacks: at0.stacks, priceStacks: "", yours: at0.yours, saidBack: "none" });
  expect(at0.card, `${how}: the card reads the game's count`).toBe(at0.you);
  while (n.w.tick < LIES_BY && n.lies < 0) n.step(n.w.tick + 1);
  console.log(`MEASURED, ${how}: the night after: the player's ${n.youFirst} dollars on its first tick, the table's ${n.w.game.view!.totalDollars}; the lighter pressed on 200: debits ${JSON.stringify(n.debits)}, his on ${n.lies}; the house ${JSON.stringify(n.house)}; money faults ${n.money.length}.`);
  expect(n.debits, `${how}: a Buy in it is charged once`).toEqual([{ tick: n.debits[0]?.tick, what: "lighter", dollars: PRICE }]);
  expect(n.lies, `${how}: and its thing comes`).toBeGreaterThan(0);
  expect(n.money, `${how}: every dollar on every tick`).toEqual([]);
  expect(n.house.map(([, d]) => d), `${how}: the house holds nothing, then the price`).toEqual([0, PRICE]);
  expect(shopNow(n).givenBack, `${how}: nothing given back`).toEqual([]);
};
/** The page's modules made anew, as a reload makes them, and the memory read back from its stored text. */
const reloaded = async (memory: TalkMemory): Promise<{ make: Make; memory: TalkMemory }> => {
  vi.resetModules();
  const fresh = await import("../src/capture/worldtake");
  expect(fresh.startNight, "the modules are made anew").not.toBe(startNight);
  return { make: (m) => fresh.startNight({ mode: "live", seed: 1, byHands: true, ...(m ? { memory: m } : {}) }), memory: readMemory(writeMemory(memory)) };
};

describe("a leave between the payment and the thing: every dollar, one charge, nothing after (B9820, B9834)", () => {
  const STAGES: readonly { name: string; at: (t: NonNullable<typeof read0>) => number; phase: string; next: boolean }[] = [
    { name: "the price lying on the felt, his hand not yet come", at: (t) => t.debit + 5, phase: "taking_payment", next: false },
    { name: "the price in his hand, before any reach", at: (t) => t.touch + 5, phase: "taking_payment", next: true },
    { name: "the reach", at: (t) => t.reach + 17, phase: "reaching_under", next: false },
    { name: "the carry, the thing in the air (an in-flight departure)", at: (t) => t.slide + 30, phase: "sliding", next: true },
    { name: "the coast, the thing let go on the felt", at: (t) => t.down + 3, phase: "sliding", next: false },
  ];
  for (const c of STAGES) {
    it(`the leave in ${c.name}: the price is the player's again once, the table's dollars whole on every tick${c.next ? "; then a direct sit and a reload" : ""}`, async () => {
      const t = timeline();
      const leave = c.at(t);
      expect(leave > t.debit && leave < t.lies, "the leave is between the debit and the thing").toBe(true);
      const n = walk(firstNight, { 200: BUY, [leave]: LEAVE }, leave + 4);
      const at = shopNow(n);
      const stacks0 = shopNow(walk(firstNight, {}, 1)).stacks;
      console.log(`MEASURED, the leave pressed on ${leave} (${c.name}): debits ${JSON.stringify(n.debits)}, player_left ${n.left.join(",")}, the night over on ${n.ended}; the house ${JSON.stringify(n.house)}; the player's dollars ${n.youBeforeLeave} before the leave, ${at.you} after; given back ${at.givenBack.join("; ") || "nothing"}; things ${at.things.join(",") || "none"}; the price's stacks left to take ${at.owed}; ${at.stacks} stacks on the table (${stacks0} on the first tick), those that paid a price: ${at.priceStacks || "none"}; money faults ${n.money.join(" | ") || "none"}.`);
      expect(n.debits, "one debit, of the price").toEqual([{ tick: t.debit, what: "lighter", dollars: PRICE }]);
      expect([n.left, n.ended], "the player left once and the night ended on that tick").toEqual([[leave + 1], leave + 1]);
      expect(n.money, "every dollar on every tick").toEqual([]);
      expect(n.house, "the house: nothing, the price from the debit, nothing from the night's end").toEqual([[1, 0], [t.debit, PRICE], [leave + 1, 0]]);
      expect(at.you, "the price is in the player's seat again").toBe(n.youBeforeLeave + PRICE);
      expect(at.givenBack, "given back once").toEqual([`bought.1 ${PRICE} dollars, 1 stacks, in ${c.phase}`]);
      expect([at.bought, at.serve, at.queue, at.owed], "no thing, no serve, no order, no stack left to take").toEqual([0, "none", 0, 0]);
      expect(at.things.every((x) => x === "away"), "a thing the table made is away").toBe(true);
      // Stepped on past the tick the thing lay with no leave: nothing more.
      n.step(t.lies + SLIDE + 120);
      const end = shopNow(n);
      // The stack itself: one he has taken comes back from his hold (the table's owedback.ts, the joiner's), so it
      // may still be on its way to his hold on the leave's tick. Those three fields are asserted at the end; every
      // other field holds from the leave on.
      const still = (x: typeof at) => ({ ...x, priceStacks: "", yours: 0, saidBack: "" });
      expect(still(end), "nothing comes after").toEqual(still(at));
      const before = shopNow(walk(firstNight, { 200: BUY }, 200));
      console.log(`MEASURED, the stacks after the leave on ${leave}: the player's on the piles ${before.yours} before the Buy, ${at.yours} three ticks after the leave, ${end.yours} at the end; those that paid a price ${at.priceStacks || "none"} then ${end.priceStacks || "none"}; said back ${at.saidBack} then ${end.saidBack}; ${end.stacks} stacks in all.`);
      expect([end.stacks, end.yours], "as many stacks as the night began with, the player's piles as before the Buy").toEqual([stacks0, before.yours]);
      expect(end.priceStacks, "no stack that paid the price is still out of the game").toBe(leave < t.touch ? "" : "back");
      expect(end.saidBack.startsWith(leave < t.touch ? "none" : "1 to You on "), "said back once, one stack, or never taken").toBe(true);
      expect([n.debits.length, n.left.length, n.money.length, n.house.length], "no debit, no second leave, no dollar moved").toEqual([1, 1, 0, 3]);
      if (!c.next) return;
      const memory = n.w.talk.memory;
      nightAfter(firstNight, memory, "a direct sit");
      const page = await reloaded(memory);
      nightAfter(page.make, page.memory, "a reload");
    }, 240_000);
  }

  it("the control: the leave after the thing is his: the price stays the house's, the thing stays, nothing is given back", () => {
    const t = timeline();
    const leave = t.lies + 2;
    const n = walk(firstNight, { 200: BUY, [leave]: LEAVE }, leave + 4);
    const at = shopNow(n);
    expect(n.debits).toEqual([{ tick: t.debit, what: "lighter", dollars: PRICE }]);
    expect(n.money, "every dollar on every tick").toEqual([]);
    expect(n.house, "the house keeps the price").toEqual([[1, 0], [t.debit, PRICE]]);
    expect(at.you, "no dollar comes back").toBe(n.youBeforeLeave);
    expect([at.givenBack, at.bought], "nothing given back, the thing his").toEqual([[], 1]);
  }, 120_000);
});
