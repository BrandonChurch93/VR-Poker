// The shop when requesting cleanup, and the table after the next grip, ask the same pure rule.
import { config } from "../core/config";

/**
 * How far from the middle of the head's view a bought thing still counts as in view, in degrees. The rule of
 * kit/13-SHOP.md, section 4 sends away only a thing the player is not looking at, so the angle is wide: wider
 * than half the headset's view across. A starting number.
 */
export const IN_VIEW_WITHIN_DEGREES = 62;

/** True when a point of the room is inside the head's view (IN_VIEW_WITHIN_DEGREES of straight ahead). */
export const headSees = (head: { p: readonly number[]; q: readonly number[] } | null | undefined, at: readonly number[]): boolean => {
  if (!head || !Array.isArray(head.p) || !Array.isArray(head.q) || !Array.isArray(at)) return true;
  const [x, y, z, w] = head.q as number[];
  // Straight ahead is -z turned by the head's turn.
  const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const far = Math.hypot(d[0], d[1], d[2]);
  const len = Math.hypot(f[0], f[1], f[2]);
  if (!Number.isFinite(far) || !Number.isFinite(len) || far < 1e-6 || len < 1e-6) return true;
  return (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / (far * len) >= Math.cos((IN_VIEW_WITHIN_DEGREES * Math.PI) / 180);
};

/** A thing of world.things as the rule below reads it (the table's own Thing fits). */
export interface MadeLooseThing {
  id: string;
  kind: string;
  where: string;
  heldBy: string | null;
  asleep?: boolean;
  p: readonly number[];
  data?: Record<string, unknown>;
}

/**
 * THE RULE OF shop.maxLooseOfAKind FOR WHAT A USE MADE (kit/13-SHOP.md, section 4: "At most `shop.maxLooseOfAKind` of
 * one kind of thing is loose in the room; past that the oldest one that is out of view is gone"; the lead's B11031,
 * Dec 17, 2026: two rolls cracked left 18 loose quarters for 9). The loose quarters of a cracked roll are no order's
 * things (the roll's order leaves `looseItems` at the crack), so `enforceMaxLooseOfAKind` never counted them.
 * LOOSE here: a thing of `kind` made out of a bought one (`data.made`, the table's mark) that lies AT REST on the
 * table or the floor: in no hand, on no man, not in the air, not on a path, asleep, and not one of a handful or a
 * throw the hands still name (`data.quarterWith`, `data.quarterThrow`: the hands' builder's marks). One that is held,
 * thrown and still moving, on a man, or waiting for Donnie to pick it up is neither counted nor sent away.
 * While more than `maxLoose` are loose, the
 * ones past it are named, oldest first: the lower row of `made` (made.<n>), then the earlier in the table's list, so
 * with all else equal the newest stay. ONLY ones the head does not see (`headSees`; with no head every one is seen):
 * with too few unseen, fewer are named and the rest wait. Pure: nothing is written; the same world gives the same ids.
 */
const NONE_TO_RETIRE: readonly string[] = Object.freeze([]);
/** A thing of `kind` a use made that lies loose at rest (the rule below). */
type ReservedIds = Pick<ReadonlySet<string>, "has">;
const isMadeLoose = (t: MadeLooseThing | null | undefined, kind: string, reserved?: ReservedIds): t is MadeLooseThing & { data: { made: string } } =>
  t != null && t.kind === kind && typeof t.id === "string" && typeof t.data?.made === "string" &&
  (t.where === "table" || t.where === "floor") && t.heldBy === null && t.asleep === true && t.data.path !== true &&
  typeof t.data.quarterWith !== "string" && typeof t.data.quarterThrow !== "string" && !reserved?.has(t.id);
export const madeToRetire = (
  things: readonly MadeLooseThing[] | null | undefined,
  head: { p: readonly number[]; q: readonly number[] } | null | undefined,
  kind: string,
  maxLoose: number = config.shop.maxLooseOfAKind,
  reserved?: ReservedIds,
): readonly string[] => {
  if (!Array.isArray(things) || !Number.isFinite(maxLoose)) return NONE_TO_RETIRE;
  const cap = Math.max(1, Math.floor(maxLoose));
  // Counted first, with nothing made: on nearly every tick there is none past the cap.
  let loose = 0;
  for (let i = 0; i < things.length; i++) if (isMadeLoose(things[i], kind, reserved)) loose++;
  const excess = loose - cap;
  if (excess <= 0) return NONE_TO_RETIRE;
  const unseen: { id: string; row: number; at: number }[] = [];
  for (let i = 0; i < things.length; i++) {
    const t = things[i];
    if (!isMadeLoose(t, kind, reserved) || headSees(head, t.p)) continue;
    const n = /^made\.(\d+)$/.exec(t.data.made);
    unseen.push({ id: t.id, row: n ? Number(n[1]) : Number.MAX_SAFE_INTEGER, at: i });
  }
  if (unseen.length === 0) return NONE_TO_RETIRE;
  unseen.sort((a, b) => a.row - b.row || a.at - b.at);
  return unseen.slice(0, excess).map((u) => u.id);
};
