// THE POSE OF A STAND-IN MAN: a function of his state (world.men.<name>), the seed and the tick, and of
// nothing else. No wall clock, no random call, nothing kept between two calls but a cache of the action
// table's own keys. His body changes pose clock.puppetStepHz times a second and his face faces.stepHz
// (the rule in clock.note); between two steps the pose is the same, number for number.
// Space is the room's (src/core/CONTRACT.md): metres, origin on the floor under the table's centre, y up.
import { clockNumbers, config, type ShowcaseConfig } from "../../../core/config";
import { valueAt } from "../../../core/random";
import type { ManState } from "../../../core/world";
import type { ManName, SeatName } from "../../../game/events";
import { PLAIN_MOVE, safeActionOf, type Key, type Reach } from "./actions";
import type { Character } from "./character";
import { LINE, placeOf, ROWS } from "../../table/layout";
import { FAN, holdPointOf } from "../../table/cards";
import { NOT_IN_CONFIG, seatPlace, standingM } from "./picture";
import { add, clamp, dot, len, lerp, lerp3, mul, norm, sub, tidy, tidy3, turn, UP, type V3 } from "./vec";

export const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const SEATS: readonly SeatName[] = ["Donnie", "You", "Vince", "Sal"];
const isSeat = (s: string): s is SeatName => (SEATS as readonly string[]).includes(s);

// ---- the man's own frame and sizes ----
export interface Frame {
  /** His seat on the floor; the way he faces (toward the table's centre); his right. Unit vectors, level. */
  seat: V3;
  f: V3;
  r: V3;
  tableY: number;
  /** The table's outer radius. */
  tableR: number;
}
export const frameOf = (seat: SeatName, c: ShowcaseConfig = config): Frame => {
  const [x, z] = seatPlace(seat);
  const f = norm([-x, 0, -z]);
  return { seat: [x, 0, z], f, r: [-f[2], 0, f[0]], tableY: c.seat.tableHeightM, tableR: c.seat.tableDiameterM / 2 };
};

export interface Sizes {
  standing: number;
  hipY: number;
  trunk: number;
  neck: number;
  head: number;
  shoulderHalf: number;
  upperArm: number;
  forearm: number;
  chestDepth: number;
}
export const sizesOf = (ch: Character, c: ShowcaseConfig = config): Sizes => {
  const h = standingM(ch.name, c);
  const b = ch.build;
  return {
    standing: h * (b.legs + b.trunk + b.neck + b.headTop),
    // Seated: the hip joint sits a little above the chair's seat.
    hipY: NOT_IN_CONFIG.chairSeatM + 0.045 * h,
    trunk: b.trunk * h,
    neck: b.neck * h,
    head: b.headTop * h,
    shoulderHalf: b.shoulderHalf * h,
    upperArm: b.upperArm * h,
    forearm: b.forearm * h,
    chestDepth: b.chestDepth * h,
  };
};

/** A place of the table helper's layout (src/scenes/table/layout.ts: the one file of where things are on picture T), at a height. */
const onFelt = (id: string, y: number): V3 => {
  const [x, z] = placeOf(id).at;
  return [x, y, z];
};

interface Trunk {
  hips: V3;
  dir: V3;
  chest: V3;
  neckBase: V3;
  head: V3;
  /** The shoulder line, unit, pointing to his right. */
  across: V3;
  shoulderR: V3;
  shoulderL: V3;
}
const trunkOf = (fr: Frame, sz: Sizes, lean: number, side: number, twist: number, shrug: number, rise: number, bounce: number): Trunk => {
  const hips: V3 = [fr.seat[0], sz.hipY + bounce, fr.seat[2]];
  // Lean toward the table turns the trunk about his right; a lean to his right turns it about his forward.
  let dir = turn(UP, fr.r, -lean);
  dir = norm(turn(dir, fr.f, side));
  const across0 = norm(add(mul(fr.r, Math.cos(twist)), mul(fr.f, -Math.sin(twist))));
  const across = norm(sub(across0, mul(dir, dot(across0, dir))));
  const neckBase = add(add(hips, mul(dir, sz.trunk)), [0, rise, 0]);
  const chest = add(hips, mul(dir, sz.trunk * 0.62));
  // The head stays more upright than the trunk.
  const head = add(neckBase, mul(norm(add(mul(dir, 0.5), mul(UP, 0.5))), sz.neck));
  const lift: V3 = [0, shrug * 0.03, 0];
  return {
    hips,
    dir,
    chest,
    neckBase,
    head,
    across,
    shoulderR: add(add(neckBase, mul(across, sz.shoulderHalf)), add(mul(dir, -0.03), lift)),
    shoulderL: add(add(neckBase, mul(across, -sz.shoulderHalf)), add(mul(dir, -0.03), lift)),
  };
};

