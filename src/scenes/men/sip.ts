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

/**
 * A MAN'S OWN WAY OF GIVING THE LOOK BACK AFTER `back` (the lead's B2145 (3) and B2182 (3), Dec 6, 2026: "the
 * release is spread so that the head's step there is under 0.24 rad", "sipShareAt after back").
 * `fall`: the part of the look's turn given back on each drawn step after `back`, the first of them on the step
 * after `back`; they sum to 1. A clip with fewer steps after `back` than `fall` has: the common share.
 *
 * Vince: the common share gives back 0.074, 0.185, 0.241, 0.241, 0.185, 0.074 of the turn on the six steps after
 * `back` (eased). A look begun while he drinks is all given back in those steps, and the two middle ones carry
 * 0.241 of it each on top of the clip's own turn of the head. What was read for it is in tests/men.siprelease's
 * head. His value: the same six steps (the lead's B706 (1): "nothing again 6 steps after it"), each giving back
 * the same sixth, so that no step carries more than 0.167 of the turn.
 *
 * Donnie (the lead's B2182 (5): his far wrists; the seam with the men's builder: before the grab his, after
 * `back` here). MEASURED with the look's shoulders' yaw at rest 20.0 degrees (src/scenes/men/sipyaw.tool.ts,
 * rough): after `back` his right wrist's own steps are slow ones beside the glass and then three fast ones home
 * (sip.1 steps 30 to 35 with the yaw at 0: 26.5, 26.6, 26.7, 47.8, 46.8, 46.9 mm; sip.2 steps 29 to 33: 39.8,
 * 39.9, 47.8, 46.8, 46.8), and with the common share the turn coming back lengthens the second fast one over the
 * bar (at 20.0: sip.1 51.2, 66.2, 54.6; sip.2 54.1, 72.9, 57.6). Two things bound his release. The fast steps:
 * the first of them takes a large part of the turn and stays short, the two after it take a tenth each. The slow
 * steps: the hand is still at the standing glass, and a turn given back too soon carries it through the glass
 * (MEASURED with 0.28, 0.28, 0.28, 0.08, 0.08 for all three sips: 18 reads of the hand more than 2 mm inside the
 * wall and 14 inside the hollow at 20.0, the deepest 18.3 mm, where the common share reads 0). So sip.1 and sip.3,
 * six steps after `back`, keep nearly the common share on the three slow steps, and sip.2, whose clip ends a step
 * sooner and whose hand leaves the glass faster, has a list of its own (`short`, by the steps left after `back`).
 * Nothing comes 6 steps after `back` (B706 (1)). No fall is larger than the common share's largest in his clips
 * (0.296 in sip.2).
 */
export interface SipRelease {
  fall: readonly number[];
  /** The list of a sip with exactly this many drawn steps after `back`, where a clip that ends sooner needs its own. */
  short?: Readonly<Record<number, readonly number[]>>;
}
export const SIP_RELEASE: Readonly<Partial<Record<"Vince" | "Donnie", SipRelease>>> = {
  Vince: { fall: Array.from({ length: SIP_EASE_STEPS }, () => 1 / SIP_EASE_STEPS) },
  Donnie: { fall: [0.09, 0.2, 0.25, 0.26, 0.1, 0.1], short: { 5: [0.26, 0.28, 0.26, 0.1, 0.1] } },
};
/** The falls of a man's own release in this sip: its list for the steps the clip has after `back`, else the man's. */
export const releaseFallOf = (row: Readonly<SipRow>, release: Readonly<SipRelease>): readonly number[] => release.short?.[row.steps - 1 - row.back] ?? release.fall;

/**
 * A MAN'S OWN COUNT of drawn steps the look's turn is eased out over before `grab` and in over after `back`
 * (the lead's B1750 (1), Dec 6, 2026: "the turn is taken off over as many ticks as keep every step of the wrist
 * at 40 mm or less, eased at both ends"). No value: `SIP_EASE_STEPS`.
 *
 * Donnie, MEASURED on his film body at every row of src/scenes/men/sipyaw.rows.json before this value (dbefe066):
 * every one of his right wrist's steps over 60 mm (124 at -20.0 degrees of the shoulders at rest, 102 at +20.0;
 * the longest 73.0 mm) stood on a step in which the shoulders turned: his sips grabbed at step 5 or 6, so the
 * whole turn came off in 5 or 6 steps, laid over a reach that itself went 47 mm a step. His sips now reach over
 * 11 steps (pipeline/blender/donnie/actions.json; the lead's B1780 (2): the shortest reach that keeps 40 mm,
 * a reach of 10 read 49.4 mm at +20.0) and the turn is taken off over all of them: the count is
 * larger than his clips' `grab` so that each clip eases over the steps it has. His plus side ends sooner
 * (`SIP_EASE_PLUS`). The numbers after it are the file's and the rows of tests/men.sipease.test.ts.
 */
