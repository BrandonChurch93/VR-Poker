// ONE RECEIPT FOR ONE PRICE, AND EVERY DOLLAR OF THE TABLE'S (the lead's B9813 and B9820, Dec 16, 2026: "compare
// interrupts while taking payment (before debit, after debit) for a single receipt and no lost stacks"; "Preserve
// no double charge and account for every $").
//
// Each row is ONE Buy in a whole autoplayed night (night.later, silent lengths: the nights of
// tests/shop.collection.test.ts), walked tick by tick from the press to the thing. What is read, from the game's
// own view, the game's happenings, the table's things and the shop's lists; nothing of the shop's gate is asked:
//   the receipt   one money_spent for the thing, to the house, of its price; no other debit; one row of the shop's
//                 history, of that price; one row in bought
//   the money     on every tick: the four seats, the pot and the house are all the money there is (the view's
//                 totalDollars), that total is what they sat down with and what the men topped up since, and the
//                 house holds nothing before the debit and exactly the price from it on
//   the stacks    the price's row has the price's stacks; his hand takes them in whole takes of FINE.ticks that
//                 nothing cuts, the row then has none left, and no reach begins before that; the stacks on the
//                 table are as many after as before, the price's among them and gone to him
// THE COMPARISON: nights where his body is taken by the game's steps BEFORE the debit (the order waits unasked),
// AFTER the debit (between the debit and his take, and between his take and the reach), and a night with neither.
// MEASURED over 84 such nights (seeds 18, 6, 41, 166; the flare every 300 ticks from 30 to 6,030): the debit 2 to
// 655 ticks after the press (51 nights over 2), the reach 301 to 888 after the debit; on all 84 one debit, one
// take of 300 ticks with no tick cut, one touch of 2 stacks with none left, 60 stacks before and after.
// Ticks are asserted; nothing here is a wall second.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { FINE, TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";

const SERVED_BY_TICKS = 5_400;
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;

interface Receipt {
  press: number; asked: number; debit: number; reach: number; bought: number;
  /** The game's debits: of this thing (tick, dollars, stacks, to), and of anything else. */
  spends: { tick: number; dollars: number; stacks: number; to: string }[]; otherDebits: number;
  /** His body's live actions, by name and ticks: from the press to the debit, from the debit to the reach. */
  before: Record<string, number>; after: Record<string, number>;
  /** His takes of this price: the action's first tick, its end, the ticks it was seen live. */
  takes: { since: number; until: number; seen: number }[];
  /** The table's touches for this price: the tick, the stacks taken, the stacks left. */
  touches: { tick: number; n: number; left: number }[];
  /** The price's row: its stacks when first seen, the actions of his that came to nothing, the last tick it had stacks left. */
  rowStacks: number; noHand: number; rowLast: number;
  /** Ticks on which the money did not add up, in words. */
  money: string[];
  /** The view's total on the first tick and the last, the men's top-ups seen in between (dollars). */
  totalFirst: number; totalLast: number; toppedUp: number;
  /** Stack things on the table the tick before the press and two ticks after the thing is his; those of the price, by their spot. */
  stacksBefore: number; stacksAfter: number; priceStacks: Record<string, number>;
  history: { priceDollars: number }[]; boughtRows: number;
  /** The game's hand_ended and hand_started from the debit to the thing, by tick. */
  handEnds: number[]; handStarts: number[];
}

const priceOf = (item: ShopItemId): number => SHOP_ITEMS.find((i) => i.id === item)!.price;