/** How far under the table helper's hold point (the middle of the fan) the hand that holds the fan is: its pivot, FAN.pivotM. */
export const FAN_HAND_BELOW_M = FAN.pivotM;

/** A named place a hand goes to, in room space. */
export const pointOf = (name: string, ch: Character, fr: Frame, sz: Sizes, tr: Pick<Trunk, "head" | "neckBase" | "chest" | "hips">): V3 => {
  const y = fr.tableY;
  const toward = (d: number, right = 0, up = 0): V3 => add(add(mul(fr.f, -d), mul(fr.r, right)), [0, y + up, 0]);
  const seatCards = (seat: SeatName): V3 => [ROWS[seat].at[0], y + 0.01, ROWS[seat].at[1]];
  const short = (from: V3, to: V3, d: number): V3 => {
    const way = sub(to, from);
    const l = len(way);
    return l < d ? to : add(from, mul(way, d / l));
  };
  const deckhand = (): V3 => toward(fr.tableR - 0.12, -0.06, 0.1);
  // Where the table helper holds a man's fan (its holdPointOf): his left hand is under it, at the cards' lower edge.
  const fan = (): V3 => {
    const hold = holdPointOf(ch.name);
    return [hold[0], hold[1] - FAN_HAND_BELOW_M, hold[2]];
  };
  if (name.startsWith("seat:")) {
    const seat = name.slice(5);
    return isSeat(seat) ? seatCards(seat) : toward(0.1);
  }
  if (name.startsWith("pile:")) {
    const seat = name.slice(5);
    return isSeat(seat) ? onFelt(`money.${seat}`, y + 0.02) : toward(0.1);
  }
  if (name.startsWith("toss:")) {
    const what = name.slice(5);
    if (what === "discards") return short(fan(), onFelt("discards", y + 0.05), 0.24);
    const to = isSeat(what) ? seatCards(what) : toward(0.1);
    const p = short(deckhand(), to, 0.2);
    return [p[0], y + 0.05, p[2]];
  }
  switch (name) {
    case "restR":
      return toward(fr.tableR - 0.05, 0.17, 0.05);
    case "restL":
    case "handL":
      return toward(fr.tableR - 0.05, -0.17, 0.05);
    case "cards":
      return seatCards(ch.name);
    case "fan":
      return fan();
    case "fanUp":
      // Lifted to his eyes for a look: a little nearer to him and higher.
      return add(fan(), add(mul(fr.f, -0.03), [0, 0.13, 0]));
    case "line":
      // Past his line: inside the ring, a little to the side of the pot's middle.
      return toward(LINE.radius - 0.07, 0.04, 0.01);
    case "knock":
      // On the felt on his own side of the line.
      return toward(LINE.radius + 0.1, 0.06, 0.01);
    case "pot":
      return toward(0.07, 0, 0.02);
    case "table":
      return toward(0.3);
    case "deck":
      return onFelt("deck", y + 0.02);
    case "deckhand":
      return deckhand();
    case "discards":
      return onFelt("discards", y + 0.02);
    case "glass":
      return onFelt(`glass.${ch.name}`, y + 0.06);
    case "money":
      return onFelt(`money.${ch.name}`, y + 0.02);
    case "mouth":
      return add(tr.head, add(mul(fr.f, sz.head * 0.95), [0, -sz.head * 0.4, 0]));
    case "hair":
      return add(tr.head, add(add(mul(fr.r, sz.head * 0.5), mul(fr.f, 0.03)), [0, sz.head * 0.95, 0]));
    case "chain":
      return add(tr.neckBase, add(mul(fr.f, sz.chestDepth + 0.02), [0, -0.05, 0]));
    case "jacket":
      return add(tr.chest, add(mul(fr.f, sz.chestDepth + 0.02), mul(fr.r, -0.08)));
    case "chest":
      return add(tr.chest, mul(fr.f, sz.chestDepth + 0.06));
    case "pocket":
      return add(tr.hips, add(add(mul(fr.r, sz.shoulderHalf), mul(fr.f, 0.1)), [0, 0.06, 0]));
    default:
      return toward(fr.tableR - 0.05, 0, 0.05);
  }
};
const reachPoint = (reach: Reach, ch: Character, fr: Frame, sz: Sizes, tr: Trunk): V3 =>
  add(pointOf(reach.to, ch, fr, sz, tr), add(add(mul(fr.r, reach.right ?? 0), mul(fr.f, reach.fwd ?? 0)), [0, reach.up ?? 0, 0]));

