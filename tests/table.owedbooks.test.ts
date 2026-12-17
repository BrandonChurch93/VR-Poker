// THE BOOKS OF A PRICE THE DEALER'S HAND HAS NOT TAKEN YET (the lead's B9012, Dec 16, 2026: "reconcile actual pile
// minus obligations still awaiting Sal against game balance each tick; prove the exact deferred items/total, absent
// at the end, no extra grace period, and that payment/cancellation on leave balances the books").
// A separate check. It changes no other test: tests/table.awardride keeps its count of the pile against the game.
//
// On every tick of a live night with things bought by presses (the game, the shop, the table and the three men as
// the page makes them; the made-up player plays the cards):
//   the player:  his pile on the felt (money.ts moneyOf) - the stacks his rows still owe (things.owed, owed.ts)
//                + the stacks of a collected price the game gave back that are not yet his again (owedback.ts,
//                owedBackOf: out of the game, on their way to the dealer's hold or due there)
//                = the game's count of his stacks, of that tick or of the tick before (the one step the table is
//                behind the game, the same step tests/table.awardride allows, and no more; against the count of
//                the tick before, what is to come back is the tick before's too);
//   each man:    his pile + the fines still owed to him = the game's count of his stacks, by the same rule;
//   the rows:    one row a spend to the house, of the spend's own stacks, seen from the tick after its spend; it never
//                grows and is counted down only on a tick the table says a take of that many stacks
//                (things.owedTakes) or the tick after the game gave the price back; none is left at the end.
// THE PAYMENT-FIRST TIMELINE (the shop's order, joined on the whole-game branch; the lead's B9386, B9401, B9421,
// Dec 16, 2026: "fixture exit-refund / owedbooks under the payment-first timeline. Keep all guards, separately test
// cancellation"). The dealer's hand takes the whole price BEFORE the thing is handed over. MEASURED on 53c334b2ba,
// seed 1987: spent 4264, 5 taken 4388, handed over 4835. So:
//   EVERY TICK, every case: no thing is handed over while a stack of its row is still owed (`early`).
//   The cases: a night of four things bought; he leaves with a price spent and nothing handed over or taken (the
//   game gives it back, the row is struck); he leaves with the price TAKEN WHOLE and the thing not handed over
//   (the game gives it back; the same stacks come back, said once: owedback.ts); he leaves with the thing handed
//   over (nothing is given back, nothing comes back); he leaves with a price taken IN PART (the game gives the whole
//   price back: the rest of the row is struck the tick after, the part taken comes back, said once).
//   CANCELLATION, read apart in each leave case: the game's givenBack is exactly the price of the thing not handed
//   over, said by player_left once; the stacks that come back are the very stacks his hand took for that row; after
//   it no spend to the house and nothing handed over.
// WHAT THIS REPLACES, SAID AND NOT DROPPED: the cases "the thing handed over and its price not taken: the hand still
// takes the whole price after he left" and "taken in part: the hand takes the rest after he left" have NO LIVE
// NIGHT under payment-first (MEASURED: the leave condition never came in 9,000 ticks on seeds 1987, 2, 5; a part
// taken with the thing not handed over is given back whole, 50 dollars). The rule they held (a price still charged
// is still taken after he left) is held where it can be made: tests/table.exit-refund ("keeps the reach until the
// refund ... never cancels an unpaid fine", made) and tests/table.terminal (rows). Here `early` shows why no live
// night reaches it.
// RED, KEPT RED (B9326 "no dealerless visible money on a lit table"): the stacks that come back go from the dealer's
// hold to the pile with NO HAND'S STEPS while the lamp is on (owedback.ts says so at its head: the men's scene has
// no steps for the stamp kind "refund"). One case of its own per seed asks it; it is not folded into the others.
// What it does not show: the look of anything.
// Ticks are counted; no wall time is read. Env: SEEDS (1987,2,5), BOOKS (night,before,paid,handed,part,hand), BOOKS_SAY=1 prints every spend. MEASURED in Node. Headset: UNKNOWN.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop";
import { moneyOf, worthOf } from "../src/scenes/table/money";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { owedBackOf } from "../src/scenes/table/owedback";
import { lampDown } from "../src/scenes/table/terminal";

