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
/** Approximate eyeBlink equivalent per unit eyeLookDown so micro-darts do not drop below pitchLid. */
const DOWN_TO_BLINK = 0.45;
/** Per-man downward-look lid balance so L and R openings stay within 1 px with both showing the disc (B1744 (6)(b)). */
const DOWN_BALANCE_BY_MAN: Partial<Record<ManName, { downScale: number; left: number; right: number }>> = {
  // B1883 (3): Sal quarter-floor on 0e7741db (0.081 / 0.0855 at down=0.90).
  Sal: { downScale: 0.2, left: 0.09, right: 0.095 },
  // B1921 (3) / B1946 (3): Vince at his cards -> 0.45 at down=0.90 (far lid gap grows at 0.18).
  Vince: { downScale: 0.5, left: 0, right: 0 },
  // B1927 (5): Donnie at his cards -> 0.45 at down=0.90 (near eye >= 7 px opening, >= 40 px ball both tiers).
  Donnie: { downScale: 0.5, left: 0, right: 0 },
};
/** Per-man half-blink right-lid balance (peaks at blink=0.5, zero at 0 and 1) so L and R stay within 1 px (B1744 (6)(d)). */
const HALF_BLINK_RIGHT_BALANCE_BY_MAN: Partial<Record<ManName, number>> = {
  Sal: 0.03,
  Vince: 0.06,
};

export interface LidRuleInput {
  man?: ManName;
  blink: number;
  pitchLid: number;
  blinkShutAt: { left: number; right: number };
  /** True when a performance line is actively driving the face (its own eyeBlink curve stands). */
  hasLine?: boolean;
}

export const applyLidRule = (shapes: Record<string, number>, input: LidRuleInput): void => {
  const { man, blink, pitchLid, blinkShutAt } = input;
  const downBal = man ? DOWN_BALANCE_BY_MAN[man] : undefined;
  const halfBlinkRight = man ? (HALF_BLINK_RIGHT_BALANCE_BY_MAN[man] ?? 0) : 0;

  for (const [side, shut] of [
    ["Left", blinkShutAt.left],
    ["Right", blinkShutAt.right],
  ] as const) {
    const bk = `eyeBlink${side}`;
    const dk = `eyeLookDown${side}`;
    const wk = `eyeWide${side}`;
    const sk = `eyeSquint${side}`;
    const ck = `cheekSquint${side}`;
    const down = shapes[dk] ?? 0;
    const fileBlink = shapes[bk] ?? 0;
    const squintActive = (shapes[sk] ?? 0) > 0 || (shapes[ck] ?? 0) > 0;
    const downEquiv = down * DOWN_TO_BLINK;
    const balGain = side === "Left" ? (downBal?.left ?? 0) : (downBal?.right ?? 0);
    const sideBal = down > 0.1 ? balGain * down : 0;
    // B1744 (6)(d): convex handoff over a blink on downward look + per-man half-blink L/R balance.
    // B2766 (3): blink's tail (0 < blink < 1) yields under active eye/cheek squeeze so it does not stack
    // on top of the squeeze (at D2.10 f35: eyeBlink ~0.20..0.22 matching K1); full blinks (blink === 1)
    // still close to shut and non-squint blinks stay unchanged.
    const squeeze = Math.min(1, (shapes[sk] ?? 0) * 0.5 + (shapes[ck] ?? 0) * 0.8);
    const tailScale = blink > 0 && blink < 1 && squeeze > 0 ? 1 - (1 - blink) * squeeze * 0.85 : 1;
    const blinkEff = Math.min(1, blink + (side === "Right" ? halfBlinkRight * 4 * blink * (1 - blink) : 0)) * tailScale;
    if (down > 0) {
      const baseDown = down > 0.1 && downBal ? down * downBal.downScale : down;
      shapes[dk] = baseDown * (1 - blink);
    }

    if (down > 0 && downEquiv >= pitchLid) {
      // Non-additive (B1744 (6)(b)): eyeLookDown owns the upper-lid drop; pitchLid does not stack on top.
      // B1744 (6)(c): during a laugh/squint, never reduce fileBlink below the laugh's own.
      if (bk in shapes) {
        const ownBlink = squintActive ? fileBlink : fileBlink * (1 - down);
        shapes[bk] = Math.max(blinkEff * shut, sideBal * shut, ownBlink);
      }
    } else {
      if (bk in shapes) {
        const netPitch = Math.max(0, pitchLid - downEquiv);
        shapes[bk] = Math.max(fileBlink, Math.max(netPitch, sideBal, blinkEff) * shut);
      }
    }
    if (wk in shapes) {
      const up = shapes[`eyeLookUp${side}`] ?? 0;
      const upWide = !squintActive && up > 0.15 ? 0.35 * (up - 0.15) : 0;
      shapes[wk] = Math.max(shapes[wk]!, upWide) * (1 - blink);
    }
  }
};