// ---- pose to pose ----
/** A quick change with a small settle: past the pose by a few hundredths, then onto it. */
const settle = (u: number): number => {
  const x = clamp(u, 0, 1) - 1;
  return 1 + 1.9 * x * x * x + 0.9 * x * x;
};
interface Point<T> {
  time: number;
  v: T;
  move: number;
}
const along = <T>(points: Point<T>[], t: number, blend: (a: T, b: T, u: number) => T): T => {
  let i = 0;
  while (i + 1 < points.length && points[i + 1].time <= t) i++;
  if (i + 1 >= points.length) return points[i].v;
  const next = points[i + 1];
  const m = Math.max(1e-6, Math.min(next.move, next.time - points[i].time));
  const start = next.time - m;
  if (t < start) return points[i].v;
  return blend(points[i].v, next.v, (t - start) / m);
};
const blendNumber = (a: number, b: number, u: number) => lerp(a, b, settle(u));
/** A hand never slides: it lifts a little on its way. */
const blendHand = (a: V3, b: V3, u: number): V3 => {
  const p = lerp3(a, b, settle(u));
  p[1] += Math.sin(Math.PI * clamp(u, 0, 1)) * Math.min(0.04, len(sub(b, a)) * 0.25);
  return p;
};

/**
 * A move that begins at a cut (the lead's ruling B237): eased in and out, with no snap, so that a hand, or a
 * thing a hand held, goes no further in one puppet step at a cut than it does inside an action that runs whole.
 */
const ease = (u: number): number => {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
};
const blendCut = (a: V3, b: V3, u: number): V3 => {
  const p = lerp3(a, b, ease(u));
  p[1] += Math.sin(Math.PI * clamp(u, 0, 1)) * Math.min(0.04, len(sub(b, a)) * 0.25);
  return p;
};
/** STAND-IN number of the acting: the longest the first move after a cut is spread over, seconds. */
export const CUT_MOVE_MOST_SECONDS = PLAIN_MOVE * 3;
/**
 * Peak travel speed (m/s) of a held thing carried home after a cut (ruling B237): bounds a single
 * puppet step so a mid-sip cut returns Sal's glass smoothly instead of jumping >200 mm in one step.
 */
const CARRY_MAX_SPEED_MPS = 0.22;

interface Said {
  at: number;
  v: number;
  move: number | undefined;
}
const NONE: readonly Said[] = [];
const NUMBER_NAMES = ["lean", "side", "twist", "nod", "tilt", "shrug", "open", "smile", "brow", "puff"] as const;
const trackCache = new WeakMap<Key[], Record<string, Said[]>>();
/** For each number a key may say (lean, nod, open, ...), the keys that say it, in order. */
const tracksOf = (keys: Key[]): Record<string, Said[]> => {
  let tracks = trackCache.get(keys);
  if (!tracks) {
    tracks = {};
    for (const k of keys) {
      for (const name of NUMBER_NAMES) {
        const v = (k as unknown as Record<string, number | undefined>)[name];
        if (v !== undefined) (tracks[name] ??= []).push({ at: k.at, v, move: k.move });
      }
    }
    trackCache.set(keys, tracks);
  }
  return tracks;
};

const keyCache = new Map<string, Key[]>();
export const keysOf = (ch: Character, action: string, variant: number, args: readonly (string | number)[]): Key[] => {
  const safeVariant = Number.isFinite(variant) ? Math.max(0, Math.trunc(variant)) : 0;
  const id = `${ch.name}|${action}|${safeVariant}|${args.join(",")}`;
  let keys = keyCache.get(id);
  if (!keys) {
    keys = [...safeActionOf(action).keys(safeVariant, args, ch)].sort((a, b) => a.at - b.at);
    if (keyCache.size > 4000) keyCache.clear();
    keyCache.set(id, keys);
  }
  return keys;
};

/** How far a reach may take the trunk toward the table, radians: a short man (Sal) pushing past his line comes well off the back of his chair. */
const REACH_LEAN_MOST = 0.66;
const BODY = ["lean", "side", "twist", "nod", "tilt", "shrug"] as const;
const FACE = ["open", "smile", "brow", "puff"] as const;
type BodyName = (typeof BODY)[number];
type FaceName = (typeof FACE)[number];

/** Where his hands and trunk are told to be by his action alone: before the idle life is laid on top. */
export interface Told {
  L: V3;
  R: V3;
  body: Record<BodyName, number>;
  face: Record<FaceName, number>;
  holdL: string | null;
  holdR: string | null;
  /** The things a cut took out of his hands that are still on their way to their own places: where each began and how far along it is, 0 to 1. */
  carried: { what: string; hand: "L" | "R"; from: V3; u: number }[];
}

