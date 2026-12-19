// MONEY THE GAME TOOK FROM THE PLAYER IS TAKEN OUT OF HIS PILE BY A MAN'S HAND (the lead's B8259 and B8265,
// Dec 16, 2026: "no slide without giver, reselect eligible top on availability, don't steal held cash or
// card. No lost debt or second move even if a wager, break, top-up, cleanup or another spend intervenes.
// Preserve gameplay ledger as owner of amount, only display follows"; "no slide alone ... Maintain table
// totals always").
//
// BEFORE (MEASURED on stage 2a63d7962f, night.first, seed 1987, a probe): Sal's fine (`money_spent` to Sal,
// what "fine", 1 stack) and a house price (`money_spent` to "house") moved nothing on the felt; the game had
// the player at 13 and then 11 loose stacks, the felt showed 14 and 13. Only money thrown at a man was shown
// (cashkept.ts).
//
// NOW. The game's count owns the amount; the felt follows by a hand and by nothing else.
//   oweOf       on the game's `money_spent`: one row in `world.things.owed` for a spend to a man (kind "fine") or
//               to the house (kind "purchase", the dealer's hand). Money thrown at a man is cashkept.ts's and
//               gets no row, so no spend is taken off the felt twice. Nothing moves.
//   stepOwed    each tick, before the tick's stamps:
//     the AIM   of the oldest row of each hand: the top of a pile of the player's that lies free (in his pile, on
//               the table, in no hand, on no way, not past his line, nothing on it), the nearest to that man's
//               seat, kept while it stays free and chosen anew when it does not. The men's scene reads it for
//               his reach, long before his action.
//     the TAKE  when the man begins an action of TAKE_ACTIONS (handsteps.ts) after the row was written, his
//               scene's giver is asked once for his hand's steps at the aim. Only with an answer whose hold at
//               the touch is at the stack (STEPS.touchMostM) is a take kept, and only ON THE TICK OF THAT TOUCH,
//               with him still in that action and a free stack still there (the aimed one, or the one that lay
//               under it), do the stacks change seats: a column from that top down, his from that tick, each on
//               its way to his pile (a fine) or out of the game by his hand (a price), stamped as his move so
//               they are drawn in his hold from that tick (onmove.ts). The row is counted down there, once,
//               and the transfer is said once, on that tick only: one row of `happened` (what "activity", cue
//               "money.fine" or "money.price", id the top stack, at where it lay, on the man) and
//               `world.things.owedTaken` (the lead's B8272); each stack keeps what it paid (data.owedRow,
//               owedKind, owedSpent: the game's tick of the spend, owedTick: this tick).
//     ELSE      no giver, no answer, a hold that is not at the stack, an action cut before the touch, no free
//               stack: nothing moves, nothing changes seats, the row stays whole and waits for his next action.
// A stack the player holds, one in the pot or past his line, one on a way (a roll's stacks coming, a wager
// going) is never taken; the debt waits for one that lies free. One action of his is one take.
//
// HOUSE PRICES THAT STAND ONE AFTER THE OTHER ARE PAID BY ONE TOUCH (the lead's B8551, Dec 16, 2026: "a
// bounded batch for contiguous house receipts ... one action = one real take, touch only, max one reachable
// column (up to OWED.columnMost). Preserve per-purchase identity, receipt counts/history, partial rows, spent,
// destination, one physical cue per touch; do not mix with fines or add fake cash").
//   BEFORE     one price a take: two prices bought one after the other were two actions of the dealer's (300
//              ticks each, STATED by the shop's builder), the second row with no aim until the first was paid.
//   NOW        THE BATCH of a hand is its oldest row and, when that is a price, the prices written right after
//              it in `things.owed`, up to the first fine of any man (batchOf). His one take is still ONE column
//              from ONE aimed top down, OWED.columnMost stacks at the most, never more than the batch owes; it
//              is fixed on the first tick of his action (rows written by then; a later row waits for his next
//              action) and done on the tick of his touch or not at all, as before. The column pays the rows in
//              their order, the top stack the oldest price: each stack keeps the row it paid (data.owedRow,
//              owedSpent), each row is counted down by its own stacks and its `takes` by one, a row the column
//              does not cover whole stays with what is left. Said once: ONE row of `happened` for the touch;
//              `owedTakes`, one entry for each row paid (its own n, what, spent, stacks, left), that tick only;
//              `owedTaken` is its first entry, the oldest row paid. A fine is never in a batch and its take is
//              as it was. No stack is made, none goes twice: a row is counted down only by stacks that left.
//   takeNowOf, priceRoomOf   for the shop: what his next touch would collect, and how many stacks of a NEW
//              price that same touch could still take (0 with any fine waiting or his take already on its way).
//
// THE AIM IS A TOP HIS TAKE COMES TO, WHERE ONE LIES FREE (the lead's B10736 and B10743, Dec 17, 2026: "keep
// active reaches locked, stable aim if reachable, permit accessible alternative before action only; respect
// physics, no invented cash or skips"; "check target when first chosen and before still-free aim is retained").
//   BEFORE     the aim was the free top nearest his seat, kept while it lay free, his reach never asked. MEASURED
//              (a probe, night.later seed 22, the head looking round, a press every 300 ticks): the player's pile 2
//              lies at z 0.445, where the dealer's take does not come (his own reading, sal/built/fine.ts); a row
//              aimed at its top on tick 17666 kept that aim to 22793 while tops of piles 0 and 1, inside his
//              reach, lay free from 18723. He begins no take for an aim out of his reach (sal/puppet/system.ts),
//              so the row and every row behind it stood.
//   NOW        the man's scene hands the table its own reading of his take's reach for THIS night's things
//              (`supplyOwedReach`; the table imports nothing of a man and keeps no number of his reach). With a
//              reading, `topFor` asks it of the kept aim before it is kept again and of every top it would choose:
//              the kept aim stays while it lies free and inside his reach; else the free top inside his reach
//              nearest his seat; with none inside his reach, as before (the kept one, else the nearest: the row
//              waits where it is, nothing is taken that his hand does not come to). With no reading: as before.
//   UNCHANGED  the aim is not chosen anew from his action's first tick to the touch (`row.take`), a row held
//              back for its order (`pendingOrder`) or behind an older row has no aim, the take is on the tick of
//              his touch or not at all, rows, stacks, counts and what is said are as they were.
import type { ClockNumbers } from "../../core/tick";
import type { ManState, OwedRow, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { config } from "../../core/config";
import { holdPointOf, pathEnd, startPath } from "./cards";
import { thrownCashOf } from "./cashkept";
import { STEPS, TAKE_ACTIONS, handStepsOf, stampTop, type HandMove, type HandMoveKind } from "./handsteps";
import { hyp2, hyp3 } from "./hyp";
import { kindOf, qLying } from "./kinds";
import { footprintOf, gapBetween } from "./landing";
import { SEATS, TABLE } from "./layout";
import { isPastTheLine, moneyOf, moneySpotOf, nextPilePlace } from "./money";
import { halfOf, isFree } from "./things";

export const OWED = {
  /** The most stacks his hand takes in one take: a column no higher than this. */
  columnMost: 5,
  /** Two stacks of one column lie this near one over the other, across and in height past a stack's own. */
  columnAcrossM: 0.012,
  columnHighM: 0.002,
  /** A stack counts as lying under this speed, metres a second. */
  restSpeed: 1e-3,
} as const;

const isMan = (v: unknown): v is ManName => v === "Sal" || v === "Vince" || v === "Donnie";
const STACK_HIGH = kindOf("stack").size[1];

/**
 * The game's `money_spent`, shown: a row for a fine or a price. Returns the row, or null: money thrown at a
 * man (cashkept.ts shows that one), or no spend that can be shown.
 */
export const oweOf = (things: ThingsSlice, e: { readonly to: unknown; readonly stacks: number; readonly what: unknown; readonly tick?: number }, tick: number): OwedRow | null => {
  if (thrownCashOf(e.what) !== null) return null;
  if (!Number.isInteger(e.stacks) || e.stacks <= 0) return null;
  if (e.to !== "house" && !isMan(e.to)) return null;
  const rows = things.owed ?? (things.owed = []);
  const made = Number(things.made.owed ?? 0) + 1;
  things.made.owed = made;
  const row: OwedRow = {
    n: made,
    to: e.to,
    hand: e.to === "house" ? (config.game.dealer as ManName) : e.to,
    kind: e.to === "house" ? "purchase" : "fine",
    what: typeof e.what === "string" ? e.what : "",
    stacks: e.stacks,
    since: tick,
    spent: typeof e.tick === "number" && Number.isFinite(e.tick) ? e.tick : tick - 1,
    aim: null,
    take: null,
    usedAct: -1,
    takes: 0,
    noHand: 0,
  };
  rows.push(row);
  return row;
};

/** How many stacks the felt still shows too many of at the player's seat: what is owed and not taken yet. */
export const owedStacksOf = (things: Readonly<ThingsSlice>): number => (things.owed ?? []).reduce((sum, r) => sum + Math.max(0, r.stacks), 0);

// The game may already have charged the last dollars while the shop waits
// for room. During that wait there is no serve to keep Sal from collecting.
// The table sees the spend and the shop's matching hold together on the
// next tick. Bind only new receipts, newest first, to the paid queue suffix.
// Remember the uid, not merely the product: a later identical order cannot
// put a delivered receipt back on hold. Keep the original debt and clocks.
type PriceRow = OwedRow & { pendingOrder?: string };
//
// THE PRICE BEFORE THE REACH (B9264, the shop's builder's scratch): the order the shop holds for his hand, paid,
// in `held`, named by the shop in `world.shop.priceDue` (B9321: it is in `orders` too, so the plate says ORDERED),
// is not held back: its row has its aim at once and he takes it before the thing is reached for. An order that
// waits for room, or one in its reach or slide, holds its row back as before.
const trackOrders = (world: World, rows: PriceRow[], tick: number) => {
  const held = world.shop?.held ?? [];
  const due = (world.shop as { priceDue?: string } | undefined)?.priceDue ?? null;
  const forHisHand = (uid: string): boolean => due === uid;
  let last = held.length - 1;
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i]!;
    if (row.kind !== "purchase") continue;
    if (row.pendingOrder !== undefined) {
      if (!held.some(o => o.uid === row.pendingOrder) || forHisHand(row.pendingOrder)) delete row.pendingOrder;
    } else if (row.since === tick && row.takes === 0) {
      const order = held[last];
      if (order && order.item === row.what && order.stacks === row.stacks &&
          !rows.some(r => r.pendingOrder === order.uid)) {
        if (!forHisHand(order.uid)) row.pendingOrder = order.uid;
        last--;
      }
    }
  }
};

