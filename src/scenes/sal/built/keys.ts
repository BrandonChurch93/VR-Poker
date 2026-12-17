// SAL'S HAND TAKES THE KEYS THE PLAYER STAKED AND LOST (the lead's B9509, Dec 16, 2026: "the real gameplay
// motion for Sal taking the player's lost staked keys").
//
// The player stakes his ring, loses the hand, and the game says `keys_lost`. The table makes the ring the
// dealer's where it lies (table/keysend.ts `loseKeys`: owner Sal, still `data.spot` "pot"), Sal answers with
// his action "take the keys" (puppet/actions.ts: 1.2 s, the mark "grab" at 0.4 of it and "release" at 0.8),
// and two ticks before that grab the table starts the ring's way to a free place before him under his name
// (`stepKeysTaken`: the stamp `mvKind` "keys"; the world's ring first moves on the grab's tick, with its sound).
// His built body has no performance of that action: without this file no hand of his is at the ring.
//
// What is here is a plan for his serve rig (./serve.ts `applyLean`, `applyArm`), laid by ./man.ts as his slide
// back's is (./slideback.ts), and the giver's half the table draws the ring by (./handsteps.ts). Both are closed
// forms of the same numbers: his action's first tick and its end, where the ring lay and where it lands.
// The giver's half keeps nothing. The arm's plan is the same closed form, begun and yielded from where
// ./man.ts last DREW his hold (`KeysFrom`, `KeysLeft`: two places kept while tick follows tick; with none, on a
// seek, the closed form alone). No tick of the game, of his action, of the world's ring or of its sound is
// changed: only where his hand is drawn, and where the ring is drawn while his hand has it.
//
//   since .. touch      the hold goes from where it was drawn to over the ring as it lies (the touch is the tick
//                       before the grab mark: the ring is drawn off its place first on the grab's tick, the tick
//                       the world's ring first moves and its sound plays); his trunk leans as far as the place asks
//   touch .. letGo      the hold carries the ring over the felt to over its landing place; the ring rides the
//                       hold (the table's reader, as it sat under it at the touch). The let go is the release
//                       mark where the way allows it, else his action's last tick (`keysLetGoTick`)
//   letGo .. + home     the ring lies, drawn at its place while the world's own ring comes to rest there; the
//                       hold goes back to where his performance has it and the plan ends there
//
// An action that cuts his "take the keys" has his arm within `yieldTicks` of its first tick: before the table's
// stamp the ring then goes alone (the table's unstamped slide) and the hand goes out from where it had come to;
// after the touch the ring leaves the hold on the cut's tick (the table's rule) and the hand goes out from there.
// The arm's weight is whole on every tick of the plan (see `outAt`).
import type { Thing, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import type { HandMove, HandSteps } from "../../table/handsteps";
import { TABLE } from "../../table/layout";
import { stepsOnMove } from "../../table/onmove";
import type { ServePlan, ServeSide } from "./serve";

/** The puppet's action this is the hand of. */
export const KEYS_ACTION = "take the keys";

/** Ticks and metres of the plan. A design choice of this file, no ruling's number, but the two marks. */
export const KEYS_TAKE = {
  /** The puppet's marks, as shares of the action (puppet/actions.ts, "take the keys": "grab", "release"). */
  grabAt: 0.4,
  releaseAt: 0.8,
  /** The hold is on the ring this many ticks before the grab mark: it is drawn off its place first on the mark's own tick. */
  touchBeforeGrabTicks: 1,
  /** After the let go the arm goes home over this many ticks. */
  homeTicks: 36,
  /** An action that cuts his take, or one of the game started after the let go, has his arm within this many ticks. */
  yieldTicks: 12,
  /**
   * The hold (the middle of his grip, under his palm) stands this far over the ring's middle, and never lower
   * over the felt than `overFeltM` (the slide back's own floor for his hold). The ring is 8 mm high: 18 mm over
   * its middle on the felt, under the table's 30 mm for a touch.
   */
  overM: 0.008,
  overFeltM: 0.022,
  /** The hold's longest step on the carry where the release mark allows it, metres a tick (the table's most for a hand's step is 0.06). */
  carryPaceM: 0.045,
  /** At the middle of the carry the hold is this far over its straight way: the ring goes over what lies on the felt between (cards; a low stack). */
  carryRiseM: 0.04,
  /** On the reach the hold comes over the ring from above: an arc this high at its middle, none at the touch. */
  reachRiseM: 0.03,
  /** The share of the reach over which its pace comes in, and goes out. */
  reachEaseShare: 0.2,
  /** The lean, as the slide back's (./slideback.ts `SLIDE_BACK`, the same body): none within the palm's reach, all of `leanMostRad` at `leanSpanM` further. */
  leanSpanM: 0.175,
  shoulderForwardM: 0.11,
  leanMostRad: (25 * Math.PI) / 180,
  /**
   * On the carry the lean is counted as for a place this much further: the slide back's rule lets the trunk up
   * sooner than his arm can make up (MEASURED Dec 16, 2026, the lead's seed 7 loss, rough: without it the hold fell
   * 14 mm behind the ring three ticks after the touch; a ring at the line on his far side, 30.2 mm). In over
   * `carryLeanTicks` from the touch: none at the touch, so the reach is the slide back's own.
   */
  carryLeanM: 0.05,
  carryLeanTicks: 3,
  /**
   * The turn of his chest about his own up, his reaching shoulder forward: none until the place is `turnFromM`
   * past where the lean began, all of `turnMostRad` at `turnSpanM` further (the lead's B9551, B9566). MEASURED
   * Dec 16, 2026 without it, rough, the hold from the ring's middle on the touch's tick: the player's right
   * corner of the line 48.3 mm (42.1 on the felt's plane), his far left at the line 31.7 (22.3).
   */
  turnFromM: 0.08,
  turnSpanM: 0.13,
  turnMostRad: (36 * Math.PI) / 180,
  /**
   * What the hold misses after the slide back's two askings is asked again up to `mendMore` times, by
   * `mendMoreGain` of the miss, until it is within `mendNearM`; the nearest asking is the one drawn (./man.ts).
   */
  mendMore: 4,
  mendMoreGain: 0.7,
  mendNearM: 0.002,
  /** His other wrist on its way to rest goes over an arc this high at the most (the slide back's). */
  otherLiftM: 0.06,
} as const;

/** One take of the keys, as the ring and his action say it. */
export interface KeysTake {
  /** His action's first tick and the tick it ends. */
  since: number;
  until: number;
  /** The tick the hold is on the ring, and the tick it lets it go. */
  touch: number;
  letGo: number;
  /** The first tick he was doing another action before the let go, or null: the take ran, or runs, whole. */
  cut: number | null;
  /** The ring's middle as it lay, room metres. */
  from: Vec3;
  /** The ring's middle where it lands. Before the table's stamp it is not read (the table names it at the pick up): `from`. */
  to: Vec3;
  side: ServeSide;
  /** True from the table's stamp on: the ring is drawn by the giver's steps. */
  stamped: boolean;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
const fine = (v: readonly number[]): boolean => v.length === 3 && v.every((n) => Number.isFinite(n));

/** The tick of a mark at `share` of an action from `since` to `until`: the puppet's own sum (puppet/api.ts `marksOf`). */
export const keysMarkTick = (since: number, until: number, share: number): number => since + Math.round(share * (until - since));
/** The touch and the let go of a take from `since` to `until`. */
export const keysTouchTick = (since: number, until: number): number => keysMarkTick(since, until, KEYS_TAKE.grabAt) - KEYS_TAKE.touchBeforeGrabTicks;
/**
 * The let go: the release mark where the carry from the touch to it keeps the hold's longest step at or under
 * `carryPaceM` for a way of `wayM` (the mark's own action is 1.2 s; MEASURED Dec 16, 2026, the lead's seed 7 loss:
 * the game runs it in 24 ticks, the grab at +10 and the release at +19, and the ring's way is 502 mm: 63 mm a
 * tick to the mark); else the action's last tick, as his slide back's is.
 */
export const keysLetGoTick = (since: number, until: number, wayM = 0): number => {
  const release = keysMarkTick(since, until, KEYS_TAKE.releaseAt);
  const ticks = release - keysTouchTick(since, until);
  return ticks > 0 && (wayM * KEYS_CARRY_PEAK) / ticks <= KEYS_TAKE.carryPaceM ? release : Math.max(release, until);
};
/** The carry's pace: it starts and stops standing, with an even pace between; a fifth of its time at each end. */
const CARRY_RAMP = 0.2;
/** Its longest step, as a share of its even pace. */
export const KEYS_CARRY_PEAK = 1 / (1 - CARRY_RAMP);
const carryEase = (t: number): number => {
  const u = clamp(t, 0, 1);
  const r = CARRY_RAMP;
  if (u < r) return (u * u) / (2 * r * (1 - r));
  if (u <= 1 - r) return (u - r / 2) / (1 - r);
  return 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r));
};
const flatWay = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(b[0] - a[0], b[2] - a[2]);
/**
 * Which hand: his right, wherever the ring lies (the puppet's action is his right hand's; the lead's B9551:
 * "avoid carrying the ring with the wrong hand"). MEASURED Dec 16, 2026 with his left for a ring on his left:
 * 80 to 96 mm a tick on the reach from its rest, and a 95 mm step over his glass on its way home.
 */
