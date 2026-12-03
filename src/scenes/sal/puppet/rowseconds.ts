// THE SECONDS OF A BUILT ROW THE GAME ORDERS, BY PLACE AND COUNT (the manager's M83, Dec 2, 2026; the engine's
// ninth and eleventh owners). Read by system.ts only while config.game.orderedRowsWhole is true; with the key
// false nothing here runs.
//
// "Deal the draw" is to have built performances by place and count of cards (M83: every seat, 1 to game.maxSwap
// cards; way (ii) one sweep when the draw round is done). The scene's table src/scenes/sal/built/seconds.json
// holds one length for each VARIANT today (`drawn`). This reader checks, in order:
//
// 1. `drawPieces[unit]` (way (ii) one sweep, when draw-round context is given):
//      "drawPieces": { "sal": { "takeUp": s, "putDown": s,
//        "cardByPlace": { "Donnie": s, "You": s, "Vince": s, "Sal": s },
//        "sweepByPlace": { "Donnie": s, "You": s, "Vince": s, "Sal": s } } }
//    - First draw row with >= 1 card in the hand pays `takeUp` + `count * cardByPlace[place]`.
//    - Later draw rows pay `count * cardByPlace[place]`.
//    - The last draw row of the round (Sal's row, or the last in-hand seat if Sal folded) also pays `putDown`
//      + `sweepByPlace[p]` for each place `p` that drew >= 1 card this hand (Sal too), including when Sal
//      draws 0 cards after an earlier seat drew.
//    - A 0-card row that is neither last in the round nor after any card dealt returns null (engine's own seconds).
// 2. `drawnByPlace[unit][action][place][count - 1]` (fixed per-place, per-count lengths):
//      "drawnByPlace": { "sal": { "deal the draw": { "Donnie": [s1, s2, s3], "You": [...], "Vince": [...] },
//                                 "dealer draws":  { "Sal": [s1, s2, s3] } } }
// 3. `drawn[unit][action][variant]` (the variant's length, as before).
//
// TODAY THE SCENE'S TABLE HAS NEITHER `drawPieces` NOR `drawnByPlace`, so every answer is `drawn`'s and no night moves.
import type { SeatName, TableView } from "../../../game/events";
import builtSeconds from "../built/seconds.json";
import { drawnSeconds } from "./actions";

/** Piece lengths in seconds for M83 way (ii) one sweep. */
export interface DrawPieces {
  takeUp: number;
  putDown: number;
  cardByPlace: Readonly<Record<string, number>>;
  sweepByPlace: Readonly<Record<string, number>>;
}

/** Where a draw row stands in the hand's draw round, derived purely from `world.game.view`. */
export interface DrawRoundContext {
  /** True when an earlier seat in draw order already drew >= 1 card this hand (deck is already up). */
  deckUp: boolean;
  /** Places that drew >= 1 card this hand up through this row, in draw order. */
  drawnPlaces: readonly string[];
  /** True when this row is the last draw row of the round (Sal's row, or the last in-hand seat if Sal folded). */
  lastInRound: boolean;
}

/** The keys of the scene's seconds.json this reader looks at. */
export interface RowTable {
  drawn?: Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>;
  drawnByPlace?: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>>>;
  drawPieces?: Readonly<Record<string, DrawPieces>>;
}

let table: RowTable = builtSeconds as RowTable;
let own = true;

/**
 * FOR A TEST OR A TRIAL ALONE: another table in place of the scene's, or null to take the scene's again.
 * The game never calls it.
 */
export const useRowTable = (other: RowTable | null): void => {
  table = other ?? (builtSeconds as RowTable);
  own = other === null;
};

/** The place and the count an action's arguments name: the first seat's name (or the man himself) and the first number. */
export const placeAndCount = (args: readonly (string | number)[], self: string): { place: string; count: number | null } => {
  const seat = args.find((a): a is string => typeof a === "string");
  const n = args.find((a): a is number => typeof a === "number");
  return { place: seat ?? self, count: n === undefined ? null : n };
};

