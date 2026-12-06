// WHILE A MAN DRINKS, HIS HEAD IS THE CLIP'S AND NOT THE LOOK'S (Vince and Donnie).
// The lead's rulings B652, B667 and B689 (Dec 5, 2026): "every sip of both men holds the bars of Sal's sip and
// at most 45 degrees at the lips, held by a test, with the TABLE's glass in the hand".
//
// MEASURED before this file (rough tier, the night of seed 2, at the steps where the hand is highest): the look
// turned Vince's head between 33 degrees toward the player and 24 toward Sal and pitched it between 0 and 26
// degrees down, so his mouth stood anywhere in 81 mm of height (Donnie's: 84 mm). A hand that carries a glass
// to one place cannot meet a mouth that is somewhere in that. The shoulders' share of a look also swings both
// arms: the hand came to the glass up to 20.7 mm beside where the clip puts it.
//
// So, for the steps of a sip, the look's turn of the head, the neck and the shoulders is taken off by a share:
// nothing until 6 drawn steps before the hand is at the glass, all of it from that step (`grab`) to the step
// the glass is back (`back`), and nothing again 6 steps after it, eased between (the lead's B706 (1)). Through a going-over (a
// change of action) the share is mixed as the pose is. The eyes, the lids and the mouth stay the reader's: he
// may still glance at whoever he was looking at. Nothing in src/faces is changed; the reader is called as before.
//
// No three.js here: Node tools and tests read it.
import type { Face } from "../../faces/types";
import type { Drawn } from "./drawn";

/** One sip of a body's file: the glass is at its rest up to and at `grab`, in the hand until `back`. */
export interface SipRow {
  grab: number;
  back: number;
  steps: number;
  /** The first step the hand is at its highest (the rim at the lips). */
  top: number;
  /** The last step the hand stands as at `top`: from the next one it lowers. */
  lowers: number;
}

/** A hold's place and turn in any one frame (the room, or the man's own before he is seated). */
export interface HoldPose {
  p: readonly [number, number, number];
  q: readonly [number, number, number, number];
}

