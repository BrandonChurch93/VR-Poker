// THE SQUARE OF HIS CHEST UNDER A PLAN OF HIS HAND'S (the slide back, the roll break): one place for the two
// numbers his drawer (./man.ts) and the sum of where his head is drawn (./headdrawn.ts) both need, so the head
// the hands and the table read stands where the head is drawn.
//
// A look of his that has his chest turned AWAY from the arm that is out takes the reaching shoulder back from
// the money (MEASURED: roll break seed 5, 9 to 17 degrees, the shoulder about 100 mm back; slide back seed 1,
// 10.9 degrees at the touch, the shoulder 69 mm back, the hold 35.5 to 40.4 mm short of the stacks). The plan's
// own share of that turn is taken off; a turn toward the arm stands. Pure: the plan, the tick, the man's row.
import { rollBreakSquareAt, type RollBreak } from "./rollbreak";
import { slideBackShare, type SlideBack, type SlidingMan } from "./slideback";

/** How much of a turn of his chest away from the arm that is out is taken off, 0 to 1, and that arm. */
export interface ChestSquare {
  square: number;
  side: "L" | "R";
}

export const NO_CHEST_SQUARE: Readonly<ChestSquare> = { square: 0, side: "R" };

/**
 * The square on a tick: the slide back's plan before the roll break's (the drawer, ./man.ts, reads them in that
 * order and runs one plan at the most), each by its own share (./slideback.ts `slideBackShare`,
 * ./rollbreak.ts `rollBreakSquareAt`). None with neither plan or with no share.
 */
export const chestSquareAt = (slid: Readonly<SlideBack> | null, broke: Readonly<RollBreak> | null, tick: number, man?: Readonly<SlidingMan> | null): Readonly<ChestSquare> => {
  const square = slid ? slideBackShare(slid, tick, man) : broke ? rollBreakSquareAt(broke, tick, man) : 0;
  const side = slid ? slid.side : broke ? broke.side : "R";
  return square > 0 ? { square, side } : NO_CHEST_SQUARE;
};

/** The turn of his shoulders, radians, with the square laid on it: a turn away from `side` times (1 - square); a turn toward it as it is. */
export const squaredYawOf = (yaw: number, sq: Readonly<ChestSquare>): number =>
  sq.square > 0 && (sq.side === "R" ? yaw < 0 : yaw > 0) ? yaw * (1 - sq.square) : yaw;