const receiptOf = (seed: number, item: ShopItemId, press: number): Receipt => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({ name: "scripted", at: (tick) => { const inputs = stillInputs(tick, config); if (tick - night.startTick === press) inputs.presses.push(`shop.buy:${item}`); return inputs; } });
  const r: Receipt = { press, asked: -1, debit: -1, reach: -1, bought: -1, spends: [], otherDebits: 0, before: {}, after: {}, takes: [], touches: [], rowStacks: -1, noHand: 0, rowLast: -1, money: [], totalFirst: -1, totalLast: -1, toppedUp: 0, stacksBefore: -1, stacksAfter: -1, priceStacks: {}, history: [], boughtRows: 0, handEnds: [], handStarts: [] };
  const stacks = () => w.things.list.filter((t) => t && t.kind === "stack");
  const price = priceOf(item);
  let lastTouch = -1;
  const read = (now: number): void => {
    const v = w.game.view!;
    const seats = SEATS.reduce((n, s) => n + v.seats[s].dollars, 0);
    const house = v.totalDollars - seats - v.potDollars;
    if (r.totalFirst < 0) r.totalFirst = v.totalDollars;
    r.totalLast = v.totalDollars;
    for (const h of w.game.happenings as readonly { kind: string; what?: string; to?: string; dollars?: number; stacks?: number }[]) {
      if (h.kind === "money_spent" && h.what === item) { r.spends.push({ tick: now, dollars: Number(h.dollars), stacks: Number(h.stacks), to: String(h.to) }); if (r.debit < 0) r.debit = now; }
      else if (h.kind === "money_spent") r.otherDebits += 1;
      if (h.kind === "man_tops_up") r.toppedUp += Number(h.dollars);
      if (r.debit >= 0 && h.kind === "hand_ended") r.handEnds.push(now);
      if (r.debit >= 0 && h.kind === "hand_started") r.handStarts.push(now);
    }
    if (v.totalDollars !== r.totalFirst + r.toppedUp) r.money.push(`${now}: the table's total ${v.totalDollars}, not the ${r.totalFirst} of the first tick and the ${r.toppedUp} topped up`);
    const due = r.debit >= 0 && now >= r.debit ? price : 0;
    if (house !== due) r.money.push(`${now}: the house holds ${house}, not ${due} (seats ${seats}, pot ${v.potDollars}, total ${v.totalDollars})`);
  };
  while (r.bought < 0 && w.tick - night.startTick < press + SERVED_BY_TICKS + 2 && !w.game.over) {
    if (w.tick - night.startTick === press - 1) r.stacksBefore = stacks().length;
    night.engine.step(1);
    const now = w.tick - night.startTick;
    read(now);
    if (now < press) continue;
    const o = shop.buying.queue.find((q) => q.itemId === item);
    if (r.asked < 0 && o?.phase === "taking_payment") r.asked = now;
    if (r.reach < 0 && o?.phase === "reaching_under") r.reach = now;
    const sal = w.men.Sal;
    const live = sal.action !== "idle" && w.tick < sal.actionUntil;
    const name = `${sal.action}${sal.action === TAKE_ACTION ? ` (${String(sal.args[0])})` : ""}`;
    if (live && r.debit < 0) r.before[name] = (r.before[name] ?? 0) + 1;
    else if (live && r.reach < 0) {
      r.after[name] = (r.after[name] ?? 0) + 1;
      if (sal.action === TAKE_ACTION && sal.args[0] === "purchase") {
        const since = sal.actionSince - night.startTick;
        let t = r.takes.find((x) => x.since === since);
        if (!t) { t = { since, until: sal.actionUntil - night.startTick, seen: 0 }; r.takes.push(t); }
        t.seen += 1;
        t.until = sal.actionUntil - night.startTick;
      }
    }
    for (const taken of w.things.owedTakes ?? []) if (taken.tick > lastTouch && taken.kind === "purchase" && taken.what === item) r.touches.push({ tick: taken.tick - night.startTick, n: taken.things.length, left: taken.left });
    for (const taken of w.things.owedTakes ?? []) lastTouch = Math.max(lastTouch, taken.tick);
    const row = (w.things.owed ?? []).find((x) => x.kind === "purchase" && x.what === item);
    if (row) { if (r.rowStacks < 0) r.rowStacks = row.stacks; r.noHand = row.noHand; if (row.stacks > 0) r.rowLast = now; }
    if (w.shop.bought.some((b) => b.item === item)) r.bought = now;
  }
  night.engine.step(2);
  read(w.tick - night.startTick);
  r.stacksAfter = stacks().length;
  for (const t of stacks()) if (t.data.owedKind === "purchase") r.priceStacks[String(t.data.spot)] = (r.priceStacks[String(t.data.spot)] ?? 0) + 1;
  r.history = shop.buying.purchaseHistory.filter((h) => h.itemId === item).map((h) => ({ priceDollars: h.priceDollars }));
  r.boughtRows = w.shop.bought.filter((b) => b.item === item).length;
  return r;
};

