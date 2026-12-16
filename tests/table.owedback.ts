// What tests/table.owedback.test.ts and tests/table.owedback-played.test.ts both read of the felt and the ledger
// (the lead's B9280, Dec 16, 2026). No test of its own.
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { moneyOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { owedBackOf } from "../src/scenes/table/owedback";

export const SV = config.game.stackValue;
/** A stack the dealer took for a house price that is out of the game. */
export const isGonePrice = (t: Thing): boolean => t.kind === "stack" && t.data.owedKind === "purchase" && t.data.spot === "gone";
/**
 * The player's money that lies drawn on the table (stacks and rolls, in stacks' worth); the stacks of a refund on
 * their way back that have not landed; and `due`: collected stacks the game has given back that are still in the
 * dealer's hold or on their way to it (owedBackOf: the table has not sent them back yet).
 */
export const feltOf = (w: World) => {
  const pile = moneyOf(w.things, "You");
  const lying = pile.filter((t) => t.where === "table" && !drawnOnMove(w, t, w.tick)?.hidden && (typeof t.data.owedBack !== "number" || t.data.path !== true));
  const onWay = pile.filter((t) => typeof t.data.owedBack === "number" && !lying.includes(t));
  return { lying: worthOf(lying), onWay: worthOf(onWay), due: owedBackOf(w).length };
};
export const houseOf = (w: World): number => {
  const v = w.game.view!;
  return (v.totalDollars - Object.values(v.seats).reduce((s, seat) => s + seat.dollars, 0) - v.potDollars) / SV;
};