vi.setConfig({ testTimeout: 300_000 });

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
type Seat = (typeof SEATS)[number];
const MEN = ["Sal", "Vince", "Donnie"] as const;
interface RowSeen { n: number; kind: string; to: string; what: string; spent: number; seen: number; first: number; left: number; steps: { tick: number; by: number; how: string }[]; took: string[] }
interface Books {
  ticks: number;
  /** Ticks the books do not close by the game's count of that tick, but do by the count of the tick before. */
  late: Record<Seat, number>;
  /** Ticks the books close by neither. */
  open: string[];
  /** Ticks the pile alone is not the game's count (what tests/table.awardride writes as COUNT OFF). */
  pileOff: number;
  rows: RowSeen[];
  bad: string[];
  spends: string[];
  left: { tick: number; givenBack: number; midHand: boolean; times: number } | null;
  /** Payment-first: a thing handed over while a stack of its row was still owed, or with no row seen. */
  early: string[];
  /** The table's saying of a collected price come back (things.owedBack): each tick it was said. */
  backSaid: { tick: number; stacks: number; things: string[] }[];
  /** Stack ticks on the way back (data.owedBack, on a way): with a giver's steps, alone, and alone with the lamp on. */
  backWay: { withHand: number; alone: number; aloneLit: number; lit: number; from: number; to: number; room: boolean; waits: number; waitsSeen: number; afterLetGo: number; written: number; lying: number };
  /** After the leave: spends to the house and things handed over. */
  afterLeft: string[];
  handed: { tick: number; item: string }[];
  backMost: number;
  backCame: { tick: number; stacks: number }[];
  end: { tick: number; pile: number; game: number; owed: number; back: number; short: number; over: boolean };
}

