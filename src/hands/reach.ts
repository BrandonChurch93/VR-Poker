// THE REACH (rulings B802, 3 and B866, 3). The arm is two bones, 0.56 m in all, and the shoulders stood fixed over
// the seat: a wrist asked farther out than that (the stacks and the cards on the felt lie up to 0.815 m from the
// shoulder) had no arm to it. A player reaches that far by leaning.
//
// THE RULE, FOR ANY PLAYER: the hand is where its source says, always; it is never held back. Past REACH.comfortM
// from the shoulder's place over the seat, the shoulder is drawn toward the hand, so that the wrist is never drawn
// farther than REACH.stretchM from it (shoulderShift; src/hands/sleeve.ts, shoulderFor, is the one line that does it).
// For a real player that is all: the hand is at the controller, and the shoulder goes to it.
//
// THE MADE-UP PLAYER leans with it (src/hands/sources/scripted.ts): his head follows the shoulder of the hand that
// reaches, so that shoulder is the set offset from his head that it is over the seat, and the lean is REACH.leanMostM
// at the most.
//
// BEHIND A FLAG. Off (as it is unless asked), nothing here does anything: the shoulders stand over the seat, the
// made-up player's head is still, and the world's state is what it was. On: `?handsReach=1` in a page's address,
// VRPOKER_HANDS_REACH=1 for a test or a probe, or REACH.on set by a test.
// No three.js: plain numbers.
import type { Vec3 } from "../core/world";

const asked = (): boolean => {
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.VRPOKER_HANDS_REACH === "1") return true;
    const search = (globalThis as { location?: { search?: string } }).location?.search;
    return typeof search === "string" && new URLSearchParams(search).get("handsReach") === "1";
  } catch {
    return false;
  }
};

export const REACH: {
  on: boolean;
  /** Up to this far from the shoulder's place over the seat a wrist leaves the shoulder there, metres (no pose but a reach over the felt asks more: tests/hands.reach.test.ts). */
  comfortM: number;
  /** No wrist is drawn farther from its shoulder than this, metres: inside the two bones' 0.56, so the elbow keeps a bend. */
  stretchM: number;
  /** The made-up player's lean at the most, metres (ruling B866, 3). */
  leanMostM: number;
  /** The share of the way to its place that the made-up player's head goes each tick: the arm leads, the body follows. */
  headFollow: number;
} = { on: asked(), comfortM: 0.5, stretchM: 0.54, leanMostM: 0.35, headFollow: 0.12 };

/**
 * How far and which way the shoulder is drawn from its place `seat` toward a wrist at `p`: nothing up to
 * REACH.comfortM; past it, along the line to the wrist, by what leaves the wrist stretchFor(d) from the shoulder. The
 * knee is smooth (no step in the shoulder's speed as the hand passes comfortM). Off the flag: nothing.
 */
export const shoulderShift = (seat: Vec3, p: Vec3): Vec3 => {
  if (!REACH.on) return [0, 0, 0];
  const v: Vec3 = [p[0] - seat[0], p[1] - seat[1], p[2] - seat[2]];
  const d = Math.hypot(v[0], v[1], v[2]);
  if (!(d > REACH.comfortM) || !Number.isFinite(d)) return [0, 0, 0];
  const by = (d - stretchFor(d)) / d;
  return [v[0] * by, v[1] * by, v[2] * by];
};

/** How far from its shoulder a wrist is drawn that is `d` from the shoulder's place over the seat: d itself up to comfortM, then levelling off under stretchM. */
export const stretchFor = (d: number): number => {
  if (!REACH.on || !(d > REACH.comfortM)) return d;
  const room = REACH.stretchM - REACH.comfortM;
  return REACH.comfortM + room * (1 - Math.exp(-(d - REACH.comfortM) / room));
};