export const SIP_EASE_STEPS_OF: Readonly<Partial<Record<"Vince" | "Donnie", number>>> = { Donnie: 16 };

/**
 * The share of the look's turn taken off at a step of a sip: 0 up to `grab` - `steps`, 1 from `grab` to `back`,
 * 0 from `back` + `steps` (`steps`: 6, or the man's own count, SIP_EASE_STEPS_OF). With a man's own `release` the
 * steps after `back` are his (SIP_RELEASE) and `steps` is not read there; the rest is not changed.
 */
export const sipShareAt = (row: Readonly<SipRow>, step: number, release?: Readonly<SipRelease>, steps: number = SIP_EASE_STEPS): number => {
  if (step >= row.grab && step <= row.back) return 1;
  const fall = release ? releaseFallOf(row, release) : null;
  if (fall && step > row.back && fall.length <= row.steps - 1 - row.back) {
    const done = step - row.back;
    if (done >= fall.length) return 0;
    let left = 1;
    for (let i = 0; i < done; i++) left -= fall[i]!;
    return Math.min(1, Math.max(0, left));
  }
  if (step < row.grab) {
    const over = Math.min(steps, row.grab);
    return over <= 0 ? 0 : smooth((step - (row.grab - over)) / over);
  }
  const over = Math.min(steps, row.steps - 1 - row.back);
  return over <= 0 ? 0 : 1 - smooth((step - row.back) / over);
};

/**
 * The share taken off for what is drawn. Into a sip it is the sip's own from its first step (mixed with the
 * going-over it rose slower and then jumped by 0.34 at the going-over's end: MEASURED 0.3395 rad of Vince's head
 * in one drawn step, over the 0.30 bar of tests/men.headturn.test.ts). Out of a sip into another performance it
 * falls with the going-over as the pose does (src/scenes/men/drawn.ts).
 */
export const lookOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, release?: Readonly<SipRelease>, steps: number = SIP_EASE_STEPS): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipShareAt(row, d.step, release, steps) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = lookOffAt(rows, d.from, release, steps);
  return before > own ? before + (own - before) * d.mix : own;
};

/**
 * A MAN'S OWN EASE BEFORE THE GRAB WHERE HIS SHOULDERS ARE TURNED TO THE PLUS SIDE (the lead's B1651 (5): "the
 * ease for Vince alone, as a value by man; Donnie's value and rows stay as they are").
 * `steps`: the drawn steps the look's turn is taken off over; `before`: how many steps before `grab` it is all off.
 *
 * Vince, MEASURED on his film body with the look's point handed through heldLookPoint: from +20.0 degrees of the
 * shoulders at rest half the turn is still on at step 9 of a whole sip (grab at 12); the shoulders stand at 7.61
 * degrees there and carry the hand 60.2 mm across the glass's mouth while the clip already has it coming down,
 * and one point of the hand stood 9.8 mm inside the glass's hollow (8 reads over the cuts and the sips whole).
 * With 8 steps that end 2 before the grab the shoulders stand at 0.66 degrees there and the row read 0, with no
 * wrist step more over 60 mm at any of his 13 yaws on either tier. The minus side keeps the common ease: every
 * sooner ending tried there put his right wrist over 60 mm at -16.2 (60.7 to 76.7 mm).
 * Donnie had none on his sips of 34 to 38 steps: the same ease put his right wrist over 60 mm from +6.1 on (13
 * steps, 62.6 mm, to 146 steps, 98.1 mm at +20.0) where the common ease read 0 up to +8.9.
 *
 * Donnie's own, on his longer sips (the lead's B1750 (1) and B1780 (2), Dec 6, 2026; `SIP_EASE_STEPS_OF`): 8
 * steps that end 3 before the grab, and `after`: the turn stays off 3 steps after the back and is put back over
 * 8. MEASURED on both tiers on a reach of 10 steps with the minus side's ease on both sides: from +12.1 degrees
 * points of his hand stood inside his
 * standing glass (at +20.0 36 reads in the wall, 36 in the hollow, the deepest 14.1 mm) on the drawn steps between
 * the poses glass_off and glass_way, on the way in and on the way home, where half the turn was still on. With
 * this value the turn is off before the hand stands there, both ways.
 */