const run = (o: { seed: number; buys: Record<number, string>; leaveOn?: (w: World, b: Books) => boolean; most: number; after?: number }): Books => {
  const night = startNight({ preset: "night.first", mode: "live", seed: o.seed, autoplay: true });
  const w: World = night.engine.world;
  const waiting: string[] = [];
  const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
  night.setSource(source);
  const b: Books = { ticks: 0, late: { You: 0, Sal: 0, Vince: 0, Donnie: 0 }, open: [], pileOff: 0, rows: [], bad: [], spends: [], left: null, early: [], backSaid: [], backWay: { withHand: 0, alone: 0, aloneLit: 0, lit: 0, from: -1, to: -1, room: false, waits: 0, waitsSeen: 0, afterLetGo: 0, written: -1, lying: -1 }, afterLeft: [], handed: [], backMost: 0, backCame: [], end: { tick: 0, pile: 0, game: 0, owed: 0, back: 0, short: 0, over: false } };
  const rowOf = new Map<number, RowSeen>();
  let gameBefore: Record<Seat, number> | null = null;
  let backBefore = 0;
  let gaveBackOn = -9;
  let stopAt = Infinity;
  // A collected price the game gave back, not yet the player's again (owedback.ts): out of the game still.
  const backDue = (): number => worthOf(owedBackOf(w) as Thing[]);
  while (w.tick < o.most && w.tick < stopAt) {
    if (o.buys[w.tick]) waiting.push(`shop.buy:${o.buys[w.tick]!}`);
    if (!b.left && stopAt === Infinity && o.leaveOn?.(w, b)) waiting.push('move:{"do":"leave"}');
    night.engine.step(1);
    // The tick that was stepped: the table's stamps (a take's tick, a row's since) are of it.
    const tick = w.tick - 1;
    b.ticks++;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number; givenBack?: number; midHand?: boolean }[]) {
      if (h.kind === "money_spent") { b.spends.push(`${tick} ${String(h.what)} ${String(h.stacks)} to ${String(h.to)}`); if (b.left && h.to === "house") b.afterLeft.push(`${tick}: a spend to the house (${String(h.what)})`); }
      if (h.kind === "player_left") { b.left = { tick, givenBack: b.left ? b.left.givenBack : Number(h.givenBack ?? 0), midHand: h.midHand === true, times: (b.left?.times ?? 0) + 1 }; if (stopAt === Infinity) stopAt = tick + (o.after ?? 1500); }
      if ((h.kind === "player_left" || h.kind === "night_ended") && Number(h.givenBack ?? 0) > 0) gaveBackOn = tick;
    }
    while (b.handed.length < w.shop.bought.length) {
      const o = w.shop.bought[b.handed.length]!;
      b.handed.push({ tick, item: String(o.item) });
      if (b.left && tick > b.left.tick) b.afterLeft.push(`${tick}: ${String(o.item)} handed over`);
      // PAYMENT-FIRST: the order `bought.<k>` is the k-th price of the night; its row owes nothing by now.
      const k = Number(String(o.uid).slice("bought.".length));
      const price = b.rows.filter((r) => r.kind === "purchase")[k - 1];
      const owes = price ? ((w.things.owed ?? []).find((r) => r.n === price.n)?.stacks ?? 0) : -1;
      if (!price || price.what !== String(o.item) || owes > 0) b.early.push(`${tick}: ${String(o.uid)} ${String(o.item)} handed over ${price ? `with ${owes} of ${price.first} stacks of row ${price.n} (${price.what}) still owed` : "with no row seen for it"}`);
    }
    if (w.things.owedBack && w.things.owedBack.tick === tick) b.backSaid.push({ tick, stacks: w.things.owedBack.stacks, things: [...w.things.owedBack.things] });
    {
      const lit = !!w.room?.lamp && !lampDown(w);
      if (w.room?.lamp) b.backWay.room = true;
      for (const t of w.things.list as Thing[]) {
        if (typeof t.data.owedBack !== "number" || t.data.path !== true) continue;
        if (b.backWay.from < 0) b.backWay.from = tick;
        b.backWay.to = tick;
        if (lit) b.backWay.lit++;
        // IN HIS HAND, ITS STAMP NOT WRITTEN YET (handsteps.ts, NAMED.refund: it waits for his own gesture): not on
        // its way. Counted apart, and counted again if it is drawn at all: a stack that waits is not seen.
        if (t.where === "man" && typeof t.data.mvSince !== "number" && t.data.mvAlone !== true) {
          b.backWay.waits++;
          if (drawnOnMove(w, t, tick)?.hidden !== true) b.backWay.waitsSeen++;
          continue;
        }
        if (b.backWay.written < 0) b.backWay.written = tick;
        const on = stepsOnMove(w.things.list, t);
        if (on && !on.alone) { b.backWay.withHand++; if (tick > on.steps.letGo) b.backWay.afterLetGo++; }
        else { b.backWay.alone++; if (lit) b.backWay.aloneLit++; }
      }
      if (b.backWay.from >= 0 && b.backWay.lying < 0 && b.backSaid.length > 0 && !(w.things.list as Thing[]).some((t) => typeof t.data.owedBack === "number" && t.data.path === true)) b.backWay.lying = tick;
    }
    // The game gave a price back on this tick or the tick before (the table reads the game's word the step after).
    const gaveBack = tick - gaveBackOn <= 1;
    const view = w.game.view as { seats: Record<Seat, { stacks: number }> } | null;
    if (!view) continue;
    const game = Object.fromEntries(SEATS.map((s) => [s, view.seats[s].stacks])) as Record<Seat, number>;
    const rows = w.things.owed ?? [];
    const takes = (w.things.owedTakes ?? []).filter((t) => t.tick === tick);
    for (const t of takes) rowOf.get(t.n)?.took.push(...t.things);
    // THE ROWS: seen, never growing, counted down only by a take said on that tick or by money given back.
    for (const r of rows) {
      let s = rowOf.get(r.n);
      if (!s) {
        s = { n: r.n, kind: r.kind, to: r.to, what: r.what, spent: r.spent, seen: tick, first: r.stacks, left: r.stacks, steps: [], took: [] };
        rowOf.set(r.n, s);
        b.rows.push(s);
      }
      if (r.stacks > s.left) b.bad.push(`row ${r.n} ${r.what} grew on ${tick}: ${s.left} to ${r.stacks}`);
      if (r.stacks < s.left) {
        const by = s.left - r.stacks;
        const took = takes.filter((t) => t.n === r.n).reduce((sum, t) => sum + t.things.length, 0);
        const how = took === by ? "take" : gaveBack || backDue() > backBefore ? "given back" : took > 0 ? `take of ${took}` : "NOTHING SAID";
        if (how !== "take" && how !== "given back") b.bad.push(`row ${r.n} ${r.what} counted down by ${by} on ${tick}: ${how}`);
        s.steps.push({ tick, by, how });
        s.left = r.stacks;
      }
    }
    for (const s of b.rows) {
      if (s.left === 0 || rows.some((r) => r.n === s.n)) continue;
      const took = takes.filter((t) => t.n === s.n).reduce((sum, t) => sum + t.things.length, 0);
      const how = took === s.left ? "take" : gaveBack ? "given back" : "ROW GONE";
      if (how === "ROW GONE") b.bad.push(`row ${s.n} ${s.what} gone on ${tick} with ${s.left} owed and no take said`);
      s.steps.push({ tick, by: s.left, how });
      s.left = 0;
    }
    // THE BOOKS of this tick.
    const back = backDue();
    if (back > b.backMost) b.backMost = back;
    if (back < backBefore) b.backCame.push({ tick, stacks: backBefore - back });
    // What was to come back as the tick before read it: the table is one step behind the game, and on the tick of
    // the leave the game's word (the price given back) is read here at once while the row is struck the tick after.
    const backWas = backBefore;
    backBefore = back;
    const owedYou = rows.reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
    const pile = Object.fromEntries(SEATS.map((s) => [s, worthOf(moneyOf(w.things, s))])) as Record<Seat, number>;
    const books: Record<Seat, number> = { You: pile.You - owedYou + back, Sal: 0, Vince: 0, Donnie: 0 };
    for (const m of MEN) books[m] = pile[m] + rows.filter((r) => r.kind === "fine" && r.to === m).reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
    for (const s of SEATS) {
      if (books[s] === game[s]) continue;
      if (gameBefore && (s === "You" ? pile.You - owedYou + backWas : books[s]) === gameBefore[s]) b.late[s]++;
      else b.open.push(`${s} ${tick}: pile ${pile[s]}, owed ${s === "You" ? owedYou : books[s] - pile[s]}, to come back ${s === "You" ? back : 0}, game ${game[s]}${gameBefore ? `, game before ${gameBefore[s]}` : ""}`);
    }
    if (pile.You !== game.You && !(gameBefore && pile.You === gameBefore.You)) b.pileOff++;
    gameBefore = game;
    b.end = { tick, pile: pile.You, game: game.You, owed: owedYou, back, short: Number(w.things.made.owedBackShort ?? 0), over: w.game.over === true };
  }
  return b;
};

