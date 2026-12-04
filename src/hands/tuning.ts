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
