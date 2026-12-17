// Sal paying a call with his own roll, not making change for a customer.
// All seven pieces and his right hand read the same, seekable, call.1 track.
import type { Vec3 } from "../../../core/world";
import type { HandMove, HandSteps, OwnBreakShape } from "../../table/handsteps";
import { hyp2 } from "../../table/hyp";
import { kindOf } from "../../table/kinds";
import { moneySpots, TABLE } from "../../table/layout";

const height = kindOf("stack").size[1];
const spots = moneySpots("Sal");
const roll: Vec3 = [spots.roll.at[0], TABLE.feltY + kindOf("roll").size[1] / 2, spots.roll.at[1]];
const pile: Vec3 = [spots.stacks[1]!.at[0], TABLE.feltY + height / 2, spots.stacks[1]!.at[1]];
const liesAt = (p: Vec3, at: Vec3) =>
  hyp2(p[0] - at[0], p[2] - at[2]) <= 0.005 && Math.abs(p[1] - at[1]) < 1e-5;

// At the rules tick there isn't an action variant yet. If the later clip isn't
// the one we can perform, decline the whole exchange (revertOwnBreaksWithNoHand).
export const takesOwnCall = (s: Readonly<OwnBreakShape>): boolean =>
  !s.forKeys && s.stacks === 6 && s.worth === 5 && s.loose === 1 && s.lying === 1 &&
  s.lyingAt.length === 1 && liesAt(s.lyingAt[0]!, pile) && liesAt(s.rollAt, roll);

export const ownCallTouch = (since: number, k: number): number => since + 3 * k;

export const ownCallStepsOf = (m: Readonly<HandMove>, k: number, paid: HandSteps): HandSteps | null => {
  const source = m.ownRoll;
  const a = m.actionSince;
  if (m.seat !== "Sal" || m.action !== "call" || m.variant !== 0 || m.ownBreak !== m.first ||
      m.ownLying !== 1 || !source || !liesAt(source, roll) || k < 2 || a !== m.first) return null;
  const touch = ownCallTouch(a, k), exchange = touch + k, gather = a + 7 * k;
  const { letGo } = paid;
  if (paid.touch <= a || letGo <= gather || (m.actionUntil !== undefined && letGo >= m.actionUntil)) return null;
  if (m.kind === "roll_in") {
    if (m.thingKind !== "roll" || m.fromHand || m.nth !== 0 || m.of !== 1 || !liesAt(m.from, source)) return null;
    return { touch, letGo: exchange - 1, holdAt: () => [...m.from] };
  }
  const n = m.nth;
  if (m.kind !== "call" || m.thingKind !== "stack" || m.of !== 6 || !Number.isInteger(n) || n < 0 || n >= 6 ||
      !!m.fromHand !== (n > 0) || !liesAt(m.from, n ? source : pile)) return null;

  // A stack from his hand uses its centre; the one on the felt uses the
  // fingers' target and the table keeps its offset (handsteps.ts, inHold).
  // First the five sit centred in the disappearing roll. They slide over
  // the loose stack, never through it. The six leave at the original key.
  const base = paid.holdAt(paid.touch);
  const offset = (n || 4) * height;
  const startY = source[1] + (n ? n - 3 : 2) * height;
  const target = n ? pile : m.from;
  return {
    touch: n ? exchange : gather,
    letGo,
    holdAt(tick): Vec3 {
      if (tick < gather) {
        const u = Math.max(0, (tick - exchange) / (gather - exchange));
        return [
          source[0] + (target[0] - source[0]) * u,
          startY + (target[1] + offset - startY) * u,
          source[2] + (target[2] - source[2]) * u,
        ];
      }
      const t = paid.touch + (tick - gather) * (letGo - paid.touch) / (letGo - gather);
      const p = paid.holdAt(t);
      return [target[0] + p[0] - base[0], target[1] + offset + p[1] - base[1], target[2] + p[2] - base[2]];
    },
  };
};