/** A stack of the player's pile that lies where a hand may take it. Not: what is on it. */
const liesFree = (t: Thing): boolean =>
  t.kind === "stack" &&
  t.where === "table" &&
  t.heldBy === null &&
  t.data.path !== true &&
  typeof t.data.takeSince !== "number" &&
  !("goN" in t.data) && !("homeN" in t.data) &&
  hyp3(t.v[0], t.v[1], t.v[2]) < OWED.restSpeed &&
  !isPastTheLine([t.p[0], t.p[2]]);

/** Does anything lie on `t`: a thing on the table whose underside is at its top or higher and whose outline is over its own? */
const covered = (list: readonly Thing[], t: Thing): boolean => {
  const top = t.p[1] + halfOf(t) - 1e-4;
  let own: ReturnType<typeof footprintOf> | null = null;
  for (const g of list) {
    if (!g || g === t || g.where !== "table" || g.kind === "table") continue;
    if (!(g.p[1] - halfOf(g) >= top) || g.p[1] - halfOf(g) > top + 0.05) continue;
    if (hyp2(g.p[0] - t.p[0], g.p[2] - t.p[2]) > 0.3) continue;
    own ??= footprintOf(t);
    const theirs = footprintOf(g);
    if (theirs.length > 0 && gapBetween(own, theirs) <= 0) return true;
  }
  return false;
};

