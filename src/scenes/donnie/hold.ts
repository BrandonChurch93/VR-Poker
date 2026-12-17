// HIS SIP IS KEPT PAST HIS SWAP OF CARDS (the lead's B10512 and B10652, Dec 17, 2026; a private proposal).
// After an ask for cards whose clock ran whole, his rest's first steps are his swap's (./built/played.ts, `SWAP`;
// src/scenes/men/drawn.ts, `Book.thenOf`): his right hand is at his cards. A sip begun there cut the swap, and its
// grab came late and through the glass. The pick is kept, the same sip with the same draw, and begins on the first
// step past the swap's time: nothing of the game waits for it, and anything of the game ends it unbegun.
//
// THE TIME IS OWED BY HIS SLICE, NOT BY WHAT IS DRAWN. `OWED` is his book as the file gives it, taken once when
// this file is read: a drawer that shows no swap (a test that takes `thenOf` off `BOOK`) leaves the night as it
// is, tick for tick.
import type { ManState } from "../../core/world";
import { drawnAt, type Book } from "../men/drawn";
import { BOOK, FILE_NAMES, SWAP } from "./built/played";

const OWED: Book = { ...BOOK };
/**
 * The puppet steps a kept sip waits at the most: the swap is drawn 28, and his least wait between two businesses
 * is 150 ticks. 0: nothing is kept and no sip is refused, the game as it was before B10512 (a test's control
 * writes it and puts it back; nothing of the game writes it).
 */
export const SIP_HOLD: { steps: number } = { steps: 30 };
/** True on the ticks of his rest that are his swap's after his ask, drawn or not. */
export const swapOwedAt = (s: Readonly<ManState>, T: number, k: number): boolean => drawnAt(OWED, s, T, k, FILE_NAMES).name === SWAP;
/** His sip may not begin on step T (the puppet's `businessMayBegin`). */
export const sipWaits = (action: string, s: Readonly<ManState>, T: number, k: number): boolean => SIP_HOLD.steps > 0 && action === "sip" && swapOwedAt(s, T, k);
/** The last tick a sip refused on step T is kept to; null: not kept (the puppet's `businessHeldUntil`). */
export const sipHeldUntil = (action: string, s: Readonly<ManState>, T: number, k: number): number | null => (sipWaits(action, s, T, k) ? T + SIP_HOLD.steps * k : null);
