// THE TERMINAL CONDITION ON MONEY OWED (the lead's B9257, Dec 16, 2026: "yes to the strict owed identity in
// 35457d535d, keeping the raw discrepancy and red control. Add a terminal condition: no hidden debt may survive
// clean settlement into the next ante or an ended and settled night").
//
// A helper of tests/table.awardride.test.ts (real nights) and tests/table.owedend.test.ts (CONSTRUCTED rows, the
// controls). Nothing here is the game's or the table's: it reads what a test hands it.
//
// Money the game has spent may lie on the felt until the dealer's hand takes it (src/scenes/table/owed.ts; the
// lead's B8304: "Allow the visible payment to arrive later"). It may not lie there for ever:
//   INTO THE NEXT ANTE  on a tick the game says a hand is started, the ante is called, or the PLAYER's ante is paid,
//                       no row is owed that was spent on or before the tick the game said the hand before was ended
//                       (`hand_ended`: its settlement). A row spent after that settlement is of the new hand and
//                       is not read here; with no hand ended yet nothing is read.
//   AN ENDED NIGHT      when the run ends with the game over, no row is owed and no stack of it is on the felt.
//
// A BLOCKED PAYMENT (the lead's B9348, Dec 16, 2026: "A new hand may START with a physically outstanding collection
// only when the player is still preventing it by holding that exact committed roll, or on its witnessed
// release/return to Sal. Track separately as blocked payment; it stays locked, not spendable or giftable again.
// Preserve B9257 for all unblocked balances, no lingering after release + actual return/collection, and zero
// debt/ghost change at a night exit").
//   BLOCKED   a row is blocked on a tick only by THE ROLL OF ITS OWN SPEND: the roll the game broke for that price
//             (the table breaks it on the tick after the game's spend: `handOff`, `brokeAt` = spent + 1) and
//               "held"       the table has left it in the player's hand after a miss, and a hand of his holds it;
//               "let go"     he has let it go and it does not lie yet;
//               "returning"  it lies, stamped anew for the dealer's hand, or is in that hand's move;
//               "change"     the roll is the dealer's and its change, stamped anew, is in his hand or on its way.
//             Another roll, a roll before its miss (the dealer's first reach under way), a change that lies: not
//             blocked. Such a row at an ante is listed apart (`blockedIntoAnte`), never dropped.
//   LOCKED    while blocked, the row's stacks go down only by a take the table says for that row on that tick, to
//             what that take says is left (`owedTakes`): any other change of them is a fault (`lockedBroken`).
//   A NIGHT'S END  no spent roll that is not away, and no change still in the dealer's hand (`ghostAtNightEnd`).
//   GIVEN BACK BY THE LEAVE (the lead's B9326: "cancel/refund any unserved order exactly once"; his B9410, 5:25 PM MT
//             Dec 16, 2026: "require one matching actual refund of the exact price/order on the end-of-night event and
//             no subsequent debit/service"). A blocked row that goes with no take said is NOT a broken lock, and is
//             listed apart (`givenBack`), only where ALL of this holds; anything less is `lockedBroken` as before:
//               - the game said `player_left` with money given back on that tick or the tick before (the table reads
//                 the game's word the step after), and has said it ONCE in the night;
//               - every row that goes on that tick with no take said is a purchase, and the prices of their things
//                 (the caller's `priceOf`, the shop's own) add up to EXACTLY the dollars that event gave back;
//             and after it (`afterRefund`, a fault each): no spend to the house, no thing handed over, the player's
//             dollars never under what they were on that tick, no second `player_left`.
export type OwedRow = { n: number; kind: string; what: string; stacks: number; spent: number };
export type OwedEnd = { settledAt: number; antes: number; settlements: number; intoAnte: string[]; blockedIntoAnte: string[]; blockedTicks: Map<number, { from: number; to: number; ticks: number; how: Record<string, number> }>; lockedBroken: string[]; last: Map<number, { stacks: number; blocked: boolean; kind: string; what: string; seen: number }>; givenBack: { tick: number; n: number; what: string; stacks: number; dollars: number; of: number }[]; afterRefund: string[]; left: { tick: number; back: number; times: number } | null; refund: { tick: number; dollars: number; handed: number } | null };
/** What the read of a refund at the leave needs beyond the rows (above): the shop's price of a thing in dollars, how many things the shop has handed over, the game's dollars of the player. Left out: no row is read as given back. */
export type OwedShop = { priceOf: (what: string) => number; handed: number; dollars: number };
/** What the read needs of a thing on the table (a roll, a stack). */
export type Piece = { id: string; kind: string; where: string; heldBy?: string | null; data: Record<string, unknown> };