export interface SipEasePlus {
  steps: number;
  before: number;
  /**
   * The share's own rise on each of its steps, the last of them on the step `before` steps before the grab; they
   * sum to 1 and `steps` is their count. Given, it is read in place of the eased rise.
   */
  rise?: readonly number[];
  /**
   * Where given: after `back` the turn stays all off for this many steps and is then put back over `steps`.
   * Not read where the man has a release of his own (SIP_RELEASE; the lead's B706 (1), B2211 (2)).
   */
  after?: number;
}
export const SIP_EASE_PLUS: Readonly<Partial<Record<"Vince" | "Donnie", SipEasePlus>>> = { Vince: { steps: 8, before: 2 }, Donnie: { steps: 8, before: 3, after: 3 } };

/**
 * A MAN'S OWN EASE BEFORE THE GRAB WHERE HIS SHOULDERS ARE TURNED TO THE MINUS SIDE (the lead's B2120 (3), Dec 6,
 * 2026: "a longer or eased taking-off, so that the share's largest step times the yaw it meets stays at or under
 * 3.0 degrees. No bar is raised"). Read as the plus side's is (`sipSharePlusAt`): `steps` drawn steps ending
 * `before` steps before the grab.
 *
 * Vince: the common share moves 0.241 a drawn step in its middle (6 steps, eased). MEASURED over the nights of
 * seeds 2, 1987 and 3 (silent lengths, his rough files): his shoulders stand at up to -15.07 degrees where a sip
 * begins, and 9 drawn steps of his sips' beginnings turned them 3.21 to 3.88 degrees (tests/men.sipbegin, the
 * holds' builder's row). His grab is on step 12. His share on this side rises 0.03, 0.04, 0.04 on steps 4, 5
 * and 6 and then 0.89 / 6 (0.1483) on each of steps 7 to 12: 2.24 degrees a step at -15.07, 2.97 at the
 * shoulders' bound of 20.
 * WHY THIS RISE. Three things were read for each shape tried (MEASURED, Dec 6, 2026, his rough files):
 *  (a) the share's largest step times 20 degrees, against the lead's 3.0;
 *  (b) his right wrist's longest drawn step at -20.0 and -16.1 degrees of the shoulders (src/scenes/men/
 *      sipyaw.tool.ts, the bar 60 mm), which rises with what the share moves on steps 4 and 5, where his hand
 *      leaves the table fastest and a cut sip comes home through them;
 *  (c) his head's turn in one drawn step at tick 27,896 of the night of seed 1987 (tests/men.headturn; his sip
 *      from tick 27,872, its step 6), where the look itself turns the head 0.21 rad in that step and every 0.01 of
 *      the share moved there adds 0.004 rad; the night's largest elsewhere is 0.2331 rad.
 *    the common ease (6 eased steps):   (a) 4.81   (b) 58.4 mm, 0 steps over       (c) under 0.2331
 *    10 eased steps:                    (a) 2.96   (b) 64.5 mm, 78 and 38 over     (c) under 0.2331
 *    8 even steps:                      (a) 2.50   (b) 65.8 mm, 38 and 38 over     (c) not read
 *    7 even steps:                      (a) 2.86   (b) 54.7 mm, 0 over             (c) 0.2636
 *    6 even steps:                      (a) 3.33   (b) 55.6 mm, 0 over             (c) not read
 *    0.10, then 0.15 six times:         (a) 3.00   (b) 54.7 mm, 0 over             (c) 0.2527
 *    0.02, 0.08, then 0.15 six times:   (a) 3.00   (b) 55.8 mm, 0 over             (c) 0.2448
 *    0.06, 0.04, then 0.15 six times:   (a) 3.00   (b) 59.5 mm, 0 over             (c) 0.2288
 *    0.08, 0.04, then 0.1467 six times: (a) 2.93   (b) 61.4 mm, 38 and 38 over     (c) not read
 *    this rise:                         (a) 2.97   (b) 57.7 mm, 0 over             (c) see tests/men.headturn's pin
 * Donnie has none: his grab is on step 5 or 6 and the share has no more steps than those.
 */
