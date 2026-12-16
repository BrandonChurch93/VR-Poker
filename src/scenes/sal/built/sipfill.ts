import type { ManState } from "../../../core/world";
import { START_FILL } from "../../table/setup";

/** A table debit on tick d is first visible in world d+1. A sip's steps
 * are counted from its start, not from the first frame a viewer draws.
 * Only undo that debit within its own step of that same sip: a new sip
 * or a walk home after a cut must not inherit an old clip/step's fill. */
export const sipStepFill = (
  data: Readonly<Record<string, unknown>>,
  sal: Readonly<ManState>,
  step: number,
  k: number,
): number => {
  const d = data.manSipTick;
  const before = data.manSipBefore;
  if (sal.action === "sip" && data.manSip === sal.actionSince &&
      typeof d === "number" && typeof before === "number" && Number.isFinite(before) &&
      Math.floor((d - sal.actionSince) / k) === step) return before;
  const fill = Number(data.fill);
  return Number.isFinite(fill) ? fill : START_FILL.glass;
};