/**
 * The things that lie on `t`: the test of `covered`, with the things themselves, over the things on the table
 * (`tab`, no hole in it, the table itself not among them) and their undersides (`under`), found once by the asker.
 */
const lyingOn = (tab: readonly Thing[], under: readonly number[], t: Thing): Thing[] => {
  const top = t.p[1] + halfOf(t) - 1e-4;
  const out: Thing[] = [];
  let own: ReturnType<typeof footprintOf> | null = null;
  for (let i = 0; i < tab.length; i++) {
    const u = under[i]!;
    if (!(u >= top) || u > top + 0.05) continue;
    const g = tab[i]!;
    if (g === t || hyp2(g.p[0] - t.p[0], g.p[2] - t.p[2]) > 0.3) continue;
    own ??= footprintOf(t);
    const theirs = footprintOf(g);
    if (theirs.length > 0 && gapBetween(own, theirs) <= 0) out.push(g);
  }
  return out;
};

// A reading is by the place alone (OwedReach takes nothing else), and a stack that lies is asked for tick after
// tick: the answer for a thing is kept beside the reading it came from, with the place it was read at, and is
// read anew when the thing is anywhere else.
const readSeen = new WeakMap<OwedReach, WeakMap<object, [number, number, number, boolean]>>();
const readAt = (read: OwedReach, t: Readonly<Thing>): boolean => {
  let seen = readSeen.get(read);
  if (!seen) readSeen.set(read, (seen = new WeakMap()));
  const p = t.p;
  const was = seen.get(t);
  if (was && was[0] === p[0] && was[1] === p[1] && was[2] === p[2]) return was[3];
  const is = read([p[0], p[1], p[2]]) === true;
  seen.set(t, [p[0], p[1], p[2], is]);
  return is;
};

/**
 * A fresh grip must leave enough reachable stacks to pay each outstanding price or fine.
 * A removable prop does not cancel the claim on the stack beneath it (B12134). But that
 * covered stack cannot stand in for a different stack, or be taken by the dealer through
 * the prop. A stack already held, a roll and cash no owed hand can reach are never spares.
 * Each hand is counted with its own reach (a price for the house and a fine for a man). Nothing
 * is written to the world. With no reading of a hand's reach for these things (a test, a copy of the
 * things) that hand is taken to come to every stack. The fast way out: not a stack of his, or nothing owed.
 */