/** What is wrong with a receipt, in words; none on a night that holds. */
const faultsOf = (r: Receipt, item: ShopItemId): string[] => {
  const out: string[] = [];
  const price = priceOf(item);
  const stacksOfPrice = price / config.game.stackValue;
  if (r.spends.length !== 1 || r.otherDebits !== 0) out.push(`${r.spends.length} debits of the thing and ${r.otherDebits} others, not one`);
  for (const s of r.spends) if (s.dollars !== price || s.stacks !== stacksOfPrice || s.to !== "house") out.push(`the debit on ${s.tick}: ${s.dollars} dollars in ${s.stacks} stacks to ${s.to}, not ${price} in ${stacksOfPrice} to the house`);
  if (r.history.length !== 1 || r.history[0]!.priceDollars !== price || r.boughtRows !== 1) out.push(`${r.history.length} rows of the shop's history (${r.history.map((h) => h.priceDollars).join(",")} dollars) and ${r.boughtRows} in bought, not one of ${price} and one`);
  out.push(...r.money.slice(0, 3));
  if (r.money.length > 3) out.push(`and ${r.money.length - 3} more ticks of money`);
  if (r.rowStacks !== stacksOfPrice) out.push(`the price's row had ${r.rowStacks} stacks, not ${stacksOfPrice}`);
  if (r.takes.length < 1 || r.takes.some((t) => t.seen !== FINE.ticks || t.until - t.since !== FINE.ticks)) out.push(`his takes ${r.takes.map((t) => `${t.since} to ${t.until}, ${t.seen} ticks seen`).join("; ") || "none"}: not each whole, ${FINE.ticks} ticks`);
  if (r.noHand !== 0) out.push(`${r.noHand} actions of his for the price came to nothing`);
  const taken = r.touches.reduce((n, t) => n + t.n, 0);
  if (taken !== stacksOfPrice || r.touches[r.touches.length - 1]?.left !== 0) out.push(`his touches took ${taken} stacks (${r.touches.map((t) => `${t.tick}: ${t.n}, ${t.left} left`).join("; ")}), not ${stacksOfPrice} with none left`);
  if (r.touches.some((t) => t.tick >= r.reach) || r.rowLast >= r.reach) out.push(`the reach began on ${r.reach} with the price not taken: touches ${r.touches.map((t) => t.tick).join(",")}, the row with stacks left to ${r.rowLast}`);
  if (r.stacksAfter !== r.stacksBefore) out.push(`${r.stacksBefore} stacks on the table before the press, ${r.stacksAfter} after`);
  if (JSON.stringify(r.priceStacks) !== JSON.stringify({ gone: stacksOfPrice })) out.push(`the price's stacks at the end: ${JSON.stringify(r.priceStacks)}, not ${stacksOfPrice} gone to him`);
  if (!(r.press < r.asked && r.asked < r.debit && r.debit < r.reach && r.reach < r.bought)) out.push(`out of order: press ${r.press}, asked ${r.asked}, debit ${r.debit}, reach ${r.reach}, his ${r.bought}`);
  if (r.bought - r.press > SERVED_BY_TICKS) out.push(`his ${r.bought - r.press} ticks after the press, over ${SERVED_BY_TICKS}`);
  return out;
};

const sum = (o: Record<string, number>, but: string): number => Object.entries(o).reduce((n, [k, v]) => n + (k === but ? 0 : v), 0);
const TAKE = `${TAKE_ACTION} (purchase)`;

