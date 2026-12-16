// MONEY THROWN AT A MAN IS HIS TO KEEP (kit/13-SHOP.md, section 6; the lead's B8217, Dec 15, 2026: "Use the
// existing do:spend to:man exactly once, project the actual accepted spend, never modify pot, refund misses").
//
// BEFORE (MEASURED, night.later, seed 1987, stack.You.14 tossed at Vince by the hands' own take and toss): the
// table wrote "hit on Vince", the stack fell to the floor and came back to the PLAYER's pile; the game heard
// hands.cash.vince and no money changed seats.
//
// THE BRIDGE, three pure pieces; no rule of the game is changed and the pot is never touched:
//   cashSpendOf     the shop's half: a thrown stack or roll of the player's that hit a man is ONE spend to that man
//                   (the game's own `spend`, src/game/game.ts playerSpends), named `hands.cash:<thing>`. Its worth is
//                   the thing's (a stack 1, a roll game.rollValue / game.stackValue). No spend where the thing is
//                   not his pile's, or where the game says he has less than its worth: it then comes back to him as
//                   every strayed thing does (the miss, and the throw the game would refuse).
//   keepThrownCash  the table's half, on the game's `money_spent` of that name: the thrown STACK is the man's from
//                   that tick, in his hand (the catch), and goes from his hand to his own pile inside
//                   shop.returnSeconds (the table's own comeBack). A ROLL stays the player's and comes back to him:
//                   the game paid its worth in loose stacks (breaking rolls by its own rule), so that many loose
//                   stacks of the player's piles slide to the man's piles. The money on the table is the game's count.
//   cashCaughtOf    for the men: the stack he has in his hand now, from which tick, when it leaves and where it lands.
// He keeps it in his pile on the table, not in a pocket: the game counts it with his money on the table.
import type { ClockNumbers } from "../../core/tick";
import type { ShopSpend, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { holdPointOf, pathEnd, startPath } from "./cards";
import { isPastTheLine, moneyOf, moneySpotOf, stacksWorth } from "./money";
import { comeBack, homeOf } from "./queries";

/** The start of a spend's `what` that is money thrown at a man; the thing's id follows. */
export const CASH_WHAT = "hands.cash:";
export const cashWhatOf = (thing: string): string => `${CASH_WHAT}${thing}`;
/** The thrown thing's id of a spend's `what`, or null: not money thrown at a man. */
export const thrownCashOf = (what: unknown): string | null => (typeof what === "string" && what.startsWith(CASH_WHAT) && what.length > CASH_WHAT.length ? what.slice(CASH_WHAT.length) : null);

const isMan = (v: unknown): v is ManName => v === "Sal" || v === "Vince" || v === "Donnie";

/**
 * The one spend of a throw the shop heard (src/shop/hears.ts, throwsHeard: one row a flight), or null.
 * `spends`: what waits for the game already; a thing named there is not named again.
 */
export const cashSpendOf = (world: Readonly<World>, thrown: { readonly thing: string; readonly man: ManName; readonly act: unknown }, spends: readonly ShopSpend[] = []): ShopSpend | null => {
  const act = thrown.act as { hand?: { kind?: unknown } } | null;
  if (!act || typeof act !== "object" || !act.hand || act.hand.kind !== "throw_cash" || !isMan(thrown.man)) return null;
  const list = Array.isArray(world.things?.list) ? world.things.list : [];
  const t = list.find((x) => x && x.id === thrown.thing);
  if (!t || t.owner !== "You" || moneySpotOf(t) !== "pile") return null;
  const stacks = stacksWorth(t);
  if (!Number.isInteger(stacks) || stacks <= 0) return null;
  const has = world.game?.view?.seats?.You?.stacks;
  if (typeof has !== "number" || has < stacks) return null;
  const what = cashWhatOf(t.id);
  if (spends.some((s) => s.what === what)) return null;
  return { stacks, to: thrown.man, what };
};

export interface CashKept {
  /** The thrown stack that is the man's now, in his hand. */
  caught: string | null;
  /** The player's loose stacks that slide to the man's piles (a roll's worth). */
  slid: string[];
}

/** The table's half: see the head of this file. Does nothing for any other `money_spent`. */
export const keepThrownCash = (things: ThingsSlice, e: { readonly to: unknown; readonly stacks: number; readonly what: unknown }, tick: number, clock: ClockNumbers): CashKept => {
  const out: CashKept = { caught: null, slid: [] };
  const id = thrownCashOf(e.what);
  if (id === null || !isMan(e.to) || !Number.isInteger(e.stacks) || e.stacks <= 0) return out;
  const man = e.to;
  let left = e.stacks;
  const t = things.list.find((x) => x && x.id === id);
  if (t && t.kind === "stack" && t.owner === "You" && moneySpotOf(t) === "pile") {
    t.owner = man;
    if (comeBack(things, t, tick, clock, man)) {
      // This isn't a lost prop. Take the stack, show it for a beat, then
      // put it in the pile. Waiting out the entire return allowance lets
      // the next ante take a stack straight out of his raised hand.
      const k = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
      t.data.pathT0 = Math.min(Number(t.data.pathT0), tick + 22 * k);
      t.data.keptBy = man;
      t.data.keptTick = tick;
      // The tick it leaves his hand for his pile (comeBack's): kept, so the men's arm knows it after the way is over.
      t.data.keptLeaves = Number(t.data.pathT0);
      out.caught = t.id;
      left -= 1;
    } else t.owner = "You";
  }
  if (left <= 0) return out;
  // The rest is paid as the game paid it: loose stacks of his piles, from the top, that lie at rest on his side.
  const loose = moneyOf(things, "You")
    .filter((x) => x.kind === "stack" && x !== t && x.where === "table" && x.heldBy === null && x.data.path !== true && !isPastTheLine([x.p[0], x.p[2]]))
    .sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))
    .slice(0, left);
  loose.forEach((x, k) => {
    x.owner = man;
    const home = homeOf(things, x);
    if (!home) {
      x.owner = "You";
      return;
    }
    startPath(x, home.at, home.q, tick, clock, { delayTicks: k * 3, by: { seat: man, kind: "take_back", nth: k, of: loose.length } });
    out.slid.push(x.id);
  });
  return out;
};

export interface CashCaught {
  id: string;
  /** The tick it came to his hand, the tick it leaves it, the tick it lies in his pile. */
  since: number;
  leaves: number;
  lands: number;
  /** His hand's place while he has it (the table's hold point of his seat). */
  hold: Vec3;
}

/** The thrown stack the man has caught and that is not in his pile yet, or null. For the men's arm. */
export const cashCaughtOf = (things: Readonly<ThingsSlice>, man: ManName, tick: number): CashCaught | null => {
  const list = Array.isArray(things?.list) ? things.list : [];
  let best: Thing | null = null;
  for (const t of list) {
    // His while he has it: a stack the game took from him since (his ante, his bet) is the middle's, not a catch.
    if (!t || t.owner !== man || t.data?.keptBy !== man || typeof t.data.keptTick !== "number" || t.data.path !== true) continue;
    if (tick > pathEnd(t)) continue;
    if (!best || Number(t.data.keptTick) > Number(best.data.keptTick)) best = t;
  }
  if (!best) return null;
  const hold = holdPointOf(man);
  return { id: best.id, since: Number(best.data.keptTick), leaves: Number(best.data.pathT0), lands: pathEnd(best), hold: [hold[0], hold[1], hold[2]] };
};