const restOf = (s: ManState): { L: Reach; R: Reach; holdL: string | null } => ({ L: { to: s.cards === "held" ? "fan" : "restL" }, R: { to: "restR" }, holdL: s.cards === "held" ? "cards" : null });

const isFiniteV3 = (v: readonly number[] | null | undefined): v is V3 =>
  !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** The action's poses at a tick (the tick is taken as it is; the caller steps it). */
export const toldAt = (s: ManState, tick: number, ch: Character, c: ShowcaseConfig = config): Told => {
  const hz = c.clock.tickHz;
  const fr = frameOf(ch.name, c);
  const sz = sizesOf(ch, c);
  const keys = keysOf(ch, s.action, s.variant, s.args);
  const safeTick = Number.isFinite(tick) ? tick : 0;
  const actionSince = Number.isFinite(s.actionSince) ? s.actionSince : 0;
  const actionUntil = Number.isFinite(s.actionUntil) ? s.actionUntil : actionSince;
  const span = actionUntil - actionSince;
  const dur = (Number.isFinite(span) ? Math.max(1, Math.min(1e9, span)) : 1) / hz;
  const elapsed = safeTick - actionSince;
  const t = (Number.isFinite(elapsed) ? Math.max(0, Math.min(1e9, elapsed)) : 0) / hz;
  const plain = PLAIN_MOVE * ch.tempo;
  const rest = restOf(s);
  const has = s.from.length >= 12 && s.from.every(Number.isFinite);
  const kind = safeActionOf(s.action).kind;

  // The keys that say a number, by its name: read off the keys once for each list of keys.
  const said = tracksOf(keys);
  const numbers = <N extends string>(names: readonly N[], from: (n: N, i: number) => number): Record<N, number> => {
    const out = {} as Record<N, number>;
    names.forEach((name, i) => {
      const points: Point<number>[] = [{ time: 0, v: from(name, i), move: 0 }];
      for (const k of said[name] ?? NONE) points.push({ time: k.at * dur, v: k.v, move: k.move ?? plain });
      points.push({ time: dur, v: 0, move: plain });
      out[name] = along(points, t, blendNumber);
    });
    return out;
  };
  const body = numbers(BODY, (_n, i) => (has ? s.from[6 + i] : 0));
  const face = numbers(FACE, () => 0);

  // Places on his own body move with his trunk, so the trunk comes first.
  const tr = trunkOf(fr, sz, body.lean, body.side, body.twist, body.shrug, 0, 0);
  const hand = (side: "L" | "R"): V3 => {
    // The hand that holds his fan stays under it through his idle business and his reactions: only an action of the game moves his cards.
    const keeps = side === "L" && rest.holdL === "cards" && kind !== "game";
    // Only the two places the hand is between at this tick are worked out.
    const stops: { time: number; move: number; reach: Reach | null }[] = [{ time: 0, move: 0, reach: has ? null : rest[side] }];
    if (!keeps) {
      for (const k of keys) {
        const reach = k[side];
        if (reach) stops.push({ time: k.at * dur, move: k.move ?? plain, reach });
      }
    }
    stops.push({ time: dur, move: plain, reach: rest[side] });
    let i = 0;
    while (i + 1 < stops.length && stops[i + 1].time <= t) i++;
    const at = (n: number): V3 => {
      const reach = stops[n].reach;
      if (reach) return reachPoint(reach, ch, fr, sz, tr);
      return side === "L" ? [s.from[0], s.from[1], s.from[2]] : [s.from[3], s.from[4], s.from[5]];
    };
    if (i + 1 >= stops.length) return at(i);
    // The first move after a cut starts at once and is eased in and out (ruling B237).
    if (s.cut && i === 0) return blendCut(at(0), at(1), t / Math.max(1e-6, Math.min(stops[1].time, CUT_MOVE_MOST_SECONDS)));
    return along(
      [
        { time: stops[i].time, v: at(i), move: stops[i].move },
        { time: stops[i + 1].time, v: at(i + 1), move: stops[i + 1].move },
      ],
      t,
      blendHand,
    );
  };
  const hold = (side: "holdL" | "holdR", atRest: string | null): string | null => {
    if (t >= dur) return atRest;
    let held = atRest;
    let set = false;
    for (const k of keys) {
      if (k.at * dur > t) break;
      const v = k[side];
      if (v !== undefined) {
        held = v;
        set = true;
      }
    }
    return set ? held : atRest;
  };
  const holdL = hold("holdL", rest.holdL);
  const holdR = hold("holdR", null);
  // A thing a cut took out of a hand travels while that hand makes its first move, and for at least a plain
  // move; a thing the same hand has taken up again, or that has come home, is carried no longer.
  const firstStop = (side: "L" | "R"): number => {
    if (!(side === "L" && rest.holdL === "cards" && kind !== "game")) for (const k of keys) if (k[side]) return k.at * dur;
    return dur;
  };
  const carried: Told["carried"] = [];
  for (const c of s.carried ?? []) {
    const baseSpan = Math.max(plain, Math.min(firstStop(c.hand), CUT_MOVE_MOST_SECONDS));
    const home = homeOf(c.what, c.hand, s, ch, fr, sz, tr, tr.head);
    const dist = len(sub(home, [c.from[0], c.from[1], c.from[2]]));
    const span = Math.max(baseSpan, dist / CARRY_MAX_SPEED_MPS);
    const u = t / span;
    if (u < 1 && holdL !== c.what && holdR !== c.what) carried.push({ what: c.what, hand: c.hand, from: [c.from[0], c.from[1], c.from[2]], u });
  }
  return { L: hand("L"), R: hand("R"), body, face, holdL, holdR, carried };
};