export const keysSideOf = (_from: Readonly<Vec3>): ServeSide => "R";

/** The hold's place over a ring whose middle is at `p`. */
export const keysHoldOver = (p: Readonly<Vec3>): Vec3 => [p[0], Math.max(p[1] + KEYS_TAKE.overM, TABLE.feltY + KEYS_TAKE.overFeltM), p[2]];

/**
 * Where the hold is from the touch to the let go: over the ring as it lay at the touch, over its landing place
 * at the let go, eased at both ends, `carryRiseM` over the straight way at its middle. The same closed form for
 * the table's reader (`keysStepsOf`) and for his arm (`keysPlanAt`).
 */
export const keysHoldAt = (k: Readonly<Pick<KeysTake, "from" | "to" | "touch" | "letGo">>, tick: number): Vec3 => {
  const a = keysHoldOver(k.from);
  const b = keysHoldOver(k.to);
  const e = carryEase((tick - k.touch) / Math.max(1, k.letGo - k.touch));
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * KEYS_TAKE.carryRiseM, a[2] + (b[2] - a[2]) * e];
};

/**
 * THE GIVER'S HALF (./handsteps.ts asks it for the ring): the touch, the let go and the hold's place as this
 * plan lays his hand, from the move alone. Null: not the ring's move, or one with no action's end.
 */