const say = (name: string, b: Books) => {
  console.log(`OWEDBOOKS ${name}: ticks ${b.ticks}; rows ${b.rows.length}, stacks deferred in all ${b.rows.reduce((s, r) => s + r.first, 0)}; ticks the pile alone is not the game's ${b.pileOff}; ticks the books close only by the game's count of the tick before You ${b.late.You}, Sal ${b.late.Sal}, Vince ${b.late.Vince}, Donnie ${b.late.Donnie}; ticks they do not close ${b.open.length}; rows wrong ${b.bad.length}; left ${b.left ? `on ${b.left.tick}${b.left.midHand ? " in a hand" : ""}, given back ${b.left.givenBack} dollars` : "no"}; stacks to come back at the most ${b.backMost}, came back ${b.backCame.map((c) => `${c.stacks} on ${c.tick}`).join(", ") || "-"}; handed over ${b.handed.map((h) => `${h.item} on ${h.tick}`).join(", ") || "-"}; end tick ${b.end.tick}: pile ${b.end.pile}, game ${b.end.game}, owed ${b.end.owed}, to come back ${b.end.back}, short ${b.end.short}, night over ${b.end.over}`);
  console.log(`OWEDBOOKS ${name} PAYMENT FIRST: handed over with a stack of its row still owed ${b.early.length}; player_left said ${b.left?.times ?? 0} time(s); come back said ${b.backSaid.length ? b.backSaid.map((x) => `on ${x.tick}: ${x.stacks} (${x.things.join(", ")})`).join("; ") : "never"}; on the way back ${b.backWay.from < 0 ? "no tick" : `ticks ${b.backWay.from} to ${b.backWay.to}`}: stack ticks with a hand's steps ${b.backWay.withHand}, alone ${b.backWay.alone}, alone with the lamp on ${b.backWay.aloneLit} (a lamp read ${b.backWay.room ? "yes" : "NO"}); after the leave ${b.afterLeft.length ? b.afterLeft.join("; ") : "no spend to the house, nothing handed over"}`);
  for (const line of b.early.slice(0, 6)) console.log(`OWEDBOOKS ${name} EARLY ${line}`);
  for (const r of b.rows) console.log(`OWEDBOOKS ${name} ROW ${r.n} ${r.kind} ${r.what} to ${r.to}: ${r.first} stacks, the game spent it on ${r.spent}, the table's row from ${r.seen}; ${r.steps.map((s) => `${s.by} ${s.how} on ${s.tick} (+${s.tick - r.spent})`).join(", ") || "never counted down"}; left ${r.left}`);
  for (const line of b.open.slice(0, 12)) console.log(`OWEDBOOKS ${name} OPEN ${line}`);
  for (const line of b.bad.slice(0, 12)) console.log(`OWEDBOOKS ${name} WRONG ${line}`);
  if (process.env.BOOKS_SAY === "1") for (const s of b.spends) console.log(`OWEDBOOKS ${name} SPEND ${s}`);
};

