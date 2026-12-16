// THE REACH (rulings B802, 3 and B866, 3). The arm is two bones, 0.56 m in all, and the shoulders stood fixed over
// the seat: a wrist asked farther out than that (the stacks and the cards on the felt lie up to 0.815 m from the
// shoulder) had no arm to it. A player reaches that far by leaning.
//
// THE RULE, FOR ANY PLAYER: the hand is where its source says, always; it is never held back. The shoulders are a
// set offset from the head (as far from it as they are over the seat); a wrist farther from its shoulder than
// REACH.stretchM draws the shoulder toward the hand, so that no wrist is drawn farther than that from it
// (shoulderPull; src/hands/sleeve.ts, shoulderFor, is the one line that does it).
//
// THE MADE-UP PLAYER leans (src/hands/sources/scripted.ts): his head goes after the hand that is farther out
// (leanFor), REACH.leanMostM at the most, so that at the end of a reach his shoulders are where the rule above wants
// them with no pull; a hand he holds up goes with his body (rideShare), a hand on the table stays.
//
// BEHIND A FLAG. Off (as it is unless asked), nothing here does anything: the shoulders stand over the seat, the
// made-up player's head is still, and the world's state is what it was. On: `?handsReach=1` in a page's address,
// VRPOKER_HANDS_REACH=1 for a test or a probe, or REACH.on set by a test.
// No three.js: plain numbers.
import type { Vec3 } from "../core/world";

const asked = (name = "REACH", key = "handsReach"): boolean => {
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.[`VRPOKER_HANDS_${name}`] === "1") return true;
    const search = (globalThis as { location?: { search?: string } }).location?.search;
    return typeof search === "string" && new URLSearchParams(search).get(key) === "1";
  } catch {
    return false;
  }
};

export const REACH: {
  on: boolean;
  /** A second switch under `on`, off unless asked (`?handsRide=1`, VRPOKER_HANDS_RIDE=1): a hand the made-up player holds up goes with his lean. It moves the wrists in the world's state, and with them the night (its lines start, drop and move). */
  ride: boolean;
  /** Up to this far from the shoulder's place over the seat a wrist leaves the shoulder there, metres (no pose but a reach over the felt asks more: tests/hands.reach.test.ts). */
  comfortM: number;
  /** No wrist is drawn farther from its shoulder than this, metres: inside the two bones' 0.56, so the elbow keeps a bend. */
  stretchM: number;
  /** The made-up player's lean at the most, metres (ruling B866, 3). */
  leanMostM: number;
  /** The share of the way to its place that the made-up player's head goes each tick: the arm leads, the body follows. */
  headFollow: number;
  /** A hand of the made-up player rides with his lean from this far over the felt, and wholly from rideWholeM, metres. */
  rideFromM: number;
  rideWholeM: number;
} = { on: asked(), ride: asked("RIDE", "handsRide"), comfortM: 0.5, stretchM: 0.54, leanMostM: 0.35, headFollow: 0.12, rideFromM: 0.1, rideWholeM: 0.2 };

/**
 * THE BOUND AND THE SHOULDER'S OWN LEAN (rulings B1286 and B1319, 2 a). A second, smaller thing than the reach above,
 * and apart from it: the eyes do not move and the world's state holds nothing of it. Past the two bones' length
 * (armM) the shoulder nearer the reach comes toward the wrist, by leanMostM at the most; the wrist is asked no farther
 * than reachM from the shoulder so leaned (src/hands/sources/mouse.ts holds the hand to that), and the sleeve runs
 * to the leaned shoulder (src/hands/sleeve.ts, shoulderFor). The lean is a plain rule of the wrist's place: the same
 * in the source that bounds the hand and in the drawing, with nothing kept between ticks.
 * BEHIND A FLAG, OFF unless asked: `?handsBound=1` in a page's address, VRPOKER_HANDS_BOUND=1, or BOUND.on set by a
 * test. It goes on in the page when the lead says (B1319, 4).
 * OWED BEFORE IT GOES ON (the lead's B1401, 4): no man's glass moves over 0.5 mm by the player's stroke. MEASURED
 * with the flag on (real table, seed 2, the keys' two rows of the last stroke): Sal's glass moved 78.21 mm. Not a
 * row of the game while the flag is off; it becomes one, with its test, in the commit that turns the flag on.
 */
/**
 * THE BODY GOES WITH THE HEAD while a source that leans the body says so: the mouse's lean (sources/mouse.ts, LEAN)
 * sets it on each tick the head is off its place over the seat, and clears it when he has sat back. On, the drawn
 * shoulders go with the head as they do on REACH.on, so no sleeve lies across the table from a shoulder left behind.
 */
export const BODY: { withHead: boolean } = { withHead: false };
/**
 * A HAND A REAL BODY GAVE (the lead's B8402: "tracked hands AND controllers' shoulder uses the matching head at draw
 * time without leaving the flag on after leaving XR"). A hand read from a headset's joints or from a controller's
 * grip (sources/tracked.ts, trackedHand; sources/controllers.ts, controllerHand; lost ones too) is noted here by the
 * function that made it. The hands' step asks it of the tick's two hands and writes world.hands.more.bodyWithHead
 * for that tick (state.ts); the draw reads the world (built.ts, headLean), so the shoulders stand under the head the
 * headset gave. No flag of this file is set by it: on the first tick whose hands another source gives, the world
 * says so no more.
 */
