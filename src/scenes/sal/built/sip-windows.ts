// One clock for the glass, the drawn head and the quiet reaction after a drink.
// Deliberately data-only: a face read must not import the renderer.
/** Per-variant sip-at-lips blending windows (steps, inclusive endpoints, 15 Hz puppet steps). */
interface SipWindow {
  /** First step where IK weight starts ramping up from 0 (> row.grab). */
  liftStart: number;
  /** First step at full lips contact & fill-angle tilt (weight = 1). */
  holdStart: number;
  /** Last step at full lips contact & fill-angle tilt (weight = 1). */
  holdEnd: number;
  /** First step where IK weight returns to 0 (< row.back). */
  lowerEnd: number;
}

export const SIP_LIPS_WINDOWS: Readonly<Record<string, SipWindow>> = {
  "sal.action.sip.1": { liftStart: 12, holdStart: 26, holdEnd: 30, lowerEnd: 45 },
  "sal.action.sip.2": { liftStart: 14, holdStart: 38, holdEnd: 38, lowerEnd: 60 },
  "sal.action.sip.3": { liftStart: 13, holdStart: 28, holdEnd: 28, lowerEnd: 44 },
};