export const keysStepsOf = (move: Readonly<HandMove>): HandSteps | null => {
  if (move.kind !== "keys" || move.thingKind !== "keys" || move.action !== KEYS_ACTION) return null;
  const since = move.actionSince;
  const until = move.actionUntil;
  if (typeof until !== "number" || !(until > since) || !fine(move.from) || !fine(move.to)) return null;
  const letGo = keysLetGoTick(since, until, flatWay(move.from, move.to));
  const touch = Math.max(move.first, keysTouchTick(since, until));
  if (touch > letGo) return null;
  const k = { from: [move.from[0], move.from[1], move.from[2]] as Vec3, to: [move.to[0], move.to[1], move.to[2]] as Vec3, touch, letGo };
  return { touch, letGo, holdAt: (tick: number) => keysHoldAt(k, Math.min(Math.max(tick, touch), letGo)) };
};

/** The man's state as the plan reads it (world.men.Sal). */
export interface KeysMan {
  action: string;
  actionSince: number;
  actionUntil?: number;
  busyUntil: number | null;
  /** What he was doing before the action he is doing now (core/world.ts `ManState.before`). */
  before?: { action: string; since: number } | null;
}

/** The plan's last tick (exclusive). */
export const keysTakeEnd = (k: Readonly<KeysTake>): number => (k.cut !== null && k.cut <= k.letGo ? k.cut + KEYS_TAKE.yieldTicks : k.letGo + KEYS_TAKE.homeTicks);

const ringOf = (things: readonly Thing[]): Thing | null => {
  for (const t of things) if (t && t.kind === "keys") return t;
  return null;
};

