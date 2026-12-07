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
 * 0 from `back` + `steps` (`steps`: 6, or the man's own count).
 */
export const sipShareAt = (row: Readonly<SipRow>, step: number, steps: number = SIP_EASE_STEPS): number => {
  if (step >= row.grab && step <= row.back) return 1;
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
export const lookOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, steps: number = SIP_EASE_STEPS): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipShareAt(row, d.step, steps) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = lookOffAt(rows, d.from, steps);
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
  /** Where given: after `back` the turn stays all off for this many steps and is then put back over `steps`. */
  after?: number;
}
export const SIP_EASE_PLUS: Readonly<Partial<Record<"Vince" | "Donnie", SipEasePlus>>> = { Vince: { steps: 8, before: 2 }, Donnie: { steps: 8, before: 3, after: 3 } };

/** The shoulders' yaw of the look, radians, from which the plus side's share is taken whole (3 degrees); at 0 and under, none of it. */
export const SIP_EASE_PLUS_FULL_RAD = (3 * Math.PI) / 180;

/**
 * The share taken off on the plus side at a step of a sip: before `grab` by the man's own value, from `grab` on
 * the common share (the easing back in after `back` is not changed). No value, or a clip whose grab comes within
 * `before` steps of its start: the common share.
 */
export const sipSharePlusAt = (row: Readonly<SipRow>, step: number, ease: Readonly<SipEasePlus> | undefined, steps: number = SIP_EASE_STEPS): number => {
  if (!ease) return sipShareAt(row, step, steps);
  if (step >= row.grab) {
    if (ease.after === undefined || step <= row.back) return sipShareAt(row, step, steps);
    const from = row.back + ease.after;
    const room = row.steps - 1 - from;
    if (room <= 0) return sipShareAt(row, step, steps);
    return 1 - smooth((step - from) / Math.min(ease.steps, room));
  }
  const end = row.grab - ease.before;
  if (end <= 0) return sipShareAt(row, step, steps);
  const over = Math.min(ease.steps, end);
  return smooth((step - (end - over)) / over);
};

/** The two shares for what is drawn: `off` is `lookOffAt`'s number, `plus` the same read with the plus side's share. */
export interface LookOff {
  off: number;
  plus: number;
}
const plusOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, ease: Readonly<SipEasePlus>, steps: number): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipSharePlusAt(row, d.step, ease, steps) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = plusOffAt(rows, d.from, ease, steps);
  return before > own ? before + (own - before) * d.mix : own;
};
export const lookOffsAt = (
  rows: ReadonlyMap<string, SipRow>,
  d: Readonly<Drawn>,
  ease: Readonly<SipEasePlus> | undefined,
  steps: number = SIP_EASE_STEPS,
): LookOff => {
  const off = lookOffAt(rows, d, steps);
  return { off, plus: ease ? plusOffAt(rows, d, ease, steps) : off };
};

/**
 * The face with `off` of the look's turn of head, neck and shoulders taken away (0: the same object). Everything
 * else is the reader's. Given the two shares, the one taken is `off` where the look's own shoulders' yaw is 0 or
 * on the minus side, `plus` from 3 degrees on the plus side, and between them it rises smoothly with the yaw
 * (no jump of the head where a look crosses the middle).
 */
export const lookEased = (face: Face, share: number | Readonly<LookOff>): Face => {
  const off =
    typeof share === "number" ? share : share.off + (share.plus - share.off) * smooth(face.shoulders.yaw / SIP_EASE_PLUS_FULL_RAD);
  if (off <= 0) return face;
  const keep = 1 - Math.min(1, off);
  return {
    ...face,
    head: { yaw: face.head.yaw * keep, pitch: face.head.pitch * keep, roll: face.head.roll * keep },
    shoulders: { yaw: face.shoulders.yaw * keep },
  };
};
