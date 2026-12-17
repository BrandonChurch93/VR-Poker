// THE TAKE-OFF (the lead's ruling B930, 2).
//
// When the table is full and the head sees every bought thing, the cap can send nothing away (src/shop/cap.ts) and
// a new order waits. So that it does not wait to the guard's limit, Sal takes one thing off the table BY HAND, in
// the player's view: the shop NAMES the thing in `world.shop.takeOff = { thing, since }`, Sal's arm and the table
// do the rest from that field (Sal's builder: a serve run backwards, 228 ticks; the table takes the thing out of
// the room). The shop never moves a thing and never writes world.things (B357).
//
// WHEN A THING IS NAMED: on the first tick on which
//   the first order in the queue has waited TAKE_OFF.waitTicks for room,
//   nothing may go by the cap, and the room CAN BE MADE by take-offs (below),
//   no serve and no take-off runs,
//   the serve's gate is open (no level-1 line spoken, Sal not dealing, the night not over),
//   the player's dollars cover the order's price on that tick (the lead's B1077, 1),
//   and every thing the order still needs gone can be away before the guard's limit on that order.
// THE PRICE (B1077, 1). Nothing is named for an order the player cannot pay for on that tick: its thing would
// leave the felt and the order then leave the line unpaid (seed 2 of the ten nights, looking round: a thing named
// with the player's dollars at 0 against $10, the order gone with `buy.short` 360 ticks later). The order keeps
// its place in the line. If his dollars are at or over the price again on a later tick, a thing is named then,
// as for any order. The price is not set aside: dollars that go between the naming and the reach are not held.
// Repeat the check until Sal touches the thing (B9671). Otherwise a bet during the approach can leave the
// player both short of the price and missing a thing. A paid order remains covered even at zero dollars.
// WHICH THING: the oldest bought thing on the table for which the table's `mayTakeOff(list, thing)` is true (the
// table's own function says no for a thing with a card or a stack on it). None passes: nothing is named.
// A PIECE IN A HAND (the lead's B1470, 2c): a thing of an order of which one piece is in a hand (a dart of three,
// one of them held) does not go while another thing can: it stands behind every other thing in the order they
// are asked about, whatever its age, and goes only when the others gone do not make the room.
// A THING HANDED OVER LATER (B1470, 2b) goes only when the older ones gone do not make the room: that is the
// order below, oldest first until there is room; tests/shop.takeoff.test.ts holds it over 67 rooms.
//
// THE ROOM CAN BE MADE (B930's point i, as restated by the lead's ruling B1029, 3). An order of several things may
// need several things off the felt, and with only one of them gone the cap may still answer "waits, floor": three
// darts find no place on the felt beside four things and would come by the floor, which is full. So the cap is
// not asked with one thing gone but with the things that may be taken off gone, the oldest first, one more each
// time: the order NEEDS the fewest of them with which the cap no longer waits. A thing is named when there is such
// a number. Nothing is named when, even with every thing gone for which the table says yes, the cap still waits
// (for the floor's room, or because too few things may be taken off): a thing does not leave for nothing.
// Which they are (B1094, 3): the oldest first until there is room, then each of those, the newest first, is put
// back if there is still room without it (`takeOffSet`).
// Things are named one at a time, the oldest first, the next no sooner than the tick after the one before is
// done; the cap is asked anew on every tick, so no more are named than the order needs (the order begins on the
// first tick the cap no longer waits). On the tick a thing is named, the last of the things still needed must be
// away before the guard's limit: since + (needed - 1) x (restTicks + 1) + awayTicks comes before it.
//
// FROM THE NAMING (`since`), in ticks (Sal's numbers, B930):
//   + touchTicks  Sal's hand is on the thing. Before this tick the player's hands may take the thing: on the tick
//                 it is held, or is no longer on the table, the field goes to null and no thing is named again
//                 for againAfterTicks. From this tick on the thing is Sal's.
//                 CALLED OFF (the lead's B1470, 2a): before this tick, on the first tick the cap has room for the
//                 order with the named thing still standing (the head turned and the floor can send an order
//                 away), the field goes to null and the order may begin on that tick: a thing does not leave for
//                 nothing. MEASURED before the rule on the night of eight: the lighter named on the tick the head
//                 began to turn, the floor then sent the whiskey bottle away, and the lighter left all the same.
//   + liftTicks   the thing does not move before this.
//   + awayTicks   the thing is out of the room (the table's row says "away").
//   + restTicks   Sal's hand is at rest. The field goes to null on this tick if the thing is away, and the order
//                 that waited may begin on the same tick.
//   + giveUpTicks if the thing still stands, the field goes to null; nothing more is named for that order, and
//                 its wait runs on to the guard.
// While the field is not null no serve begins.

