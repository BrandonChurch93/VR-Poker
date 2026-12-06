// B1670 (3) & B1687 (5): Single-place lid rule for src/faces.
// Upper-lid closings do not add — the largest stands:
//   - Rest carries REST_LID_FLOOR so the resting opening stands in [0.85, 0.95] with no white above the disc.
//   - On a downward eye look, eyeLookDown owns the upper-lid drop; rest floor and pitchLid do not stack on top.
//   - On a blink over a downward look, eyeLookDown yields by (1 - blink) as eyeBlink rises to blink * shut,
//     giving a convex morph blend from the look-down pose to shut (monotone fall to 0, no overshoot).
//   - On an upward eye look, upper (eyeWide) and lower (eyeSquint) lids follow the ball up while keeping
//     the opening inside the rest band; wide eyes still yield to a blink.

export const REST_LID_FLOOR = 0.095;
/** Approximate eyeBlink equivalent per unit eyeLookDown so micro-darts do not drop below passiveLid. */
const DOWN_TO_BLINK = 0.45;
/** Upward-gaze lid-follow gains per unit eyeLookUp above deadzone (B1687 (5)). */
const UP_DEADZONE = 0.15;
const UP_WIDE_PER_LOOK = 1.68;
const UP_SQUINT_PER_LOOK = 1.65;

export interface LidRuleInput {
  blink: number;
  pitchLid: number;
  blinkShutAt: { left: number; right: number };
  /** True when a performance line is actively driving the face (its own eyeBlink curve stands). */
  hasLine?: boolean;
}

export const applyLidRule = (shapes: Record<string, number>, input: LidRuleInput): void => {
  const { blink, pitchLid, blinkShutAt, hasLine = false } = input;

  for (const [side, shut] of [
    ["Left", blinkShutAt.left],
    ["Right", blinkShutAt.right],
  ] as const) {
    const bk = `eyeBlink${side}`;
    const dk = `eyeLookDown${side}`;
    const uk = `eyeLookUp${side}`;
    const wk = `eyeWide${side}`;
    const sk = `eyeSquint${side}`;
    const ck = `cheekSquint${side}`;

    const down = shapes[dk] ?? 0;
    const up = shapes[uk] ?? 0;
    const fileBlink = shapes[bk] ?? 0;
    const squintActive = (shapes[sk] ?? 0) > 0 || (shapes[ck] ?? 0) > 0;
    // B1670 (3): REST_LID_FLOOR only applies at calm rest (never added on top of squint/smile/scowl/laugh or a line's own curve).
    const restFloor = !hasLine && !squintActive ? REST_LID_FLOOR : 0;
    const passiveLid = Math.max(restFloor, pitchLid);
    const downEquiv = down * DOWN_TO_BLINK;

    if (down > 0 && downEquiv >= passiveLid) {
      // Non-additive: eyeLookDown is the largest upper-lid closing; passiveLid does not add on top.
      // Over a blink, linearly hand off from eyeLookDown to eyeBlink so the opening falls monotonically to 0.
      shapes[dk] = down * (1 - blink);
      if (bk in shapes) {
        shapes[bk] = Math.max(blink * shut, fileBlink * (1 - down));
      }
    } else {
      // Passive lid (rest floor or pitchLid) or blink is larger than eyeLookDown: do not stack them.
      if (down > 0) shapes[dk] = down * (1 - blink);
      if (bk in shapes) {
        const netPassive = Math.max(0, passiveLid - downEquiv);
        shapes[bk] = Math.max(fileBlink, Math.max(netPassive, blink) * shut);
      }
    }

    if (up > UP_DEADZONE && blink < 1) {
      if (wk in shapes) shapes[wk] = Math.max(shapes[wk]!, up * UP_WIDE_PER_LOOK);
      if (sk in shapes) shapes[sk] = Math.max(shapes[sk]!, up * UP_SQUINT_PER_LOOK);
    }

    if (wk in shapes) shapes[wk] = shapes[wk]! * (1 - blink);
  }
};
