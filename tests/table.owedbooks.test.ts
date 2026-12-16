// THE BOOKS OF A PRICE THE DEALER'S HAND HAS NOT TAKEN YET (the lead's B9012, Dec 16, 2026: "reconcile actual pile
// minus obligations still awaiting Sal against game balance each tick; prove the exact deferred items/total, absent
// at the end, no extra grace period, and that payment/cancellation on leave balances the books").
// A separate check. It changes no other test: tests/table.awardride keeps its count of the pile against the game.
//
// On every tick of a live night with things bought by presses (the game, the shop, the table and the three men as
// the page makes them; the made-up player plays the cards):
//   the player:  his pile on the felt (money.ts moneyOf) - the stacks his rows still owe (things.owed, owed.ts)
//                + the stacks of a given-back price still to come out of the dealer's hand (data.owedBackDue)
//                = the game's count of his stacks, of that tick or of the tick before (the one step the table is
//                behind the game, the same step tests/table.awardride allows, and no more);
//   each man:    his pile + the fines still owed to him = the game's count of his stacks, by the same rule;
//   the rows:    one row a spend to the house, of the spend's own stacks, seen from the tick after its spend; it never
//                grows and is counted down only on a tick the table says a take of that many stacks
//                (things.owedTakes) or the tick after the game gave the price back; none is left at the end.
// The cases: a night of four things bought; he leaves with a price spent and nothing handed over or taken (the game
// gives it back); he leaves with the thing handed over and its price not taken (the hand still takes it); he leaves
// with a price taken in part (the hand takes the rest).
// What it does not show: a price ALREADY TAKEN that the game gives back (the stacks that come back out of the
// dealer's hand): no live case here reaches it (the thing is handed over before the take); it is counted
// (to come back) and tests/table.priceback cases 4 and 5 make it by hand. The look of anything.
// Ticks are counted; no wall time is read. Env: SEEDS (1987,2,5), BOOKS (night,before,handed,part), BOOKS_SAY=1 prints every spend. MEASURED in Node. Headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type Thing, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop";
import { moneyOf, worthOf } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 300_000 });

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
type Seat = (typeof SEATS)[number];
const MEN = ["Sal", "Vince", "Donnie"] as const;
interface RowSeen { n: number; kind: string; to: string; what: string; spent: number; seen: number; first: number; left: number; steps: { tick: number; by: number; how: string }[] }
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
  left: { tick: number; givenBack: number; midHand: boolean } | null;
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
  const b: Books = { ticks: 0, late: { You: 0, Sal: 0, Vince: 0, Donnie: 0 }, open: [], pileOff: 0, rows: [], bad: [], spends: [], left: null, handed: [], backMost: 0, backCame: [], end: { tick: 0, pile: 0, game: 0, owed: 0, back: 0, short: 0, over: false } };
  const rowOf = new Map<number, RowSeen>();
  let gameBefore: Record<Seat, number> | null = null;
  let backBefore = 0;
  let gaveBackOn = -9;
  let stopAt = Infinity;
  const backDue = (): number => worthOf((w.things.list as Thing[]).filter((t) => t && t.kind === "stack" && t.data.owedBackDue === true));
  while (w.tick < o.most && w.tick < stopAt) {
    if (o.buys[w.tick]) waiting.push(`shop.buy:${o.buys[w.tick]!}`);
    if (!b.left && stopAt === Infinity && o.leaveOn?.(w, b)) waiting.push('move:{"do":"leave"}');
    night.engine.step(1);
    // The tick that was stepped: the table's stamps (a take's tick, a row's since) are of it.
    const tick = w.tick - 1;
    b.ticks++;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number; givenBack?: number; midHand?: boolean }[]) {
      if (h.kind === "money_spent") b.spends.push(`${tick} ${String(h.what)} ${String(h.stacks)} to ${String(h.to)}`);
      if (h.kind === "player_left") { b.left = { tick, givenBack: Number(h.givenBack ?? 0), midHand: h.midHand === true }; stopAt = tick + (o.after ?? 1500); }
      if ((h.kind === "player_left" || h.kind === "night_ended") && Number(h.givenBack ?? 0) > 0) gaveBackOn = tick;
    }
    while (b.handed.length < w.shop.bought.length) b.handed.push({ tick, item: String(w.shop.bought[b.handed.length]!.item) });
    // The game gave a price back on this tick or the tick before (the table reads the game's word the step after).
    const gaveBack = tick - gaveBackOn <= 1;
    const view = w.game.view as { seats: Record<Seat, { stacks: number }> } | null;
    if (!view) continue;
    const game = Object.fromEntries(SEATS.map((s) => [s, view.seats[s].stacks])) as Record<Seat, number>;
    const rows = w.things.owed ?? [];
    const takes = (w.things.owedTakes ?? []).filter((t) => t.tick === tick);
    // THE ROWS: seen, never growing, counted down only by a take said on that tick or by money given back.
    for (const r of rows) {
      let s = rowOf.get(r.n);
      if (!s) {
        s = { n: r.n, kind: r.kind, to: r.to, what: r.what, spent: r.spent, seen: tick, first: r.stacks, left: r.stacks, steps: [] };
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
    backBefore = back;
    const owedYou = rows.reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
    const pile = Object.fromEntries(SEATS.map((s) => [s, worthOf(moneyOf(w.things, s))])) as Record<Seat, number>;
    const books: Record<Seat, number> = { You: pile.You - owedYou + back, Sal: 0, Vince: 0, Donnie: 0 };
    for (const m of MEN) books[m] = pile[m] + rows.filter((r) => r.kind === "fine" && r.to === m).reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
    for (const s of SEATS) {
      if (books[s] === game[s]) continue;
      if (gameBefore && books[s] === gameBefore[s]) b.late[s]++;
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
};

describe("the books of a price not yet taken: the pile less what is still owed is the game's count on every tick", () => {
  const BUYS = { 4000: "boombox", 4128: "boombox", 4700: "camera", 5300: "extinguisher" };
  const which = (process.env.BOOKS ?? "night,before,handed,part").split(",");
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
    });
    it.runIf(which.includes("before"))(`he leaves with a price spent, nothing handed over, nothing taken, seed ${seed}: the game gives it back, the row is struck the tick after, no hand takes it`, () => {
      const b = run({ seed, buys: BUYS, most: 9000, leaveOn: (_w, k) => k.rows.length === 1 && k.rows[0]!.left === k.rows[0]!.first && k.handed.length === 0 && k.ticks > k.rows[0]!.seen + 100 });
      say("before", b);
      held(b);
      expect(b.left?.givenBack, "given back by the game").toBe(SHOP_ITEMS.find((x) => x.id === "boombox")!.price);
      expect(b.rows.map((r) => r.steps.map((x) => `${x.by} ${x.how} +${x.tick - b.left!.tick}`).join(","))).toEqual([`${stacksOf("boombox")} given back +1`]);
      expect([b.handed.length, b.backMost, b.end.over]).toEqual([0, 0, true]);
    });
    it.runIf(which.includes("handed"))(`he leaves with the thing handed over and its price not taken, seed ${seed}: nothing is given back, the dealer's hand still takes the whole price after he left`, () => {
      const b = run({ seed, buys: BUYS, most: 9000, leaveOn: (_w, k) => k.rows.length === 1 && k.rows[0]!.left === k.rows[0]!.first && k.handed.length === 1 && k.ticks > k.handed[0]!.tick + 40 });
      say("handed", b);
      held(b);
      expect(b.left?.givenBack).toBe(0);
      expect(b.rows.map((r) => r.steps.map((x) => `${x.by} ${x.how} ${x.tick > b.left!.tick ? "after" : "before"}`).join(","))).toEqual([`${stacksOf("boombox")} take after`]);
      expect([b.handed.length, b.end.over]).toEqual([1, true]);
    });
    it.runIf(which.includes("part"))(`he leaves with a price taken in part, seed ${seed}: nothing is given back, the hand takes the rest after he left`, () => {
      const b = run({ seed, buys: BUYS, most: 9000, leaveOn: (_w, k) => k.rows.some((r) => r.left > 0 && r.left < r.first && k.ticks > r.steps[0]!.tick + 60) });
      say("part", b);
      held(b);
      expect(b.left?.givenBack).toBe(0);
      const part = b.rows.find((r) => r.steps.length > 1)!;
      expect(part.steps.map((x) => `${x.how} ${x.tick > b.left!.tick ? "after" : "before"}`)).toEqual(["take before", "take after"]);
      expect(part.steps.reduce((sum, x) => sum + x.by, 0)).toBe(part.first);
      expect(b.end.over).toBe(true);
    });
  }
});