/**
 * The take that is on at `tick`, read from the ring and his state alone, or null.
 *   - From the table's stamp on (seat Sal, kind "keys", his action written on it): the stamp's own numbers.
 *   - Before it, while he does "take the keys" and the ring lies the dealer's where it was staked: his action's
 *     ticks and the ring's place.
 *   - His take cut before the stamp (the table then sends the ring alone, with no stamp): from what he was
 *     doing before (`before`) and the way the ring is on, for `yieldTicks` from the cut.
 */
export const keysTakeIn = (things: readonly Thing[] | undefined, tick: number, man?: Readonly<KeysMan> | null): KeysTake | null => {
  if (!things || !Number.isFinite(tick)) return null;
  const ring = ringOf(things);
  if (!ring || !ring.data) return null;
  const d = ring.data;
  let k: KeysTake | null = null;
  const doing = !!man && man.action === KEYS_ACTION;
  if (d.mvSeat === "Sal" && d.mvKind === "keys") {
    // The stamp is the table's from the tick the ring's way begins; his action is written on it within a
    // puppet step (table/handsteps.ts `stampMen`). Until then the action's ticks are his state's: the same two.
    if (d.mvAlone === true) return null;
    const written = Number.isFinite(num(d.mvSince));
    if (written ? d.mvAction !== KEYS_ACTION : !doing) return null;
    const since = written ? num(d.mvSince) : man!.actionSince;
    const until = written ? num(d.mvUntil) : num(man!.actionUntil);
    const from: Vec3 = [num(d.mvFx), num(d.mvFy), num(d.mvFz)];
    if (!(until > since) || !fine(from)) return null;
    const asked = ring.heldBy === null ? stepsOnMove(things, ring) : null;
    const to: Vec3 = asked ? [asked.move.to[0], asked.move.to[1], asked.move.to[2]] : [ring.p[0], ring.p[1], ring.p[2]];
    const letGo = keysLetGoTick(since, until, flatWay(from, to));
    const touch = Math.min(letGo, Math.max(num(d.mvFirst) || 0, keysTouchTick(since, until)));
    const cut = typeof d.mvCut === "number" && Number.isFinite(d.mvCut) && d.mvCut < letGo ? d.mvCut : null;
    k = { since, until, touch, letGo, cut, from, to, side: keysSideOf(from), stamped: true };
  } else if (man && doing && ring.owner === "Sal" && d.spot === "pot" && ring.where === "table" && ring.heldBy === null) {
    const since = man.actionSince;
    const until = num(man.actionUntil);
    const from: Vec3 = [ring.p[0], ring.p[1], ring.p[2]];
    if (!Number.isFinite(since) || !(until > since) || !fine(from)) return null;
    const letGo = keysLetGoTick(since, until);
    k = { since, until, touch: Math.min(letGo, keysTouchTick(since, until)), letGo, cut: null, from, to: from, side: keysSideOf(from), stamped: false };
  } else if (man && man.action !== KEYS_ACTION && man.before && man.before.action === KEYS_ACTION && ring.owner === "Sal") {
    // Cut before the table's stamp. The ring lay where its way (the unstamped slide) starts, or lies there still.
    const since = man.before.since;
    const cut = man.actionSince;
    if (!Number.isFinite(since) || !(cut > since)) return null;
    const from: Vec3 = d.path === true ? [num(d.fromX), num(d.fromY), num(d.fromZ)] : [ring.p[0], ring.p[1], ring.p[2]];
    if (!fine(from)) return null;
    // The action's length is not kept past its cut: the take's own ticks are not needed, only that the cut came before the touch.
    k = { since, until: cut, touch: Number.MAX_SAFE_INTEGER, letGo: Number.MAX_SAFE_INTEGER, cut, from, to: from, side: keysSideOf(from), stamped: false };
  }
  if (!k) return null;
  return tick >= k.since && tick < keysTakeEnd(k) ? k : null;
};

/** The touch of a take cut before the stamp is not known from the world: the reach's share is counted to the touch its action's own length gives. */
const reachEnd = (k: Readonly<KeysTake>, actionTicks: number): number => (k.touch < Number.MAX_SAFE_INTEGER ? k.touch : keysTouchTick(k.since, k.since + actionTicks));

