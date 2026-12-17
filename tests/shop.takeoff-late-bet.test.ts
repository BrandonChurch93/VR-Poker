// A BET AFTER SAL'S TOUCH: THE THING GONE AND THE ORDER UNSERVED (the lead's B9937, Dec 17, 2026; finding 8 of the
// shop's mail on B9932). A kept RED row and a lawful row beside it. Test file only: no line of src is changed here,
// the production fix is the lead's.
//
// THE CASE. A thing is named to go for an order not yet paid for, with the player's dollars over its price on that
// tick (src/shop/takeoff.ts, THE PRICE: "dollars that go between the naming and the reach are not held"; the check
// is repeated until Sal touches the thing). After the touch the player's own bet takes his dollars under the price.
// The thing leaves the felt all the same, and the order then leaves the line unpaid: he is short one thing he had
// bought and has nothing for it.
//
// THE INPUT (live: the night's own autoplay, the table's own `mayTakeOff` and step; this test sets no field of the
// engine and writes no row of `world.things`): seed 7 of night.later, the head still at the table all night, six
// buys pressed on ticks 30, 330, ... 1,530: quarters, camera, boombox, hairspray, flare, firecrackers.
// MEASURED on d17e0facf7 (the tool's rows): the firecrackers ($20) wait 600 ticks first in line with the player's
// dollars at 30; bought.1 (the quarters) is named on tick 5,936; the thing is done (away) on 6,164 with his dollars
// at 10; the order leaves the line from "waiting" on 6,173, never paid for. With the same case in a longer line (22
// presses, the firecrackers named on 6,104) the lead read 6,104 / 6,152 / 6,256 / 6,301 / 6,332 / 6,341 (B9940).
//
// WHAT ROW 1 HOLDS (no tick of the night is written; of the take-off's ticks only its own constants are read):
//   P1 the premise, whatever is or is not named: the order stands first in line waiting TAKE_OFF.waitTicks, not
//      paid for, the player's dollars at or over its price on that tick;
//   P2 the premise: while it is still in the line and not paid for, a move of the player's own in the game takes
//      his dollars under its price;
//   A1 the bet is honored: on that tick his dollars fall by exactly what the move put in the pot;
//   A2 no thing gone for nothing: no bought thing leaves the room by a take-off for an order that then leaves the
//      line unserved (RED on d17e0facf7);
//   A3 nothing handed over unpaid: every order served was seen paid for, with one `money_spent` to the house of its
//      price;
//   A4 an order that leaves unserved was charged nothing and does not leave unsaid (`buy.short` on that tick, or
//      the guard's TABLE'S FULL).
// A2 holds if nothing is named, or if the naming is called off before the touch: the row asks for no charge and no
// motion run backwards.
//
// THE LAWFUL ROW (the same seed, the head still, five buys: hairspray, flare, firecrackers, bottle rocket,
// extinguisher): a thing named for a covered order not yet paid for, no money of the player's moving in the game
// from the naming to the payment, the thing away inside the take-off's own ticks, the order paid for on or after
// the tick the take-off is done, and served. It is green on d17e0facf7 and is to stay green.
//
// This file stands alone because the list once read cannot be unread in the same process.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import * as tableScene from "../src/scenes/table";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 7;
const EVERY = 300;
const FIRST = 30;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** The head still at the table: no turn, 35 degrees down, as the nights of tests/shop.takeoff-night.test.ts rest. */
const STILL_HEAD: [number, number, number, number] = [Math.sin((-35 * Math.PI) / 360), 0, 0, Math.cos((-35 * Math.PI) / 360)];
/** No night of the ten is this long (tests/shop.takeoff-night.test.ts). */
const NIGHT_BOUND = 60_000;
const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;
const priceOf = (id: ShopItemId): number => SHOP_ITEMS.find((i) => i.id === id)!.price;

interface Order { orderId: string; uid: string; item: string; price: number; from: number; lastPhase: string; paid: number | null; left: number | null; served: boolean; said: "" | "buy.short" | "guard" | "night over" | "NOTHING"; ripe: { tick: number; dollars: number; paid: boolean } | null }
interface Step { tick: number; did: string; thing: string; order: string; dollars: number; paid: boolean; where: string }
interface Move { tick: number; what: string; dollars: number; before: number; after: number }
interface Spend { tick: number; what: string; dollars: number; before: number; after: number }

