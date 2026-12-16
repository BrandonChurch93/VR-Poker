// VINCE'S RIGHT HAND INTO HIS JACKET AT HIS TOP UP (A12.04, "Out of money": "Don't ask.", "from inside the
// jacket"; the lead's B8310, B8368 and B8391, Dec 16, 2026: "a small local, seek-safe transform and a release into
// the existing carry, not a new body build", "one seekable right-hand move, preserving the left fan", "scoped to
// the real refill only").
//
// The clip's file (vince.action.top-up-his-money.1) stands his right hand BEFORE the jacket on steps 6 to 10.
// MEASURED on its touch step (9), seed 1987, rough and film, from the player's eyes: the middle of his palm 7 mm
// before the jacket's first face, 0 of the 20 stacks under it with the jacket before them.
//
// This file is a table and a closed form of the clip and the step: how far his right wrist's road is moved on a
// step, in his body's own frame (x to his left, y up, z to his front), metres. The top up's road (reach.ts,
// `handsOfFile`) adds it to the file's wrist; the arm is solved to the road and the money's hold is read off the
// same road, so the wad goes where the hand goes. It reads no world, keeps nothing, and is the same for a tick
// asked first or asked again. It turns no bone itself: only his right arm is solved (the reach's own
// `upper_arm_R`, `forearm_R`, `hand_R`); his left arm and the fan are the clip's.
//
// The way in is the reach's own (its solve is eased in over `REACH.easeSteps` steps before the touch, a quarter
// of the road a step), so the offset is whole on every step to the touch. After the touch it is let go by `out`,
// a share a step, into the road the top up's carry had.
//
// It is of the game's own top up alone. It does not read or answer `hands.jacket.vince` (the player's touch of
// his jacket is the lead's, C14.07).
export interface JacketReachRow {
  /** The step the money comes into his hand (reach.ts, TOP_UP_STEPS). */
  touch: number;
  /** The wrist's offset while the hand is in, his body's frame (x his left, y up, z his front), metres. */
  inM: readonly [number, number, number];
  /** The share of the offset kept on the steps after the touch, the first after it first; 0 after the last. */
  out: readonly number[];
}

export const JACKET_REACH: Readonly<Record<string, JacketReachRow>> = {
  // MEASURED with this row (the same seed and step): the palm's middle and every stack's point behind the
  // jacket's first face from the eyes (tests/men.storyjacket.test.ts says how far).
  "vince.action.top-up-his-money.1": { touch: 9, inM: [0, 0.03, -0.03], out: [0.75, 0.5, 0.25] },
};

/** The share of the offset on a step of a clip: 1 to the touch, `out` after it, 0 beyond; 0 for a clip with no row. */
export const jacketReachShare = (clip: string, step: number): number => {
  const row = JACKET_REACH[clip];
  if (!row || !(step >= 0)) return 0;
  if (step <= row.touch) return 1;
  return row.out[step - row.touch - 1] ?? 0;
};

/** The wrist's offset on a step of a clip, his body's frame, metres; null where there is none. */
export const jacketReachAt = (clip: string, step: number): [number, number, number] | null => {
  const row = JACKET_REACH[clip];
  const share = jacketReachShare(clip, step);
  if (!row || !(share > 0)) return null;
  return [row.inM[0] * share, row.inM[1] * share, row.inM[2] * share];
};