/** The length of "take the keys" in ticks where the world no longer says it (a take cut before the stamp): the puppet's 1.2 s at 60 ticks a second. */
export const KEYS_ACTION_TICKS = 72;

/**
 * How much of the plan there is on a tick, 0 to 1: in over the reach, whole while the hand has the ring, out
 * on the way home; out within `yieldTicks` of the action that cut the take, and of an action of the game that
 * starts after the let go.
 */
export const keysShare = (k: Readonly<KeysTake>, tick: number, man?: Readonly<KeysMan> | null): number => {
  if (tick < k.since || tick >= keysTakeEnd(k)) return 0;
  const touch = reachEnd(k, KEYS_ACTION_TICKS);
  const whole = (at: number): number => (at < touch ? smooth((at - k.since) / Math.max(1, touch - k.since)) : at < k.letGo ? 1 : 1 - smooth((at - k.letGo) / KEYS_TAKE.homeTicks));
  if (k.cut !== null && k.cut <= k.letGo) {
    // From the cut the share it had come to goes out; no more of the reach is made.
    if (tick >= k.cut) return clamp(whole(k.cut - 1) * (1 - smooth((tick - k.cut + 1) / KEYS_TAKE.yieldTicks)), 0, 1);
    return clamp(whole(tick), 0, 1);
  }
  let share = whole(tick);
  if (man && man.busyUntil !== null && man.action !== KEYS_ACTION && man.actionSince >= k.letGo) {
    share = Math.min(share, 1 - smooth((tick - man.actionSince + 1) / KEYS_TAKE.yieldTicks));
  }
  return clamp(share, 0, 1);
};

/** Where the plan has the hold with its share whole: over the ring to the touch, with it to the let go (or the cut), there after. */
export const keysPlaceAt = (k: Readonly<KeysTake>, tick: number): Vec3 => {
  if (k.touch >= Number.MAX_SAFE_INTEGER || tick <= k.touch) return keysHoldOver(k.from);
  const last = k.cut !== null && k.cut < k.letGo ? Math.max(k.touch, k.cut) : k.letGo;
  return keysHoldAt(k, Math.min(tick, last));
};

/**
 * Where his hold was DRAWN on the tick before the plan first had him, and that tick (./man.ts keeps the one
 * place while it draws tick after tick; a seek into the middle of a take has none). His body has no performance
 * of "take the keys": on the action's second tick it is posed at rest, wherever his hand was (MEASURED Dec 16,
 * 2026, the lead's seed 7 loss, rough: the hold out over the felt after his push of the pot, 184 mm from the ring,
 * stepped 349 mm back to his rest on that tick, and came 214 mm out again two ticks later with this plan's
 * weight). With the place given the reach goes from it straight to the ring, the arm the plan's whole from its
 * first tick; without it the reach is from where his performance has the hold, the weight eased in.
 */
export interface KeysFrom {
  at: Vec3;
  tick: number;
}
/**
 * Where his hold was DRAWN on the tick before a cut of the take (./man.ts, as `KeysFrom`): the yield goes out
 * from it. A take cut before the table's stamp no longer says how long its action was, so where the plan had
 * the hold is not known from the world (MEASURED without: a step of 87 mm on the cut's tick).
 */
export interface KeysLeft {
  at: Vec3;
  cut: number;
}
/**
 * How far out of the plan the hold is on a tick: 0, the plan's place, to 1, where his performance has it. The
 * arm's weight stays whole to the plan's last tick, where the hold stands where his performance has it: the rig
 * at a part weight takes the hold a way of its own (MEASURED Dec 16, 2026, rough, the last three ticks of a yield
 * with the target standing at his performance's hold: steps of 70, 87 and 141 mm, the hold 125 mm off both).
 */