/** Seed 7's night with these buys pressed every 300 ticks from tick 30, the head still, until the line is empty after the last press. Reads only. */
const play = (buys: readonly ShopItemId[]) => {
  const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  const asked = shop.mayTakeOff;
  const lastPress = FIRST + (buys.length - 1) * EVERY;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      inputs.head = { p: EYE, q: STILL_HEAD } as typeof inputs.head;
      const n = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(n) && n < buys.length) inputs.presses.push(`shop.buy:${buys[n]}`);
      return inputs;
    },
  });
  const dollarsNow = (): number => world.game.view?.seats.You.dollars ?? -1;
  const orders = new Map<string, Order>();
  const steps: Step[] = [];
  const moves: Move[] = [];
  const spends: Spend[] = [];
  /** Each thing ever named: where it was, tick by tick, written when it changes. */
  const wheres = new Map<string, { tick: number; where: string }[]>();
  let stepRead = 0;
  let tick = 0;
  let before = dollarsNow();
  const start = before;
  while (tick < NIGHT_BOUND && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    const after = dollarsNow();
    for (const h of world.game.happenings) {
      if ((h.kind === "move" || h.kind === "ante_paid") && h.seat === "You" && h.dollars > 0) moves.push({ tick, what: h.kind === "move" ? h.move : "ante", dollars: h.dollars, before, after });
      if (h.kind === "money_spent" && h.to === "house") spends.push({ tick, what: h.what, dollars: h.dollars, before, after });
    }
    for (const o of shop.buying.queue) {
      let row = orders.get(o.orderId);
      if (!row) { row = { orderId: o.orderId, uid: o.uid, item: o.itemId, price: o.paidDollars, from: tick, lastPhase: o.phase, paid: null, left: null, served: false, said: "", ripe: null }; orders.set(o.orderId, row); }
      row.lastPhase = o.phase;
      if (o.paid && row.paid === null) row.paid = tick;
      if (row.ripe === null && o.phase === "waiting" && shop.tick - o.phaseSinceTick >= TAKE_OFF.waitTicks) row.ripe = { tick, dollars: after, paid: o.paid };
    }
    const inLine = new Set(shop.buying.queue.map((o) => o.orderId));
    const shortNow = shop.raisedEvents.some((e) => e.tick === world.tick && e.event === "buy.short");
    for (const row of orders.values()) {
      if (row.left !== null || inLine.has(row.orderId)) continue;
      row.left = tick;
      // handed over: the shop's own receipt, read on the tick the order leaves (as tests/shop.takeoff-table.test.ts)
      row.served = shop.buying.purchaseHistory.some((p) => p.uid === row.uid && p.itemId === row.item);
      row.said = row.served ? "" : shop.fullOrders.some((f) => f.orderId === row.orderId) ? "guard" : world.game.over ? "night over" : shortNow ? "buy.short" : "NOTHING";
    }
    for (; stepRead < shop.takeOffLog.length; stepRead++) {
      const l = shop.takeOffLog[stepRead];
      const o = shop.buying.queue.find((q) => q.orderId === l.orderId);
      const t = world.things.list.find((x) => x && x.id === l.thing);
      steps.push({ tick: l.tick - night.startTick, did: l.did, thing: String(l.thing), order: String(l.orderId), dollars: after, paid: o?.paid ?? orders.get(String(l.orderId))?.paid != null, where: t ? String(t.where) : "none" });
      if (l.did === "named" && !wheres.has(String(l.thing))) wheres.set(String(l.thing), []);
    }
    for (const [id, list] of wheres) {
      const t = world.things.list.find((x) => x && x.id === id);
      const where = t ? String(t.where) : "none";
      if (list.length === 0 || list[list.length - 1].where !== where) list.push({ tick, where });
    }
    before = after;
    if (tick > lastPress + 1 && shop.buying.queue.length === 0) break;
  }
  const kept = world.things.list.filter((t) => t && typeof t.data?.bought === "string" && t.where !== "away").map((t) => `${t.id} ${t.kind}`);
  return { tick, over: world.game.over, asked, orders: [...orders.values()], steps, moves, spends, wheres, start, end: dollarsNow(), kept };
};

/** A2: the things that left the room by a take-off for an order that then left the line unserved. */
const goneForNothing = (r: ReturnType<typeof play>): string[] => {
  const out: string[] = [];
  for (const o of r.orders) {
    if (o.left === null || o.served) continue;
    for (const s of r.steps) {
      if (s.order !== o.orderId || s.did !== "named") continue;
      const away = r.wheres.get(s.thing)?.find((w) => w.where === "away" && w.tick >= s.tick);
      if (away && !out.some((x) => x.startsWith(`${s.thing} `))) out.push(`${s.thing} named on tick ${s.tick} for ${o.item} ($${o.price}, ${o.orderId}), away on ${away.tick}; the order left the line on ${o.left} from ${o.lastPhase}, paid for ${o.paid === null ? "never" : `on ${o.paid}`}`);
    }
  }
  return out;
};

