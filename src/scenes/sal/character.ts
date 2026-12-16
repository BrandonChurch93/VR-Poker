// Big Sal's stand-in (kit/02-SUBJECT.md): the boss and the dealer. Short, heavy, takes up room: big
// hands, big gestures. His own things: the cigar, the deck. His tell: he puffs faster when he is bluffing.
import { SAL_FLAGS } from "./parts";
import { sipWalkSteps } from "./built/walkhome";
import { HOMING_STEPS, type Character } from "./puppet/character";

export const SAL: Character = {
  name: "Sal",
  unit: "sal",
  // Read by eye off picture L: top of head 185, eyes 250, shoulders 330, crotch 600, soles 865 of 1241x927.
  build: { legs: 0.39, trunk: 0.397, neck: 0.118, headTop: 0.095, shoulderHalf: 0.19, upperArm: 0.17, forearm: 0.21, chestDepth: 0.11 },
  gesture: 1.35,
  tempo: 1,
  idle: { shiftSeconds: 5, shiftSize: 0.07, breathM: 0.007, breathSeconds: 3.6, blinkSeconds: 3.2, dartSeconds: 1.4, bounceM: 0 },
  businessSeconds: [5, 10],
  business: [
    { action: "puff his cigar", weight: 5, tell: "sal_puffs_faster", times: 6 },
    { action: "sip", weight: 2 },
    { action: "square the deck", weight: 2 },
    { action: "lean back", weight: 1 },
  ],
  flags: SAL_FLAGS,
  watchesPlayer: 0.5,
  // A sip of his that is cut is named by his slice until its walk home is over (B2108): the built man walks
  // the glass and the cigar home over more puppet steps than `befores` keeps the sip.
  // `walk`: how long that walk is from a cut step, by the body's record (a return of money waits it out).
  homing: { actions: ["sip"], steps: HOMING_STEPS, walk: (_action, variant, step) => sipWalkSteps(variant, step) },
  colours: { trunk: 0x6d5a78, head: 0xd9a58c, arms: 0x5c4b66, mark: 0x2a1c12 },
};
