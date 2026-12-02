// Big Sal's stand-in (kit/02-SUBJECT.md): the boss and the dealer. Short, heavy, takes up room: big
// hands, big gestures. His own things: the cigar, the deck. His tell: he puffs faster when he is bluffing.
import { SAL_FLAGS } from "./parts";
import type { Character } from "./puppet/character";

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
  colours: { trunk: 0x6d5a78, head: 0xd9a58c, arms: 0x5c4b66, mark: 0x2a1c12 },
};