const outAt = (ticksIn: number, ticks: number): number => smooth(clamp(ticksIn / Math.max(1, ticks), 0, 1));
const usable = (k: Readonly<KeysTake>, a: Readonly<KeysFrom> | null | undefined): a is KeysFrom => !!a && a.tick >= k.since - 1 && a.tick < Math.min(k.touch, reachEnd(k, KEYS_ACTION_TICKS)) && fine(a.at);
/** The reach's share counted from the kept place's tick: none there, whole at the touch. */
const reachFrom = (k: Readonly<KeysTake>, a: Readonly<KeysFrom>, tick: number): number => {
  const touch = reachEnd(k, KEYS_ACTION_TICKS);
  // Even pace through its middle (a fifth of the way in and a fifth out), so the reach's longest step is a quarter
  // over its mean, not a half (MEASURED Dec 16, 2026 with the smooth share, the player's right corner: 62.1 mm).
  const A = KEYS_TAKE.reachEaseShare;
  const at = (t: number): number => {
    const x = clamp((t - k.since) / Math.max(1, touch - k.since), 0, 1);
    return x < A ? (x * x) / (2 * A * (1 - A)) : x <= 1 - A ? (x - A / 2) / (1 - A) : 1 - ((1 - x) * (1 - x)) / (2 * A * (1 - A));
  };
  const a0 = at(a.tick);
  return a0 >= 1 ? 1 : clamp((at(tick) - a0) / (1 - a0), 0, 1);
};

/** How much of what the hold misses is mended on a tick (./man.ts asks the rig again): the slide back's rule, none until the arm's weight is whole; whole on a reach from a kept place and while the hand has the ring. */
export const keysMendAt = (k: Readonly<KeysTake> | null, tick: number, _man?: Readonly<KeysMan> | null, kept?: Readonly<KeysFrom> | null): number => {
  if (!k) return 0;
  const cut = k.cut !== null && k.cut <= k.letGo ? k.cut : null;
  // Whole wherever the arm's weight is whole (./man.ts mends only there): the carry, the way home and a yield;
  // the reach from a kept place. A reach with none (a seek) eases its weight in, and the mend with it.
  if (cut !== null && tick >= cut) return 1;
  if (tick >= k.touch || (usable(k, kept) && tick > kept.tick)) return 1;
  return smooth((keysShare(k, tick) - 1 / 3) * 3);
};

/**
 * The lean of his trunk, radians: what the hold's place on this tick asks of the shoulder as his performance has
 * it (before any lean of the plan's), by the plan's share. Most at the ring, less as the hand comes home with it.
 */
export const keysLeanAt = (k: Readonly<KeysTake> | null, tick: number, shoulder: Record<ServeSide, Vec3>, palmReachM: number, man?: Readonly<KeysMan> | null): number => {
  if (!k) return 0;
  const share = keysShare(k, tick, man);
  if (share <= 0) return 0;
  const on = keysPlaceAt(k, tick);
  const sh = shoulder[k.side];
  const far = Math.hypot(on[0] - sh[0], on[1] - sh[1], on[2] - sh[2]);
  const more = k.touch < Number.MAX_SAFE_INTEGER && tick > k.touch ? KEYS_TAKE.carryLeanM * smooth((tick - k.touch) / KEYS_TAKE.carryLeanTicks) : 0;
  return clamp((far + more - palmReachM - KEYS_TAKE.shoulderForwardM) / KEYS_TAKE.leanSpanM, 0, 1) * KEYS_TAKE.leanMostRad * share;
};

/**
 * The turn of his chest on a tick, radians about his own up: over 0 his right shoulder comes forward, under 0
 * his left (./man.ts lays it on his chest with the turn of his performance). Counted as the lean is, from the
 * shoulder as his performance has it, by the plan's share: most at the ring, none where his arm and the lean
 * reach the place.
 */