/**
 * Derive where a draw row for `place` with `count` cards stands in this hand's draw round, purely from
 * `world.game.view` (`order`, `inHand`, `swapped`). Works even when a draw order was queued behind an earlier row.
 */
export const drawRoundOf = (view: TableView | null, place: string, count: number | null): DrawRoundContext | undefined => {
  if (!view) return undefined;
  const idx = view.order.indexOf(place as SeatName);
  if (idx < 0) return undefined;
  const earlier: string[] = [];
  for (let i = 0; i < idx; i++) {
    const seat = view.order[i];
    if ((view.seats[seat]?.swapped ?? 0) > 0) earlier.push(seat);
  }
  const deckUp = earlier.length > 0;
  const drawnPlaces = count !== null && Number.isInteger(count) && count >= 1 ? [...earlier, place] : earlier;
  const inDraw = view.order.filter((seat) => view.seats[seat]?.inHand || view.seats[seat]?.swapped !== null);
  const lastInRound = inDraw.length > 0 && inDraw[inDraw.length - 1] === place;
  return { deckUp, drawnPlaces, lastInRound };
};

const pos = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/**
 * Compute one draw row's seconds from M83 way (ii) piece lengths.
 * Returns a positive number when built pieces cover the row, `null` for a 0-card row with no put-down/sweep,
 * or `undefined` when pieces are incomplete so the caller falls back to `drawnByPlace` / `drawn`.
 */
export const drawPiecesSeconds = (pieces: DrawPieces, place: string, count: number | null, draw: DrawRoundContext): number | null | undefined => {
  if (count === null || !Number.isInteger(count) || count < 0) return undefined;
  if (count === 0) {
    if (!draw.lastInRound || !draw.deckUp || draw.drawnPlaces.length === 0) return null;
    if (!pos(pieces.putDown)) return undefined;
    let total = pieces.putDown;
    for (const p of draw.drawnPlaces) {
      const sw = pieces.sweepByPlace[p];
      if (!pos(sw)) return undefined;
      total += sw;
    }
    return total;
  }
  const card = pieces.cardByPlace[place];
  if (!pos(card)) return undefined;
  if (!draw.deckUp && !pos(pieces.takeUp)) return undefined;
  let total = (draw.deckUp ? 0 : pieces.takeUp) + count * card;
  if (draw.lastInRound) {
    if (!pos(pieces.putDown)) return undefined;
    total += pieces.putDown;
    const places = draw.drawnPlaces.includes(place) ? draw.drawnPlaces : [...draw.drawnPlaces, place];
    for (const p of places) {
      const sw = pieces.sweepByPlace[p];
      if (!pos(sw)) return undefined;
      total += sw;
    }
  }
  return total;
};

/**
 * The seconds of the built performance drawn for this order: from `drawPieces` (way (ii)) when present with
 * draw-round context, else `drawnByPlace` by place and count, else the variant's `drawn`. Null where the man
 * has no built row for the action.
 */
export const rowSeconds = (
  unit: string,
  action: string,
  variant: number,
  args: readonly (string | number)[],
  self: string,
  draw?: DrawRoundContext,
): number | null => {
  const { place, count } = placeAndCount(args, self);
  if ((action === "deal the draw" || action === "dealer draws") && draw) {
    const pieces = table.drawPieces?.[unit];
    if (pieces) {
      const byPieces = drawPiecesSeconds(pieces, place, count, draw);
      if (byPieces !== undefined) return byPieces;
    }
  }
  if (count !== null && Number.isInteger(count) && count >= 1) {
    const by = table.drawnByPlace?.[unit]?.[action]?.[place]?.[count - 1];
    if (pos(by)) return by;
  }
  if (own) return drawnSeconds(unit, action, variant);
  return table.drawn?.[unit]?.[action]?.[variant] ?? null;
};