const BODIED = new WeakSet<object>();
export const bodied = <T extends object>(hand: T): T => {
  BODIED.add(hand);
  return hand;
};
export const isBodied = (hand: unknown): boolean => typeof hand === "object" && hand !== null && BODIED.has(hand);
export const BOUND: { on: boolean; armM: number; leanMostM: number; reachM: number } = { on: asked("BOUND", "handsBound"), armM: 0.56, leanMostM: 0.08, reachM: 0.71 };
/**
 * THE MOUSE'S OWN BOUND, A CANDIDATE (the lead's B8712, Dec 16, 2026). The bound above is shared: it turns on the
 * stroke in reverse (a thing comes to a waiting hand) and the shoulder's lean in every drawing. This one is read by
 * the mouse's hands alone (sources/mouse.ts): the wrist is asked no farther than armM + leanMostM from the shoulder
 * where it is now (over the seat, gone with the head on the player's own E lean); a thing that lies farther is not
 * reached for and does not come to the hand: he leans (E). The eyes are not moved by it, and no hand a headset, a
 * controller or the made-up player gives reads it. OFF unless asked: `?mouseBound=1`, VRPOKER_HANDS_MOUSE_BOUND=1,
 * or MOUSE_BOUND.on set by a test. With BOUND.on the shared bound's rules stand as they are.
 */
export const MOUSE_BOUND: { on: boolean; armM: number; leanMostM: number } = { on: asked("MOUSE_BOUND", "mouseBound"), armM: 0.56, leanMostM: 0.08 };
/**
 * THE STROKE IN REVERSE (the lead's B1347, 1). A stack, a card or the keys of the player's own that lies past the
 * leaned reach is not taken by a hand going out to it: the hand goes to its waiting place inside the bound and the
 * thing comes to it in the stroke's ticks. The hands' system gives the hold from that far (src/hands/system.ts) only
 * with the bound's flag on, only to a source that names the thing, and only for these kinds.
 */
export const STROKE_BACK = { ticks: 4, kinds: ["stack", "card", "keys"] as readonly string[] };
/** How far and which way the shoulder at `seat` (its place over the seat) leans for a wrist at `p`. Off the flag: nothing. */
export const boundLean = (seat: Vec3, p: Vec3): Vec3 => {
  if (!BOUND.on) return [0, 0, 0];
  const v: Vec3 = [p[0] - seat[0], p[1] - seat[1], p[2] - seat[2]];
  const d = Math.hypot(v[0], v[1], v[2]);
  if (!(d > BOUND.armM) || !Number.isFinite(d)) return [0, 0, 0];
  const by = Math.min(BOUND.leanMostM, d - BOUND.armM) / d;
  return [v[0] * by, v[1] * by, v[2] * by];
};

/**
 * How far and which way the made-up player leans for a wrist at `p`, his shoulder's place over the seat being `seat`:
 * nothing up to REACH.comfortM; past it, along the line to the wrist, by what leaves the wrist stretchFor(d) from the
 * shoulder. The knee is smooth (no step in the head's speed as the hand passes comfortM). Off the flag: nothing.
 */
export const leanFor = (seat: Vec3, p: Vec3): Vec3 => {
  if (!REACH.on) return [0, 0, 0];
  const v: Vec3 = [p[0] - seat[0], p[1] - seat[1], p[2] - seat[2]];
  const d = Math.hypot(v[0], v[1], v[2]);
  if (!(d > REACH.comfortM) || !Number.isFinite(d)) return [0, 0, 0];
  const by = (d - stretchFor(d)) / d;
  return [v[0] * by, v[1] * by, v[2] * by];
};

/** How far from the leaned shoulder a wrist stands that is `d` from the shoulder's place over the seat: d itself up to comfortM, then levelling off under stretchM. */
export const stretchFor = (d: number): number => {
  if (!REACH.on || !(d > REACH.comfortM)) return d;
  const room = REACH.stretchM - REACH.comfortM;
  return REACH.comfortM + room * (1 - Math.exp(-(d - REACH.comfortM) / room));
};

/**
 * THE ONE RULE OF THE DRAWING, for any player: how far and which way a shoulder at `at` (its place by the head) is
 * drawn toward a wrist at `p` that is farther from it than REACH.stretchM: along the line to the wrist, by what
 * leaves the wrist stretchM from it. The hand is never held back. Off the flag: nothing.
 */
export const shoulderPull = (at: Vec3, p: Vec3): Vec3 => {
  if (!REACH.on) return [0, 0, 0];
  const v: Vec3 = [p[0] - at[0], p[1] - at[1], p[2] - at[2]];
  const d = Math.hypot(v[0], v[1], v[2]);
  if (!(d > REACH.stretchM) || !Number.isFinite(d)) return [0, 0, 0];
  const by = (d - REACH.stretchM) / d;
  return [v[0] * by, v[1] * by, v[2] * by];
};

/** The share of the lean that a hand of the made-up player held `aboveFeltM` over the felt goes with it: none for a hand on or near the table, all of it for one held up (it is on the body that leans). */
export const rideShare = (aboveFeltM: number): number => {
  if (!REACH.on || !REACH.ride) return 0;
  const u = Math.max(0, Math.min(1, (aboveFeltM - REACH.rideFromM) / (REACH.rideWholeM - REACH.rideFromM)));
  return u * u * (3 - 2 * u);
};