/**
 * The own place of a thing a hand may hold: where it goes when a cut takes it out of the hand (ruling B237).
 * The glass to its place on the felt, his cigar to his mouth, his cards to where they are kept, the deck and a
 * dealt card to the deck's place, money to his money. Anything else is laid down where that hand rests.
 */
export const homeOf = (what: string, hand: "L" | "R", s: Pick<ManState, "cards">, ch: Character, fr: Frame, sz: Sizes, tr: Pick<Trunk, "head" | "neckBase" | "chest" | "hips">, mouth: V3): V3 => {
  if (what === "cigar") return mouth;
  const place: Record<string, string> = { glass: "glass", cards: s.cards === "held" ? "fan" : "cards", deck: "deck", card: "deck", stack: "money", roll: "money" };
  return pointOf(place[what] ?? (hand === "L" ? "restL" : "restR"), ch, fr, sz, tr);
};

/** What the system writes into ManState.from when an action begins: the two hands, then the six angles. */
export const fromOf = (told: Told): number[] => [...told.L, ...told.R, ...BODY.map((n) => told.body[n])].map(tidy);

// ---- the whole pose ----
export interface ManPose {
  man: ManName;
  /** The puppet step and the face step the pose belongs to. */
  step: number;
  faceStep: number;
  hips: V3;
  chest: V3;
  neck: V3;
  head: V3;
  headRadius: number;
  /** Unit vectors: the way the trunk points up, the shoulder line (to his right), the way the head faces, the way the eyes look. */
  trunkUp: V3;
  across: V3;
  facing: V3;
  eyes: V3;
  shoulderL: V3;
  shoulderR: V3;
  elbowL: V3;
  elbowR: V3;
  handL: V3;
  handR: V3;
  holdsL: string | null;
  holdsR: string | null;
  /** The things a cut took out of his hands, each on its way to its own place (ruling B237): what, which hand held it, and where it is now. Empty when nothing travels. */
  carried: { what: string; hand: "L" | "R"; at: V3 }[];
  /** Where his voice sounds from. */
  mouth: V3;
  /** Face marks, 0 to 1. blink is 1 while the lids are down. */
  mouthOpen: number;
  smile: number;
  brow: number;
  puff: number;
  blink: number;
  /** His own thing in his mouth (Sal's cigar, Vince's toothpick): the angle it sits at, radians; null when it is in his hand or he has none. */
  mouthThing: number | null;
}

const arm = (shoulder: V3, target: V3, upper: number, fore: number, pole: V3): { elbow: V3; hand: V3 } => {
  const way = sub(target, shoulder);
  const d = clamp(len(way), Math.abs(upper - fore) + 0.01, upper + fore - 0.005);
  const dir = norm(way, [0, -1, 0]);
  const x = (upper * upper - fore * fore + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - x * x));
  const out = norm(sub(pole, mul(dir, dot(pole, dir))), [0, -1, 0]);
  return { elbow: add(shoulder, add(mul(dir, x), mul(out, h))), hand: add(shoulder, mul(dir, d)) };
};

const index = (man: ManName): number => MEN.indexOf(man) + 1;

/**
 * The pose of one man at a tick. `s` is his state as it stands at that tick, `seed` the night's seed.
 * The body is the pose of the tick's puppet step and the face of its face step: asking any tick inside
 * a step gives the same pose.
 */
