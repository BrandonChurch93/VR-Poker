// A LOOK DOES NOT BEGIN TO TURN HIS SHOULDERS WHILE A HOLD IS ON ITS WAY (the lead's B1694 (2), Dec 6, 2026).
//
// "While a hold of a man's is on its way (from its first step to the tick it stands) a look does not begin to
// turn his shoulders; the eyes and the head may go."
//
// WHY. The shoulders carry both arms. A look turns them last (config.faces.live: they begin 0.25 s after the
// look and take 0.9 s), so a look begun shortly before a sip turns them under the hand that is on its way to
// the glass. MEASURED Dec 6, 2026 on the scratch merge of the join's a06ad906 with this branch, seed 2,
// hand.whole, the list read: Sal's look went to Donnie on tick 6640, his sip began on 6680, the shoulders' yaw
// read 0.00, 1.11, 3.19, 4.55, 5.02 degrees on the sip's first five steps, and his right hold moved 64.0 mm in
// one tick (tick 6688) where the clip alone moves it 55.7 mm; the bar of tests/scene.sal.b798-holdsteps is 60.
//
// THE RULE, in the drawer, with nothing kept: on a step of a sip before the step its hold stands on (the
// clip's `grab`), the shoulders' yaw drawn is the look's shoulders' yaw of the sip's first tick, read from the
// same slice by the faces' own `lookAtTick`; what the shoulders do not turn is laid on the eyes, inside their
// own turn. From the grab on the sip's own weight has the look's turn at 0 and lays it on again after the
// glass is back, as before. The head is not touched.
//
// NOT DONE (STATED): a look that BEGINS inside the way while the look before it was still turning the
// shoulders. Its slice says where the shoulders aimed when it began (`lookFromShoulders`, written by the
// puppet from the look before, not held), so the yaw read for the sip's first tick is then the yaw of the
// tick that look began on. Holds other than the sip's (the cigar's take has its own stillness, LOOK_STILL)
// are not in it.
import type { ShowcaseConfig } from "../../core/config";
import { lookAtTick, lookFromNow } from "../../faces/live";
import type { FaceWorld, HeadNumbers, Seat } from "../../faces/types";
import type { ManName } from "../../game/events";

/** True on a step of a sip whose hold is on its way: from its first step to the step before the hold stands (`grab`). */
export const onHoldsWay = (step: number, row: { readonly grab: number } | undefined): boolean =>
  !!row && Number.isFinite(step) && step >= 0 && step < row.grab;

/** The look's shoulders' yaw on the hold's first tick, radians, as the faces read it from this slice and this seat. */
export const shouldersYawAt = (world: Readonly<FaceWorld>, man: ManName, firstTick: number, c: ShowcaseConfig, seat: Seat, numbers: HeadNumbers): number => {
  const yaw = lookAtTick(world, man, firstTick, c, seat, numbers).shoulders.yaw;
  return Number.isFinite(yaw) ? yaw : 0;
};

/**
 * True where the head's aim of the man's look, as the faces' own `lookFromNow` gives it from his slice, is still
 * on its way at `tick`: not yet where that same function says it ends. No number of the faces' is read: the aim
 * on its way against the aim at the end.
 */
export const headOnItsWay = (world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig): boolean => {
  const at = lookFromNow(world, man, tick, c).head;
  const end = lookFromNow(world, man, Number.POSITIVE_INFINITY, c).head;
  return at[0] !== end[0] || at[1] !== end[1] || at[2] !== end[2];
};

/**
 * A SIP BEGUN INSIDE A LOOK'S EASE (the lead's B4922 (3) and B4933, Dec 9, 2026). True on a step of a sip before
 * its `grab` (the rise) where the look changed on or before the sip's own first tick and the head's aim was
 * still on its way at that tick. The drawer then lets the head and neck's turn of the look stand as the sip's
 * first tick has it, read from the same slice by the faces' own reader, and the rise's fifths are taken off that
 * standing turn; the shoulders, the eyes and the breath go on as before.
 *
 * WHY. The head's ease of a look takes at least 0.6 s (config.faces.live) and a sip's rise is over by the clip's
 * step 5 (Donnie's `grab` is at step 5 or 6: src/scenes/donnie/built/glass.json), so a rise cannot wait for the
 * ease inside the clip; and a look that changed 12 to 24 ticks before the sip turned the head on the same drawn
 * steps the rise took its fifths on. MEASURED on 4a1cf03c (tests/men.siprelease, rough, the list read, seen red
 * there): 7 of the 215 drawn steps of such rises over 0.20 rad over seeds 2, 1987 and 3, the largest 0.2618 rad at
 * seed 1987 tick 6,064 (sip.3 step 1; the look changed on tick 6,036, the sip began on 6,060; the look's own turn
 * 0.1890 rad of it). With this: 0 of the 215, the largest 0.1927 rad. The share's part of a rise step went 0.1725
 * -> 0.1847 rad at the most (seed 1987 tick 94,636, sip.2 step 4: a fifth of a larger standing turn), 0.015 rad
 * under its bar of 0.20: a later change that lengthens a standing turn is read against that.
 *
 * NOT DONE (STATED): a look that changes AFTER the sip's first tick, inside the rise (the lead's B4922 (4): the
 * faces'). A man with no list of his head's own in the rise (Vince) is not in it: his callers do not ask.
 */
