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
/**
 * A CUT SIP IS WALKED OUT (the lead's B2623 (1), laid by his B2679 (2) and B2708, Dec 7, 2026; written by the
 * holds' builder, laid on this file by the men's builder). After
 * the glass stands (and from a cut before the grab) the hand goes on along the clip's own steps away from the glass,
 * this many at the most, or to the clip's end: Donnie's whole way out (5 or 6 steps), Vince's to the step his hand
 * is at rest on (11 after `back`, to step 1 before the grab). MEASURED by him Dec 7 on 319aebc1 with his trial of
 * src/scenes/men/drawn.ts, rough, yaw 0, cuts by every game and react action with a point of the hand more than
 * 2 mm inside the standing glass: Vince 1,109 of 7,828 with 7 steps, 748 with 9, 462 with 10, 0 with 11.
 */
export const OUT_MOST_STEPS = 11;
export const wayHomeOf = (row: Readonly<SipRow>, step: number): number[] | null => {
  const lo = Math.max(0, row.grab - OUT_MOST_STEPS), hi = Math.min(row.steps - 1, row.back + OUT_MOST_STEPS);
  if (step <= lo || step >= hi) return null;
  const out: number[] = [];
  if (step < row.top) for (let s = step - 1; s >= lo; s--) out.push(s);
  else for (let s = Math.max(step, row.lowers) + 1; s <= hi; s++) out.push(s);
  return out;
};