export const newOwedEnd = (): OwedEnd => ({ settledAt: -1, antes: 0, settlements: 0, intoAnte: [], blockedIntoAnte: [], blockedTicks: new Map(), lockedBroken: [], last: new Map(), givenBack: [], afterRefund: [], left: null, refund: null });

/** How a row spent on `spent` is blocked on this tick by the roll of its own spend, or null (above). */
export const blockedPaymentOf = (list: readonly (Piece | undefined | null)[], spent: number): string | null => {
  const broke = spent + 1;
  for (const t of list) {
    if (!t || t.kind !== "roll" || t.where === "away") continue;
    const d = t.data;
    if (d.handOff === broke && typeof d.handOffMissed === "number") return t.heldBy ? `held: his ${t.heldBy} hand holds ${t.id}` : `let go: ${t.id} does not lie yet`;
    if (d.brokeAt === broke && d.mvAgain === true && d.mvKind === "roll_in") return `returning: ${t.id} stamped anew for the dealer's hand`;
  }
  const coming = list.filter((t) => !!t && t.kind === "stack" && t.data.brokeAt === broke && t.data.mvAgain === true && t.data.mvKind === "change_out" && (t.where === "man" || t.data.path === true));
  return coming.length > 0 ? `change: ${coming.length} of its stacks stamped anew, in the dealer's hand or on their way` : null;
};