const held = (b: Books) => {
  expect(b.open, "ticks the books do not close").toEqual([]);
  expect(b.bad, "rows that grew, went with no take said, or were left").toEqual([]);
  expect(b.rows.filter((r) => r.left !== 0).map((r) => `${r.n} ${r.what} ${r.left}`), "rows still owed at the end").toEqual([]);
  expect([b.end.owed, b.end.back, b.end.short], "owed, to come back and short at the end").toEqual([0, 0, 0]);
  expect(b.end.pile, "his pile at the end is the game's count").toBe(b.end.game);
  // PAYMENT FIRST, every tick of every case; and a leave is said once, with nothing bought or handed over after it.
  expect(b.early, "things handed over with a stack of their row still owed").toEqual([]);
  expect(b.left ? b.left.times : 1, "player_left said once").toBe(1);
  expect(b.afterLeft, "a spend to the house or a thing handed over after the leave").toEqual([]);
  expect(b.backSaid.length, "a price come back is said once at the most").toBeLessThanOrEqual(1);
};

/** One night for one case and seed, run once: the cases that ask the books and the case that asks the hand share it. */
const nights = new Map<string, Books>();
const nightOf = (key: string, make: () => Books): Books => {
  if (!nights.has(key)) nights.set(key, make());
  return nights.get(key)!;
};