/** The most drawn steps any way home of a sip takes. */
export const longestWayHome = (row: Readonly<SipRow>): number => Math.max(row.top - 1 - row.grab + row.grab - Math.max(0, row.grab - OUT_MOST_STEPS), row.back - row.lowers + Math.min(row.steps - 1, row.back + OUT_MOST_STEPS) - row.back);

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
 * head. His value WAS the same six steps (the lead's B706 (1): "nothing again 6 steps after it"), each giving back
 * the same sixth, so that no step carried more than 0.167 of the turn; it stood so till b6d9ada6.
 * NOW EIGHT (the lead's B6036 (3), Dec 10, 2026: "for Vince's release after back the eight stands in the place of
 * the six. ... B706 (1) stands for every other release, Donnie's among them"): the list below, written for the
 * clip of bb21df51 (B5762 (3); the note above VINCE_MINUS_RISE says its bars and its cost). The look is all back
 * at `back` + 8, two drawn steps later than with six; the largest step is 0.1959 of the turn. The lead's reason,
 * MEASURED on bb21df51 with six sixths: his right wrist over 60 mm at seven looks (to 70.1 mm), six second-start
 * rows 43 to 59 over, the money far at yaw -20 on 312 of 468 cuts; the eight reads 0 on each. tests/men.siprelease
 * holds the eight by value and holds each of his sips to 8 drawn steps after `back`, so that his list is read.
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
  /**
   * HIS OWN RISE BEFORE THE GRAB, BY THE CLIP'S OWN STEP (the lead's B2853): entry i is the part of the look's turn
   * taken off on the clip's step i + 1; the entries sum to 1, so the turn is all off from the clip's step
   * `riseByStep.length` on. Read in place of the common ease by every clip whose grab is at that step or later; a
   * clip that grabs sooner keeps the common ease.
   */
  riseByStep?: readonly number[];
  /**
   * HIS HEAD AND NECK'S OWN FALL AFTER `back` (the lead's B3804 (2), Dec 8, 2026, a trial: "the head and neck fall
   * by a list of their own, five equal steps of 0.20; the shoulders keep SIP_RELEASE.Donnie as it is"). Read as
   * `fall` is, for every sip of his with at least that many steps after `back` (one list; `short` is the
   * shoulders' alone). What it is for is in SIP_RELEASE.Donnie's note; how it is taken: `headReleaseOf`, `LookOff`.
   */
  headFall?: readonly number[];
  /**
   * HIS HEAD AND NECK'S OWN RISE BEFORE THE GRAB (the lead's B4332 (1), Dec 8, 2026: "the head's and the neck's own
   * rise in five fifths; the shoulders' riseByStep untouched"). Read as `riseByStep` is, by the head and neck alone,
   * and only by a man who has a `headFall` (`headReleaseOf`); where it is not given the head and neck rise by
   * `riseByStep`. What it is for is in SIP_RELEASE.Donnie's note.
   */
  headRise?: readonly number[];
}
export const SIP_RELEASE: Readonly<Partial<Record<"Vince" | "Donnie", SipRelease>>> = {
  // B5762 (3)'s list for the clip of bb21df51 (the note above VINCE_MINUS_RISE says what it is for, its bars and its cost).
  Vince: { fall: [0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748] },
  // DONNIE'S RISE. MEASURED with the common ease (src/scenes/men/sipyaw.rows.json on agent/whole-game-inhand
  // 5b720bc2, the same on both tiers): his right wrist 13, 41 and 41 steps over 60 mm at the shoulders' yaw at rest
  // 12.1, 15.9 and 20.0 degrees (to 73.0 mm), all before the grab. By parts at 20.0 degrees, sip.2 whole, the
  // clip's step 2: the share goes 0.104 -> 0.352 in that step, the shoulders turn 4.96 degrees, the wrist stands
  // 331 mm from the upright through spine_1, so the turn carries it 28.6 mm; the clip's own step is 46.9 mm; the
  // cosine between them is +0.85; together 72.9 mm. On the clip's steps 1 and 2 the turn adds to the clip's step,
  // on step 3 the cosine is -0.24 and from step 4 on -0.9. So little comes off on steps 1 and 2 and most on steps
  // 3 and 4. Of the two lists read (the other 0.12, 0.12, 0.29, 0.29, 0.18; both leave the same longest step) this
  // one has the smaller largest step, 0.28 against 0.29 (the common ease's largest is 0.296, sip.2). MEASURED with
  // it by the same tool: 0 steps over 60 mm at all 13 looks on both tiers, the longest 59.5 mm at 20.0 degrees
  // (sip.1 cut after step 4, drawn step 3 of the way): 0.5 mm of room. tests/men.farwrists.test.ts.
  // DONNIE'S HEAD AND NECK (B3804 (2), a trial). The faces' 2bad8517 (`youBlendAt`, src/faces/live.ts) turns his
  // head about 0.21 rad farther toward the player at rest (the faces' owner's finding, Dec 8, 2026), and sip.2's
  // list gives back 0.28 of the look in one drawn step: his head's largest step in a release went 0.1744 ->
  // 0.2306 rad (tests/men.siprelease). `fall` and `short` are bound by his wrists and the glass (above) and stay;
  // the wrists hang from the shoulders, not from the head and neck, so the head and neck give the look back by
  // five equal fifths. sip.1 and sip.3 have six steps after `back`: their sixth gives back none of the head's.
  // DONNIE'S HEAD AND NECK IN THE RISE (B4332 (1)). `riseByStep` takes 0.28 of the look off on each of the clip's
  // steps 3 and 4, and until this list the head and neck rose by it too: on the page's night (film, seed 2) his
  // head's step was 0.2352 and 0.2223 rad at ticks 12,300 and 12,304 of a sip.2 begun while he looks at the
  // player, 0.2081 and 0.2088 of it the share's part; on the three nights of tests/men.siprelease the share's part
  // was over 0.20 rad on 22 of 277 drawn steps of a rise, the largest 0.2281. `riseByStep` is bound by his wrists
  // (above) and stays; the head and neck take the look off by five equal fifths (`headRise`), on the same five
  // steps of the clip, all off from its step 5 on as before.
  Donnie: { fall: [0.09, 0.2, 0.25, 0.26, 0.1, 0.1], short: { 5: [0.26, 0.28, 0.26, 0.1, 0.1] }, riseByStep: [0.1, 0.12, 0.28, 0.28, 0.22], headFall: [0.2, 0.2, 0.2, 0.2, 0.2], headRise: [0.2, 0.2, 0.2, 0.2, 0.2] },
};
const HEAD_RELEASE = new WeakMap<Readonly<SipRelease>, SipRelease>();
/**
 * The release a man's head and neck give the look back by: his own with `headFall` for every list after `back`
 * (his rise before the grab is `headRise` where he has one, else the same `riseByStep`); null where he has no
 * `headFall`. The same object on every call.
 */
export const headReleaseOf = (release?: Readonly<SipRelease>): Readonly<SipRelease> | null => {
  if (!release?.headFall) return null;
  let own = HEAD_RELEASE.get(release);
  if (!own) HEAD_RELEASE.set(release, (own = { fall: release.headFall, ...((release.headRise ?? release.riseByStep) ? { riseByStep: release.headRise ?? release.riseByStep } : {}) }));
  return own;
};
/** The falls of a man's own release in this sip: its list for the steps the clip has after `back`, else the man's. */
export const releaseFallOf = (row: Readonly<SipRow>, release: Readonly<SipRelease>): readonly number[] => release.short?.[row.steps - 1 - row.back] ?? release.fall;

/**
 * The share of the look's turn taken off at a step of a sip: 0 up to `grab` - 6, 1 from `grab` to `back`, 0 from
 * `back` + 6. With a man's own `release` the steps after `back` are his (SIP_RELEASE), and the steps before the
 * grab where he has a `riseByStep`; from `grab` to `back` nothing is changed.
 */
export const sipShareAt = (row: Readonly<SipRow>, step: number, release?: Readonly<SipRelease>): number => {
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
    const rise = release?.riseByStep;
    if (rise && rise.length <= row.grab) {
      let sum = 0;
      for (let i = 0; i < rise.length && i < step; i++) sum += rise[i]!;
      return step >= rise.length ? 1 : Math.min(1, sum);
    }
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
export const lookOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, release?: Readonly<SipRelease>): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipShareAt(row, d.step, release) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = lookOffAt(rows, d.from, release);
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
 * Donnie has none: the same ease put his right wrist over 60 mm from +6.1 on (13 steps, 62.6 mm, to 146 steps,
 * 98.1 mm at +20.0) where the common ease reads 0 up to +8.9.
 */
export interface SipEasePlus {
  steps: number;
  before: number;
  /**
   * The share's own rise on each of its steps, the last of them on the step `before` steps before the grab; they
   * sum to 1 and `steps` is their count. Given, it is read in place of the eased rise.
   */
  rise?: readonly number[];
}
export const SIP_EASE_PLUS: Readonly<Partial<Record<"Vince" | "Donnie", SipEasePlus>>> = { Vince: { steps: 8, before: 2 } };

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
/*
 * VINCE'S RELEASE LIST FOR THE CLIP OF bb21df51, AS WORDS (the lead's B5762 (3), Dec 10, 2026, written 3:03 AM MT).
 * WORDS ONLY: no number of the code moves in the commit that adds this note; the lists below are built in one
 * scratch build after it and in no other. On no line but scratch/men_builder-b5749-clip; offered to no one.
 *
 * WHY. bb21df51's clip (grab 9, top 19, lowers 24, back 34, 43 steps; 18 steps the longest way home) has 8 drawn
 * steps after `back` and 9 before the grab, and its hand travels fastest where the lists of today move the look
 * most. MEASURED on bb21df51 (src/scenes/men/sipyaw.rows.json, both tiers alike): his right wrist over 60 mm on 5,
 * 25, 32, 90, 118, 118 and 118 drawn steps at the shoulders' yaw at rest -3.0, -5.9, -9.1, -11.9, -16.1, -16.8 and
 * -20.0 degrees, to 70.1 mm; his left to 64.9 mm; d132284d reads 0 over at all 13 looks, the longest 57.7 mm.
 *
 * THE LIST.
 *   after `back` (SIP_RELEASE.Vince.fall, 8 entries in place of six sixths; the part of the look given back on
 *   the clip's steps 35 to 42):        0.1959, 0.1650, 0.1924, 0.1666, 0.0658, 0.0640, 0.0755, 0.0748
 *   before the grab on the minus side (VINCE_MINUS_RISE, 9 entries as today; the part taken off on the clip's
 *   steps 1 to 9):                     0.0631, 0.0638, 0.0642, 0.0642, 0.1460, 0.1500, 0.1487, 0.1500, 0.1500
 *   The plus side's ease (8 steps ending 2 before the grab) and Donnie's lists stay as they are.
 *
 * HOW IT WAS FOUND: BY ARITHMETIC, NOT BY A BUILD. A probe on no commit wrote, on bb21df51 at each of the tool's
 * looks on both tiers, the two wrists, the hold's point and the chest on every drawn step of each sip whole and
 * cut by his rest after each step (21,348 records a tier). The shoulders' turn carries a wrist round the upright
 * through the chest (the same wrist read back from look 0 and from look -20 agrees within 0.01 mm), so any list's
 * steps can be worked out from those records. MEASURED of the arithmetic itself: on today's lists it gives the
 * made file's own numbers at all 9 different yaws on both tiers (the same counts, the same longest to 0.1 mm).
 * With the list above it gives (STATED by the arithmetic, UNKNOWN by run until the build):
 *   right wrist 0 steps over 60 mm at every look, the longest 59.85 mm (sip.1 cut after step 19, on the way home,
 *   the clip's step 35 at -20.0, -16.8 and -16.1; 59.84 mm on its step 36 at -11.9); left wrist 0 over, 56.84 mm;
 *   before the grab the longest 58.80 mm. THE ROOM IS 0.15 mm after `back` and 1.2 mm before the grab. The
 *   arithmetic's search found no 8 entries that leave more after `back` (the least longest step it reached is
 *   59.845 mm; not proven the least; Donnie's list has 0.5 mm of room). The film body's right wrist differs from the rough one's by up to 1.9 mm on some records;
 *   both tiers were worked and read the same to 0.01 mm at the longest steps.
 *
 * ITS BARS (worded before the build; none moves; a bar NOT MET is said by name and by how much, and there is no
 * third build):
 *   (a) src/scenes/men/sipyaw.rows.json, remade by its tool: Vince's 13 rows on each tier read R.stepsOver 0 and
 *       L.stepsOver 0 (the bar 60 mm), as on d132284d.
 *   (b) the five bars as they stand: B1 the longest way home 18 steps (not 21); B2 tests/men.wriststeps 0 of 338
 *       pairs over 60 mm; B3 tests/men.emptyhold: Vince at yaw 0 not over 748 of 4,532 cuts (16.50%); B4
 *       tests/men.moneyfar not over 252 and 11 of 663; B5 tests/men.pacestep not over its 7 rows.
 *   (c) the hand in his standing glass: 0 reads in its wall and 0 in its hollow at every look on both tiers
 *       (sipyaw.rows.json `hand`), and the cuts' made file the same.
 *
 * WHAT THE LIST COSTS IN THE LOOK'S TURN (it is a change of the look and is written as one):
 *   after `back` the look comes back over 8 drawn steps where today it is back in 6: it is whole only on the
 *   clip's last step (42), today two steps sooner. Its largest step is 0.1959 of the look, 3.92 degrees at the
 *   shoulders' bound of 20, where a sixth is 3.33: 0.58 degrees more in one drawn step. And it is no longer even:
 *   3.92, 3.30, 3.85, 3.33 degrees on the first four steps, then 1.32, 1.28, 1.51, 1.50: the turn slows to under
 *   half its pace at the fifth step and ends slowly. 0.72 of the look is back after four steps (today 0.67).
 *   before the grab the largest step is 0.1500, 3.00 degrees at 20: AT the lead's 3.0 of B2120 (3) with no room
 *   (today 0.1483, 2.97). The turn begins on the clip's step 1 with 1.26 degrees (today 0.60, 0.80, 0.80 on its
 *   first three): the clip has only 9 steps before its grab and all nine carry the turn.
 *   his head and neck have no list of their own (no `headFall`), so they give the look back by the same entries:
 *   his head's largest turn in one drawn step of a release and of a rise is UNKNOWN until tests/men.siprelease
 *   and tests/men.headturn are read on the build (STATED above for the rise: every 0.01 of the share adds about
 *   0.004 rad at the head).
 *
 * WHAT THE ARITHMETIC CANNOT SPEAK TO (UNKNOWN until read on the build, each by name): bar (c), the glass (the
 * probe has no point of the hand's skin; the hold's point stands 64 mm flat from where it set the glass down on
 * step 35 at -20.0, 58 mm today: a stand-in, not a read); B3 (its 792 of 3,696 cuts on bb21df51 are at yaw 0 after
 * cuts by every action's first variant, which the probe did not draw; its longest step at look 0 goes 66.7 -> 63.6 mm
 * in the probe's cuts by rest, still over 60: EXPECTED NOT MET still); B4 at yaw 0 and -20; B5's two pinned start
 * lists, red on bb21df51 with the clip's rows, which a release list does not write; tests/men.sipcuts' six
 * second-start rows (61.4 and 61.9 mm on bb21df51, a sip begun again while the look is still coming back);
 * the four nights. And three rows pin the lists of today by value and will read RED on the build as pins of the
 * list that is changed, not rewritten there: tests/men.lookbound (the minus rise and its steps 4 to 12),
 * tests/men.sip (the same rise), tests/men.siprelease (Vince's six sixths).
 *
 * THE ONE BUILD OF IT (the commit after the words' e21adde7; MEASURED on it Dec 10, 2026, 3:04 to 3:49 AM MT; no
 * third build). MET: (a) 0 steps over 60 mm at all 13 looks on both tiers, the longest right 59.9 mm, left 56.9;
 * (c) the hand 0 in the wall and 0 in the hollow at every look and in 0 of 5,376 and 1,008 cuts; B1 18 steps; B2 0
 * of 338; B4 138 of 468 cuts at yaw 0 and 0 of 468 at -20; the six second-start rows 0 of 1,416 each. NOT MET:
 * B3, 792 of 3,696 cuts (21.43%) against 748 of 4,532 (16.50%), the longest 63.7 mm, the count as on bb21df51;
 * tests/men.sip's chest step through the eases 1.78 mm against 1.5 (seed 2, tick 38,884, sip.1 step 3). Red as
 * pins: tests/men.pacestep's four (27 of 551 twice; the two start lists), tests/men.headturn (seed 1987, 0.2241
 * against the pinned 0.2597), and the three pins of the lists named above. So the clip is NOT offered.
 */
const VINCE_MINUS_RISE: readonly number[] = [0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15];
export const SIP_EASE_MINUS: Readonly<Partial<Record<"Vince" | "Donnie", SipEasePlus>>> = { Vince: { steps: VINCE_MINUS_RISE.length, before: 0, rise: VINCE_MINUS_RISE } };

/** The shoulders' yaw of the look, radians, from which the plus side's share is taken whole (3 degrees); at 0 and under, none of it. */
export const SIP_EASE_PLUS_FULL_RAD = (3 * Math.PI) / 180;

/**
 * The share taken off on the plus side at a step of a sip: before `grab` by the man's own value, from `grab` on
 * the common share (the easing back in after `back` is not changed). No value, or a clip whose grab comes within
 * `before` steps of its start: the common share.
 */
export const sipSharePlusAt = (row: Readonly<SipRow>, step: number, ease: Readonly<SipEasePlus> | undefined, release?: Readonly<SipRelease>): number => {
  if (!ease || step >= row.grab) return sipShareAt(row, step, release);
  const end = row.grab - ease.before;
  if (end <= 0) return sipShareAt(row, step);
  const over = Math.min(ease.steps, end);
  if (ease.rise) {
    // A clip with fewer steps before its grab than the rise has: the common share.
    if (ease.rise.length > end) return sipShareAt(row, step);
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
  /**
   * The share taken off his head and neck, where his release has a list of their own (`headFall`): the shoulders
   * then take the share above and the head and neck this one. Absent: they take what the shoulders take.
   */
  head?: number;
}
const plusOffAt = (rows: ReadonlyMap<string, SipRow>, d: Readonly<Drawn>, ease: Readonly<SipEasePlus>, release?: Readonly<SipRelease>): number => {
  const row = d.as === "PLAYS" ? rows.get(d.name) : undefined;
  const own = row ? sipSharePlusAt(row, d.step, ease, release) : 0;
  if (!d.from || d.mix === undefined) return own;
  const before = plusOffAt(rows, d.from, ease, release);
  return before > own ? before + (own - before) * d.mix : own;
};
export const lookOffsAt = (
  rows: ReadonlyMap<string, SipRow>,
  d: Readonly<Drawn>,
  ease: Readonly<SipEasePlus> | undefined,
  easeMinus?: Readonly<SipEasePlus>,
  release?: Readonly<SipRelease>,
): LookOff => {
  const off = lookOffAt(rows, d, release);
  const headRelease = headReleaseOf(release);
  return {
    off,
    plus: ease ? plusOffAt(rows, d, ease, release) : off,
    ...(easeMinus ? { minus: plusOffAt(rows, d, easeMinus, release) } : {}),
    ...(headRelease ? { head: lookOffAt(rows, d, headRelease) } : {}),
  };
};

/**
 * The face with `off` of the look's turn of head, neck and shoulders taken away (0: the same object). Everything
 * else is the reader's. Given the two shares, the one taken is `off` where the look's own shoulders' yaw is 0 or
 * on the minus side, `plus` from 3 degrees on the plus side, and between them it rises smoothly with the yaw
 * (no jump of the head where a look crosses the middle). With a `minus` share it is that one from 3 degrees on
 * the minus side, reached the same way. With a `head` share the head and neck take that one and the shoulders the
 * other (a man whose head and neck give the look back by their own list: SIP_RELEASE's `headFall`).
 */
export const lookEased = (face: Face, share: number | Readonly<LookOff>): Face => {
  const off =
    typeof share === "number"
      ? share
      : face.shoulders.yaw < 0 && share.minus !== undefined
        ? share.off + (share.minus - share.off) * smooth(-face.shoulders.yaw / SIP_EASE_PLUS_FULL_RAD)
        : share.off + (share.plus - share.off) * smooth(face.shoulders.yaw / SIP_EASE_PLUS_FULL_RAD);
  const headOff = typeof share === "number" || share.head === undefined ? off : share.head;
  if (off <= 0 && headOff <= 0) return face;
  const keep = 1 - Math.min(1, Math.max(0, off));
  const keepHead = headOff === off ? keep : 1 - Math.min(1, Math.max(0, headOff));
  return {
    ...face,
    head: { yaw: face.head.yaw * keepHead, pitch: face.head.pitch * keepHead, roll: face.head.roll * keepHead },
    shoulders: { yaw: face.shoulders.yaw * keep },
  };
};

/**
 * The face with the look's turn of the shoulders kept within `band` of `before` (radians; the pace after a change
 * of action: src/scenes/men/drawn.ts, `shouldersBandAt`), and the head's yaw with what the shoulders leave: the
 * sum of the two is the reader's. The same object where the shoulders stand inside the band.
 */
export const lookPaced = (face: Face, before: number, band: number, was?: number, step?: number): Face => {
  // A TRIAL (the lead's B6106 (2), (4), Dec 11, 2026: "the pace made a pace on the step"). Given the paced turn of
  // the step before (`was`) and what the band widens on this step (`step`), the turn moves from `was` toward the
  // look's own by no more than `step`: the band is the sum of the steps, so it holds as it stood. Without them (the
  // first step of a pace, a sip's steps home below the grab): the band about `before`, as before.
  if (was !== undefined && step !== undefined) {
    if (Math.abs(face.shoulders.yaw - was) <= step) return face;
    const on = was + Math.max(-step, Math.min(step, face.shoulders.yaw - was));
    return { ...face, head: { ...face.head, yaw: face.head.yaw + face.shoulders.yaw - on }, shoulders: { yaw: on } };
  }
  // Inside the band the face handed in is handed back, the same object (a caller tells by it that nothing was changed).
  if (Math.abs(face.shoulders.yaw - before) <= band) return face;
  const to = before + Math.max(-band, Math.min(band, face.shoulders.yaw - before));
  return { ...face, head: { ...face.head, yaw: face.head.yaw + face.shoulders.yaw - to }, shoulders: { yaw: to } };
};