/** A3 and A4, on every order of the night. */
const moneyHolds = (r: ReturnType<typeof play>): void => {
  for (const o of r.orders) {
    const mine = r.spends.filter((s) => s.what === o.item);
    if (o.left !== null && o.served) {
      expect(o.paid, `${o.item} (${o.orderId}) served, left the line on tick ${o.left}: the tick it was seen paid for`).not.toBeNull();
      expect(o.paid!, `${o.item} (${o.orderId}): paid for before it left the line on ${o.left}`).toBeLessThanOrEqual(o.left);
      expect(mine.map((s) => s.dollars), `${o.item} (${o.orderId}) served: its money_spent to the house`).toEqual([o.price]);
      expect(mine[0].before - mine[0].after, `${o.item} (${o.orderId}): the player's dollars ${mine[0].before} to ${mine[0].after} on the tick of its money_spent`).toBeGreaterThanOrEqual(o.price);
    }
    if (o.left !== null && !o.served) {
      expect(mine, `${o.item} (${o.orderId}) left unserved on tick ${o.left}: its money_spent to the house`).toEqual([]);
      expect(o.paid, `${o.item} (${o.orderId}) left unserved on tick ${o.left}: the tick it was seen paid for`).toBeNull();
      expect(o.said, `${o.item} (${o.orderId}) left unserved on tick ${o.left} from ${o.lastPhase}: what was said`).not.toBe("NOTHING");
    }
  }
};

const told = (name: string, r: ReturnType<typeof play>, order: Order | undefined, late: readonly Move[]): string => {
  const mine = r.steps.filter((s) => s.order === order?.orderId);
  const first = mine.find((s) => s.did === "named");
  const last = mine[mine.length - 1];
  const thing = first ? r.wheres.get(first.thing) ?? [] : [];
  const pickup = first ? thing.find((w) => w.tick > first.tick && w.where !== "table") : undefined;
  const shorts = r.orders.filter((o) => o.left !== null && !o.served);
  return `MEASURED ${name}, seed ${SEED}, the head still, the table's own mayTakeOff, ${r.tick} ticks played: ${r.orders.length} orders (${r.orders.map((o) => `${o.item} $${o.price} ${o.left === null ? "in line" : o.served ? `served ${o.left}` : `unserved ${o.left} ${o.said}`}`).join(", ")}). ${order ? `${order.item} $${order.price} (${order.orderId}): in line from ${order.from}; had waited ${TAKE_OFF.waitTicks} on tick ${order.ripe?.tick ?? "never"} with dollars ${order.ripe?.dollars ?? "-"}` : "no order"}. The take-off: first tick ${first?.tick ?? "none"} (${first ? `${first.thing} named, dollars ${first.dollars}` : "nothing named"}), last tick ${last?.tick ?? "none"} (${last ? `${last.did}, dollars ${last.dollars}, the thing ${last.where}` : "-"}); the log ${mine.map((s) => `${s.tick} ${s.did}`).join(", ") || "empty"}; touch due on ${first ? first.tick + TAKE_OFF.touchTicks : "-"}; pickup (first off the table) ${pickup ? `${pickup.tick} ${pickup.where}` : "none"}; where the thing was: ${thing.map((w) => `${w.tick} ${w.where}`).join(", ") || "-"}. The player's moves that left him under the price with the order unpaid: ${late.map((m) => `tick ${m.tick} ${m.what} $${m.dollars} (dollars ${m.before} to ${m.after})`).join("; ") || "none"}. Payment: ${order?.paid ?? "none"}. Spent at the shop $${r.spends.reduce((a, s) => a + s.dollars, 0)} (${r.spends.map((s) => `${s.tick} ${s.what} ${s.dollars}`).join(", ")}); dollars ${r.start} at the start, ${r.end} kept; bought things kept in the room ${r.kept.length} (${r.kept.join(", ")}); short ${shorts.length} (${shorts.map((o) => `${o.item} left ${o.left} from ${o.lastPhase}, ${o.said}`).join("; ") || "none"}).`;
};