export const keysTurnAt = (k: Readonly<KeysTake> | null, tick: number, shoulder: Record<ServeSide, Vec3>, palmReachM: number, man?: Readonly<KeysMan> | null): number => {
  if (!k) return 0;
  const share = keysShare(k, tick, man);
  if (share <= 0) return 0;
  const sh = shoulder[k.side];
  const most = KEYS_TAKE.turnMostRad;
  const by = (on: Readonly<Vec3>): number => {
    const far = Math.hypot(on[0] - sh[0], on[1] - sh[1], on[2] - sh[2]);
    return smooth(clamp((far - palmReachM - KEYS_TAKE.shoulderForwardM - KEYS_TAKE.turnFromM) / KEYS_TAKE.turnSpanM, 0, 1)) * most;
  };
  let turn = by(keysPlaceAt(k, tick));
  // On the carry it comes back over the whole of the carry and no sooner than the place asks.
  if (k.touch < Number.MAX_SAFE_INTEGER && tick > k.touch) {
    const last = k.cut !== null && k.cut < k.letGo ? Math.max(k.touch, k.cut) : k.letGo;
    turn = Math.max(turn, by(keysPlaceAt(k, k.touch)) * (1 - smooth((tick - k.touch) / Math.max(1, last - k.touch))));
  }
  turn *= share;
  return k.side === "L" ? -turn : turn;
};

/**
 * The plan for his arm on a tick. `holdNow` is where his performance has the hold of the plan's side on this
 * tick, before the plan; `kept` is where the hold was drawn before the plan had him (`KeysFrom`), or absent.
 *   the reach    from the kept place straight to over the ring (with none: from where his performance has it);
 *   the carry    the giver's own place (`keysHoldAt`);
 *   after it     back to where his performance has the hold, so the hand steps at neither end;
 *   a cut        from where the plan had the hold on the tick before it, out to his performance's.
 */
export const keysPlanAt = (k: Readonly<KeysTake> | null, tick: number, holdNow: Record<ServeSide, Vec3>, leanRad: number, man?: Readonly<KeysMan> | null, kept?: Readonly<KeysFrom> | null, left?: Readonly<KeysLeft> | null): ServePlan | null => {
  if (!k) return null;
  if (tick < k.since || tick >= keysTakeEnd(k)) return null;
  const anchored = usable(k, kept);
  const now = holdNow[k.side];
  const over = keysHoldOver(k.from);
  const mix = (a: Readonly<Vec3>, b: Readonly<Vec3>, u: number, up = 0): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + up, a[2] + (b[2] - a[2]) * u];
  const plan = (target: Vec3, armWeight: number): ServePlan | null => (armWeight <= 0 ? null : { phase: "sliding", side: k.side, target, armWeight, leanRad, carrying: false, underTable: false });
  // Where the plan has the hold on a tick of the reach or the carry.
  const laid = (t: number): Vec3 => {
    if (t >= k.touch) return keysPlaceAt(k, t);
    if (anchored) {
      const u = reachFrom(k, kept, t);
      return mix(kept.at, over, u, KEYS_TAKE.reachRiseM * Math.sin(Math.PI * u));
    }
    const share = keysShare(k, t);
    return mix(now, over, share, KEYS_TAKE.reachRiseM * Math.sin(Math.PI * share));
  };
  const cut = k.cut !== null && k.cut <= k.letGo ? k.cut : null;
  if (cut !== null && tick >= cut) {
    // A yield: out from where the hold was drawn on the tick before the cut (with none kept: from where the plan had it).
    const had = left && left.cut === cut && fine(left.at) ? left.at : laid(cut - 1);
    const go = outAt(tick - cut + 1, KEYS_TAKE.yieldTicks);
    return go >= 1 ? null : plan(mix(had, now, go), 1);
  }
  if (tick <= k.letGo) {
    if (anchored) return tick > kept.tick ? plan(laid(tick), 1) : null;
    if (tick >= k.touch) return plan(laid(tick), 1);
    // A reach with no kept place: the arm's weight in three times as fast as the target goes (the slide back's rule).
    const share = keysShare(k, tick);
    return plan(laid(tick), smooth(clamp(share * 3, 0, 1)));
  }
  // The way home; sooner where an action of the game starts after the let go.
  let go = outAt(tick - k.letGo, KEYS_TAKE.homeTicks);
  if (man && man.busyUntil !== null && man.action !== KEYS_ACTION && man.actionSince >= k.letGo) go = Math.max(go, outAt(tick - man.actionSince + 1, KEYS_TAKE.yieldTicks));
  return go >= 1 ? null : plan(mix(keysPlaceAt(k, k.letGo), now, go), 1);
};

/** The ring's own height: for a reader that wants the hold's height over its top. */
export const KEYS_RING_HIGH_M = kindOf("keys").size[1];
