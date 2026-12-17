import type { HandSide, Quat, Vec3, World } from "../src/core/world";
import type { ManName as Man } from "../src/game/events";
import { qAxis, qConj, qMul, rot } from "../src/hands/math";
import { lensOf } from "../src/shop/printpicture";
import { nozzleOf } from "../src/shop/stream";

// THE AIM (the lead's B8380, B8388, Dec 16, 2026). The hairspray and the extinguisher are heard at the man their
// stream is on (src/shop/stream.ts) and no longer at the man they stand near: SEEN FAILING on that rule, 2:37 AM
// MT, were the ten rows of this file that worked one of the two near a man with the hand as the take left it (the
// nozzle then points where the grip happens to leave it). Those rows now AIM: the wrist is turned, at the place the
// row always led it to, by the least turn that puts the held thing's own nozzle line (stream.ts, nozzleOf, of the
// thing as the hand holds it, world.hands.more[side].thing) on the middle of the man's head as drawn. Nothing of
// the thing, the man or the rule is set; what the rows ask of the shop is what it was.
export const aimedTurn = (w: Readonly<World>, side: HandSide, at: Vec3, man: Man): Quat | null => {
  const hand = w.hands[side];
  const thing = hand.holds === null ? undefined : w.things.list.find((t) => t.id === hand.holds);
  const head = w.men[man].headDrawn?.p;
  if (!thing || !head) return null;
  const pose = (w.hands as unknown as { more?: Record<HandSide, { thing?: { p: Vec3; q: Quat } }> }).more?.[side]?.thing ?? thing;
  // THE CAMERA IS AIMED TOO (the lead's B9510, Dec 16, 2026: the picture is of the man in the lens, and no longer of
  // the man the camera stands near). Its line is its lens's: from the front of the glass (src/shop/printpicture.ts,
  // lensOf), along the thing's own +z. SEEN FAILING on that rule, 6:35 PM MT: the three camera cells of
  // tests/shop.by-hands.test.ts that worked it near a man with the hand as the take left it.
  const lens = thing.kind === "camera" ? lensOf({ p: pose.p as Vec3, q: pose.q as Quat }) : null;
  const nozzle = lens ? { from: lens.p, along: rot(pose.q as Quat, [0, 0, 1]) } : nozzleOf({ kind: thing.kind, p: pose.p as Vec3, q: pose.q as Quat });
  if (nozzle === null) return null;
  const sub3 = (a: readonly number[], b: readonly number[]): Vec3 => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
  const unit3 = (a: readonly number[]): Vec3 => {
    const l = Math.hypot(a[0]!, a[1]!, a[2]!);
    return [a[0]! / l, a[1]! / l, a[2]! / l];
  };
  const inv = qConj(hand.wrist.q as Quat);
  const fromOwn = rot(inv, sub3(nozzle.from, hand.wrist.p)), alongOwn = rot(inv, nozzle.along);
  let q = [...hand.wrist.q] as Quat;
  for (let i = 0; i < 12; i++) {
    const o = rot(q, fromOwn);
    const a = rot(q, alongOwn), b = unit3(sub3(head, [at[0] + o[0], at[1] + o[1], at[2] + o[2]]));
    const c = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    if (c > 1 - 1e-12) break;
    let axis: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    if (Math.hypot(axis[0], axis[1], axis[2]) < 1e-9) axis = Math.abs(a[1]) < 0.9 ? [a[2], 0, -a[0]] : [0, -a[2], a[1]];
    q = qMul(qAxis(unit3(axis), Math.acos(c)), q);
  }
  return q;
};
/** The two things the shop hears at the man their stream is on. */
export const AIMED = new Set(["hairspray", "extinguisher"]);
// WHERE THE TWO ARE HELD TO BE AIMED: the wrist this far from the middle of his head as drawn, on the line to the
// player's own head. The other things are led to 0.25 m short of his eyes; a can whose nozzle is turned at him
// there stands in his head where the hands keep a hand out of a drawn head (agent/player-hands 550921fe: MEASURED
// on the join, 2:55 AM MT, the hand held back on every tick, the aim never still, nothing heard). The can still
// stands under 0.4 m from his head, the old rows' own bar, kept, by either grip: MEASURED at Donnie 386 mm by
// the grip of 267d15ba; on the join 348 mm at 0.42 and 407 mm at 0.48.
const STAND_OFF_M = 0.4;
export const standOff = (world: World, man: Man): Vec3 => {
  const mid = world.men[man].headDrawn!.p, head = world.hands.head.p;
  const d = Math.hypot(head[0] - mid[0], head[1] - mid[1], head[2] - mid[2]);
  return [mid[0] + ((head[0] - mid[0]) * STAND_OFF_M) / d, mid[1] + ((head[1] - mid[1]) * STAND_OFF_M) / d, mid[2] + ((head[2] - mid[2]) * STAND_OFF_M) / d];
};