export const owedCash = (things: Readonly<ThingsSlice>, t: Readonly<Thing>): boolean => {
  if (!t || t.kind !== "stack" || t.owner !== "You") return false;
  const rows = things.owed;
  if (!rows || rows.length === 0) return false;
  const hands: ManName[] = [];
  const due: number[] = [];
  for (const r of rows) {
    if (!r || !(r.stacks > 0)) continue;
    const i = hands.indexOf(r.hand);
    if (i < 0) { hands.push(r.hand); due.push(r.stacks); } else due[i]! += r.stacks;
  }
  if (hands.length === 0) return false;
  const list = things.list;
  const his = (s: Thing | undefined): s is Thing => !!s && s.kind === "stack" && s.owner === "You" && moneySpotOf(s) === "pile" && liesFree(s);
  // The stack asked for need not lie at rest: one that falls or slides loose (pulled from under, let go, knocked)
  // is as much the last money as one that lies. Never one in a hand, on a hand's or a man's way, or past the line.
  const loose = moneySpotOf(t as Thing) === "pile" && t.heldBy === null && (t.where === "table" || t.where === "air") &&
    t.data.path !== true && typeof t.data.takeSince !== "number" && !("goN" in t.data) && !("homeN" in t.data) && !isPastTheLine([t.p[0], t.p[2]]);
  if (!loose) return false;
  const reads = reaches.get(things as ThingsSlice);
  const comesTo = (s: Readonly<Thing>): number => {
    let m = 0;
    for (let i = 0; i < hands.length; i++) {
      const read = reads?.get(hands[i]!);
      if (!read || readAt(read, s)) m |= 1 << i;
    }
    return m;
  };
  const mine = comesTo(t);
  if (mine === 0) return false;
  // What is on the table (for what lies on what), and the other stacks of his that lie free, from the top down:
  // the upper ones are the cheap ones to judge, and with spares among them nothing below is looked at.
  const tab: Thing[] = [];
  const under: number[] = [];
  const others: Thing[] = [];
  for (const g of list) {
    if (!g || g.where !== "table" || g.kind === "table") continue;
    tab.push(g);
    under.push(g.p[1] - halfOf(g));
    if (g !== t && his(g)) others.push(g);
  }
  others.sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const removable = (g: Thing): boolean =>
    g.kind !== "stack" && !isMan(g.owner) && isFree(g) && g.data.broken !== true &&
    typeof g.data.takeSince !== "number" && !("goN" in g.data) && !("homeN" in g.data) &&
    (g.kind !== "roll" || (g.owner === "You" && moneySpotOf(g) === "pile")) &&
    (g.kind !== "card" || g.owner === "You" || g.data.spot === "loose");
  // Separate answers all the way up the column: a prop on the top stack
  // must not make a lower stack a spare, even when we queried it first.
  const columnCheck = (allowProps: boolean) => {
    const known = new Map<Thing, boolean>();
    const check = (s: Thing, deep = 0): boolean => {
      const was = known.get(s);
      if (was !== undefined) return was;
      known.set(s, false);
      if (deep >= 64) return false;
      for (const g of lyingOn(tab, under, s)) {
        if (!his(g) && !(allowProps && removable(g))) return false;
        if (!check(g, deep + 1)) return false;
      }
      known.set(s, true);
      return true;
    };
    return check;
  };
  const open = columnCheck(false);
  const canReserve = () => columnCheck(true)(t as Thing);
  if (hands.length === 1) {
    // One hand is owed: with as many other stacks to pay with as are owed, t is spare; else t, if it can pay.
    let spare = 0;
    for (const s of others) {
      if (comesTo(s) === 0 || !open(s)) continue;
      if (++spare >= due[0]!) return false;
    }
    return canReserve();
  }
  if (!canReserve()) return false;
  // Several hands are owed: the stacks by the hands that come to them, then the most the rows can be paid
  // (Hall): the stacks owed that stay unpaid are the most, over the sets of hands, of what the set is owed less
  // the stacks a hand of the set comes to. t is held back when more stay unpaid without it.
  const sets = 1 << hands.length;
  const at = new Array<number>(sets).fill(0);
  for (const s of others) if (open(s)) at[comesTo(s)]!++;
  const unpaid = (withT: number): number => {
    let worst = 0;
    for (let H = 1; H < sets; H++) {
      let d = 0;
      for (let i = 0; i < hands.length; i++) if (H & (1 << i)) d += due[i]!;
      let c = withT & H ? 1 : 0;
      for (let m = 1; m < sets; m++) if (m & H) c += at[m]!;
      if (d - c > worst) worst = d - c;
    }
    return worst;
  };
  return unpaid(0) > unpaid(mine);
};

/** The free tops of the player's piles. */
export const freeTopsOf = (things: ThingsSlice): Thing[] => {
  const mine = moneyOf(things, "You").filter(liesFree);
  return mine.filter((t) => !covered(things.list, t));
};