describe("the books of a price not yet taken: the pile less what is still owed is the game's count on every tick", () => {
  const BUYS = { 4000: "boombox", 4128: "boombox", 4700: "camera", 5300: "extinguisher" };
  const which = (process.env.BOOKS ?? "night,before,paid,handed,part,hand").split(",");
  // The PHYSICAL case reads a real hand: Sal's seated body and his giver, registered for the whole file when that
  // case is asked (the nights are shared between the cases). No book reads a hand; the ways' ends follow his hand.
  beforeAll(async () => {
    if (!which.includes("hand")) return;
    await readTheList();
    const seated = await seatThree("rough");
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    return () => off();
  });
  const stacksOf = (item: string) => SHOP_ITEMS.find((x) => x.id === item)!.price / config.game.stackValue;
  const houseSpends = (b: Books) => b.spends.filter((x) => x.endsWith(" to house")).map((x) => x.split(" ").slice(1, 3).join(" "));
  for (const seed of (process.env.SEEDS ?? "1987,2,5").split(",").map(Number)) {
    it.runIf(which.includes("night"))(`a night of four things bought, seed ${seed}: every tick closes, each price is one row of its own stacks, all are taken by takes said`, () => {
      const b = run({ seed, buys: BUYS, most: Number(process.env.MOST_TICKS ?? 9000) });
      say("night", b);
      held(b);
      expect(b.rows.filter((r) => r.kind === "purchase").map((r) => `${r.what} ${r.first}`), "the rows are the game's spends to the house").toEqual(houseSpends(b));
      // Bought in this order; a thing the game does not let him buy for want of dollars is no spend and no row.
      expect(houseSpends(b).length).toBeGreaterThanOrEqual(2);
      expect(houseSpends(b)).toEqual(Object.values(BUYS).map((item) => `${item} ${stacksOf(item)}`).slice(0, houseSpends(b).length));
      expect(b.rows.flatMap((r) => r.steps.map((x) => x.how)).filter((how) => how !== "take"), "counted down by anything but a take").toEqual([]);
      expect(b.left).toBeNull();
      expect(b.backSaid, "nothing comes back on a night he stays").toEqual([]);
      // Payment first, read by the ticks themselves: each thing handed over after the last take of its row.
      const prices = b.rows.filter((r) => r.kind === "purchase");
      expect(b.handed.map((h, k) => h.tick > prices[k]!.steps[prices[k]!.steps.length - 1]!.tick), "each thing handed over after its price's last take").toEqual(b.handed.map(() => true));
    });
    it.runIf(which.includes("before"))(`he leaves with a price spent, nothing handed over, nothing taken, seed ${seed}: the game gives it back, the row is struck the tick after, no hand takes it`, () => {
      const b = run({ seed, buys: BUYS, most: 9000, leaveOn: (_w, k) => k.rows.length === 1 && k.rows[0]!.left === k.rows[0]!.first && k.handed.length === 0 && k.ticks > k.rows[0]!.seen + 100 });
      say("before", b);
      held(b);
      expect(b.left?.givenBack, "given back by the game").toBe(SHOP_ITEMS.find((x) => x.id === "boombox")!.price);
      expect(b.rows.map((r) => r.steps.map((x) => `${x.by} ${x.how} +${x.tick - b.left!.tick}`).join(","))).toEqual([`${stacksOf("boombox")} given back +1`]);
      expect([b.handed.length, b.backMost, b.backSaid.length, b.end.over]).toEqual([0, 0, 0, true]);
    });
    const priceOf = (item: string) => SHOP_ITEMS.find((x) => x.id === item)!.price;
    const sorted = (ids: readonly string[]) => [...ids].sort();
    // PAID: the price taken whole, the thing not handed over, he leaves: CANCELLATION AFTER PAYMENT.
    const paid = () => nightOf(`paid ${seed}`, () => run({ seed, buys: { 4000: "boombox" }, most: 9000, leaveOn: (_w, k) => k.rows.length === 1 && k.rows[0]!.left === 0 && k.handed.length === 0 && k.ticks > k.rows[0]!.steps[k.rows[0]!.steps.length - 1]!.tick + 60 }));
    it.runIf(which.includes("paid"))(`he leaves with the price taken whole and the thing not handed over, seed ${seed}: the game gives it back once, the very stacks his hand took come back, said once, and nothing is handed over`, () => {
      const b = paid();
      say("paid", b);
      held(b);
      expect(b.left?.givenBack, "given back by the game: the price").toBe(priceOf("boombox"));
      expect(b.rows.map((r) => r.steps.map((x) => `${x.by} ${x.how} ${x.tick > b.left!.tick ? "after" : "before"}`).join(","))).toEqual([`${stacksOf("boombox")} take before`]);
      expect(b.backSaid.map((x) => [x.stacks, sorted(x.things)]), "come back: the row's own stacks, once").toEqual([[stacksOf("boombox"), sorted(b.rows[0]!.took)]]);
      expect(b.backSaid[0]!.tick, "come back on or after the leave's tick").toBeGreaterThanOrEqual(b.left!.tick);
      expect([b.handed.length, b.end.over]).toEqual([0, true]);
    });
    // HANDED: the price taken whole, the thing handed over, he leaves: nothing to cancel.
    it.runIf(which.includes("handed"))(`he leaves with the thing handed over (its price taken before it), seed ${seed}: nothing is given back, nothing comes back, the price stays the house's`, () => {
      const b = run({ seed, buys: { 4000: "boombox" }, most: 9000, leaveOn: (_w, k) => k.rows.length === 1 && k.handed.length === 1 && k.ticks > k.handed[0]!.tick + 40 });
      say("handed", b);
      held(b);
      expect(b.left?.givenBack).toBe(0);
      expect(b.rows.map((r) => r.steps.map((x) => `${x.by} ${x.how} ${x.tick > b.left!.tick ? "after" : "before"}`).join(","))).toEqual([`${stacksOf("boombox")} take before`]);
      expect(b.rows[0]!.steps[0]!.tick, "the price was taken before the thing was handed over").toBeLessThan(b.handed[0]!.tick);
      expect([b.handed.length, b.backSaid.length, b.backMost, b.end.over]).toEqual([1, 0, 0, true]);
    });
    // PART: a price taken in part, the thing not handed over, he leaves: CANCELLATION IN THE MIDDLE OF THE PAYMENT.
    const part = () => nightOf(`part ${seed}`, () => run({ seed, buys: BUYS, most: 9000, leaveOn: (_w, k) => k.rows.some((r) => r.left > 0 && r.left < r.first && k.ticks > r.steps[0]!.tick + 60) }));
    it.runIf(which.includes("part"))(`he leaves with a price taken in part, seed ${seed}: the game gives the whole price back once, the rest of the row is struck the tick after, the part taken comes back, said once`, () => {
      const b = part();
      say("part", b);
      held(b);
      const row = b.rows.find((r) => r.steps.length > 1)!;
      expect(b.left?.givenBack, "given back by the game: the whole price of the thing not handed over").toBe(priceOf(row.what));
      expect(row.steps.map((x) => `${x.how} ${x.tick > b.left!.tick ? `+${x.tick - b.left!.tick}` : "before"}`)).toEqual(["take before", "given back +1"]);
      expect(row.steps.reduce((sum, x) => sum + x.by, 0)).toBe(row.first);
      expect(b.backSaid.map((x) => [x.stacks, sorted(x.things)]), "come back: the part his hand took of that row, once").toEqual([[row.steps[0]!.by, sorted(row.took)]]);
      // The thing before it, handed over and paid, is not touched: its row was taken whole before the leave.
      expect(b.rows.filter((r) => r !== row).map((r) => r.steps.map((x) => `${x.by} ${x.how} ${x.tick > b.left!.tick ? "after" : "before"}`).join(","))).toEqual([`${stacksOf("boombox")} take before`]);
      expect([b.handed.length, b.end.over]).toEqual([1, true]);
    });
    // PHYSICAL (B9326), asked apart so the books' cases above say only what they say. RED where no hand has steps
    // for the stamp kind "refund" or the table does not wait for his gesture.
    // THE HAND IS THE REAL ONE: Sal's seated body and his scene's giver are registered for this case (as
    // tests/men.refund does). Before, this file registered no giver at all, so this case could never be other than
    // red whatever the men's scene did: a fault of this harness, mended here; the assertion is the one it was.
    // A stack that waits in his hand with no stamp written is counted apart and must not be drawn (`waitsSeen`).
    it.runIf(which.includes("hand"))(`PHYSICAL (B9326), seed ${seed}: the stacks of a price given back come back with a hand's steps on every tick the lamp is on`, () => {
      for (const [name, b] of [["paid", paid()], ["part", part()]] as const) {
        expect(b.backWay.room, `${name}: a lamp was read`).toBe(true);
        expect(b.backWay.withHand + b.backWay.alone, `${name}: stack ticks on the way back`).toBeGreaterThan(0);
        console.log(`OWEDBOOKS ${name} PHYSICAL: said ${b.backSaid.map((x) => x.tick).join(",")}; in his hand unwritten ${b.backWay.waits} stack ticks (drawn on ${b.backWay.waitsSeen}); stamp written ${b.backWay.written}; with a hand's steps ${b.backWay.withHand} (of them after his let go ${b.backWay.afterLetGo}); alone ${b.backWay.alone} (lit ${b.backWay.aloneLit}); all lying ${b.backWay.lying}; ticks ${b.backWay.from} to ${b.backWay.to}`);
        expect.soft(b.backWay.waitsSeen, `${name}: stack ticks drawn while it waits in his hand with no stamp written`).toBe(0);
        expect.soft(b.backWay.aloneLit, `${name}: stack ticks on the way back with the lamp on and no hand's steps (ticks ${b.backWay.from} to ${b.backWay.to}; with steps ${b.backWay.withHand}, alone ${b.backWay.alone})`).toBe(0);
      }
    });
  }
});
