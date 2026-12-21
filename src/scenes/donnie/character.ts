// Donnie's stand-in (kit/02-SUBJECT.md): the kid. Cannot sit still: quick, loose, leans in, talks with
// his hands. His own things: his hair, his chain, the peanuts. His tells: he cannot stop grinning with
// good cards, and goes quiet when he is bluffing.
import { DONNIE_FLAGS } from "./parts";
import type { Character } from "../sal/puppet/character";

export const DONNIE: Character = {
  name: "Donnie",
  unit: "donnie",
  // How many puppet steps a start is kept in `befores` behind the one over it (the lead's B2708 and B2709 (1),
  // Dec 7, 2026; the field is Sal's wrist's builder's, src/scenes/sal/puppet/character.ts; the number is the
  // holds' builder's): the built Donnie draws a cut sip's own steps home before what cut it and joins that at its
  // own first step (src/scenes/men/drawn.ts), so the start after the cutter must still find the sip in the list.
  // B17008: one rest can also hold the entire swap after an ask (25 steps + 3 half-step
  // repeats), settling, his grin and the mix back to rest. Keep the ask through that
  // last step: enteredBeforeOf reads one step BEFORE the next start, and the list
  // stops at equality. This also covers the previous 46 steps needed for a cut sip.
  beforesKeepSteps: 28 + 8 + 23 + 8 + 1,
  // Read by eye off picture L: top of head 88, eyes 180, shoulders 262, crotch 530, soles 875 of 1241x927.
  build: { legs: 0.439, trunk: 0.34, neck: 0.104, headTop: 0.117, shoulderHalf: 0.14, upperArm: 0.17, forearm: 0.2, chestDepth: 0.08 },
  gesture: 1.1,
  tempo: 0.8,
  idle: { shiftSeconds: 1.8, shiftSize: 0.06, breathM: 0.005, breathSeconds: 3, blinkSeconds: 2.4, dartSeconds: 0.7, bounceM: 0.004 },
  businessSeconds: [2.5, 6],
  business: [
    { action: "fix his hair", weight: 3 },
    { action: "play with his chain", weight: 3 },
    { action: "drum the rail", weight: 3 },
    { action: "eat a peanut", weight: 2 },
    { action: "sip", weight: 2 },
    { action: "lean back", weight: 1 },
  ],
  flags: DONNIE_FLAGS,
  watchesPlayer: 0.7,
  colours: { trunk: 0x18181c, head: 0xdcae96, arms: 0xe8dcc0, mark: 0x2a1c12 },
};