/** The column from a free top down: the free stacks that lie one under the other, the top first, `most` at the most. */
const columnFrom = (things: ThingsSlice, top: Thing, most: number): Thing[] => {
  const out = [top];
  const mine = moneyOf(things, "You").filter((t) => t !== top && liesFree(t));
  while (out.length < most) {
    const last = out[out.length - 1]!;
    const under = mine.find((t) => !out.includes(t) && Math.abs(last.p[1] - t.p[1] - STACK_HIGH) <= OWED.columnHighM && hyp2(t.p[0] - last.p[0], t.p[2] - last.p[2]) <= OWED.columnAcrossM);
    if (!under) break;
    out.push(under);
  }
  return out;
};

/**
 * THE BATCH of a hand's oldest row `first` (B8551): itself, and when it is a price the prices that stand right
 * after it in the rows, up to the first fine of any man. `by`: only rows the table had on that tick (the first
 * tick of his action). A fine is alone, always.
 */
const batchOf = (rows: readonly PriceRow[], first: OwedRow, by = Infinity): OwedRow[] => {
  if (first.kind !== "purchase") return [first];
  const out: OwedRow[] = [first];
  for (let i = rows.indexOf(first) + 1; i > 0 && i < rows.length; i++) {
    const r = rows[i]!;
    if (r.stacks <= 0) continue;
    if (r.kind !== "purchase" || r.hand !== first.hand || r.since > by || r.pendingOrder !== undefined) break;
    out.push(r);
  }
  return out;
};
const owes = (batch: readonly OwedRow[]): number => batch.reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
/** The most stacks one take of that batch takes: what it owes, one column of OWED.columnMost at the most. */
const most = (batch: readonly OwedRow[]): number => Math.max(1, Math.min(owes(batch), OWED.columnMost));

/**
 * A MAN'S OWN READING OF HIS TAKE'S REACH (B10736, B10743): whether his take of money owed comes to a top stack
 * lying with its middle at `top` (room metres). The reading is his scene's (the table imports nothing of a man and
 * holds no number of his reach); it is used for aiming and fresh-grip reservations for one night.
 */
export type OwedReach = (top: Readonly<Vec3>) => boolean;
const reaches = new WeakMap<ThingsSlice, Map<ManName, OwedReach>>();
/** A man's scene hands in its reading for this night's things. One a hand a night; a second takes the first's place. */
export const supplyOwedReach = (things: ThingsSlice, hand: ManName, reads: OwedReach): void => {
  let mine = reaches.get(things);
  if (!mine) reaches.set(things, (mine = new Map()));
  mine.set(hand, reads);
};

/**
 * The top a row is aimed at. With no reading of the hand's reach: the one it has while that stack is still a free
 * top, else the free top nearest the man's seat. With a reading: the one it has while that stack is still a free
 * top AND his take comes to it; else the free top inside his reach nearest his seat; with none inside his reach,
 * as with no reading.
 */
const topFor = (things: ThingsSlice, row: Pick<OwedRow, "aim" | "hand">): Thing | undefined => {
  const tops = freeTopsOf(things);
  if (tops.length === 0) return undefined;
  const reads = reaches.get(things)?.get(row.hand);
  const comes = (t: Thing): boolean => !reads || reads([t.p[0], t.p[1], t.p[2]]) === true;
  const kept = row.aim ? tops.find((t) => t.id === row.aim!.thing) : undefined;
  if (kept && comes(kept)) return kept;
  const seat = SEATS[row.hand].at;
  const far = (t: Thing) => hyp2(t.p[0] - seat[0], t.p[2] - seat[1]);
  const nearest = (of: readonly Thing[]): Thing | undefined => of.slice().sort((a, b) => far(a) - far(b) || (a.id < b.id ? -1 : 1))[0];
  return nearest(tops.filter(comes)) ?? kept ?? nearest(tops)!;
};

/** The aim of a hand's oldest row: that top, and how many stacks of its column one take of the row's batch takes. */
const aimOf = (things: ThingsSlice, row: OwedRow, batch: readonly OwedRow[]): OwedRow["aim"] => {
  const top = topFor(things, row);
  if (!top) return null;
  return { thing: top.id, at: [top.p[0], top.p[1], top.p[2]], of: columnFrom(things, top, most(batch)).length };
};

const oldestOf = (things: Readonly<ThingsSlice>, hand: ManName): PriceRow | undefined => (things.owed ?? []).find((r) => r.hand === hand && r.stacks > 0);

/**
 * FOR THE SHOP (B8551), nothing written: the stacks that hand's next touch would collect as the table lies
 * now. 0: no row of his, or no stack of the player's lies free. While a take of his is on its way: its stacks.
 */
export const takeNowOf = (things: Readonly<ThingsSlice>, hand: ManName): number => {
  const first = oldestOf(things, hand);
  if (!first || first.pendingOrder !== undefined) return 0;
  if (first.take) return first.take.things.length;
  const top = topFor(things as ThingsSlice, first);
  return top ? columnFrom(things as ThingsSlice, top, most(batchOf(things.owed ?? [], first))).length : 0;
};