const say = (r: OwedRow) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacks} stacks spent ${r.spent}`;

/** One tick: what the game said on it, in its order, and the rows owed on it (those with stacks left). */
export const readOwedEnd = (
  s: OwedEnd,
  tick: number,
  hand: unknown,
  happenings: readonly { kind: string; seat?: string; givenBack?: number; to?: string; what?: string }[],
  rows: readonly OwedRow[],
  /** How a row is blocked on this tick (`blockedPaymentOf`), or null. Left out: no row is blocked. */
  blocked: (r: OwedRow) => string | null = () => null,
  /** The takes the table says on this tick (`owedTakes`): the row's n and what the take leaves owed of it. */
  takes: readonly { n: number; left: number }[] = [],
  /** For a refund at the leave (above). Left out: a blocked row that goes with no take said is a broken lock. */
  shop?: OwedShop,
): void => {
  const owed = rows.filter((r) => r.stacks > 0);
  // AFTER A REFUND AT THE LEAVE: no debit, no service, no second leave.
  if (s.refund && shop && tick > s.refund.tick) {
    for (const h of happenings) {
      if (h.kind === "money_spent" && h.to === "house") s.afterRefund.push(`tick ${tick}: a spend to the house (${String(h.what)}) after the refund of ${s.refund.tick}`);
      if (h.kind === "player_left") s.afterRefund.push(`tick ${tick}: player_left said again after the refund of ${s.refund.tick}`);
    }
    if (shop.handed > s.refund.handed) { s.afterRefund.push(`tick ${tick}: a thing handed over after the refund of ${s.refund.tick} (${s.refund.handed} to ${shop.handed})`); s.refund.handed = shop.handed; }
    if (shop.dollars < s.refund.dollars) { s.afterRefund.push(`tick ${tick}: the player's dollars ${shop.dollars}, under the ${s.refund.dollars} of the refund's tick ${s.refund.tick}`); s.refund.dollars = shop.dollars; }
  }
  for (const h of happenings) if (h.kind === "player_left") s.left = { tick, back: Number(h.givenBack ?? 0), times: (s.left?.times ?? 0) + 1 };
  // The rows that go on this tick with no take said for them, and whether the leave's refund is exactly theirs.
  const gone = [...s.last].filter(([n]) => !rows.some((r) => r.n === n && r.stacks > 0) && !takes.some((x) => x.n === n)).filter(([, was]) => was.stacks > 0 && was.seen >= tick - 1);
  const refunded = !!shop && !!s.left && s.left.times === 1 && s.left.back > 0 && tick - s.left.tick <= 1 && gone.length > 0 && gone.every(([, was]) => was.kind === "purchase") && gone.reduce((sum, [, was]) => sum + shop.priceOf(was.what), 0) === s.left.back;
  if (refunded && shop && s.left) {
    for (const [n, was] of gone) if (was.blocked) { s.givenBack.push({ tick, n, what: was.what, stacks: was.stacks, dollars: shop.priceOf(was.what), of: s.left.back }); s.last.set(n, { ...was, blocked: false }); }
    if (!s.refund) s.refund = { tick, dollars: shop.dollars, handed: shop.handed };
  }
  const how = new Map(owed.map((r) => [r.n, blocked(r)] as const));
  // LOCKED: a row blocked on the tick before, and its stacks now: fewer only by this tick's takes of it.
  for (const r of rows) {
    const was = s.last.get(r.n);
    const took = takes.filter((x) => x.n === r.n);
    const want = took.length > 0 ? Math.min(was?.stacks ?? Infinity, ...took.map((x) => x.left)) : was?.stacks;
    if (was && was.blocked && r.stacks !== want) s.lockedBroken.push(`tick ${tick}: ${say(r)}, ${was.stacks} the tick before while blocked, ${took.length > 0 ? `the take said for it leaves ${took.map((x) => x.left).join(", ")}` : "no take said for it"}`);
    s.last.set(r.n, { stacks: r.stacks, blocked: r.stacks > 0 && !!how.get(r.n), kind: r.kind, what: r.what, seen: tick });
  }
  for (const [n, was] of s.last) if (was.blocked && !rows.some((r) => r.n === n)) { s.lockedBroken.push(`tick ${tick}: row ${n} gone from the rows while blocked, ${was.stacks} stacks the tick before`); s.last.delete(n); }
  for (const r of owed) {
    const by = how.get(r.n);
    if (!by) continue;
    const key = by.split(":")[0]!;
    const b = s.blockedTicks.get(r.n) ?? { from: tick, to: tick, ticks: 0, how: {} };
    b.to = tick;
    b.ticks++;
    b.how[key] = (b.how[key] ?? 0) + 1;
    s.blockedTicks.set(r.n, b);
  }
  for (const h of happenings) {
    if (h.kind === "hand_started" || h.kind === "ante_called" || (h.kind === "ante_paid" && h.seat === "You")) {
      s.antes++;
      const old = s.settledAt < 0 ? [] : owed.filter((r) => r.spent <= s.settledAt);
      const free = old.filter((r) => !how.get(r.n));
      const held = old.filter((r) => !!how.get(r.n));
      if (free.length > 0) s.intoAnte.push(`tick ${tick} "${h.kind}", hand ${String(hand)}, the hand before ended on ${s.settledAt}: ${free.map(say).join("; ")}`);
      if (held.length > 0) s.blockedIntoAnte.push(`tick ${tick} "${h.kind}", hand ${String(hand)}, the hand before ended on ${s.settledAt}: ${held.map((r) => `${say(r)}, BLOCKED ${how.get(r.n)}`).join("; ")}`);
    }
    if (h.kind === "hand_ended") {
      s.settledAt = tick;
      s.settlements++;
    }
  }
};

/** What is still owed when the run ends: asked only of a night that is over. */
export const owedAtNightEnd = (over: boolean, rows: readonly OwedRow[], stacksOwed: number): string[] =>
  over ? [...rows.filter((r) => r.stacks > 0).map(say), ...(stacksOwed > 0 ? [`${stacksOwed} stacks owed on the felt`] : [])] : [];

/** A spent roll that is not away, and change still in the dealer's hand, when the run ends: asked only of a night that is over (B9348). */
export const ghostAtNightEnd = (over: boolean, list: readonly (Piece | undefined | null)[]): string[] =>
  !over
    ? []
    : list.flatMap((t) => {
        if (!t || t.where === "away") return [];
        if (t.kind === "roll" && t.data.spot === "gone") return [`${t.id}: a spent roll, where ${t.where}, held by ${String(t.heldBy ?? null)}`];
        if (t.kind === "stack" && t.where === "man" && t.data.mvKind === "change_out") return [`${t.id}: change in the dealer's hand`];
        return [];
      });
