// THE CAP ON BOUGHT THINGS (the lead's ruling B813, Dec 5, 2026).
//
// At most SHOP_CAP.things bought things stand in the room at once, and at most SHOP_CAP.floorOrders orders lie by
// the floor. Before a new order comes out from under the table, the oldest order the head does not see is named to
// go, as many as make room. Never one the head sees, never one in a hand or on its way. If none may go, the new
// order waits where it is, under the table and out of sight, until one may.
//
// A wait has an end (the guard, the lead's ruling B907, 2a; SHOP_WAIT_LIMIT_SECONDS below). Its clock counts the
// ticks in which the order is itself first in line and Sal is free to serve it: from the press, less the ticks it
// stood behind an earlier order still in the queue or behind a take-off for another order (the lead's ruling
// B993, 3), and less the ticks a level-1 line was said or Sal dealt (the lead's ruling B1650, 4). An order not paid
// for, for which there is still no room 30 s on that clock, leaves the queue; nothing is taken, the orders behind
// it go on (each with its own 30 s from there), and its plate on the card says TABLE'S FULL for 3 s
// (src/shop/plate.ts). An order that was paid for and then held (the head turned back in the one tick the game
// took the money) comes 30 s on that clock with the head where it is: then, and only then, the oldest order goes
// though the head may see it. A thing in a hand, with a man or on its way never goes; if only such things could make the room, the
// paid order waits on, to the night's end, where its price is given back. Reached by hands only: two orders of
// darts with a dart of each in a hand and a third order of darts paid for (tests/shop.heldback.test.ts, "the keys
// lost with a price still held (B1403, 3)"); in none of 758 autoplay nights counted (Dec 6, 2026).
//
// The shop only NAMES what goes: each name is an order's `uid`, written to `world.shop.gone` for one tick, and the
// table takes every thing of that order out of the room (src/scenes/table/bought.ts, `stepBought`; B357). So a
// thing of an order of several (three darts, two dice) goes with its order, and only when the head sees none of them.
//
// Why 3 by the floor: with at most 3 orders by the floor no order has an unclear way to its place, whatever the
// three are (every list counted, tests/shop.cap.test.ts). Why 8 in all: the shop's share of the rough frame is 10
// draws; eight things out of the head's view are in one shadow draw, three in view are three more.

/**
 * A thing is in the head's view, for the cap, within this many degrees of straight ahead. The headset's picture
 * reaches about 61 degrees to its corners (about 110 across, 96 high); the rest is for the one tick between the
 * shop naming a thing and the table taking it off, in which a head may turn 8 degrees (480 degrees a second).
 */
export const SHOP_CAP_VIEW_DEGREES = 70;

/** True when a point of the room is within SHOP_CAP_VIEW_DEGREES of straight ahead of the head. With no head read, everything counts as seen. */
export const capSees = (head: { p: readonly number[]; q: readonly number[] } | null | undefined, at: readonly number[]): boolean => {
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || !Array.isArray(at)) return true;
  const [x, y, z, w] = head.q as number[];
  // Straight ahead is -z turned by the head's turn.
  const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const far = Math.hypot(d[0], d[1], d[2]);
  const len = Math.hypot(f[0], f[1], f[2]);
  if (!Number.isFinite(far) || !Number.isFinite(len) || far < 1e-6 || len < 1e-6) return true;
  return (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / (far * len) >= Math.cos((SHOP_CAP_VIEW_DEGREES * Math.PI) / 180);
};

/**
 * THE GUARD ON A WAIT (the lead's ruling B907, 2a): no order waits FIRST IN LINE, WITH SAL FREE TO SERVE IT, over
 * this long. Counted from the press, less the ticks the order stood behind an earlier order still in the queue or
 * behind a take-off for another order (the lead's ruling B993, 3), and less the ticks a level-1 line was being
 * said or Sal dealt (the lead's ruling B1650, 4; `guardClockTicks` in src/shop/buying.ts): the guard is for a
 * night that jams, not for a line the game itself is working through, nor for a wait Sal could not have ended.
 * An order not paid for that the cap still holds this long on that clock leaves the queue: nothing is taken,
 * the orders behind it go on, and its plate on the card says TABLE'S FULL for SHOP_FULL_PLATE_SECONDS.
 * An order paid for and then held (the head turned back as the money was taken) is served this long on that
 * clock with the head where it is: the oldest order goes though the head may see it, since its money is taken.
 */