const VINCE_MINUS_RISE: readonly number[] = [0.03, 0.04, 0.04, ...Array.from({ length: 6 }, () => 0.89 / 6)];
export const SIP_EASE_MINUS: Readonly<Partial<Record<"Vince" | "Donnie", SipEasePlus>>> = { Vince: { steps: VINCE_MINUS_RISE.length, before: 0, rise: VINCE_MINUS_RISE } };

/** The shoulders' yaw of the look, radians, from which the plus side's share is taken whole (3 degrees); at 0 and under, none of it. */
export const SIP_EASE_PLUS_FULL_RAD = (3 * Math.PI) / 180;

/**
 * The share taken off on the plus side at a step of a sip: before `grab` by the man's own value, from `grab` on
 * the common share (the easing back in after `back` is not changed). No value, or a clip whose grab comes within
 * `before` steps of its start: the common share.
 */
export const sipSharePlusAt = (row: Readonly<SipRow>, step: number, ease: Readonly<SipEasePlus> | undefined, release?: Readonly<SipRelease>, steps: number = SIP_EASE_STEPS): number => {
  if (!ease) return sipShareAt(row, step, release, steps);
  if (step >= row.grab) {
    if (release || ease.after === undefined || step <= row.back) return sipShareAt(row, step, release, steps);
    const from = row.back + ease.after;
    const room = row.steps - 1 - from;
    if (room <= 0) return sipShareAt(row, step, release, steps);
    return 1 - smooth((step - from) / Math.min(ease.steps, room));
  }
  const end = row.grab - ease.before;
  if (end <= 0) return sipShareAt(row, step, undefined, steps);
  const over = Math.min(ease.steps, end);
  if (ease.rise) {
    // A clip with fewer steps before its grab than the rise has: the common share.
    if (ease.rise.length > end) return sipShareAt(row, step, undefined, steps);
    let sum = 0;
    for (let i = 0; i < ease.rise.length; i++) if (step >= end - ease.rise.length + 1 + i) sum += ease.rise[i]!;
    return Math.min(1, sum);
  }
  return smooth((step - (end - over)) / over);
};

/** The two shares for what is drawn: `off` is `lookOffAt`'s number, `plus` the same read with the plus side's share. */
export interface LookOff {
  off: number;
  plus: number;
  /** The same read with the minus side's share, where the man has one (SIP_EASE_MINUS). */
  minus?: number;
}
const plusOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, ease: Readonly<SipEasePlus>, release: Readonly<SipRelease> | undefined, steps: number): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipSharePlusAt(row, d.step, ease, release, steps) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = plusOffAt(rows, d.from, ease, release, steps);
  return before > own ? before + (own - before) * d.mix : own;
};
export const lookOffsAt = (
  rows: ReadonlyMap<string, SipRow>,
  d: Readonly<Drawn>,
  ease: Readonly<SipEasePlus> | undefined,
  easeMinus?: Readonly<SipEasePlus>,
  release?: Readonly<SipRelease>,
  steps: number = SIP_EASE_STEPS,
): LookOff => {
  const off = lookOffAt(rows, d, release, steps);
  return { off, plus: ease ? plusOffAt(rows, d, ease, release, steps) : off, ...(easeMinus ? { minus: plusOffAt(rows, d, easeMinus, release, steps) } : {}) };
};

/**
 * A SIP CUT BY ANOTHER PERFORMANCE GIVES THE LOOK BACK BY ITS OWN RELEASE (the lead's B2284 (2), Dec 7, 2026: "the
 * share in a cut may leave the mix. It comes back by its own release, the falls a whole sip uses, so that no step
 * of the mount reads 0.24 rad or more").
 * MEASURED before it on the side branch's longer sips (the night of seed 3, ticks 37,956 to 37,964, Donnie): his
 * lean back cuts sip.3 and `lookOffAt` lets the share fall with the going-over's mix (0.2, 0.42, 0.9: the share
 * 0.800, 0.580, 0.100); the step of 0.48 of the turn turned the head's mount 0.2841 rad in one drawn step.
 *
 * `before`: what was drawn on the step before the performance's own first step (a man's `enteredOf`, its
 * `before`: the cut sip's last drawn step, after its own steps home where it has them). `since`: the drawn steps
 * since then, 1 on the performance's first own step.
 */
export interface SipCut {
  before: Readonly<Drawn>;
  since: number;
}
/**
 * The part of the share the cut sip had on its last drawn step that is still off `since` steps after it: the
 * falls of the sip's release (`releaseFallOf`) go on from where the sip stood, as if its steps after `back` were
 * drawn (a sip cut up to `back` begins the list). 0 from the list's end on (B706 (1)). Null where the man has no
 * release, where there is no cut, or where what was drawn before is no sip's step: the mix, as before.
 */
