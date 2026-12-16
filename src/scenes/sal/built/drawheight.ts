// THE HEIGHT A DRAW CARD IS CARRIED AT IN SAL'S RIGHT HAND (the lead's word of Dec 16, 2026, 6:35 AM MT:
// "coordinate the 6 mm draw height with table_builder_twentyone, preserving grip"; B8636: "cap at draw").
// MEASURED by the table's builder and again here (hand.deal, seed 3, rough): the one draw card he deals to Donnie
// is let go with its middle 166.0 mm over the felt, level and face down. The seated player's eyes are 460 mm
// over the felt (config.seat.eyeAboveTableM), so they stand 294.0 mm behind the card's plane on that tick and
// 298.8 mm the tick before: under the 300 mm tests/table.fanaim asks of every card not turned up. The height is
// the file's own release pose for Donnie's seat (sal.action.deal-the-draw.1, step 15). The hold written for it
// stands 187.3 mm over the felt, but it is written without the card's own start, which lies 21.3 mm under the
// pick: the place the card is CARRIED at is 166.0 mm.
// MEASURED here at the world's tick: that carrying place is the TABLE's (./handsteps.ts, the draw's `holdAt`,
// sampled on every tick), not his drawn arm: his drawn right hold moves on body steps only, stands 170.5 mm over
// the felt at that let go and 50 mm beside the card. That the card is not at his fingers stands as it stood and
// is not cured here.
// THE CAP: the place a draw card is carried at stands no higher than `DRAW_CARRY_OVER_FELT_MOST_M` over the
// felt. Nothing else of the carry moves: not its ticks, not the let go, not the place over the felt it is let go
// at. His drawn arm is not touched.
import type { Vec3 } from "../../../core/world";

/**
 * TUNING. The highest a draw card is carried over the felt, metres. The seated eyes then stand 304 mm over a
 * level card's middle (tests/table.fanaim reads the plane of the drawn card itself and asks 300).
 */
export const DRAW_CARRY_OVER_FELT_MOST_M = 0.156;

/** How far a carrying place at height `y` stands over the cap, metres; 0 at or under it. */
export const drawCarryOver = (y: number, feltY: number): number => Math.max(0, y - feltY - DRAW_CARRY_OVER_FELT_MOST_M);

/**
 * A hold's place, brought straight down by what the place it carries the card at stands over the cap.
 * `carriedUpM`: how far over the hold that carrying place is (the table adds a card's own start back to a hold
 * that was written without it; 0 for a card that starts in his hand).
 */
export const capDrawHold = (p: Vec3, feltY: number, carriedUpM = 0): Vec3 => {
  const over = drawCarryOver(p[1] + carriedUpM, feltY);
  return over > 0 ? [p[0], p[1] - over, p[2]] : p;
};
