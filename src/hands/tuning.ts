// The hands' own numbers that the config does not hold: one marked place (as src/game/gaps.ts is for
// the game). Each says where it comes from. The lead may move any of them into config/showcase.json.
export const handsTuning = {
  /** A pinch closes on a thing at this much and lets go below the second (the gap keeps a tremble from dropping it). */
  grabPinch: 0.7,
  releasePinch: 0.4,
  /** A fist: the mean curl of the last three fingers. */
  grabFist: 0.7,
  releaseFist: 0.45,
  /** How far beyond a thing's surface the grip point may be and still take it, metres. */
  grabReachM: 0.042,
  /** A hand that closed this long ago may still take a thing it now reaches, seconds. */
  closeWindowSeconds: 0.25,
  /** The fastest the clay hand catches up with the real one after it was held back, metres a second. */
  catchUpMetresPerSecond: 3,
  /** A knock: the real hand meets the felt at least this fast, and not again inside the second number. */
  knockMetresPerSecond: 0.3,
  knockAgainSeconds: 0.3,
  /**
   * An open hand that strikes the felt is the player's knock only on bare felt: no thing it could take within the
   * grab reach and this much more of its palm or fingertips (a hand reaching for his chips or his cards is not a
   * check), metres. And only if it has not closed or taken a thing this long after the strike, seconds: the move
   * goes out that much late. A fist's knock goes out on the strike. (Ruling B360; both measured over the grid of
   * pipeline/look/bench/hands_tools/knock_grid.ts.)
   */
  tapClearM: 0.02,
  tapWaitSeconds: 0.25,
  /**
   * A closed hand carried sideways over the table faster than this takes no whole-hand thing it was not told to take
   * by name: a fist made before the reach and carried past the player's glass is on its way somewhere, not a hand on
   * the glass. Measured over the same grid: a carried fist took the glass at 0.79, 0.86 and 1.03 m/s; every take on
   * purpose (936 of them) was made at 0 m/s sideways. (Ruling B360, 2 ii.)
   */
  carryMetresPerSecond: 0.4,
  /** The watch shows when the back of the left wrist faces the eyes this squarely (cosine) and within this distance. */
  watchFacing: 0.85,
  watchWithinM: 0.6,
  /** The watch's own button, in the left wrist's frame, and how near a fingertip must be. (The help's two items: src/hands/watch.ts, from src/ui/help.ts.) */
  watchButton: [0, 0.022, 0.035] as [number, number, number],
  watchTouchM: 0.022,
  /** A free hand this near a card of the held fan is still choosing cards: the draw is not counted yet. */
  fanReachM: 0.2,
  /** And so is a free hand that is coming toward the held fan at least this fast, metres a second. */
  fanApproachMetresPerSecond: 0.15,
  /** kit/02-SUBJECT.md, Help: "two things to press and hold for a second". */
  watchHoldSeconds: 1,
  /** Minimum gap between consecutive watch.help button taps, seconds (prevents fingertip tremble floods). */
  watchTapAgainSeconds: 0.25,
  /** The fan faces a man when its faces point at his eyes this squarely (cosine). */
  facesMen: 0.5,
  /** A thing counts as laid down, not thrown, below this speed of the real hand, metres a second. */
  putDownMetresPerSecond: 0.35,
} as const;
