/**
 * The pose kept for a draw, checking itself (the lead's B3926). A draw's mixes ask the same pose more than once;
 * the first posing is kept for that draw and copied back (man.ts, `posed`). With `on` set, each copy-back is
 * followed by the pose made again with its guards, and the two trees are compared number for number (his
 * bones' place, turn and size and both matrices of every object under his root). Only a test sets `on`
 * (tests/scene.sal.draw-cost); in the game it stays false and nothing here is written.
 */
export const posedCheck = {
  /** Set by a test alone. */
  on: false,
  /** Poses copied back while `on`. */
  copied: 0,
  /** Of those, the ones whose pose made again was not the copy, number for number. */
  differ: 0,
  /** The first such pose: its name, step and kind, with the count of numbers that differ. */
  first: "",
};