export const SHOP_WAIT_LIMIT_SECONDS = 30;
/** How long a thing's plate says TABLE'S FULL after the guard dropped an order of it (B907, 3). */
export const SHOP_FULL_PLATE_SECONDS = 3;

export const SHOP_CAP = {
  /** The most bought things in the room at once. */
  things: 8,
  /** The most orders that lie by the floor at once. */
  floorOrders: 3,
} as const;

/**
 * NO SECOND BOWL BY THE FLOOR WHILE ONE STANDS ON THE FELT (the lead's B9035, B9051 and B9062, Dec 16, 2026). A
 * bowl of peanuts is eaten from where it stands on the felt (src/scenes/table/peanut.ts); by the floor the player
 * takes the bowl, not a peanut. For an order of this set, while a BOUGHT thing of its own kind stands on the felt
 * (`feltOnlyHolds`) and the table's choice of a place is the floor, the order waits as an order waits for the
 * cap's room and is not served: no price is asked. If every such bowl has peanuts in it, no hand of Sal's makes
 * room: the order is refused on the tick its turn comes and leaves as the guard has an order leave, TABLE'S FULL
 * on its plate, nothing taken, and the next order is asked on that same tick (B9087: no order waits behind it).
 * If one of them is EMPTY (`feltOnlySpent`) the order waits, that bowl is Sal's to take off by the take-off's
 * own rules (engine.ts), and it comes once the bowl is off; a bowl with peanuts in it is never taken off for it.
 * An order paid for is never held by this rule.
 *
 * NO BOWL BY THE FLOOR AT ALL (the lead's B9140, Dec 16, 2026: "an honest unpaid no-room refusal only where
 * nothing valid can be delivered on the table under existing rules"). With NO bought bowl on the felt and the
 * table's choice the floor, the order is refused the same way: on the tick its turn comes, TABLE'S FULL, nothing
 * asked, the next order asked on that tick. MEASURED before (61dca319, night.first seed 1987): a lighter bought
 * first rests at (0.23, 0.13), 3 of the bowl's 6 listed places lie within 2 cm of it and the room's own keys,
 * whiskey bottle and ashtray cover the other 3, no other point inside the reach line is clear (a 1 cm grid, 0
 * of 2,831), and the bowl was paid for and came by the floor at (0.352, 0.025, 0.860), where the player takes
 * the bowl and not a peanut. No place is changed for it: the lighter lies where it lay.
 */
export const SHOP_FELT_ONLY: ReadonlySet<string> = new Set(["peanuts"]);

/** A bought thing of this kind stands on the felt: in no hand, with no man, not on its way. Nothing is written. */
export const feltOnlyHolds = (list: readonly (CapThing & { readonly kind?: string })[] | null | undefined, kind: string | undefined): boolean => {
  if (!Array.isArray(list) || kind === undefined) return false;
  for (const t of list) {
    if (!t || typeof t !== "object" || t.kind !== kind || t.where !== "table" || !t.data || typeof t.data !== "object") continue;
    if (typeof t.data.bought !== "string" || t.data.path === true || (t.heldBy !== null && t.heldBy !== undefined)) continue;
    return true;
  }
  return false;
};

/**
 * The bowl is empty: the last peanut is out of it (the table's `data.peanutsLeft`, exactly 0; a bowl nobody has
 * taken from holds no such number and is full: STATED by the bowl's builder, Dec 16, 2026).
 */
export const feltOnlySpent = (t: CapThing | null | undefined): boolean => !!t && !!t.data && typeof t.data === "object" && t.data.peanutsLeft === 0;

/** What the rule reads of a thing: the table's own row. */
export interface CapThing {
  readonly id: string;
  readonly p: readonly number[];
  readonly where: string;
  readonly heldBy?: unknown;
  readonly data?: Readonly<Record<string, unknown>> | null;
}

/** One order as it stands in the room. */
export interface StandingOrder {
  readonly uid: string;
  /** The n of `bought.<n>`: the lower, the older. */
  readonly n: number;
  /** How many things of it are in the room. */
  readonly things: number;
  /** One of its things lies on the boards. */
  readonly byFloor: boolean;
  /** It may go: the head sees none of its things, none is in a hand or with a man, none is on its way. */
  readonly mayGo: boolean;
}