/**
 * FOR THE SHOP (B8551), nothing written: the stacks of a NEW house price that the same touch of that hand
 * could still take. 0 when his oldest row is a fine, when a fine of any man waits anywhere in the rows (a
 * batch stops at a fine), when his take is already on its way (the batch was fixed when his action began),
 * when no stack of the player's lies free, and when the column under the aimed top (OWED.columnMost stacks at
 * the most) is all owed already. With no row of his: the column under the free top nearest him.
 */
export const priceRoomOf = (things: Readonly<ThingsSlice>, hand: ManName): number => {
  const rows = things.owed ?? [];
  if (rows.some((r: PriceRow) => (r.kind === "fine" || r.pendingOrder !== undefined) && r.stacks > 0)) return 0;
  const first = oldestOf(things, hand);
  if (first && (first.kind !== "purchase" || first.take)) return 0;
  const top = topFor(things as ThingsSlice, first ?? { aim: null, hand });
  if (!top) return 0;
  const reach = columnFrom(things as ThingsSlice, top, OWED.columnMost).length;
  return Math.max(0, reach - (first ? owes(batchOf(rows, first)) : 0));
};

/** Where a taken stack goes, as the move says it: the next place of his pile (a fine), his hold (a price: out of the game there). Exported for the men (their action's `to`, the same sum as the table's). */
export const landingOf = (things: ThingsSlice, row: Pick<OwedRow, "to" | "hand">, n: number): { pile: number; at: [number, number]; yaw: number; y: number } => {
  if (row.to === "house") {
    const hold = holdPointOf(row.hand);
    return { pile: -1, at: [hold[0], hold[2]], yaw: 0, y: hold[1] };
  }
  const place = nextPilePlace(things, row.to, n);
  const there = moneyOf(things, row.to).filter((t) => t.kind === "stack" && t.data.pile === place.pile && t.data.path !== true).length;
  return { ...place, y: TABLE.feltY + STACK_HIGH * (there + 0.5) };
};

const noTake = (row: OwedRow, since: number) => {
  row.take = null;
  row.usedAct = since;
  row.noHand += 1;
};

/** His action for a take begins: his giver is asked once, with the move as the stamp will say it but for its first tick. */
const beginTake = (things: ThingsSlice, row: OwedRow, man: Readonly<ManState>, tick: number) => {
  const aim = row.aim!;
  const top = things.list.find((t) => t && t.id === aim.thing);
  if (!top) return;
  // The batch as it stands on the first tick of his action: one column for all of it, no more than it owes.
  const column = columnFrom(things, top, most(batchOf(things.owed ?? [], row, man.actionSince)));
  const to = landingOf(things, row, 0);
  const move: HandMove = {
    seat: row.hand,
    kind: row.kind,
    thing: top.id,
    thingKind: "stack",
    first: man.actionSince,
    nth: 0,
    of: column.length,
    from: [aim.at[0], aim.at[1], aim.at[2]],
    to: [to.at[0], to.y, to.at[1]],
    top: [aim.at[0], aim.at[1], aim.at[2]],
    action: man.action,
    variant: man.variant,
    actionSince: man.actionSince,
    ...(typeof man.actionUntil === "number" ? { actionUntil: man.actionUntil } : {}),
    ...(Array.isArray(man.args) ? { args: man.args.slice() } : {}),
    cutAt: null,
  };
  const steps = handStepsOf(move);
  if (!steps || steps.touch < tick) return noTake(row, man.actionSince);
  const hold = steps.holdAt(steps.touch);
  if (!(hyp3(hold[0] - aim.at[0], hold[1] - aim.at[1], hold[2] - aim.at[2]) <= STEPS.touchMostM)) return noTake(row, man.actionSince);
  row.take = { since: man.actionSince, touch: steps.touch, letGo: steps.letGo, hold: [hold[0], hold[1], hold[2]], things: column.map((t) => t.id) };
  row.usedAct = man.actionSince;
};

const takeDelay = (nth: number) => nth * 3;

