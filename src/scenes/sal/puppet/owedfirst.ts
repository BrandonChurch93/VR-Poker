// A PRICE HIS HAND CAN REACH GOES BEFORE HIS OWN BUSINESS (the lead's B8551, Dec 16, 2026: "prevent idle sips
// etc. starting ahead of reachable outstanding prices"). The dealer's side alone, and only what he picks
// himself: no order of the game, no answer, no serve and no turn is held by it, and no take is begun by it.
//
// His take of money owed begins on a step on which nothing else of his is going or waiting (./system.ts, "THE
// TAKE OF MONEY OWED"); a business of his own (a sip, a puff, his cuffs) is picked later on the same step. On a
// step the take does not begin (a serve asked for, an answer waited on, the action before it used for a take)
// a business could begin instead, and the price then lay for the business's whole length.
//
// The rule: while a row of his hand has stacks left, a stack named for his hand (`aim`), no take going
// (`take`), and his reach comes to that stack (../built/fine.ts, the take's own test), a business he picked is
// not begun. Its pick and its next time are drawn as before, so nothing waits on it: the row is taken on his
// next free step, or the next business comes at its own time. A row his reach does not come to holds nothing.
//
// MEASURED Dec 16, 2026 on the lead's d436a9f3b, 125 gag nights of 3,600 ticks, no body drawn: 95 takes; no
// business of his begun while such a row lay (the starts ahead of a row were the shop's serve, 92, and the
// game's "call the ante" and "ante", 87: not this file's). tests/men.owedfirst.test.ts makes his business due
// on every step and reads the same nights with the rule on and off.
import type { ShowcaseConfig } from "../../../core/config";
import type { Vec3, World } from "../../../core/world";
import { fineBendOf, fineOwn } from "../built/fine";
import { frameOf } from "./pose";

/** A check's switch (tests/men.owedfirst reads the night with the rule off beside it); nothing else writes it. */
export const OWED_FIRST = { on: true };

/** Whether a price for `me`'s hand lies free, named for his hand, with no take going, where his reach comes to it. */
export const priceWaitsFor = (world: Readonly<World>, me: string, config: ShowcaseConfig): boolean => {
  if (!OWED_FIRST.on || me !== "Sal") return false;
  const row = (world.things.owed ?? []).find((r) => r.hand === me && r.stacks > 0);
  if (!row || !row.aim || row.take !== null) return false;
  const fr = frameOf(me, config);
  return fineBendOf(fineOwn(row.aim.at, fr.seat as Vec3, fr.f as Vec3)) !== null;
};