export const poseOf = (s: ManState, tick: number, seed: number, ch: Character, c: ShowcaseConfig = config): ManPose => {
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const kf = clock.tickHz / clock.faceStepHz;
  const safeTick = Number.isFinite(tick) ? Math.max(-1e12, Math.min(1e12, tick)) : 0;
  const safeSeed = Number.isFinite(seed) ? seed : 0;
  const step = Math.floor(safeTick / k);
  const fstep = Math.floor(safeTick / kf);
  const bt = step * k;
  const ft = fstep * kf;
  const hz = clock.tickHz;
  const fr = frameOf(ch.name, c);
  const sz = sizesOf(ch, c);
  const me = index(ch.name);
  const told = toldAt(s, bt, ch, c);
  if (s.handback?.rest && s.handR) told.R = s.handR;
  const quiet = s.tells.includes("donnie_goes_quiet");

  // The idle life, laid on top: a shift of weight now and then, the breath, a restless knee.
  const slot = Math.max(1, Math.round(ch.idle.shiftSeconds * hz));
  const shiftAt = (n: number): [number, number, number] => [
    (valueAt(safeSeed, me, 11, n) - 0.5) * 2 * ch.idle.shiftSize,
    (valueAt(safeSeed, me, 12, n) - 0.5) * 1.6 * ch.idle.shiftSize,
    (valueAt(safeSeed, me, 13, n) - 0.5) * ch.idle.shiftSize,
  ];
  const n = Math.floor(bt / slot);
  const begins = n * slot + Math.floor(valueAt(safeSeed, me, 14, n) * 0.5 * slot);
  const u = (bt - begins) / (0.25 * ch.tempo * hz);
  const a = shiftAt(n - 1);
  const b = shiftAt(n);
  const shift = bt < begins ? a : ([0, 1, 2].map((i) => lerp(a[i], b[i], settle(u))) as [number, number, number]);
  const breath = Math.sin((2 * Math.PI * bt) / (ch.idle.breathSeconds * hz));
  const restless = ch.idle.bounceM > 0 && !quiet && valueAt(safeSeed, me, 15, Math.floor(bt / (2.5 * hz))) < 0.6;
  const bounce = restless ? (step % 2 ? ch.idle.bounceM : -ch.idle.bounceM) : 0;

  let lean = told.body.lean + shift[2];
  const side = told.body.side + shift[0];
  // How he turns to look (see below) may take his shoulders with it.
  const look = lookAt(s, bt, k, fr, sz);
  const twist = told.body.twist + shift[1] + look.shoulders;
  const rise = ch.idle.breathM * breath;
  let tr = trunkOf(fr, sz, lean, side, twist, told.body.shrug, rise, bounce);
  // A hand that cannot reach takes the trunk with it.
  const reach = (sz.upperArm + sz.forearm) * 0.97;
  for (let i = 0; i < 4; i++) {
    const over = Math.max(len(sub(told.R, tr.shoulderR)), len(sub(told.L, tr.shoulderL))) - reach;
    if (over <= 0.002 || lean > REACH_LEAN_MOST) break;
    lean = Math.min(REACH_LEAN_MOST, lean + (over / sz.trunk) * 0.9);
    tr = trunkOf(fr, sz, lean, side, twist, told.body.shrug, rise, bounce);
  }
  const down: V3 = [0, -1, 0];
  const armR = arm(tr.shoulderR, told.R, sz.upperArm, sz.forearm, add(add(mul(tr.across, 0.7), down), mul(fr.f, -0.3)));
  const armL = arm(tr.shoulderL, told.L, sz.upperArm, sz.forearm, add(add(mul(tr.across, -0.7), down), mul(fr.f, -0.3)));

  // The head faces the point he looks at, as far as a neck goes; a nod and a tilt come on top.
  const aim = (point: V3): { yaw: number; pitch: number } => {
    const way = sub(point, tr.head);
    const fwd = dot(way, fr.f);
    const right = dot(way, fr.r);
    return { yaw: Math.atan2(right, Math.max(1e-6, Math.abs(fwd)) * (fwd < 0 ? -1 : 1)), pitch: Math.atan2(way[1], Math.hypot(fwd, right)) };
  };
  const dirOf = (yaw: number, pitch: number): V3 => {
    const level = add(mul(fr.f, Math.cos(yaw)), mul(fr.r, Math.sin(yaw)));
    return norm(add(mul(level, Math.cos(pitch)), [0, Math.sin(pitch), 0]));
  };
  const headAim = aim(look.headPoint);
  const headYaw = clamp(headAim.yaw, -1.25, 1.25);
  const headPitch = clamp(headAim.pitch - told.body.nod, -0.7, 0.45);
  const facing = dirOf(headYaw, headPitch);

  // The face, on its own step: the eyes, the lids, the mouth.
  const lookF = lookAt(s, ft, kf, fr, sz);
  const eyeAim = aim(lookF.eyePoint);
  const dart = Math.max(1, Math.round(ch.idle.dartSeconds * hz));
  const dn = Math.floor(ft / dart);
  const eyeYaw = clamp(eyeAim.yaw, headYaw - 0.6, headYaw + 0.6) + (valueAt(safeSeed, me, 21, dn) - 0.5) * 0.05;
  const eyePitch = clamp(eyeAim.pitch, headPitch - 0.45, headPitch + 0.45) + (valueAt(safeSeed, me, 22, dn) - 0.5) * 0.03;
  const eyes = dirOf(eyeYaw, eyePitch);

  const blinkSlot = Math.max(2, Math.round((ch.idle.blinkSeconds * hz) / kf));
  const bn = Math.floor(fstep / blinkSlot);
  const blinkAt = Math.floor(valueAt(safeSeed, me, 23, bn) * (blinkSlot - 2));
  const inSlot = fstep - bn * blinkSlot;
  const blink = inSlot === blinkAt || inSlot === blinkAt + 1 ? 1 : 0;

  // The stand-in mouth opens with the line he is saying: closed on its first and last step, and
  // closed again within one step when the line is cut (the state then holds no line).
  const face = toldAt(s, ft, ch, c).face;
  let open = face.open;
  if (s.lineId !== null && Number.isFinite(s.lineSince) && Number.isFinite(s.lineUntil) && ft >= s.lineSince && ft < s.lineUntil - kf) {
    const since = Math.floor((ft - s.lineSince) / kf);
    const syllable = Math.floor(since / 3);
    const loud = valueAt(safeSeed, me, 31, s.lineSince, syllable);
    const shape = [0.45, 1, 0.2][since % 3];
    const talk = since === 0 || loud < 0.14 ? 0 : shape * (0.35 + 0.65 * loud);
    open = Math.max(open, talk);
  }
  const grin = s.tells.includes("donnie_grins") ? 0.7 : 0;
  // His own thing: Sal's cigar sits in his teeth unless his hand has it; Vince's toothpick rolls, and stops with his tell.
  let mouthThing: number | null = null;
  if (ch.name === "Sal") mouthThing = told.holdR === "cigar" ? null : 0.25 + 0.1 * face.puff;
  if (ch.name === "Vince") mouthThing = s.tells.includes("vince_toothpick_stops") ? 0 : [-0.5, -0.2, 0.2, 0.5, 0.2, -0.2][Math.floor(fstep / 2) % 6];

  const mouth = add(tr.head, mul(norm(add(facing, [0, -0.45, 0])), sz.head * 0.98));
  const carried = told.carried.map((c) => ({ what: c.what, hand: c.hand, at: tidy3(lerp3(c.from, homeOf(c.what, c.hand, s, ch, fr, sz, tr, mouth), clamp(c.u, 0, 1))) }));
  return {
    man: ch.name,
    step,
    faceStep: fstep,
    hips: tidy3(tr.hips),
    chest: tidy3(tr.chest),
    neck: tidy3(tr.neckBase),
    head: tidy3(tr.head),
    headRadius: tidy(sz.head),
    trunkUp: tidy3(tr.dir),
    across: tidy3(tr.across),
    facing: tidy3(dirOf(headYaw, headPitch)),
    eyes: tidy3(eyes),
    shoulderL: tidy3(tr.shoulderL),
    shoulderR: tidy3(tr.shoulderR),
    elbowL: tidy3(armL.elbow),
    elbowR: tidy3(armR.elbow),
    handL: tidy3(armL.hand),
    handR: tidy3(armR.hand),
    holdsL: told.holdL,
    holdsR: told.holdR,
    carried,
    mouth: tidy3(mouth),
    mouthOpen: tidy(clamp(open, 0, 1)),
    smile: tidy(clamp(Math.max(face.smile, grin), 0, 1)),
    brow: tidy(clamp(face.brow, 0, 1)),
    puff: tidy(clamp(face.puff, 0, 1)),
    blink,
    mouthThing: mouthThing === null ? null : tidy(mouthThing + told.body.tilt * 0),
  };
};