// B11158. A price leaves the pile at the dealer's touch. Its owner field
// still says "You" while it rides his hand, so a reader cannot decide from
// the owner or even "gone" alone. Match this take, not a past or diverted way.
export const isLeavingPrice = (world: Readonly<World>, t: Thing): boolean => {
  const d = t.data, dealer = d.mvSeat;
  if (t.kind !== "stack" || t.owner !== "You" || t.heldBy !== null || d.spot !== "gone" ||
      (t.where !== "air" && t.where !== "table") || d.path !== true || d.pathThen !== "away" ||
      !isMan(dealer) || dealer !== config.game.dealer || d.mvKind !== "purchase" || d.owedKind !== "purchase" ||
      d.homeN !== undefined || d.goN !== undefined || d.takeSince !== undefined ||
      d.handOff !== undefined || d.handOffMissed !== undefined || d.mvHold !== undefined || d.mvAgain === true) return false;
  const { owedRow: row, owedSpent: spent, owedTick: touch, mvNth: nth, mvOf: count } = d;
  const man = world.men[dealer], receipts = world.things.owedTakes;
  if (!man || !TAKE_ACTIONS.includes(man.action) || man.args[0] !== "purchase" ||
      d.mvAction !== man.action || d.mvSince !== man.actionSince || d.mvUntil !== man.actionUntil ||
      d.mvKnown !== touch || d.mvCut !== null || d.mvAlone || !Number.isSafeInteger(man.actionSince) ||
      !Number.isSafeInteger(man.actionUntil) || world.tick >= man.actionUntil) return false;
  // The action names the first receipt, not necessarily this stack's receipt:
  // a single column can pay more than one order, starting three ticks apart.
  if (!receipts || receipts[0]?.n !== man.args[1] || !receipts.some(r =>
    r.tick === touch && r.n === row && r.spent === spent && r.hand === dealer &&
    r.kind === "purchase" && r.to === "house" && r.things.includes(t.id))) return false;
  const to = holdPointOf(dealer);
  return typeof row === "number" && Number.isSafeInteger(row) && row > 0 && row <= world.things.made.owed &&
    typeof spent === "number" && Number.isSafeInteger(spent) && spent >= 0 &&
    typeof touch === "number" && Number.isSafeInteger(touch) && spent <= man.actionSince && man.actionSince < touch && touch <= world.tick &&
    typeof count === "number" && Number.isSafeInteger(count) && count <= OWED.columnMost &&
    typeof nth === "number" && Number.isSafeInteger(nth) && nth >= 0 && nth < count &&
    d.mvFirst === touch && d.pathT0 === touch + takeDelay(nth) &&
    d.fromX === d.mvFx && d.fromY === d.mvFy && d.fromZ === d.mvFz &&
    d.toX === to[0] && d.toZ === to[2] &&
    typeof d.pathFly === "number" && Number.isSafeInteger(d.pathFly) && d.pathFly > 0 &&
    typeof d.pathSlide === "number" && Number.isSafeInteger(d.pathSlide) && d.pathSlide > 0 && world.tick < pathEnd(t);
};

/** The tick of his touch: the stacks change seats and begin their ways, or nothing does. */
const doTake = (things: ThingsSlice, row: OwedRow, man: Readonly<ManState> | undefined, tick: number, clock: ClockNumbers) => {
  const take = row.take!;
  const aim = row.aim;
  if (!man || man.actionSince !== take.since || tick > take.touch || !aim) return noTake(row, take.since);
  // The aimed stack if it still lies free with nothing on it; else the free top his hold is at (the one that lay under it).
  const tops = freeTopsOf(things);
  const near = (t: Thing) => hyp3(t.p[0] - take.hold[0], t.p[1] - take.hold[1], t.p[2] - take.hold[2]);
  const top = tops.find((t) => t.id === aim.thing && near(t) <= STEPS.touchMostM) ?? tops.filter((t) => near(t) <= STEPS.touchMostM).sort((a, b) => near(a) - near(b) || (a.id < b.id ? -1 : 1))[0];
  if (!top) return noTake(row, take.since);
  // The rows this touch pays: the batch as it stood when his action began (B8551), the oldest first.
  const batch = batchOf(things.owed ?? [], row, take.since);
  const column = columnFrom(things, top, Math.min(most(batch), take.things.length));
  const kind: HandMoveKind = row.kind;
  // Which row each stack of the column pays: from the top down, the oldest row first, each row its own stacks.
  const paid: { row: OwedRow; stacks: Thing[] }[] = [];
  const pays: OwedRow[] = [];
  for (const r of batch) {
    const mine = column.slice(pays.length, pays.length + Math.max(0, r.stacks));
    if (mine.length === 0) break;
    paid.push({ row: r, stacks: mine });
    for (let i = 0; i < mine.length; i++) pays.push(r);
  }
  column.forEach((t, k) => {
    const row = pays[k]!;
    const to = landingOf(things, row, k);
    if (row.to === "house") {
      t.data.spot = "gone";
      startPath(t, to.at, qLying(0), tick, clock, { delayTicks: takeDelay(k), then: "away", by: { seat: row.hand, kind, nth: k, of: column.length } });
      // B10294: draw.ts omits "away" even while the price rides Sal's hand. The verified touch
      // pays now; keep the path alive through the last drawn grip (step letGo publishes letGo + 1).
      // Single lighter: touch 900, away 944 before this, release 1020 (table.price-grip).
      const short = take.letGo - pathEnd(t);
      if (short > 0 && take.letGo < Number.MAX_SAFE_INTEGER) t.data.pathFly = Number(t.data.pathFly) + short;
    } else {
      t.owner = row.to;
      t.data.pile = to.pile;
      // The world can land the fine before its collector opens his hand.
      // Keep the verified grip's last tick, not a second flight clock.
      if (take.letGo < Number.MAX_SAFE_INTEGER) t.data.fineGripThrough = take.letGo;
      startPath(t, to.at, qLying(to.yaw), tick, clock, { delayTicks: takeDelay(k), by: { seat: row.hand, kind, nth: k, of: column.length } });
    }
    // What it paid, kept on the stack: the row, fine or price, the game's tick of the spend, the tick it was taken.
    t.data.owedRow = row.n;
    t.data.owedKind = row.kind;
    t.data.owedSpent = row.spent;
    t.data.owedTick = tick;
  });
  stampTop(column);
  // THE TRANSFER, SAID ONCE, ON THIS TICK ONLY (the lead's B8272): one row of `happened` for the touch (the
  // sound's one cue) and the record of the take for whoever reads the tick: one entry for each row it paid,
  // the oldest first, each with its own stacks and where the top one of them lay (B8551).
  const layOf = (t: Thing): Vec3 => [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)];
  const lay = layOf(top);
  things.happened.push({ what: "activity", cue: row.kind === "fine" ? "money.fine" : "money.price", id: top.id, at: lay, speed: 0, on: row.hand });
  things.owedTakes = paid.map(({ row: r, stacks }) => {
    r.stacks -= stacks.length;
    r.takes += 1;
    r.usedAct = Math.max(r.usedAct, take.since);
    r.take = null;
    r.aim = null;
    return { tick, n: r.n, kind: r.kind, to: r.to, hand: r.hand, what: r.what, spent: r.spent, things: stacks.map((t) => t.id), at: layOf(stacks[0]!), left: r.stacks };
  });
  things.owedTaken = things.owedTakes[0]!;
  row.take = null;
  row.aim = null;
};

