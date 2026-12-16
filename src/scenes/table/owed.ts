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
import type { ClockNumbers } from "../../core/tick";
import type { ManState, OwedRow, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { config } from "../../core/config";
import { holdPointOf, startPath } from "./cards";
import { thrownCashOf } from "./cashkept";
import { STEPS, TAKE_ACTIONS, handStepsOf, stampTop, type HandMove, type HandMoveKind } from "./handsteps";
import { hyp2, hyp3 } from "./hyp";
import { kindOf, qLying } from "./kinds";
import { footprintOf, gapBetween } from "./landing";
import { SEATS, TABLE } from "./layout";
import { bringBackStacks, isPastTheLine, moneyOf, nextPilePlace } from "./money";
import { halfOf } from "./things";

export const OWED = {
  /** The most stacks his hand takes in one take: a column no higher than this. */
  columnMost: 5,
  /** Two stacks of one column lie this near one over the other, across and in height past a stack's own. */
  columnAcrossM: 0.012,
  columnHighM: 0.002,
  /** A stack counts as lying under this speed, metres a second. */
  restSpeed: 1e-3,
} as const;

/**
 * A PRICE THAT NEEDS THE CHANGE OF A ROLL IS NOT AIMED WHILE THAT CHANGE IS ON ITS WAY (the lead's B8837, Dec 16,
 * 2026: "hold a new price's aim while the change that covers that price is physically on its way. Only if it
 * would spend arriving change, only until the pieces land or a bounded cancellation, preserving other spends,
 * stop/refund, ordinary queue, caps, all amounts and order").
 * BEFORE: the aim went on whatever lay free the moment the row was written. A price that broke a roll was aimed at
 * the one or two loose stacks left, his take began on them, and the change that lay a moment later waited for his
 * next takes (the shop's builder, MEASURED by him, seed 93: an extinguisher out of a broken roll taken in three
 * touches, 1, 2, 1 stacks, 300 ticks apart).
 * NOW: the oldest price of a hand has NO AIM (so no take begins) while all of these hold:
 *   - stacks of a roll's change for the player are on their way (in the dealer's hand or in the air: owner "You",
 *     move "change_out", `path`);
 *   - the stacks of his that lie free are fewer than its batch owes: it would spend arriving change;
 *   - the newest of those breaks is no older than `mostSeconds` (the bound: a roll's change lies within the roll's
 *     own wait, handsteps.ts ROLL_WAIT_MOST_SECONDS, and its way; past it the aim is as before, whatever is on a way).
 * A take already begun is not touched; a fine is never held; a price the lying stacks cover is aimed at once; no
 * row, amount, order or column limit is changed. `mostSeconds` 0: no hold (as it was).
 */
export const CHANGE_HOLD: { mostSeconds: number } = { mostSeconds: 12 };
const heldForChange = (things: ThingsSlice, batch: readonly OwedRow[], tick: number, tickHz: number): boolean => {
  if (!(CHANGE_HOLD.mostSeconds > 0) || batch[0]?.kind !== "purchase") return false;
  let newest = -Infinity;
  for (const t of things.list) {
    if (!t || t.kind !== "stack" || t.owner !== "You" || t.data.mvKind !== "change_out" || t.data.path !== true) continue;
    newest = Math.max(newest, typeof t.data.brokeAt === "number" ? t.data.brokeAt : Number(t.data.mvFirst));
  }
  if (!(newest > -Infinity) || !(tick - newest < CHANGE_HOLD.mostSeconds * tickHz)) return false;
  return moneyOf(things, "You").filter(liesFree).length < owes(batch);
};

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

/**
 * THE GAME GAVE A PRICE BACK: NO HAND TAKES IT OFF THE FELT AFTER THAT (the shop's builder, 9:54 AM MT Dec 16,
 * 2026, MEASURED on his price-before-thing, seed 93: boombox pressed 30, spent 32, the player leaves on 100, the
 * game gives the 5 stacks back on 101 (`player_left.givenBack`, 200 dollars; game.ts, giveBackHeld: the prices the
 * shop held for things not yet handed over); the table's row stayed and the dealer's hand still took 5 stacks on
 * 157: the pile showed 10 where the game counts 15. The lead's B8259: "Preserve gameplay ledger as owner of
 * amount, only display follows ... Maintain table totals always").
 * NOW: on the game's `player_left` and `night_ended`, the stacks given back (`givenBack` dollars by the game's
 * stack value; `night_ended` says the night's whole sum, so what was counted before is not counted again:
 * `made.owedBack`) are struck from the house's rows, the newest price first (the shop charges one order at a time
 * and the one not handed over is the last), each row by no more than it still owes. A take of his that is on its
 * way to its touch takes what its rows still owe then (doTake), or nothing.
 * STACKS OF A GIVEN-BACK PRICE THAT HIS HAND HAD ALREADY TAKEN COME BACK OUT OF HIS HAND, ONCE (the lead's B8837,
 * Dec 16, 2026: "physically return already taken cancelled money once, no replacement spend, no stranded debt").
 * The prices are gone through from the newest (the row's number) down: what a price still owes is struck, what
 * his hand took for it (the stacks that keep its number, `data.owedRow`) is marked to come back (`owedBackDue`),
 * until the given-back sum is whole. stepOwedBack, each tick: when none of the marked stacks is still on its way
 * out by his hand, they come back together, THE SAME THINGS, out of the dealer's hand to the player's piles as
 * the change of a roll does (money.ts, bringBackStacks; the move "change_out" of his "break a roll", from his
 * hand: handsteps.ts waits for that action if it is to come in his queue and sends them alone if not). Each keeps
 * what it was (`owedBackRow`, `owedBackTick`) and is ordinary money of the player's again; it is never marked
 * twice. No stack is made, no row is written, nothing is spent.
 * A given-back stack that is neither owed nor found taken is counted in `made.owedBackShort` (none is known).
 * A fine is never struck and never comes back.
 */
export const givenBackOf = (things: ThingsSlice, e: { readonly givenBack?: number }, stackValue: number): { stacks: number; struck: number; back: number; short: number } | null => {
  const total = typeof e.givenBack === "number" && Number.isFinite(e.givenBack) && stackValue > 0 ? Math.round(e.givenBack / stackValue) : 0;
  let need = total - Number(things.made.owedBack ?? 0);
  if (!(need > 0)) return null;
  const stacks = need;
  things.made.owedBack = total;
  const rows = things.owed ?? [];
  let struck = 0;
  let back = 0;
  for (let n = Number(things.made.owed ?? 0); n >= 1 && need > 0; n--) {
    const row = rows.find((r) => r.n === n);
    if (row && row.kind !== "purchase") continue;
    if (row && row.stacks > 0) {
      const cut = Math.min(row.stacks, need);
      row.stacks -= cut;
      need -= cut;
      struck += cut;
      if (row.stacks <= 0) {
        row.aim = null;
        row.take = null;
      }
    }
    // What his hand took for that price: the last taken first (the lowest of the last column).
    const took = things.list
      .filter((t) => t && t.kind === "stack" && t.data.owedKind === "purchase" && t.data.owedRow === n && t.data.spot === "gone" && t.data.owedBackDue !== true)
      .sort((a, b) => Number(b.data.owedTick) - Number(a.data.owedTick) || Number(b.data.mvNth ?? 0) - Number(a.data.mvNth ?? 0) || (a.id < b.id ? -1 : 1));
    for (const t of took) {
      if (!(need > 0)) break;
      t.data.owedBackDue = true;
      need--;
      back++;
    }
  }
  if (rows.some((r) => r.stacks <= 0)) things.owed = rows.filter((r) => r.stacks > 0);
  if (need > 0) things.made.owedBackShort = Number(things.made.owedBackShort ?? 0) + need;
  return { stacks, struck, back, short: need };
};

/** One tick of the stacks that are to come back (givenBackOf): together, once none of them is still on its way out. */
export const stepOwedBack = (things: ThingsSlice, tick: number, clock: ClockNumbers): Thing[] => {
  const due = things.list.filter((t) => t && t.kind === "stack" && t.data.owedBackDue === true);
  if (due.length === 0 || due.some((t) => t.data.path === true || t.where !== "away")) return [];
  // The first taken comes back first: as they went.
  due.sort((a, b) => Number(a.data.owedTick) - Number(b.data.owedTick) || Number(a.data.mvNth ?? 0) - Number(b.data.mvNth ?? 0) || (a.id < b.id ? -1 : 1));
  for (const t of due) {
    t.data.owedBackRow = t.data.owedRow;
    t.data.owedBackTick = tick;
    for (const key of ["owedBackDue", "owedRow", "owedKind", "owedSpent", "owedTick"]) delete t.data[key];
  }
  const dealer = config.game.dealer as ManName;
  bringBackStacks(things, "You", dealer, due, tick, clock, { seat: dealer, kind: "change_out" });
  for (const t of due) t.data.brokeAt = tick;
  return due;
};

/** How many stacks the felt still shows too many of at the player's seat: what is owed and not taken yet. */
export const owedStacksOf = (things: Readonly<ThingsSlice>): number => (things.owed ?? []).reduce((sum, r) => sum + Math.max(0, r.stacks), 0);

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
const batchOf = (rows: readonly OwedRow[], first: OwedRow, by = Infinity): OwedRow[] => {
  if (first.kind !== "purchase") return [first];
  const out: OwedRow[] = [first];
  for (let i = rows.indexOf(first) + 1; i > 0 && i < rows.length; i++) {
    const r = rows[i]!;
    if (r.stacks <= 0) continue;
    if (r.kind !== "purchase" || r.hand !== first.hand || r.since > by) break;
    out.push(r);
  }
  return out;
};
const owes = (batch: readonly OwedRow[]): number => batch.reduce((sum, r) => sum + Math.max(0, r.stacks), 0);
/** The most stacks one take of that batch takes: what it owes, one column of OWED.columnMost at the most. */
const most = (batch: readonly OwedRow[]): number => Math.max(1, Math.min(owes(batch), OWED.columnMost));

/** The top a row is aimed at: the one it has while that stack is still a free top, else the free top nearest the man's seat. */
const topFor = (things: ThingsSlice, row: Pick<OwedRow, "aim" | "hand">): Thing | undefined => {
  const tops = freeTopsOf(things);
  if (tops.length === 0) return undefined;
  const kept = row.aim ? tops.find((t) => t.id === row.aim!.thing) : undefined;
  if (kept) return kept;
  const seat = SEATS[row.hand].at;
  const far = (t: Thing) => hyp2(t.p[0] - seat[0], t.p[2] - seat[1]);
  return tops.slice().sort((a, b) => far(a) - far(b) || (a.id < b.id ? -1 : 1))[0]!;
};

/** The aim of a hand's oldest row: that top, and how many stacks of its column one take of the row's batch takes. */
const aimOf = (things: ThingsSlice, row: OwedRow, batch: readonly OwedRow[]): OwedRow["aim"] => {
  const top = topFor(things, row);
  if (!top) return null;
  return { thing: top.id, at: [top.p[0], top.p[1], top.p[2]], of: columnFrom(things, top, most(batch)).length };
};

const oldestOf = (things: Readonly<ThingsSlice>, hand: ManName): OwedRow | undefined => (things.owed ?? []).find((r) => r.hand === hand && r.stacks > 0);

/**
 * FOR THE SHOP (B8551), nothing written: the stacks that hand's next touch would collect as the table lies
 * now. 0: no row of his, or no stack of the player's lies free. While a take of his is on its way: its stacks.
 */
export const takeNowOf = (things: Readonly<ThingsSlice>, hand: ManName): number => {
  const first = oldestOf(things, hand);
  if (!first) return 0;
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
  if (rows.some((r) => r.kind === "fine" && r.stacks > 0)) return 0;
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
      startPath(t, to.at, qLying(0), tick, clock, { delayTicks: k * 3, then: "away", by: { seat: row.hand, kind, nth: k, of: column.length } });
    } else {
      t.owner = row.to;
      t.data.pile = to.pile;
      startPath(t, to.at, qLying(to.yaw), tick, clock, { delayTicks: k * 3, by: { seat: row.hand, kind, nth: k, of: column.length } });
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

/** One tick of the owed money: see the head of this file. Called before the tick's stamps are written (stampMen). */
export const stepOwed = (world: World, tick: number, clock: ClockNumbers) => {
  const things = world.things;
  const rows = things.owed;
  if (!rows || rows.length === 0) return;
  const busy = new Set<ManName>();
  for (const row of rows) {
    if (row.stacks <= 0) continue;
    // Only the oldest row of a hand is served: one action of his is one take.
    if (busy.has(row.hand)) {
      row.aim = null;
      row.take = null;
      continue;
    }
    busy.add(row.hand);
    const man = world.men?.[row.hand] as Readonly<ManState> | undefined;
    if (row.take) {
      // From his action's first tick to the touch the aim is as he was told it.
      if (!man || man.actionSince !== take0(row)) noTake(row, take0(row));
      else if (tick >= row.take.touch) {
        doTake(things, row, man, tick, clock);
        // That action of his is used up for every row of his hand that is paid or next: one action, one take.
        if (row.stacks <= 0) for (const other of rows) if (other.hand === row.hand) other.usedAct = Math.max(other.usedAct, row.usedAct);
      }
      continue;
    }
    const batch = batchOf(rows, row);
    row.aim = heldForChange(things, batch, tick, clock.tickHz) ? null : aimOf(things, row, batch);
    if (row.aim && man && TAKE_ACTIONS.includes(man.action) && man.actionSince >= row.since && man.actionSince > row.usedAct) beginTake(things, row, man, tick);
  }
  if (rows.some((r) => r.stacks <= 0)) things.owed = rows.filter((r) => r.stacks > 0);
};
const take0 = (row: OwedRow): number => row.take!.since;
