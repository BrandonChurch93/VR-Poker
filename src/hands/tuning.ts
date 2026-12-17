// The hands' own numbers that the config does not hold: one marked place (as src/game/gaps.ts is for
// the game). Each says where it comes from. The lead may move any of them into config/showcase.json.
import { WATCH_SEAT } from "./watch-seat";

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
  /** Cross a tracking gap at the speed of an ordinary reach, not as a throw. */
  recoveryMetresPerSecond: 2.2,
  /** A knock: the real hand meets the felt at least this fast, and not again inside the second number. */
  knockMetresPerSecond: 0.3,
  knockAgainSeconds: 0.3,
  /**
   * The knock that is the player's move (ruling B376). A strike on bare felt or rail is his knock when the tracked
   * hand has come back up `tapLiftM` above the surface it struck within `tapLiftSeconds`, and between the strike and
   * that tick has taken nothing, closed from open on nothing, touched none of his cards and slid none. The move goes
   * out on the tick of the lift. A fingertip touches a card when its middle is over the card and it is no more than
   * `tapTouchM` above the felt (above the hand's lowest point, when the tracked hand has sunk into the felt); a card
   * has been slid when it lies `tapSlidM` from where it lay. A fist's folded fingers are not counted as on a card.
   * A hand that strikes and stays down, open or a fist, sends none.
   */
  tapLiftM: 0.02,
  tapLiftSeconds: 0.5,
  tapTouchM: 0.004,
  tapSlidM: 0.002,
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
  /**
   * The watch's own button with the sleeve straight, in the left wrist's frame, and how near a fingertip must be. It
   * is the middle of the watch's top at its one named place (watch-seat.ts, WATCH_SEAT), no number of its own; what a
   * fingertip presses on a frame is watchButton(wrist) of watch-seat.ts, which follows the seat as the wrist bends.
   * (The help's two items: src/hands/watch.ts, from src/ui/help.ts.)
   */
  watchButton: [WATCH_SEAT.atM[0], WATCH_SEAT.atM[1] + WATCH_SEAT.topAboveSeatMm / 1000, WATCH_SEAT.atM[2]] as [number, number, number],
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