/**
 * Where the head and the eyes aim at a tick, from the look held in his state. Three ways of turning
 * (ManState.lookVariant): 0 the eyes go at once and the head follows; 1 head and shoulders go together;
 * 2 the eyes go at once and the head comes late.
 */
function lookAt(s: ManState, t: number, k: number, fr: Frame, sz: Sizes): { headPoint: V3; eyePoint: V3; shoulders: number } {
  const safeT = Number.isFinite(t) ? t : 0;
  const steps = Number.isFinite(s.lookSince) ? Math.max(0, (safeT - s.lookSince) / k) : 100;
  const v = s.lookVariant;
  const headU = v === 1 ? steps / 4 : v === 2 ? (steps - 3) / 3 : steps / 3;
  const eyeU = v === 1 ? steps / 4 : steps >= 1 ? 1 : 0;
  // The stand-in starts from its own from-point (`lookFromStand`: where its head aimed when the look began).
  // `lookFromPoint` is the faces' head, which turns slower; it is read only where a slice has no `lookFromStand`.
  const fallback: V3 = [0, sz.hipY + sz.trunk + sz.neck - 0.15, 0];
  const rawFrom = s.lookFromStand ?? s.lookFromPoint;
  const from = isFiniteV3(rawFrom) ? rawFrom : fallback;
  const target = isFiniteV3(s.lookPoint) ? s.lookPoint : fallback;
  const headPoint = lerp3(from, target, settle(clamp(headU, 0, 1)));
  const eyePoint = lerp3(from, target, clamp(eyeU, 0, 1));
  let shoulders = 0;
  if (v === 1) {
    const head: V3 = [fr.seat[0], sz.hipY + sz.trunk + sz.neck, fr.seat[2]];
    const way = sub(headPoint, head);
    shoulders = clamp(Math.atan2(dot(way, fr.r), Math.max(0.05, dot(way, fr.f))), -1, 1) * -0.3;
  }
  return { headPoint, eyePoint, shoulders };
}

