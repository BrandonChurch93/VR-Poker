// A PIECE OF MONEY IS NOT THE PLAYER'S HAND'S WHERE IT IS NOT DRAWN (the lead's B10123, Dec 17, 2026: "prevent early
// pickup/contact using the same hand-steps position the renderer shows. Economy, owners, ID and tick unaltered").
//
// The world lays a stack of a man's move to rest long before that man's hand is drawn letting it go (money.ts, the
// world's own way; onmove.ts draws it on the hand's steps: it stands, rides, goes). Until this the hands unit was
// given every free thing at the world's place (src/hands/table-port.ts, grabbableBy), so the player's hand found a
// stack where none was drawn. MEASURED before (tests/table.award-early-pickup A, a545ef52b4, seed 7, the pot pushed
// to the player on tick 9500): the mouse on his pile, down at +33; his hand held stack.You.8 from +55 while it was
// drawn riding under the dealer's hand in the pot, 423.7 mm away (the dealer's let go: +64).
//
// Now such a piece is not yet there for a hand: asked of the port's list only. No place, way, tick, owner, count or
// id is read to change or written; it is not made takable where it is drawn (under the dealer's hand it is his).
import type { Thing, World } from "../../core/world";
import { drawnOnMove } from "./onmove";
import { hyp3 } from "./hyp";

/** Is `t` a stack or roll on a man's move that is drawn, on this tick, somewhere the world does not have it (or not drawn at all)? */
export const notYetThere = (world: Readonly<World>, t: Thing): boolean => {
  if ((t.kind !== "stack" && t.kind !== "roll") || t.heldBy !== null || typeof t.data?.mvSeat !== "string") return false;
  const d = drawnOnMove(world, t, world.tick);
  if (!d) return false;
  return d.hidden || hyp3(d.p[0] - t.p[0], d.p[1] - t.p[1], d.p[2] - t.p[2]) > 1e-6;
};
