import { triple } from "../B16962/triple";

// B16962 path 1: the call was after the ball and before the old
// quarters press. Queue both in the same turn. At the next payout the
// original pair ($20 and $30) plus the repeat ($40) cost exactly $90.
export const turn22 = (end = 31000) => triple(1, end, {
  quartersAfterBall: 1,
  postPot: [[700, "firecrackers"], [730, "bottle_rocket"], [760, "extinguisher"]],
});