export const riseInsideEase = (
  world: Readonly<FaceWorld>,
  man: ManName,
  s: { readonly action: string; readonly actionSince: number; readonly lookSince?: number },
  step: number,
  row: { readonly grab: number } | undefined,
  c: ShowcaseConfig,
): boolean => s.action === "sip" && onHoldsWay(step, row) && (s.lookSince ?? 0) <= s.actionSince && headOnItsWay(world, man, s.actionSince, c);

interface Turn { yaw: number; pitch: number }
/**
 * The face with the shoulders held at `heldYaw`: what they do not turn goes to the eyes, each inside its own
 * turn (the same bounds the faces use). Nothing else of the face is changed.
 */
export const withShouldersHeld = <F extends { eyes: { left: Turn; right: Turn }; shoulders: { yaw: number } }>(face: F, heldYaw: number, numbers: HeadNumbers, c: ShowcaseConfig): F => {
  const left = face.shoulders.yaw - heldYaw;
  if (!Number.isFinite(left) || left === 0) return face;
  const lim = numbers.eyeTurnDegrees;
  const use = c.faces.live.eyeUse;
  const rad = Math.PI / 180;
  const eye = (e: Turn, isLeft: boolean): Turn => {
    const yaw = e.yaw + left;
    const top = ((isLeft ? yaw > 0 : yaw < 0) ? lim.out : lim.in) * rad * use;
    return { yaw: Math.max(-top, Math.min(top, yaw)), pitch: e.pitch };
  };
  return { ...face, eyes: { left: eye(face.eyes.left, true), right: eye(face.eyes.right, false) }, shoulders: { yaw: heldYaw } };
};

/**
 * True while a card of the man's is on its way between his row and his hand and no path moves it (the table's
 * `data.fanUp`, src/scenes/table/cards.ts `stepFanWays`; the same cards that function calls `on`).
 */
export const cardOnWay = (world: unknown, man: string): boolean => {
  const list = (world as { things?: { list?: readonly ({ kind?: unknown; where?: unknown; heldBy?: unknown; data?: Record<string, unknown> } | null | undefined)[] } } | null | undefined)?.things?.list;
  if (!Array.isArray(list)) return false;
  for (const t of list) {
    if (!t || t.kind !== "card" || !t.data || t.data.seat !== man || typeof t.data.fanUp !== "number" || !Number.isFinite(t.data.fanUp) || t.data.path) continue;
    if ((t.data.spot === "fan" || t.data.spot === "row") && t.where !== "away" && t.heldBy === null) return true;
  }
  return false;
};

/** The ticks gone since the man's body's last step: his body steps on the ticks a whole number of puppet steps from his action's start (src/scenes/men/drawn.ts). */
export const sinceBodyStep = (tick: number, actionSince: number, k: number): number => {
  if (!Number.isFinite(tick) || !Number.isFinite(actionSince) || !(k > 1)) return 0;
  return (((tick - actionSince) % k) + k) % k;
};

/**
 * THE LOOK'S WHOLE TURN KEPT INSIDE A BOUND, BY A DIFFERENCE AND NEVER BY A QUOTIENT (the lead's B2369 (2) and
 * (3), Dec 7, 2026). `head` and `shoulders`: the two yaws of a look, radians; their sum is the look's whole turn.
 * `held`: the bound of that sum and its weight (src/faces/live.ts, `seatHeadYawBounds`). Where the sum stands
 * outside the bound, the difference between the bounded sum and the sum (times the weight) is laid on the two
 * parts in shares that add to 1, and neither part moves by more than that difference.
 *
 * WHY. Until this commit the two parts were multiplied by (bounded sum) / (sum). MEASURED Dec 7, 2026 on the same
 * form in src/faces/live.ts (seed 2, tick 33,339, Vince, his face smooth): the parts stood opposed, about -3.2 and
 * +3.2 degrees, their sum -0.05; the bound's edge stood at -0.346 degrees with weight 0.694, so the sum was moved
 * 0.2 degree, the quotient was 4.9, and the parts came out -15.96 and +15.70 degrees: his left hold went 85.6 mm
 * out in one tick and 119.8 mm back.
 *
 * THE SHARES. Two parts of one sign (every case the quotient was right in): by their sizes, which is what the
 * quotient gave, to the last bit of the sum's rounding. Opposed parts: the part that carries the sum past the
 * bound gives first, toward 0 and not past it; what is left of the difference goes on the other.
 */
export const yawKeptIn = (head: number, shoulders: number, held: { readonly lo: number; readonly hi: number; readonly weight: number }): { head: number; shoulders: number } => {
  const total = head + shoulders;
  if (!Number.isFinite(total) || (total >= held.lo && total <= held.hi)) return { head, shoulders };
  const delta = (Math.min(Math.max(total, held.lo), held.hi) - total) * held.weight;
  if (head * shoulders >= 0) {
    const sizes = Math.abs(head) + Math.abs(shoulders);
    const share = sizes > 0 ? Math.abs(head) / sizes : 1;
    return { head: head + delta * share, shoulders: shoulders + delta * (1 - share) };
  }
  // Opposed: the part of the sign the difference goes against gives first, to 0 at most.
  const headGives = head * delta < 0;
  const first = headGives ? head : shoulders;
  const cut = Math.sign(delta) * Math.min(Math.abs(delta), Math.abs(first));
  const rest = delta - cut;
  return headGives ? { head: head + cut, shoulders: shoulders + rest } : { head: head + rest, shoulders: shoulders + cut };
};
