// DONNIE'S HEAD GOES DOWN TO THE TABLE (the script's F1.41, "a groan with his head on the table"; the lead's
// B8618 and B8635, Dec 16, 2026). The numbers of it, with no three.js: his drawer
// (src/scenes/donnie/built/headdown.ts) and the sum of where his head is drawn (./headsum.ts) read this one
// file, so the head the hands and a thrown thing meet is the head that is drawn.
//
// WHEN. The men's step notes on the man the tick his lean back with the argument begins (`noteHeadDown`,
// one call where an action is started): `headDown = { since }`. Any other start before it is home is noted
// too (`left`): the incoming action has him, and his head goes home from where it was, step by step; it is
// never dropped in one step. The draw is a function of the man's state and the tick: films draw out of order.
// HOW. Four turns about the room's z (he sits on the room's +x and faces the table at -x), each a bone's own
// turn where that bone is jointed in the pose he is in: the hip, the chest, the neck, the head. No bone is
// moved from its parent, so no joint is stretched (men_builder's bar). Each turn is the same share of its
// whole angle, and the share moves on his body's whole steps alone (four ticks).
// HOW FAR. The lead's bar is 60 mm of his head in one step tick (B8618: "keep the 60 mm bar"). The angles
// are the most that bar leaves in 11 steps with the lean back's own move under it: his head hangs low over
// the table and does NOT touch it. tests/men.head-on-table.test.ts prints how far it is from the felt.
import type { ManState, Vec3 } from "../../core/world";
import { HEAD_ON_TABLE } from "../../faces/head-on-table";

/** Where those four are jointed with him at rest, room metres: MEASURED on his seated rig (spine_1, chest, neck, head). */
export const HEAD_DOWN_PIVOTS: readonly Vec3[] = [[0.854, 0.61, -0.002], [0.854, 0.927, -0.002], [0.858, 1.087, -0.002], [0.868, 1.192, -0.001]];
/** The whole turn about each, radians, toward the table. */
export const HEAD_DOWN_ANGLES: readonly number[] = [0.38, 0.45, 0.38, 0.16];
/** Where his wrists rest on the rail while his head is down: MEASURED, the first step of his lean back. */
export const HEAD_DOWN_WRISTS: Readonly<Record<"L" | "R", Vec3>> = { L: [0.557, 0.835, 0.194], R: [0.596, 0.812, -0.15] };

const notedOf = (s: Readonly<ManState>): NonNullable<ManState["headDown"]> | null => (s.headDown && Number.isFinite(s.headDown.since) ? s.headDown : null);

/** The men's step, where an action is started on tick `T`: his head's way down begins, or is left. */
export const noteHeadDown = (s: ManState, action: string, args: readonly (string | number)[], T: number): void => {
  const home = s.headDown ? (s.headDown.left ?? s.headDown.since) + HEAD_ON_TABLE.homeBy : -Infinity;
  if (s.headDown && T >= home) delete s.headDown;
  if (action === HEAD_ON_TABLE.action && args[0] === HEAD_ON_TABLE.arg) {
    // Sent again before his head is home (no pot ends so soon after another): the way he is on is kept, not begun over.
    if (!s.headDown) s.headDown = { since: T };
  } else if (s.headDown && s.headDown.left === undefined) s.headDown.left = T;
};

/** A way of `n` steps, the first and the last half as long as the rest: how much of it is done after `i`. */
const way = (i: number, n: number): number => (i <= 0 ? 0 : i >= n ? 1 : (i - 0.5) / (n - 1));

/** How far down his head is on `tick`, 0 to 1, by his body's whole steps of `k` ticks. */
export const headDownAt = (s: Readonly<ManState>, tick: number, k: number): number => {
  const n = notedOf(s);
  if (!n || !Number.isFinite(tick) || tick < n.since) return 0;
  const step = Math.max(1, Math.round(k));
  const down = Math.round(HEAD_ON_TABLE.downBy / step);
  const held = Math.round(HEAD_ON_TABLE.heldTo / step);
  const home = Math.round(HEAD_ON_TABLE.homeBy / step);
  const whole = (i: number): number => (i <= down ? way(i, down) : i <= held ? 1 : 1 - way(i - held, home - held));
  const i = Math.floor((tick - n.since) / step);
  const now = whole(i);
  if (n.left === undefined || tick < n.left) return now;
  // Left for another action: home from where it was, a step of the way home at a time, never later than it was going.
  const at = whole(Math.floor((n.left - n.since) / step));
  return Math.max(0, Math.min(now, at - Math.floor((tick - n.left) / step) / (home - held)));
};

/**
 * A point that goes with his head, with his head `share` down. `joints`: where the four bones are jointed in
 * the pose before it (the hip, the chest, the neck, the head). Every turn is about the room's z, so the turns
 * add: each piece of the way from the hip to the point is turned by all the turns under it.
 */
export const headDownPoint = (p: Readonly<Vec3>, share: number, joints: readonly Readonly<Vec3>[] = HEAD_DOWN_PIVOTS): Vec3 => {
  let x = joints[0]![0], y = joints[0]![1], turn = 0;
  for (let i = 0; i < 4; i++) {
    const a = joints[i]!, b = i < 3 ? joints[i + 1]! : p;
    turn += HEAD_DOWN_ANGLES[i]! * share;
    const c = Math.cos(turn), s = Math.sin(turn);
    x += c * (b[0] - a[0]) - s * (b[1] - a[1]);
    y += s * (b[0] - a[0]) + c * (b[1] - a[1]);
  }
  return [x, y, p[2]];
};
/** The turn of that bone about the room's z, radians. */
export const headDownTurn = (share: number, bone = 3): number => {
  let sum = 0;
  for (let i = 0; i <= Math.min(3, bone); i++) sum += HEAD_DOWN_ANGLES[i] * share;
  return sum;
};