const orderNumber = (uid: string): number => {
  const m = /^bought\.(\d+)$/.exec(uid);
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
};

/** The orders that stand in the room, oldest first, read from the table's list and the head (nothing is written). */
export const standingOrders = (list: readonly CapThing[] | null | undefined, head: { p: readonly number[]; q: readonly number[] } | null | undefined, viewCounts = true): StandingOrder[] => {
  const by = new Map<string, { things: number; byFloor: boolean; mayGo: boolean }>();
  if (!Array.isArray(list)) return [];
  for (const t of list) {
    if (!t || typeof t !== "object" || t.where === "away" || !t.data || typeof t.data !== "object") continue;
    const uid = t.data.bought;
    if (typeof uid !== "string" || uid.length === 0) continue;
    const row = by.get(uid) ?? { things: 0, byFloor: false, mayGo: true };
    row.things += 1;
    if (t.where === "floor") row.byFloor = true;
    const held = (t.heldBy !== null && t.heldBy !== undefined) || t.where === "hand" || t.where === "man";
    // `viewCounts` false: the head's view holds nothing back (the guard's paid order, B907 2a). A thing in a
    // hand, with a man or on its way never goes.
    if (held || t.data.path === true || (viewCounts && capSees(head, t.p))) row.mayGo = false;
    by.set(uid, row);
  }
  return [...by.entries()].map(([uid, row]) => ({ uid, n: orderNumber(uid), ...row })).sort((a, b) => a.n - b.n || (a.uid < b.uid ? -1 : 1));
};

export interface CapCall {
  /** The orders to go before the new one comes, oldest first: for `world.shop.gone`. */
  readonly go: string[];
  /** The new order may not come yet: nothing goes, and it is asked again on the next tick. */
  readonly waits: boolean;
}

/** The cap's answer and, when the order waits, whether the missing room is the floor's (src/shop/takeoff.ts). */
export interface CapCallWhy extends CapCall {
  /** Set, and true, when it waits for room by the floor: no order by the floor may go. */
  readonly floor?: boolean;
}

/**
 * What goes before an order of `things` things comes. `comesByFloor` says whether the new order would go by the
 * floor once the named ones are gone (the table's own choice of a place, asked by the engine).
 */
export const capCall = (standing: readonly StandingOrder[], things: number, comesByFloor: (gone: readonly string[]) => boolean): CapCall => {
  const { go, waits } = capCallWhy(standing, things, comesByFloor);
  return { go, waits };
};

/** `capCall`, and why it waits: the same answer, with `floor: true` when the missing room is the floor's. */
export const capCallWhy = (standing: readonly StandingOrder[], things: number, comesByFloor: (gone: readonly string[]) => boolean): CapCallWhy => {
  const left = [...standing];
  const go: string[] = [];
  const oldestGoes = (only: (o: StandingOrder) => boolean): boolean => {
    const i = left.findIndex((o) => o.mayGo && only(o));
    if (i < 0) return false;
    go.push(left[i].uid);
    left.splice(i, 1);
    return true;
  };
  const count = (): number => left.reduce((n, o) => n + o.things, 0);
  const coming = Math.max(1, Math.floor(Number.isFinite(things) ? things : 1));
  // Where the new order would go is asked only when it matters: when one more by the floor would be too many.
  const floorFull = (): boolean => left.filter((o) => o.byFloor).length + 1 > SHOP_CAP.floorOrders;
  // The fewest go (the lead's B870, 3). First the new order's own place: if it comes by the floor and the floor
  // is full, the oldest unseen order by the floor goes, and it counts for the whole cap too.
  if (floorFull() && comesByFloor(go)) {
    while (floorFull()) if (!oldestGoes((o) => o.byFloor)) return { go: [], waits: true, floor: true };
  }
  // Then the whole count: another goes only if it is still over.
  while (count() + coming > SHOP_CAP.things) if (!oldestGoes(() => true)) return { go: [], waits: true };
  // An order gone from the felt may have changed where the new one comes: by the floor, the floor must hold it.
  if (floorFull() && comesByFloor(go)) {
    while (floorFull()) if (!oldestGoes((o) => o.byFloor)) return { go: [], waits: true, floor: true };
  }
  return { go, waits: false };
};
