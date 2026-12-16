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
export type OwedRow = { n: number; kind: string; what: string; stacks: number; spent: number };
export type OwedEnd = { settledAt: number; antes: number; settlements: number; intoAnte: string[] };

export const newOwedEnd = (): OwedEnd => ({ settledAt: -1, antes: 0, settlements: 0, intoAnte: [] });

const say = (r: OwedRow) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacks} stacks spent ${r.spent}`;

/** One tick: what the game said on it, in its order, and the rows owed on it (those with stacks left). */
export const readOwedEnd = (s: OwedEnd, tick: number, hand: unknown, happenings: readonly { kind: string; seat?: string }[], rows: readonly OwedRow[]): void => {
  const owed = rows.filter((r) => r.stacks > 0);
  for (const h of happenings) {
    if (h.kind === "hand_started" || h.kind === "ante_called" || (h.kind === "ante_paid" && h.seat === "You")) {
      s.antes++;
      const old = s.settledAt < 0 ? [] : owed.filter((r) => r.spent <= s.settledAt);
      if (old.length > 0) s.intoAnte.push(`tick ${tick} "${h.kind}", hand ${String(hand)}, the hand before ended on ${s.settledAt}: ${old.map(say).join("; ")}`);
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