export const sipCutLeft = (rows: ReadonlyMap<string, SipRow>, cut: Readonly<SipCut> | null | undefined, release?: Readonly<SipRelease>): number | null => {
  if (!cut || !release || !(cut.since >= 1)) return null;
  const row = cut.before.as === "PLAYS" ? rows.get(cut.before.name) : undefined;
  if (!row) return null;
  const fall = releaseFallOf(row, release);
  const left = (x: number): number => {
    if (x >= fall.length) return 0;
    let l = 1;
    for (let i = 0; i < x; i++) l -= fall[i]!;
    return Math.max(0, l);
  };
  const done = Math.max(0, cut.before.step - row.back);
  const at = left(done);
  return at > 0 ? Math.min(1, left(done + cut.since) / at) : 0;
};
/** What is drawn, on its own step alone (no going-over read). */
const ownOf = (d: Readonly<Drawn>): Drawn => ({ name: d.name, step: d.step, as: d.as });
/**
 * `lookOffAt` with a cut sip's release: the larger of the share of what is drawn on its own step (a sip begun
 * over the cut one rises by its own share) and the share the cut sip had on its last drawn step times the part
 * still off. The going-over's mix is not read. No cut's release (`sipCutLeft` null): `lookOffAt`.
 */
export const lookOffCutAt = (
  rows: ReadonlyMap<string, SipRow>,
  d: Readonly<Drawn>,
  cut: Readonly<SipCut> | null | undefined,
  release?: Readonly<SipRelease>,
  steps: number = SIP_EASE_STEPS,
): number => {
  const part = sipCutLeft(rows, cut, release);
  if (part === null) return lookOffAt(rows, d, release, steps);
  const own = lookOffAt(rows, ownOf(d), release, steps);
  return part <= 0 ? own : Math.max(own, lookOffAt(rows, cut!.before, release, steps) * part);
};
/** `lookOffsAt` with a cut sip's release, each share as `lookOffCutAt` has it. */
export const lookOffsCutAt = (
  rows: ReadonlyMap<string, SipRow>,
  d: Readonly<Drawn>,
  cut: Readonly<SipCut> | null | undefined,
  ease: Readonly<SipEasePlus> | undefined,
  easeMinus?: Readonly<SipEasePlus>,
  release?: Readonly<SipRelease>,
  steps: number = SIP_EASE_STEPS,
): LookOff => {
  const part = sipCutLeft(rows, cut, release);
  if (part === null) return lookOffsAt(rows, d, ease, easeMinus, release, steps);
  const own = lookOffsAt(rows, ownOf(d), ease, easeMinus, release, steps);
  if (part <= 0) return own;
  const was = lookOffsAt(rows, cut!.before, ease, easeMinus, release, steps);
  return {
    off: Math.max(own.off, was.off * part),
    plus: Math.max(own.plus, was.plus * part),
    ...(own.minus !== undefined || was.minus !== undefined ? { minus: Math.max(own.minus ?? own.off, (was.minus ?? was.off) * part) } : {}),
  };
};

/**
 * The face with `off` of the look's turn of head, neck and shoulders taken away (0: the same object). Everything
 * else is the reader's. Given the two shares, the one taken is `off` where the look's own shoulders' yaw is 0 or
 * on the minus side, `plus` from 3 degrees on the plus side, and between them it rises smoothly with the yaw
 * (no jump of the head where a look crosses the middle). With a `minus` share it is that one from 3 degrees on
 * the minus side, reached the same way.
 */
export const lookEased = (face: Face, share: number | Readonly<LookOff>): Face => {
  const off =
    typeof share === "number"
      ? share
      : face.shoulders.yaw < 0 && share.minus !== undefined
        ? share.off + (share.minus - share.off) * smooth(-face.shoulders.yaw / SIP_EASE_PLUS_FULL_RAD)
        : share.off + (share.plus - share.off) * smooth(face.shoulders.yaw / SIP_EASE_PLUS_FULL_RAD);
  if (off <= 0) return face;
  const keep = 1 - Math.min(1, off);
  return {
    ...face,
    head: { yaw: face.head.yaw * keep, pitch: face.head.pitch * keep, roll: face.head.roll * keep },
    shoulders: { yaw: face.shoulders.yaw * keep },
  };
};
