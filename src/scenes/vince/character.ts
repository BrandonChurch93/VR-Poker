// Vince's stand-in (kit/02-SUBJECT.md): the slick one. Tall, lean, still: small exact movements, long
// holds, the eyes do the work. His own things: the toothpick, his cuffs, his jacket. His tell: the
// toothpick stops moving when his hand is good.
import { VINCE_FLAGS } from "./parts";
import type { Character } from "../sal/puppet/character";

export const VINCE: Character = {
  name: "Vince",
  unit: "vince",
  // How many puppet steps a start is kept in `befores` behind the one over it (the lead's B2708 and B2709 (1),
  // Dec 7, 2026; the field is Sal's wrist's builder's, src/scenes/sal/puppet/character.ts; the number is the
  // holds' builder's): the built Vince draws a cut sip's own steps home before what cut it and joins that at its
  // own first step (src/scenes/men/drawn.ts), so the start after the cutter must still find the sip in the list.
  beforesKeepSteps: 57,
  // Read by eye off picture L: top of head 50, eyes 148, shoulders 262, crotch 520, soles 872 of 1241x927.
  build: { legs: 0.428, trunk: 0.314, neck: 0.139, headTop: 0.119, shoulderHalf: 0.115, upperArm: 0.17, forearm: 0.2, chestDepth: 0.07 },
  gesture: 0.6,
  tempo: 1.15,
  idle: { shiftSeconds: 11, shiftSize: 0.025, breathM: 0.004, breathSeconds: 4.4, blinkSeconds: 5.5, dartSeconds: 0.9, bounceM: 0 },
  businessSeconds: [11, 22],
  business: [
    { action: "shoot his cuffs", weight: 3 },
    { action: "smooth his jacket", weight: 2 },
    { action: "sip", weight: 2 },
    { action: "lean back", weight: 1 },
  ],
  flags: VINCE_FLAGS,
  watchesPlayer: 0.9,
  colours: { trunk: 0x2b2b30, head: 0xd6ab94, arms: 0x1f1f24, mark: 0x1a1512 },
};
