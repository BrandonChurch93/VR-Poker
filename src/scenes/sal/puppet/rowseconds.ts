// THE SECONDS OF A BUILT ROW THE GAME ORDERS, BY PLACE AND COUNT (the manager's M83, Dec 2, 2026; the engine's
// ninth owner). Read by system.ts only while config.game.orderedRowsWhole is true; with the key false nothing here runs.
//
// "Deal the draw" is to have one built performance for each place and each count of cards (M83: every seat,
// 1 to game.maxSwap cards). The scene's table src/scenes/sal/built/seconds.json holds one length for each
// VARIANT today (`drawn`). This reader takes a length by place and count where the table has one, in a key
// beside `drawn`:
//
//   "drawnByPlace": { "sal": { "deal the draw": { "Donnie": [s1, s2, s3], "You": [...], "Vince": [...] },
//                              "dealer draws":  { "Sal": [s1, s2, s3] } } }
//
// The place is the seat's name as the game writes it in the action's arguments ("Donnie", "You", "Vince"),
// or the man's own name where the action names no seat ("dealer draws"). The list is by count: entry 0 is
// one card. A missing key, place or entry, or a null, means "no performance for that": the reader then gives
// the variant's length from `drawn`, as before. TODAY THE SCENE'S TABLE HAS NO `drawnByPlace` (MEASURED on
// origin/agent/scene-sal 56b85fa9), so every answer is `drawn`'s and no night moves.
import builtSeconds from "../built/seconds.json";
import { drawnSeconds } from "./actions";

/** The two keys of the scene's seconds.json this reader looks at. */
export interface RowTable {
  drawn?: Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>;
  drawnByPlace?: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>>>;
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
 * The seconds of the built performance drawn for this order: by place and count where the table has one,
 * else the variant's. Null where the man has no built row for the action.
 */
export const rowSeconds = (unit: string, action: string, variant: number, args: readonly (string | number)[], self: string): number | null => {
  const { place, count } = placeAndCount(args, self);
  if (count !== null && Number.isInteger(count) && count >= 1) {
    const by = table.drawnByPlace?.[unit]?.[action]?.[place]?.[count - 1];
    if (typeof by === "number" && by > 0) return by;
  }
  if (own) return drawnSeconds(unit, action, variant);
  return table.drawn?.[unit]?.[action]?.[variant] ?? null;
};