describe("one receipt for one price, his body taken before the debit, after it, or not at all (B9813, B9820)", () => {
  const NIGHTS: readonly { seed: number; press: number; what: string; before: boolean; after: boolean }[] = [
    { seed: 18, press: 5430, what: "the control: the price asked on the next tick, no step of the game's before the debit or after it, the reach 304 ticks after the debit", before: false, after: false },
    { seed: 18, press: 30, what: "after the debit: the ante called between his take and the reach", before: false, after: true },
    { seed: 18, press: 630, what: "before the debit: the order waits 655 ticks unasked, a shuffle in them", before: true, after: true },
    { seed: 6, press: 3330, what: "before and after: he turns to the player before the debit; a fold to take, a call, the cards called for after it", before: true, after: true },
    { seed: 18, press: 3930, what: "after the debit: a hand read and his cards shown between the debit and the reach", before: false, after: true },
    { seed: 6, press: 5730, what: "after the debit: a fold to take", before: false, after: true },
  ];
  for (const c of NIGHTS) {
    it(`seed ${c.seed}, the flare pressed on tick ${c.press}: ${c.what}`, () => {
      const r = receiptOf(c.seed, "flare", c.press);
      console.log(`MEASURED: seed ${c.seed}, the flare pressed on ${r.press}: asked ${r.asked}, the debit ${r.debit} (${r.spends.map((s) => `${s.dollars} dollars, ${s.stacks} stacks, to ${s.to}`).join("; ")}), the reach ${r.reach}, his on ${r.bought}; his body before the debit ${JSON.stringify(r.before)}, from the debit to the reach ${JSON.stringify(r.after)}; takes ${r.takes.map((t) => `${t.since} to ${t.until}, ${t.seen} seen`).join("; ")}; touches ${r.touches.map((t) => `${t.tick}: ${t.n}, ${t.left} left`).join("; ")}; the table's total ${r.totalFirst} on the first tick, ${r.totalLast} on the last, ${r.toppedUp} topped up; stacks ${r.stacksBefore} before, ${r.stacksAfter} after, the price's ${JSON.stringify(r.priceStacks)}; history ${r.history.length}, bought ${r.boughtRows}; faults: ${faultsOf(r, "flare").join(" | ") || "none"}.`);
      expect(sum(r.before, TAKE) > 0, "the night is the case: his body is in a step of the game's before the debit, or is not").toBe(c.before);
      expect(sum(r.after, TAKE) > 0, "and between the debit and the reach").toBe(c.after);
      expect(faultsOf(r, "flare"), "one receipt, every dollar, every stack").toEqual([]);
    }, 120_000);
  }

  // THE HAND'S END between the payment and the thing (the lead's B9834, "hand end"): the paid order is the next
  // hand's too. Found by a scan of 84 silent nights (seeds 18, 6, 41, 166, a press every 300 ticks from 30): 4.
  const HAND_ENDS: readonly { seed: number; press: number }[] = [{ seed: 18, press: 4530 }, { seed: 6, press: 4230 }, { seed: 41, press: 3930 }, { seed: 166, press: 3930 }];
  for (const c of HAND_ENDS) {
    it(`seed ${c.seed}, the flare pressed on tick ${c.press}: the hand ends between the debit and the thing; one receipt, every dollar, every stack`, () => {
      const r = receiptOf(c.seed, "flare", c.press);
      console.log(`MEASURED: seed ${c.seed}, the flare pressed on ${r.press}: the debit ${r.debit}, hand_ended ${r.handEnds.join(",")}, hand_started ${r.handStarts.join(",") || "none before the thing"}, the reach ${r.reach}, his on ${r.bought}; debits ${r.spends.length}, money faults ${r.money.length}, stacks ${r.stacksBefore} before and ${r.stacksAfter} after.`);
      expect(r.handEnds.length, "the night is the case: one hand ends after the debit and before the thing").toBe(1);
      expect(r.handEnds[0]! > r.debit && r.handEnds[0]! < r.bought, "between them").toBe(true);
      expect(faultsOf(r, "flare"), "one receipt, every dollar, every stack").toEqual([]);
    }, 120_000);
  }

  it("the control, the measure bites: a second debit, a debit of another sum, a dollar gone, a take cut short, a stack left, a reach before the touch, a stack more on the table, a second row: each is a fault", () => {
    const r = receiptOf(18, "flare", 30);
    expect(faultsOf(r, "flare"), "the night as it is").toEqual([]);
    expect(faultsOf({ ...r, spends: [...r.spends, r.spends[0]!] }, "flare"), "a second debit").toHaveLength(1);
    expect(faultsOf({ ...r, otherDebits: 1 }, "flare"), "a debit of something else").toHaveLength(1);
    expect(faultsOf({ ...r, spends: [{ ...r.spends[0]!, dollars: 30 }] }, "flare"), "a debit of another sum").toHaveLength(1);
    expect(faultsOf({ ...r, money: ["40: the house holds 10, not 20"] }, "flare"), "a dollar gone").toHaveLength(1);
    expect(faultsOf({ ...r, takes: [{ ...r.takes[0]!, seen: FINE.ticks - 1 }] }, "flare"), "a take cut a tick short").toHaveLength(1);
    expect(faultsOf({ ...r, touches: [{ ...r.touches[0]!, n: 1, left: 1 }] }, "flare"), "a stack left").toHaveLength(1);
    expect(faultsOf({ ...r, reach: r.touches[0]!.tick }, "flare").length, "a reach on the tick of the touch").toBeGreaterThan(0);
    expect(faultsOf({ ...r, stacksAfter: r.stacksAfter + 1 }, "flare"), "a stack more on the table").toHaveLength(1);
    expect(faultsOf({ ...r, history: [...r.history, r.history[0]!] }, "flare"), "a second row of the history").toHaveLength(1);
    expect(faultsOf({ ...r, boughtRows: 2 }, "flare"), "a second row in bought").toHaveLength(1);
  }, 120_000);
});