const dist = (a: HoldPose["p"], b: HoldPose["p"]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The angle between two turns, degrees. From the difference's vector part: an arc cosine of a dot near 1 cannot tell 0 from 0.02 degrees. */
const turnDeg = (a: HoldPose["q"], b: HoldPose["q"]): number => {
  // conj(a) * b
  const x = a[3] * b[0] - a[0] * b[3] - a[1] * b[2] + a[2] * b[1];
  const y = a[3] * b[1] + a[0] * b[2] - a[1] * b[3] - a[2] * b[0];
  const z = a[3] * b[2] - a[0] * b[1] + a[1] * b[0] - a[2] * b[3];
  const w = a[3] * b[3] + a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return (2 * Math.atan2(Math.hypot(x, y, z), Math.abs(w)) * 180) / Math.PI;
};

/**
 * The row of one sip from the lifting hold's pose at every step of the clip (no breath, no look), y up.
 * The rule is the glass builder's (`npm run men:holds`, src/scenes/men/holds.tool.ts on agent/men-glass-holds):
 *   grab: before the hand's highest step and below the middle of its rise, the step the hold moved least to
 *         reach; of equal steps the last.
 *   back: after the hand's highest step, the first step at which the hold is in its pose at `grab` again (to
 *         0.05 mm and 0.01 degrees); with none, the step nearest it.
 * null where the clip has no such steps.
 */
export const sipRowOf = (hold: readonly HoldPose[]): SipRow | null => {
  const steps = hold.length;
  const ys = hold.map((h) => h.p[1]);
  const high = Math.max(...ys);
  const low = Math.min(...ys);
  const top = ys.findIndex((y) => y >= high - 1e-6);
  const lastTop = ys.length - 1 - [...ys].reverse().findIndex((y) => y >= high - 1e-6);
  const middle = (low + high) / 2;
  let grab = -1;
  let least = Infinity;
  for (let s = 1; s < top && ys[s]! < middle; s++) {
    const moved = dist(hold[s]!.p, hold[s - 1]!.p);
    if (moved <= least + 1e-7) {
      least = moved;
      grab = s;
    }
  }
  if (grab < 0) return null;
  let back = -1;
  let nearest = Infinity;
  for (let s = lastTop + 1; s < steps; s++) {
    const mm = dist(hold[s]!.p, hold[grab]!.p) * 1000;
    const deg = turnDeg(hold[s]!.q, hold[grab]!.q);
    if (mm <= 0.05 && deg <= 0.01) {
      back = s;
      break;
    }
    if (mm + deg < nearest) {
      nearest = mm + deg;
      back = s;
    }
  }
  if (back < 0) return null;
  let lowers = top;
  for (let s = top + 1; s < back; s++) {
    if (dist(hold[s]!.p, hold[top]!.p) * 1000 > 0.05 || turnDeg(hold[s]!.q, hold[top]!.q) > 0.01) break;
    lowers = s;
  }
  return { grab, back, steps, top, lowers };
};

/**
 * THE WAY HOME OF A SIP THAT IS CUT (the lead's ruling B706 (3), Dec 5, 2026: "the glass is never moved without
 * the hand. A sip cut between `grab` and `back` takes the glass home in the hand before the going-over").
 * `step` is the sip's step on the drawn step before the cut. The answer is the clip's own steps drawn after it,
 * one a drawn step, the last of them the step the glass stands at its place again; null where the glass is not
 * in the hand (at or before `grab`, at or after `back`). On the way up he goes back down the way he came; at
 * the lips or on the way down he lowers as the clip does. Every step is a step of the clip beside the one
 * before it, so the glass never moves faster than in a whole sip.
 */
export const wayHomeOf = (row: Readonly<SipRow>, step: number): number[] | null => {
  if (step <= row.grab || step >= row.back) return null;
  const out: number[] = [];
  if (step < row.top) for (let s = step - 1; s >= row.grab; s--) out.push(s);
  else for (let s = Math.max(step, row.lowers) + 1; s <= row.back; s++) out.push(s);
  return out;
};

/** The most drawn steps any way home of a sip takes. */
export const longestWayHome = (row: Readonly<SipRow>): number => Math.max(row.top - 1 - row.grab, row.back - row.lowers);

/**
 * THE WAY TO REST OF A SIP THAT HIS REST CUTS (the lead's rulings B1027 (4), "the clips' own steps home", B1123
 * (1) and B1134 (3), Dec 5, 2026). A line of his own cuts a sip and leaves him at rest. Up to that day the hand
 * went from where it was (the glass's place, once the glass stood again) to rest by the going-over: a straight
 * line in four drawn steps, a fifth of the gap a step. MEASURED: Vince's wrist 63.3 mm a step on it, and on the
 * page's nights his pads under the table's drawn top by up to 38.7 mm and in a pile of his stacks by up to
 * 30.7 mm (the holds' builder, seed 9 ticks 102656 and 41728), every such tick in the 17 after such a cut.
 * `step` is the sip's step on the drawn step before the cut. The answer is the clip's own steps drawn after it,
 * one a drawn step, to the clip's first step (on the way to the lips: back the way he came, past the glass's
 * place, where the glass is let go as the clip lets it go) or to its last (at the lips or after: on as the clip
 * goes). Null on the clip's first and last steps. The hand goes where a whole sip takes it, no faster.
 */
export const wayToRestOf = (row: Readonly<SipRow>, step: number): number[] | null => {
  if (step <= 0 || step >= row.steps - 1) return null;
  const out: number[] = [];
  if (step < row.top) for (let s = step - 1; s >= 0; s--) out.push(s);
  else for (let s = Math.max(step, row.lowers) + 1; s <= row.steps - 1; s++) out.push(s);
  return out;
};

/** The most drawn steps any way to rest of a sip takes. */
export const longestWayToRest = (row: Readonly<SipRow>): number => Math.max(row.top - 1, row.steps - 1 - row.lowers);

const smooth = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

/**
 * Drawn steps the look's turn is eased out over before `grab` and eased in over after `back`: 6 steps, 0.4 s at
 * 15 a second, the count Sal's scene eases by too (agreed with it, the lead's B706 (4), so the three men ease
 * alike). A clip whose `grab` comes sooner, or which ends sooner after `back`, eases over the steps it has.
 */
export const SIP_EASE_STEPS = 6;

/** The share of the look's turn taken off at a step of a sip: 0 up to `grab` - 6, 1 from `grab` to `back`, 0 from `back` + 6. */
export const sipShareAt = (row: Readonly<SipRow>, step: number): number => {
  if (step >= row.grab && step <= row.back) return 1;
  if (step < row.grab) {
    const over = Math.min(SIP_EASE_STEPS, row.grab);
    return over <= 0 ? 0 : smooth((step - (row.grab - over)) / over);
  }
  const over = Math.min(SIP_EASE_STEPS, row.steps - 1 - row.back);
  return over <= 0 ? 0 : 1 - smooth((step - row.back) / over);
};

/**
 * The share taken off for what is drawn. Into a sip it is the sip's own from its first step (mixed with the
 * going-over it rose slower and then jumped by 0.34 at the going-over's end: MEASURED 0.3395 rad of Vince's head
 * in one drawn step, over the 0.30 bar of tests/men.headturn.test.ts). Out of a sip into another performance it
 * falls with the going-over as the pose does (src/scenes/men/drawn.ts).
 */
// SCRATCH TRIAL (never pushed): on the PLUS side of the shoulders' yaw the look's turn is taken off over 8 steps that
// end 2 steps before the grab (grab - 10 to grab - 2); the minus side and the easing-in after `back` as they are.
const TRIAL_BEFORE = Number(process.env.TRIAL_BEFORE ?? 2), TRIAL_STEPS = Number(process.env.TRIAL_STEPS ?? 8);
const sipSharePlusAt = (row: Readonly<SipRow>, step: number): number => {
  if (step >= row.grab) return sipShareAt(row, step);
  const end = Math.max(0, row.grab - TRIAL_BEFORE);
  const over = Math.min(TRIAL_STEPS, end);
  return over <= 0 ? 1 : smooth((step - (end - over)) / over);
};
const offOf = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, share: (row: Readonly<SipRow>, step: number) => number): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? share(row, d.step) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = offOf(rows, d.from, share);
  return before > own ? before + (own - before) * d.mix : own;
};
let trialOff = -1, trialPlus = -1;
export const lookOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>): number => {
  const off = offOf(rows, d, sipShareAt);
  if (process.env.TRIAL_PLUS) { trialOff = off; trialPlus = offOf(rows, d, sipSharePlusAt); }
  return off;
};

/** The face with `off` of the look's turn of head, neck and shoulders taken away (0: the same object). Everything else is the reader's. */
export const lookEased = (face: Face, off0: number): Face => {
  const off = process.env.TRIAL_PLUS && off0 === trialOff && face.shoulders.yaw > 0 ? trialPlus : off0;
  if (off <= 0) return face;
  const keep = 1 - Math.min(1, off);
  return {
    ...face,
    head: { yaw: face.head.yaw * keep, pitch: face.head.pitch * keep, roll: face.head.roll * keep },
    shoulders: { yaw: face.shoulders.yaw * keep },
  };
};