import { CLEARING } from "../core/dealerwork";

/** The ticks of the take-off (B930, 2): all counted in ticks, as ruled. */
export const TAKE_OFF = {
  /** How long the first order has waited for room before a thing is named. */
  waitTicks: 600,
  /** Sal's hand touches the thing at since + this. Before it the player's hands may take the thing. */
  touchTicks: CLEARING.touchTicks,
  /** The thing does not move before since + this. */
  liftTicks: 60,
  /** The thing is away at since + this. */
  awayTicks: 196,
  /** Sal's hand is at rest at since + this. */
  restTicks: CLEARING.restTicks,
  /** A thing still standing at since + this is given up. */
  giveUpTicks: 600,
  /** After the player took the named thing, no thing is named for this long. */
  againAfterTicks: 60,
} as const;

/** What the take-off reads of a thing: the table's own row. */
export interface TakeOffThing {
  readonly id: string;
  readonly where: string;
  readonly heldBy?: unknown;
  readonly data?: Readonly<Record<string, unknown>> | null;
}

/** The table's question (to be `mayTakeOff` of src/scenes/table): may Sal take this thing off the table by hand? */
export type MayTakeOff<T extends TakeOffThing = TakeOffThing> = (list: readonly T[], thing: T) => boolean;

export interface TakeOffState {
  /** What `world.shop.takeOff` says. */
  field: { thing: string; since: number } | null;
  /** The order the thing was named for. */
  forOrder: string | null;
  /** No thing is named before this tick. */
  notBefore: number;
  /** The order for which a named thing stood to the give-up: nothing more is named for it. */
  gaveUpFor: string | null;
}

export const createTakeOffState = (): TakeOffState => ({ field: null, forOrder: null, notBefore: 0, gaveUpFor: null });

/** What one tick's step reads. Nothing here is written. */
export interface TakeOffAsk<T extends TakeOffThing = TakeOffThing> {
  readonly tick: number;
  /** The first order of the queue not yet begun (`queued` or `waiting`), or null. */
  readonly first: { readonly orderId: string; readonly orderedAtTick: number; /** The ticks the order stood behind an earlier one: off the guard's clock (B993, 3). */ readonly behindTicks?: number; readonly waiting: boolean; readonly waitingSinceTick: number } | null;
  /** The cap's answer for that order on this tick: it waits, and whether the missing room is the floor's. */
  readonly cap: { readonly waits: boolean; readonly floor?: boolean };
  /**
   * The cap's answer for that order with these things gone from the list (B1029, 3): asked with the oldest one,
   * two, three... things that may be taken off, before the first of them is named. When it is not given, one
   * thing gone is taken to make the room unless the missing room is the floor's.
   */
  readonly capWithout?: (gone: readonly T[]) => { readonly waits: boolean; readonly floor?: boolean };
  /**
   * The player's dollars are at or over the order's price on this tick, or the order is paid for (B1077, 1).
   * False: nothing is named and an untouched removal is called off. Not given: taken as true.
   */
  readonly covered?: boolean;
  /**
   * `covered` is false only because an ante the game has called, and the player has not put in, is counted out of
   * his dollars: the dollars on the table are at or over the price on this tick (the lead's B8832, B8838: "the
   * money on the felt, not the unposted ante, is spendable ... prefer collecting before an irreversible cap
   * removal over guessing whether an ante will arrive"). Nothing is named for such an order; on the tick a thing
   * would be named the step answers "price", and the shop asks the price first. Paid for, the order is covered
   * and a thing is named for it as for any; refused, it leaves with nothing gone. Not given: taken as false.
   */
  readonly coveredButForAnte?: boolean;
  /** A serve is under way (the price being taken, the reach, the slide). */
  readonly serveRuns: boolean;
  /** The serve's gate: no level-1 line spoken, Sal not dealing, the night not over. */
  readonly gateOpen: boolean;
  /** A deal needs his hands now. A line alone closes the gate but does not interrupt an approach. */
  readonly dealing?: boolean;
  /** The guard's limit, in ticks of the order's own clock: from its press, less the ticks it stood behind (B993, 3). */
  readonly limitTicks: number;
  /** The table's list as read on this tick, or null when no room was read. */
  readonly list: readonly T[] | null;
  /** The table's function, or null while there is none: then nothing is ever named. */
  readonly mayTakeOff: MayTakeOff<T> | null;
  /**
   * While a thing is named and Sal has not touched it: the cap, asked on this tick for the first order with the
   * named thing still standing, no longer waits (B1470, 2a). True: the naming is called off. Not given: false.
   */
  readonly roomWithoutIt?: boolean;
}

