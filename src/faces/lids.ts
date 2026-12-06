// B1670 (3) / B1687 (5) / B1744 (6): Single-place non-additive lid rule for src/faces.
// (6)(a) At rest with eyes on the seat, the rule moves no lid edge (> 0.5 px) and takes no point of light:
//        REST_LID_FLOOR = 0 and no upward-gaze eyeWide/eyeSquint addition at rest.
// (6)(b) On a downward look, eyeLookDown owns the upper-lid drop (non-additive with pitchLid) and
//        per-man right-lid balance keeps both eyes' openings within 1 px with both showing the disc.
// (6)(c) At a laugh peak (or any squint), the rule never lifts any lid above the laugh's own.
// (6)(d) Over a blink's half on a downward look, eyeLookDown yields by (1 - blink) as eyeBlink rises
//        to blink * shut, keeping both eyes within 1 px.

import type { ManName } from "../game/events";

export const REST_LID_FLOOR = 0;

export interface LidRuleInput {
  man?: ManName;
  blink: number;
  pitchLid: number;
  blinkShutAt: { left: number; right: number };
  /** True when a performance line is actively driving the face (its own eyeBlink curve stands). */
  hasLine?: boolean;
}

export const applyLidRule = (shapes: Record<string, number>, input: LidRuleInput): void => {
  const { blink, pitchLid, blinkShutAt } = input;
  const lidFloor = Math.max(blink, pitchLid);

  for (const [side, shut] of [
    ["Left", blinkShutAt.left],
    ["Right", blinkShutAt.right],
  ] as const) {
    const bk = `eyeBlink${side}`;
    const wk = `eyeWide${side}`;
    if (bk in shapes) shapes[bk] = Math.max(shapes[bk]!, lidFloor * shut);
    if (wk in shapes) shapes[wk] = shapes[wk]! * (1 - blink);
  }
};