describe("a bet after Sal's touch, the head still, the table's own mayTakeOff (B9937)", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  it("row 1, six buys: the firecrackers wait for room with the price covered and the player's own bet then takes his dollars under it; the bet is honored; no bought thing leaves the room for an order that then leaves unserved; nothing is handed over unpaid; the order that leaves short is charged nothing and does not leave unsaid", () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    expect(typeof own, "src/scenes/table exports mayTakeOff").toBe("function");
    const r = play(["quarters", "camera", "boombox", "hairspray", "flare", "firecrackers"]);
    expect(r.asked === own, "the engine asks the table's own mayTakeOff").toBe(true);
    const order = r.orders.find((o) => o.item === "firecrackers");
    expect(order, "the firecrackers were in the line").toBeDefined();
    // P1: it stood first in line waiting TAKE_OFF.waitTicks, not paid for, the price covered on that tick
    expect(order!.ripe, `the firecrackers had waited ${TAKE_OFF.waitTicks} ticks for room`).not.toBeNull();
    expect(order!.ripe!.paid, `tick ${order!.ripe!.tick}: the firecrackers paid for`).toBe(false);
    expect(order!.ripe!.dollars, `tick ${order!.ripe!.tick}: the player's dollars against $${order!.price}`).toBeGreaterThanOrEqual(order!.price);
    // P2: while it is in the line and not paid for, a move of his own takes his dollars under its price
    const late = r.moves.filter((m) => m.tick > order!.ripe!.tick && (order!.left === null || m.tick < order!.left) && (order!.paid === null || m.tick < order!.paid) && m.before >= order!.price && m.after < order!.price);
    console.log(told("row 1 (six buys)", r, order, late));
    expect(late.length, `the player's moves after tick ${order!.ripe!.tick} that took his dollars under $${order!.price} with the firecrackers in the line unpaid (his moves: ${r.moves.filter((m) => m.tick > order!.ripe!.tick).map((m) => `${m.tick} ${m.what} $${m.dollars}`).join(", ") || "none"})`).toBeGreaterThan(0);
    // A1: the bet is honored
    for (const m of late) expect(m.before - m.after, `tick ${m.tick}: ${m.what} of $${m.dollars}, the player's dollars ${m.before} to ${m.after}`).toBe(m.dollars);
    // A3, A4
    moneyHolds(r);
    // A2: no thing gone for nothing
    expect(goneForNothing(r), "bought things that left the room by a take-off for an order that then left the line unserved").toEqual([]);
  }, 120_000);

  it("row 2, the lawful case, five buys: a thing is named for a covered order not yet paid for; no money of the player's moves in the game from the naming to the payment; the thing is away inside the take-off's own ticks; the order is paid for on or after the tick the take-off is done, and served", () => {
    expect(said, "list read").toMatch(/THE LIST READ/);
    const r = play(["hairspray", "flare", "firecrackers", "bottle_rocket", "extinguisher"]);
    expect(r.asked === own, "the engine asks the table's own mayTakeOff").toBe(true);
    const order = r.orders.find((o) => o.item === "extinguisher");
    console.log(told("row 2 (five buys, lawful)", r, order, []));
    expect(order, "the extinguisher was in the line").toBeDefined();
    expect(priceOf("extinguisher"), "its price").toBe(order!.price);
    const mine = r.steps.filter((s) => s.order === order!.orderId);
    const named = mine.filter((s) => s.did === "named");
    const done = mine.filter((s) => s.did === "done");
    expect(named.length, "things named for the extinguisher").toBeGreaterThan(0);
    expect(done.length, "take-offs done for the extinguisher").toBeGreaterThan(0);
    expect(mine.filter((s) => s.did === "gave_up" || s.did === "taken_by_player").map((s) => `${s.tick} ${s.did}`), "take-offs given up or taken by the player").toEqual([]);
    for (const s of named) {
      expect(s.paid, `tick ${s.tick}: the extinguisher paid for as ${s.thing} is named`).toBe(false);
      expect(s.dollars, `tick ${s.tick}: the player's dollars against $${order!.price} as ${s.thing} is named`).toBeGreaterThanOrEqual(order!.price);
      expect(s.where, `tick ${s.tick}: ${s.thing} as it is named`).toBe("table");
    }
    for (const d of done) {
      const from = [...named].reverse().find((s) => s.thing === d.thing && s.tick <= d.tick);
      expect(from, `tick ${d.tick}: the naming of ${d.thing}`).toBeDefined();
      expect(d.where, `tick ${d.tick}: ${d.thing} as its take-off is done`).toBe("away");
      expect(d.tick - from!.tick, `${d.thing}: done this long after its naming`).toBeGreaterThanOrEqual(TAKE_OFF.restTicks);
      expect(d.tick - from!.tick, `${d.thing}: done this long after its naming`).toBeLessThan(TAKE_OFF.giveUpTicks);
    }
    // paid for on or after the last take-off's end; no money of his in the game from the first naming to the payment
    const last = done[done.length - 1];
    expect(order!.paid, "the tick the extinguisher was seen paid for").not.toBeNull();
    expect(order!.paid!, `the extinguisher paid for, its last take-off done on ${last.tick}`).toBeGreaterThanOrEqual(last.tick);
    expect(r.moves.filter((m) => m.tick >= named[0].tick && m.tick <= order!.paid!).map((m) => `${m.tick} ${m.what} $${m.dollars}`), `the player's moves in the game from tick ${named[0].tick} to ${order!.paid}`).toEqual([]);
    expect(order!.left !== null && order!.served, `the extinguisher left the line on tick ${order!.left} served ${order!.served}`).toBe(true);
    // A2, A3, A4 hold here too
    moneyHolds(r);
    expect(goneForNothing(r), "bought things that left the room by a take-off for an order that then left the line unserved").toEqual([]);
  }, 120_000);
});
