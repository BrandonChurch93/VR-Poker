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
import { lookAtTick } from "../../faces/live";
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
