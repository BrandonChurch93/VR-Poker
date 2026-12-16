// THE REST A MAN RIDES ON (src/scenes/sal/puppet/system.ts, `ridesForTest`; Dec 15, 2026).
//
// While something drawn rides his rest (a turn of his body to the seat whose turn it is; the end of an action
// he plays whole), his slice names what is drawn, for the drawers, and his rest is kept here, outside the world,
// by the slice it belongs to. The puppet's step reads the rest; so does everything the other folders ask of his
// body (api.ts: his pose, his head's box, his mouth, his hands, his solids), so that those are what they are in
// the same night without the ride. A slice that is a copy (a take, a still) has no rest kept: it is read as it is.
import type { ManState } from "../../../core/world";

export type RideSet = Record<string, unknown>;
interface Kept { rest: RideSet; action: string; since: number }
const KEPT = new WeakMap<object, Kept>();

export const keepRest = (s: ManState, rest: RideSet, action: string, since: number): void => void KEPT.set(s, { rest, action, since });
export const forgetRest = (s: ManState | undefined): void => void (s && KEPT.delete(s));
/** The rest kept for this slice, whatever the slice names now; null where none is. */
export const keptRest = (s: ManState): Readonly<Kept> | null => KEPT.get(s) ?? null;
/** True while the slice names what rides the rest kept for it. */
export const ridesRest = (s: ManState): boolean => {
  const kept = KEPT.get(s);
  return kept !== undefined && kept.action === s.action && kept.since === s.actionSince;
};
/** His slice as his rest has it while something drawn rides it; the slice itself otherwise. */
export const underRide = (s: ManState): ManState => {
  const kept = KEPT.get(s);
  return kept !== undefined && kept.action === s.action && kept.since === s.actionSince ? ({ ...s, ...kept.rest } as ManState) : s;
};