const orderNumber = (uid: unknown): number => {
  const m = typeof uid === "string" ? /^bought\.(\d+)$/.exec(uid) : null;
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
};

const held = (t: TakeOffThing): boolean => (t.heldBy !== null && t.heldBy !== undefined) || t.where === "hand" || t.where === "man";

/** A bought thing that stands on the table, in no hand and not on its way. */
const standsOnTable = (t: TakeOffThing | null | undefined): t is TakeOffThing =>
  Boolean(t && typeof t === "object" && t.where === "table" && !held(t) && t.data && typeof t.data === "object" && typeof t.data.bought === "string" && t.data.bought.length > 0 && t.data.path !== true);

const oldestFirst = <T extends TakeOffThing>(list: readonly T[] | null | undefined): T[] => {
  if (!Array.isArray(list)) return [];
  const rows = (list as readonly T[]).filter((t) => standsOnTable(t));
  rows.sort((a, b) => orderNumber(a.data?.bought) - orderNumber(b.data?.bought) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return rows;
};

/** The orders of which a piece is in a hand (B1470, 2c): the player's or a man's, as `held` reads it. */
const ordersInAHand = (list: readonly TakeOffThing[]): Set<string> => {
  const orders = new Set<string>();
  for (const t of list) if (t && typeof t === "object" && held(t) && t.data && typeof t.data === "object" && typeof t.data.bought === "string") orders.add(t.data.bought);
  return orders;
};

/**
 * The things in the order they may go (B1470, 2c): the oldest first; a thing of an order of which a piece is in a
 * hand stands behind every other thing, the oldest of those first. With no piece of any order in a hand: by age.
 */
const inOrderToGo = <T extends TakeOffThing>(list: readonly T[]): T[] => {
  const rows = oldestFirst(list);
  const inHand = ordersInAHand(list);
  if (inHand.size === 0) return rows;
  const piece = (t: T): boolean => inHand.has(t.data?.bought as string);
  return [...rows.filter((t) => !piece(t)), ...rows.filter(piece)];
};

/** The thing to name: the first, in the order they may go, the table says yes for, or null. Reads only. */
export const takeOffChoice = <T extends TakeOffThing>(list: readonly T[] | null | undefined, mayTakeOff: MayTakeOff<T> | null): T | null => {
  if (!Array.isArray(list) || !mayTakeOff) return null;
  for (const t of inOrderToGo(list as readonly T[])) if (mayTakeOff(list as readonly T[], t) === true) return t;
  return null;
};

/**
 * Every bought thing on the table the table says yes for, the oldest first; the things of an order of which a
 * piece is in a hand last (B1470, 2c). Reads only.
 */
export const takeOffChoices = <T extends TakeOffThing>(list: readonly T[] | null | undefined, mayTakeOff: MayTakeOff<T> | null): T[] => {
  if (!Array.isArray(list) || !mayTakeOff) return [];
  return inOrderToGo(list as readonly T[]).filter((t) => mayTakeOff(list as readonly T[], t) === true);
};

/**
 * The things the first order needs off the table (B1029, 3; B1094, 3), the oldest first; none when even with all
 * of `things` gone the cap still waits.
 *
 * Oldest first until there is room; then each taken thing in turn, the newest first, is put back if there is
 * still room without it. So a thing does not leave that need not: MEASURED on the camera as the ninth order at
 * the night of eight single things, oldest first alone took all five felt things, where the lighter, the glass
 * and the ball make the room (no one thing and no pair does). The newest of the first run is not asked about: the
 * run one shorter was asked and waits. The cap is asked at most 2 x things - 1 times on a tick.
 */
export const takeOffSet = <T extends TakeOffThing>(things: readonly T[], cap: TakeOffAsk<T>["cap"], capWithout: TakeOffAsk<T>["capWithout"]): T[] => {
  if (things.length === 0 || !cap.waits) return [];
  if (!capWithout) return cap.floor === true ? [] : [things[0]];
  let run = 0;
  for (let n = 1; n <= things.length && run === 0; n++) if (capWithout(things.slice(0, n)).waits !== true) run = n;
  if (run === 0) return [];
  let set = things.slice(0, run);
  for (let i = run - 2; i >= 0; i--) {
    const without = set.filter((t) => t !== things[i]);
    if (capWithout(without).waits !== true) set = without;
  }
  return set;
};

/** How many things the first order needs off the table: the size of `takeOffSet`, 0 when the room cannot be made. */
export const takeOffsNeeded = <T extends TakeOffThing>(things: readonly T[], cap: TakeOffAsk<T>["cap"], capWithout: TakeOffAsk<T>["capWithout"]): number =>
  takeOffSet(things, cap, capWithout).length;

/** What a tick's step did, for the tests and the counts. */
export type TakeOffStep = "none" | "named" | "runs" | "taken_by_player" | "order_left" | "called_off" | "done" | "gave_up" | "price";

/**
 * One tick of the take-off. Called before the serve's step of the same tick: on the tick the field goes to null
 * the order that waited may begin. Writes `state` only.
 */
export const stepTakeOff = <T extends TakeOffThing>(state: TakeOffState, ask: TakeOffAsk<T>): TakeOffStep => {
  const tick = ask.tick;
  if (state.field) {
    const age = tick - state.field.since;
    const row = Array.isArray(ask.list) ? (ask.list as readonly T[]).find((t) => t && t.id === state.field?.thing) ?? null : null;
    const end = (): void => {
      state.field = null;
      state.forOrder = null;
    };
    if (age < TAKE_OFF.touchTicks) {
      // Before the touch the thing is still the player's: a hand on it, or it is no longer where it stood.
      if (!row || row.where !== "table" || held(row)) {
        end();
        state.notBefore = tick + TAKE_OFF.againAfterTicks;
        return "taken_by_player";
      }
      // The order it was named for has left the queue or begun: Sal has not touched the thing, and leaves it.
      if (!ask.first || ask.first.orderId !== state.forOrder) {
        end();
        return "order_left";
      }
      // Before contact, yield to an actual deal too (B9675). The item
      // stays put and the same order, paid or not, keeps its place.
      if (ask.roomWithoutIt === true || ask.covered === false || ask.dealing) {
        end();
        return "called_off";
      }
      return "runs";
    }
    // From the touch on the thing is Sal's.
    const away = !row || row.where === "away";
    if (age >= TAKE_OFF.restTicks && away) {
      end();
      return "done";
    }
    if (age >= TAKE_OFF.giveUpTicks) {
      state.gaveUpFor = state.forOrder;
      end();
      return "gave_up";
    }
    return "runs";
  }
  const first = ask.first;
  if (!first || !first.waiting || tick - first.waitingSinceTick < TAKE_OFF.waitTicks) return "none";
  if (!ask.cap.waits) return "none";
  if (ask.serveRuns || !ask.gateOpen || ask.dealing) return "none";
  if (tick < state.notBefore || state.gaveUpFor === first.orderId) return "none";
  // An order he cannot pay for on this tick sends nothing off the felt (B1077, 1).
  if (ask.covered === false && ask.coveredButForAnte !== true) return "none";
  // The room must be one take-offs can make (B1029, 3): with the things of `takeOffSet` gone the cap no longer
  // waits. If even every thing the table says yes for does not make it, nothing leaves the felt.
  const set = takeOffSet(takeOffChoices(ask.list, ask.mayTakeOff), ask.cap, ask.capWithout);
  const needed = set.length;
  if (needed === 0) return "none";
  // The last of them must be away before the guard's limit on this order, or the order would be dropped with
  // things gone: each one before the last takes restTicks and the next is named on the tick after.
  if (tick + (needed - 1) * (TAKE_OFF.restTicks + 1) + TAKE_OFF.awayTicks >= first.orderedAtTick + (first.behindTicks ?? 0) + ask.limitTicks) return "none";
  // A thing would be named now, but a called ante may yet take the dollars: the price first (`coveredButForAnte`).
  // MEASURED before this (Dec 16, 2026, tests/shop.takeoff-table row (6): a player who never puts in his ante, 50
  // dollars, a boombox at 50, the room full): nothing was named and the guard dropped the order, no dollar asked.
  if (ask.covered === false) return "price";
  // The oldest of them is named; the cap is asked anew for the next when this one is done.
  const thing = set[0];
  state.field = { thing: thing.id, since: tick };
  state.forOrder = first.orderId;
  return "named";
};
