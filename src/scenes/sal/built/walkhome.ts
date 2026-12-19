// HOW LONG HIS HANDS WALK HOME FROM A CUT SIP, in steps of his body, by the body's record alone (glass.json,
// cigar.json: the steps the glass is off the felt and the cigar out of his mouth). The drawer's walk
// (./man.ts, `walkHomeFrom`, a state that names the cut sip): the sip's own steps, one a drawn step, the shorter
// way to where the glass stands and the cigar is in his mouth, then the ease of CUT_SIP_EASE_STEPS; a sip cut
// before the glass is lifted or after the cigar is back: the ease alone. This count is never under the drawer's:
// where the drawer begins lower from the end of the hold at his lips, its way is that much shorter.
// No three, no clock: the puppet reads it (src/scenes/sal/character.ts, `homing.walk`).
import cigarSteps from "./cigar.json";
import glassSteps from "./glass.json";
import { SIP_LIPS_WINDOWS } from "./sip-windows";

/** The ease after the sip's own steps (./man.ts, CUT_SIP_EASE_STEPS; tests/men.salback holds the two equal). */
export const SIP_WALK_EASE_STEPS = 16;

const GLASS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const CIGAR = cigarSteps.performances as Readonly<Record<string, { out: number; back: number; steps: number }>>;

/**
 * Steps until the glass touches the felt during a named, unpaced walk home.
 * The whole walk (sipWalkSteps) includes the cigar and the final ease. They
 * decide which way he goes, but the left hand is free at the glass contact.
 * As in plan.ts, a cut while holding at his lips skips the remaining hold.
 */
export const sipGlassReturnSteps = (variant: number, cut: number): number | null => {
  const name = `sal.action.sip.${variant + 1}`;
  const glass = GLASS[name];
  if (!glass || !(cut > glass.grab && cut < glass.back)) return null;
  const cigar = CIGAR[name];
  const lips = SIP_LIPS_WINDOWS[name];
  const from = lips && cut >= lips.holdStart && cut < lips.holdEnd ? lips.holdEnd : cut;
  const start = cigar ? Math.min(glass.grab, cigar.out - 1) : glass.grab;
  const end = cigar ? Math.max(cigar.back, glass.back) : glass.back;
  return cut - start <= end - from ? cut - glass.grab : glass.back - from;
};

/** The steps of his body from the cut of sip `variant` on its step `step` to the end of the walk home. */
export const sipWalkSteps = (variant: number, step: number): number => {
  const name = `sal.action.sip.${Math.max(0, Math.trunc(variant)) + 1}`;
  const g = Object.prototype.hasOwnProperty.call(GLASS, name) ? GLASS[name] : undefined;
  const c = Object.prototype.hasOwnProperty.call(CIGAR, name) ? CIGAR[name] : undefined;
  if (!g || !Number.isFinite(step)) return 0;
  const at = Math.max(0, Math.min(g.steps - 1, Math.trunc(step)));
  const glassOff = at > g.grab && at < g.back;
  const cigarOff = !!c && at >= c.out && at < c.back;
  if (!glassOff && !cigarOff) return at >= g.steps - 1 ? 0 : SIP_WALK_EASE_STEPS;
  const start = c ? Math.min(g.grab, c.out - 1) : g.grab;
  const end = c ? Math.max(c.back, glassOff ? g.back : 0) : g.back;
  return Math.min(at - start, end - at) + SIP_WALK_EASE_STEPS;
};