/** Where his head aims right now, between the look before and the look he holds. */
export const headPointNow = (s: ManState, tick: number, k: number): V3 => {
  const safeTick = Number.isFinite(tick) ? tick : 0;
  const steps = Number.isFinite(s.lookSince) ? Math.max(0, (Math.floor(safeTick / k) * k - s.lookSince) / k) : 100;
  const v = s.lookVariant;
  const u = v === 1 ? steps / 4 : v === 2 ? (steps - 3) / 3 : steps / 3;
  const fallback: V3 = [0, 1.0, 0];
  const rawFrom = s.lookFromStand ?? s.lookFromPoint;
  const from = isFiniteV3(rawFrom) ? rawFrom : fallback;
  const target = isFiniteV3(s.lookPoint) ? s.lookPoint : fallback;
  return lerp3(from, target, settle(clamp(u, 0, 1)));
};
/** His trunk sitting plainly: for places on his own body when no pose is at hand. */
export const trunkAtRest = (ch: Character, c: ShowcaseConfig = config) => trunkOf(frameOf(ch.name, c), sizesOf(ch, c), 0, 0, 0, 0, 0, 0);
/** The centre of a man's head as he sits plainly, whoever asks. Where the others look at a man is `seatedHead` of rest.ts (ruling B205). */
export const plainSeatedHead = (man: ManName, c: ShowcaseConfig = config): V3 => {
  const fr = frameOf(man, c);
  const h = standingM(man, c);
  // The shares of the three builds differ by little; the plain seated head is at about 0.45 of his height above his hips.
  return [fr.seat[0], NOT_IN_CONFIG.chairSeatM + 0.045 * h + 0.45 * h, fr.seat[2]];
};

/** A straight-ahead point for a man who looks at nothing: the middle of the table at the height of his eyes. */
export const aheadOf = (ch: Character, c: ShowcaseConfig = config): V3 => {
  const sz = sizesOf(ch, c);
  return [0, tidy(sz.hipY + sz.trunk + sz.neck - 0.15), 0];
};

/**
 * B1298 (4): The four body-driven face scalars (`puff`, `smile`, `brow`, `mouthOpen`), eased between the two
 * nearest `faces.stepHz` steps when `stepped` is false so the face moves at the page's own frame rate instead
 * of holding for 67 ms.
 */
export const faceBodyOf = (
  s: ManState,
  tick: number,
  seed: number,
  ch: Character,
  c: ShowcaseConfig = config,
  stepped = false,
): { puff: number; smile: number; brow: number; mouthOpen: number } => {
  if (stepped) {
    const p = poseOf(s, tick, seed, ch, c);
    return { puff: p.puff, smile: p.smile, brow: p.brow, mouthOpen: p.mouthOpen };
  }
  const clock = clockNumbers(c);
  const per = clock.tickHz / clock.faceStepHz;
  const t0 = Math.floor(tick / per) * per;
  const u = (tick - t0) / per;
  const p0 = poseOf(s, t0, seed, ch, c);
  if (u <= 0) return { puff: p0.puff, smile: p0.smile, brow: p0.brow, mouthOpen: p0.mouthOpen };
  const p1 = poseOf(s, t0 + per, seed, ch, c);
  return {
    puff: lerp(p0.puff, p1.puff, u),
    smile: lerp(p0.smile, p1.smile, u),
    brow: lerp(p0.brow, p1.brow, u),
    mouthOpen: lerp(p0.mouthOpen, p1.mouthOpen, u),
  };
};
