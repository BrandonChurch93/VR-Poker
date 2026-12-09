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

/**
 * The askings left out of a draw, checking themselves (the lead's B3926). His right arm is asked clear of the
 * standing things, then of those and each thing on a way in turn (man.ts, the clear of his right arm). An asking
 * whose added things stand in none of the poses the asking before measured clear walks the same poses and gives
 * the same six numbers, and is left out. With `on` set, each asking left out is made all the same and its six
 * numbers compared with the ones kept. Only a test sets `on` (tests/scene.sal.draw-cost); in the game it stays
 * false and nothing here is written.
 */
export const askCheck = {
  /** Set by a test alone. */
  on: false,
  /** Askings with one more thing on a way made while `on`. */
  made: 0,
  /** Askings with one more thing on a way left out while `on`. */
  leftOut: 0,
  /** Of those left out, the ones whose six numbers, made all the same, were not the six kept. */
  differ: 0,
  /** The first such asking: the thing it added and the two sixes. */
  first: "",
};