// B9001: a paid order not handed over is refunded by the game at nightOver,
// before the farewell (night_ended may come hundreds of ticks later). Only
// outstanding purchases can be cancelled. The house's final share is what
// remains outside the seats and pot; subtract real hand collections, then
// honour the price queue oldest first. Fines go to seats, never the house.
// This is a cap, not a second refund when night_ended repeats givenBack.
const settlePrices = (world: World, rows: OwedRow[]) => {
  const view = world.game.view;
  if (!view?.nightOver || !rows.some(r => r.kind === "purchase")) return;
  const seats = Object.values(view.seats).reduce((sum, seat) => sum + seat.dollars, 0);
  let due = (view.totalDollars - seats - view.potDollars) / config.game.stackValue;
  if (!Number.isSafeInteger(due) || due < 0) return;
  for (const t of world.things.list) {
    if (t.kind === "stack" && t.data.owedKind === "purchase" && t.data.spot === "gone") due--;
  }
  for (const row of rows) {
    if (row.kind !== "purchase") continue;
    row.stacks = Math.min(row.stacks, Math.max(0, due));
    due -= row.stacks;
  }
};

/** One tick of the owed money: see the head of this file. Called before the tick's stamps are written (stampMen). */
export const stepOwed = (world: World, tick: number, clock: ClockNumbers) => {
  const things = world.things;
  const rows: PriceRow[] | undefined = things.owed;
  if (!rows || rows.length === 0) return;
  settlePrices(world, rows);
  trackOrders(world, rows, tick);
  const busy = new Set<ManName>();
  for (const row of rows) {
    if (row.stacks <= 0) continue;
    // Only the oldest row of a hand is served: one action of his is one take.
    // Sal reads the first debt, while the shop looks for ANY aim of his.
    // A later aim behind an undelivered price would block its own service.
    const behind = busy.has(row.hand);
    busy.add(row.hand);
    if (behind || row.pendingOrder !== undefined) {
      row.aim = null;
      row.take = null;
      continue;
    }
    const man = world.men?.[row.hand] as Readonly<ManState> | undefined;
    if (row.take) {
      // From his action's first tick to the touch the aim is as he was told it.
      const limit = most(batchOf(rows, row, row.take.since));
      if (row.take.things.length > limit) {
        row.take.things.length = limit;
        if (row.aim) row.aim.of = limit;
      }
      if (!man || man.actionSince !== take0(row)) noTake(row, take0(row));
      else if (tick >= row.take.touch) {
        doTake(things, row, man, tick, clock);
        // That action of his is used up for every row of his hand that is paid or next: one action, one take.
        if (row.stacks <= 0) for (const other of rows) if (other.hand === row.hand) other.usedAct = Math.max(other.usedAct, row.usedAct);
      }
      continue;
    }
    row.aim = aimOf(things, row, batchOf(rows, row));
    if (row.aim && man && TAKE_ACTIONS.includes(man.action) && man.actionSince >= row.since && man.actionSince > row.usedAct) beginTake(things, row, man, tick);
  }
  if (rows.some((r) => r.stacks <= 0)) things.owed = rows.filter((r) => r.stacks > 0);
};
const take0 = (row: OwedRow): number => row.take!.since;
