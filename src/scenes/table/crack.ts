// A PEANUT'S SHELL IS CRACKED (the lead's B8124, Dec 15, 2026: "one shell crack event"; the list's peanut.crack,
// "a shell is cracked", "the peanut in the fingers").
//
// The peanuts of the bowl are in their shells. A peanut in the player's hand is cracked once, in his fingers, on
// its way to his mouth: on the first tick it is within `nearM` of his mouth (peanut.ts, mouthOf). The table says
// it as an activity (the cue is the sound's own name) and the peanut keeps the tick (`data.cracked`). It is read
// before the peanuts' own step, so a peanut that is at his mouth on its first tick is cracked and then eaten on
// the same tick, the crack's row first. A thrown peanut, one dropped in a glass and one that never comes near his
// mouth are not cracked. Nothing else of the peanut is changed. A headset: UNKNOWN.
import type { Vec3, World } from "../../core/world";
import { hyp3 } from "./hyp";
import { mouthOf } from "./peanut";
import { clampInRoom } from "./things";

export const CRACK = {
  /** A held peanut this near his mouth is cracked, metres (the peanut is eaten within PEANUT.mouthM, 0.1). */
  nearM: 0.25,
} as const;

/** One tick: every peanut in the player's hand that comes near his mouth for the first time is cracked. */
export const stepCracks = (world: World, tick: number): void => {
  const things = world.things;
  let mouth: Vec3 | null = null;
  for (const t of things.list) {
    if (!t || t.kind !== "peanut" || t.where === "away" || t.heldBy === null || !t.data || typeof t.data.cracked === "number" || !t.p) continue;
    mouth ??= mouthOf(world);
    if (!mouth.every(Number.isFinite) || !(hyp3(t.p[0] - mouth[0], t.p[1] - mouth[1], t.p[2] - mouth[2]) <= CRACK.nearM)) continue;
    t.data.cracked = tick;
    things.happened.push({ what: "activity", cue: "peanut.crack", id: t.id, at: clampInRoom([t.p[0], t.p[1], t.p[2]]), speed: 0, on: "You" });
  }
};
